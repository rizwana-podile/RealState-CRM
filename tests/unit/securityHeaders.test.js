const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { securityHeaders, buildCorsOptions } = require('../../backend/middleware/securityHeaders');

describe('EstateFlow security headers and CORS allowlist', () => {
  it('sets defensive headers and blocks unlisted CORS origins', () => {
    const headers = {};
    securityHeaders({}, { setHeader: (k, v) => { headers[k] = v; } }, () => {});
    assert.equal(headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(headers['X-Frame-Options'], 'DENY');

    const opts = buildCorsOptions('https://crm.example.com');
    let blockedErr = null;
    opts.origin('https://evil.example.com', (e) => { blockedErr = e; });
    assert.ok(blockedErr instanceof Error);
  });
});
