import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LidoUIHead } from '@lidofinance/lido-ui';

import {
  THEME_BOOTSTRAP_SCRIPT_HASH,
  buildCspDirectives,
  buildCspHeader,
} from './policy.mjs';

// copied from tests/csm-widget/tests/securityHeaders.spec.ts (prod)
const PROD_CSP =
  "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data: https://fonts.reown.com; img-src 'self' data: blob:; script-src 'self' 'sha256-AoqO9dXEyRJxzqYF7OiQEEitUafxo4VZH3HgFD2cfiw=' 'wasm-unsafe-eval' https://*.lido.fi; connect-src 'self' https: wss:; frame-src 'self' https://*.walletconnect.org https://*.walletconnect.com; child-src 'self' https://*.walletconnect.org https://*.walletconnect.com; worker-src 'none'; object-src 'none'; media-src 'none'; manifest-src 'self'; script-src-attr 'none'; base-uri 'none'; form-action 'self'; frame-ancestors *; report-uri https://csm.lido.fi/api/csp-report";

const prodEnv = {
  trustedHosts: 'https://*.lido.fi',
  reportUri: 'https://csm.lido.fi/api/csp-report',
};

const inlineScriptHashes = (html: string) =>
  [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)].map(
    ([, body]) =>
      `'sha256-${createHash('sha256').update(body).digest('base64')}'`,
  );

describe('buildCspHeader', () => {
  it('matches the header asserted by the e2e securityHeaders spec', () => {
    expect(buildCspHeader(prodEnv)).toEqual({
      name: 'Content-Security-Policy',
      value: PROD_CSP,
    });
  });

  it('uses the report-only header when CSP_REPORT_ONLY is set', () => {
    expect(buildCspHeader({ ...prodEnv, reportOnly: 'true' }).name).toBe(
      'Content-Security-Policy-Report-Only',
    );
  });

  it('omits report-uri when none configured', () => {
    expect(
      buildCspHeader({ trustedHosts: 'https://*.lido.fi' }).value,
    ).not.toContain('report-uri');
  });

  it('drops blank CSP_TRUSTED_HOSTS entries', () => {
    expect(buildCspHeader({ trustedHosts: ' , ' }).value).toBe(
      buildCspHeader({}).value,
    );
  });

  it.each([
    "https://a.example 'unsafe-inline'",
    'https://a.example;script-src *',
    'https://a.example\nX-Injected: 1',
  ])('refuses a CSP_TRUSTED_HOSTS entry that breaks out: %j', (host) => {
    expect(() => buildCspHeader({ trustedHosts: host })).toThrow(
      /\[csp\] invalid configuration/,
    );
  });

  it.each(['/api/csp-report', 'https://a.example/r; script-src *'])(
    'refuses a CSP_REPORT_URI that is not one absolute URL: %j',
    (reportUri) => {
      expect(() => buildCspHeader({ ...prodEnv, reportUri })).toThrow(
        /CSP_REPORT_URI/,
      );
    },
  );
});

describe('buildCspDirectives', () => {
  const d = buildCspDirectives({ trustedHosts: [] });

  it('allows no inline scripts but the theme bootstrap', () => {
    expect(d['script-src']).toEqual([
      "'self'",
      THEME_BOOTSTRAP_SCRIPT_HASH,
      "'wasm-unsafe-eval'",
    ]);
    expect(d['script-src']).not.toContain("'unsafe-inline'");
  });

  it('hashes the inline script LidoUIHead renders', () => {
    const hashes = inlineScriptHashes(
      renderToStaticMarkup(createElement(LidoUIHead)),
    );
    expect(hashes).toEqual([THEME_BOOTSTRAP_SCRIPT_HASH]);
  });

  it('blocks workers, plugins, media and inline event handlers', () => {
    expect(d['worker-src']).toEqual(["'none'"]);
    expect(d['object-src']).toEqual(["'none'"]);
    expect(d['media-src']).toEqual(["'none'"]);
    expect(d['script-src-attr']).toEqual(["'none'"]);
  });

  it('restricts form submission and manifest to self', () => {
    expect(d['form-action']).toEqual(["'self'"]);
    expect(d['manifest-src']).toEqual(["'self'"]);
  });

  it('allows WalletConnect iframes via frame-src with child-src fallback', () => {
    const expected = [
      "'self'",
      'https://*.walletconnect.org',
      'https://*.walletconnect.com',
    ];
    expect(d['frame-src']).toEqual(expected);
    expect(d['child-src']).toEqual(expected);
  });
});
