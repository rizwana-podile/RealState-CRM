const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const controller = require('../../controllers/siteVisitController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('siteVisitController guards', () => {
  it('rejects invalid date query filter with 400', async () => {
    const res = makeRes();
    await controller.getSiteVisits({ query: { date: 'invalid' }, user: { _id: 'u1', role: 'ADMIN' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 400);
  });
});
