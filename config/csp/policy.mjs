import { parseUrlList } from '../../scripts/parse-url-list.mjs';
import { toBoolean } from '../../scripts/to-boolean.mjs';

// The only inline script: the theme bootstrap of LidoUIHead (@lidofinance/lido-ui).
// policy.spec.ts recomputes it from the installed lido-ui; update on mismatch.
export const THEME_BOOTSTRAP_SCRIPT_HASH =
  "'sha256-AoqO9dXEyRJxzqYF7OiQEEitUafxo4VZH3HgFD2cfiw='";

const WALLETCONNECT_HOSTS = [
  'https://*.walletconnect.org',
  'https://*.walletconnect.com',
];

/**
 * Key order is header order (e2e securityHeaders specs compare byte-exact).
 * @param {{ trustedHosts: string[], reportUri?: string }} options
 * @returns {Record<string, string[]>}
 */
export const buildCspDirectives = ({ trustedHosts, reportUri }) => ({
  'default-src': ["'self'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'font-src': ["'self'", 'data:', 'https://fonts.reown.com'],
  'img-src': ["'self'", 'data:', 'blob:'],
  // wasm-unsafe-eval: bls-eth-wasm (deposit-data BLS verification)
  'script-src': [
    "'self'",
    THEME_BOOTSTRAP_SCRIPT_HASH,
    "'wasm-unsafe-eval'",
    ...trustedHosts,
  ],
  // users may configure custom RPC endpoints
  'connect-src': ["'self'", 'https:', 'wss:'],
  // frame-src wins over child-src in modern browsers; child-src is the fallback
  'frame-src': ["'self'", ...WALLETCONNECT_HOSTS],
  'child-src': ["'self'", ...WALLETCONNECT_HOSTS],
  'worker-src': ["'none'"],
  'object-src': ["'none'"],
  'media-src': ["'none'"],
  'manifest-src': ["'self'"],
  'script-src-attr': ["'none'"],
  'base-uri': ["'none'"],
  'form-action': ["'self'"],
  'frame-ancestors': ['*'],
  ...(reportUri && { 'report-uri': [encodeURI(reportUri)] }),
});

/** @param {Record<string, string[]>} directives */
export const serializeCsp = (directives) =>
  Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');

// what Node's http.validateHeaderValue rejects
const INVALID_HEADER_CHAR = /[^\t\u0020-\u007E\u0080-\u00FF]/;

// one source of one directive: no separators, nothing the header refuses
const isSafeSource = (value) =>
  !INVALID_HEADER_CHAR.test(value) && !/[\s;,]/.test(value);

const isAbsoluteUrl = (value) => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

/**
 * @param {{ trustedHosts: string[], reportUri?: string }} inputs
 * @returns {string[]} one entry per invalid value
 */
const inputProblems = ({ trustedHosts, reportUri }) => [
  ...trustedHosts
    .filter((host) => !isSafeSource(host))
    .map((host) => `CSP_TRUSTED_HOSTS entry ${JSON.stringify(host)}`),
  ...(reportUri && !(isSafeSource(reportUri) && isAbsoluteUrl(reportUri))
    ? [`CSP_REPORT_URI ${JSON.stringify(reportUri)}`]
    : []),
];

/**
 * Fails closed: an invalid CSP_* value throws, so the server does not start
 * with a policy nobody configured.
 * @param {{ trustedHosts?: string, reportUri?: string, reportOnly?: string }} env raw CSP_* values
 * @returns {{ name: string, value: string }}
 */
export const buildCspHeader = ({ trustedHosts, reportUri, reportOnly }) => {
  const inputs = { trustedHosts: parseUrlList(trustedHosts), reportUri };
  const problems = inputProblems(inputs);
  if (problems.length > 0) {
    throw new Error(`[csp] invalid configuration: ${problems.join(', ')}`);
  }
  return {
    name: toBoolean(reportOnly)
      ? 'Content-Security-Policy-Report-Only'
      : 'Content-Security-Policy',
    value: serializeCsp(buildCspDirectives(inputs)),
  };
};
