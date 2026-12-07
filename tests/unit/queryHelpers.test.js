const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { escapeRegex, parsePagination } = require('../../backend/utils/queryHelpers');

describe('EstateFlow queryHelpers', () => {
  it('escapes regex metacharacters and bounds pagination', () => {
    const escaped = escapeRegex('Rao+[VIP]');
    assert.doesNotThrow(() => new RegExp(escaped, 'i'));
    assert.equal(new RegExp(escaped).test('Rao+[VIP]'), true);
    assert.deepEqual(parsePagination({ page: '-1', limit: '9999' }), { page: 1, limit: 100, skip: 0 });
  });
});
