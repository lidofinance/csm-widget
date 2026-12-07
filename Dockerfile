# Lido's DHI mirror, needs docker login; without access override both with a public node image (README)
ARG NODE_DEV_IMAGE=docker.io/lidofinance/dhi-node:24.22.3-alpine3.24-dev@sha256:665a173e7d07f3707c68311c6722c91a4524eb7ffd09fe8f400f62fa12d81fd8
ARG NODE_IMAGE=docker.io/lidofinance/dhi-node:24.22.3-alpine3.24@sha256:4544851709621aa77a18134101ef4cd6af39233cf57bdfe2adcc17e2e72866db

# dependencies for the build
# hadolint ignore=DL3006
FROM ${NODE_DEV_IMAGE} AS deps

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive --ignore-scripts && yarn cache clean

# runtime-only dependencies, kept apart so the final image never sees devDependencies
# hadolint ignore=DL3006
FROM ${NODE_DEV_IMAGE} AS prod-deps

WORKDIR /app

COPY package.json yarn.lock ./
# optional deps are native build tooling (swc, lightningcss) or unused at runtime (sharp: images.unoptimized)
RUN yarn install --frozen-lockfile --non-interactive --ignore-scripts --production --ignore-optional && yarn cache clean

# build env
FROM deps AS build

COPY . .

# the Harbor workflow passes these as build-args; local builds without them keep the REPLACE_WITH_* placeholders
ARG BUILD_VERSION
ARG BUILD_BRANCH
ARG BUILD_COMMIT
# baked into both builds; the runner must boot with the same BASE_PATH
ARG BASE_PATH=""
# .next/<module>/cache is a multi-hundred-MB webpack FS cache; it must not leak into COPY --from=build below
RUN if [ -n "$BUILD_COMMIT" ]; then \
      printf '{"version":"%s","branch":"%s","commit":"%s"}\n' \
        "$BUILD_VERSION" "$BUILD_BRANCH" "$BUILD_COMMIT" > build-info.json; \
    fi \
    && yarn build:all \
    && rm -rf .next/*/cache

# runtime image: no shell, wget or package managers, so no RUN below
# hadolint ignore=DL3006
FROM ${NODE_IMAGE} AS runner

ARG BASE_PATH=""
ARG DEFAULT_CHAIN="1"

ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  BASE_PATH=$BASE_PATH \
  DEFAULT_CHAIN=$DEFAULT_CHAIN

WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules
# both module builds; next.config.mjs is re-evaluated on boot and MODULE (default csm) picks .next/<module>
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json /app/next.config.mjs /app/next-logger.config.cjs /app/build-info.json /app/server.mjs ./
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/config/client-env.mjs ./config/client-env.mjs
COPY --from=build /app/config/csp/policy.mjs ./config/csp/policy.mjs

# ARG does not cross stages; re-declared here so the labels resolve
ARG BUILD_VERSION
ARG BUILD_COMMIT
LABEL org.opencontainers.image.source="https://github.com/lidofinance/csm-widget" \
      org.opencontainers.image.version="$BUILD_VERSION" \
      org.opencontainers.image.revision="$BUILD_COMMIT"

USER node
EXPOSE 3000

# start-period covers app.prepare(); k8s ignores this and uses its own probes
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+(process.env.BASE_PATH||'')+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

# node must be PID 1 to receive SIGTERM and exit truthfully; yarn and `node --run`
# both forward the signal but exit non-zero. Mirrors the `start` script — keep in sync.
CMD ["node", "-r", "next-logger", "--no-warnings=ExperimentalWarning", "server.mjs"]
