const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const controller = require('../../controllers/followUpController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('followUpController guards', () => {
  it('rejects invalid date query filter with 400', async () => {
    const res = makeRes();
    await controller.getFollowUps({ query: { date: 'not-a-date' }, user: { _id: 'u1', role: 'ADMIN' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 400);
  });
});
