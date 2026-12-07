const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { register } = require('../../backend/controllers/authController');

describe('EstateFlow registration role guard', () => {
  it('blocks self-registration as ADMIN with 403', async () => {
    const res = {
      statusCode: 200,
      body: null,
      status(c) { this.statusCode = c; return this; },
      json(b) { this.body = b; return this; }
    };
    await register({ body: { name: 'Attacker', email: 'a@b.com', password: 'Password123', role: 'ADMIN' } }, res, () => {});
    assert.equal(res.statusCode, 403);
  });
});
