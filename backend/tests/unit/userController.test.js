const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const User = require('../../models/User');
const controller = require('../../controllers/userController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('userController security', () => {
  it('rejects weak or missing password instead of using hardcoded default', async () => {
    const res = makeRes();
    await controller.createUser({ body: { name: 'Bob', email: 'bob@example.com' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 400);
  });

  it('blocks role escalation via updateUser', async () => {
    const doc = { _id: 'u1', name: 'Bob', role: 'AGENT', save: async () => {} };
    User.findById = async () => doc;
    const res = makeRes();
    await controller.updateUser({ params: { id: 'u1' }, body: { name: 'Robert', role: 'ADMIN' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 200);
    assert.equal(doc.role, 'AGENT');
  });
});
