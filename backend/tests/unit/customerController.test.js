const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const controller = require('../../controllers/customerController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('customerController guards', () => {
  it('rejects empty note content without throwing', async () => {
    const res = makeRes();
    await controller.addNote({ params: { id: 'c1' }, body: { content: '   ' }, user: { _id: 'u1', name: 'A' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 400);
  });
});
