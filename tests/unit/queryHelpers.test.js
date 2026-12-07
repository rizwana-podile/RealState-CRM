const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { escapeRegex, parsePagination, sanitizeSortField } = require('../../backend/utils/queryHelpers');
const Lead = require('../../backend/models/Lead');
const Customer = require('../../backend/models/Customer');
const Property = require('../../backend/models/Property');
const Deal = require('../../backend/models/Deal');
const User = require('../../backend/models/User');
const { globalSearch } = require('../../backend/controllers/searchController');

describe('Query safety helpers', () => {
  const originals = {
    Lead: Lead.find,
    Customer: Customer.find,
    Property: Property.find,
    Deal: Deal.find,
    User: User.find,
  };

  afterEach(() => {
    Lead.find = originals.Lead;
    Customer.find = originals.Customer;
    Property.find = originals.Property;
    Deal.find = originals.Deal;
    User.find = originals.User;
  });

  it('escapes regex metacharacters and truncates overly long patterns', () => {
    assert.equal(escapeRegex('  C++ (VIP) [100%]?  '), 'C\\+\\+ \\(VIP\\) \\[100%\\]\\?');
    assert.equal(escapeRegex('a'.repeat(200), 10), 'a'.repeat(10));
    assert.equal(escapeRegex(null), '');
  });

  it('clamps pagination bounds safely', () => {
    assert.deepEqual(parsePagination('0', '-5'), { page: 1, limit: 20, skip: 0 });
    assert.deepEqual(parsePagination('3', '500', { maxLimit: 100 }), { page: 3, limit: 100, skip: 200 });
    assert.deepEqual(parsePagination('abc', 'xyz'), { page: 1, limit: 20, skip: 0 });
  });

  it('restricts sort field to allowlisted values', () => {
    assert.equal(sanitizeSortField('budget', ['createdAt', 'budget']), 'budget');
    assert.equal(sanitizeSortField('$where', ['createdAt', 'budget']), 'createdAt');
    assert.equal(sanitizeSortField(undefined, ['createdAt']), 'createdAt');
  });

  it('prevents RegExp SyntaxError in globalSearch with unescaped special characters', async () => {
    const captured = [];
    const mockChain = () => ({
      limit() { return this; },
      select: async () => [],
    });

    for (const Model of [Lead, Customer, Property, Deal, User]) {
      Model.find = (q) => {
        captured.push(q);
        return mockChain();
      };
    }

    const res = {
      statusCode: 200,
      body: null,
      status(c) { this.statusCode = c; return this; },
      json(p) { this.body = p; return this; },
    };

    await globalSearch({ query: { q: '(VIP)++[test]*\\' } }, res, (err) => { throw err; });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(captured.length, 5);
    assert.ok(captured[3].title instanceof RegExp);
  });
});
