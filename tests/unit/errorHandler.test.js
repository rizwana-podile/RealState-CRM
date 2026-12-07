const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const errorHandler = require('../../backend/middleware/errorHandler');

function runErr(err) {
  const res = { statusCode: 200, body: null, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
  errorHandler(err, {}, res, () => {});
  return res;
}

describe('EstateFlow errorHandler', () => {
  it('handles malformed JSON, missing keyValue on E11000, and masks 500s in production', () => {
    const badJson = new SyntaxError('Unexpected token');
    badJson.status = 400;
    badJson.body = '{';
    assert.equal(runErr(badJson).statusCode, 400);

    const dup = runErr({ code: 11000, message: 'dup' });
    assert.equal(dup.statusCode, 409);

    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const prod = runErr(new Error('internal db leak'));
    process.env.NODE_ENV = prev;
    assert.equal(prod.statusCode, 500);
    assert.equal(prod.body.message, 'Internal Server Error');
  });
});
