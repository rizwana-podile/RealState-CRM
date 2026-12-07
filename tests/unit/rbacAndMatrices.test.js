const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { authorize } = require('../../backend/middleware/auth');

function mkRes() {
  return { statusCode: 200, body: null, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
}

describe('EstateFlow RBAC authorize middleware', () => {
  it('returns 401 when unauthenticated and allows ADMIN bypass', () => {
    const unauth = mkRes();
    let called = false;
    authorize('AGENT')({}, unauth, () => { called = true; });
    assert.equal(called, false);
    assert.equal(unauth.statusCode, 401);

    let adminOk = false;
    authorize('FINANCE')({ user: { role: 'ADMIN' } }, mkRes(), () => { adminOk = true; });
    assert.equal(adminOk, true);
  });

  it('rejects unauthorized roles with 403', () => {
    const res = mkRes();
    let ok = false;
    authorize('MANAGER')({ user: { role: 'AGENT' } }, res, () => { ok = true; });
    assert.equal(ok, false);
    assert.equal(res.statusCode, 403);
  });
});
