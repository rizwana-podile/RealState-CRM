const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const controller = require('../../controllers/documentController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('documentController guards', () => {
  it('rejects invalid status values in updateDocumentStatus', async () => {
    const res = makeRes();
    await controller.updateDocumentStatus({ params: { id: 'd1' }, body: { status: 'Forged' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 400);
  });
});
