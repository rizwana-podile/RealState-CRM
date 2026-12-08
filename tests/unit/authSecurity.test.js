const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter } = require('../../backend/middleware/rateLimiter');
const { validateLogin, validateRegister } = require('../../backend/middleware/validateAuth');

function mkRes() {
  return { statusCode: 200, headers: {}, body: null, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
}

describe('EstateFlow auth rate limiter and validators', () => {
  it('enforces rate limits with 429 and rejects malformed login/register inputs', () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1 });
    let passed = 0;
    limiter({ ip: '9.9.9.9' }, mkRes(), () => { passed += 1; });
    const blocked = mkRes();
    limiter({ ip: '9.9.9.9' }, blocked, () => { passed += 1; });
    assert.equal(passed, 1);
    assert.equal(blocked.statusCode, 429);

    const badLogin = mkRes();
    validateLogin({ body: { email: 'not-email', password: '' } }, badLogin, () => {});
    assert.equal(badLogin.statusCode, 400);

    const badReg = mkRes();
    validateRegister({ body: { name: 'A', email: 'a@b.com', password: '123' } }, badReg, () => {});
    assert.equal(badReg.statusCode, 400);
  });
});
