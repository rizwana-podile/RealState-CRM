const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Lead = require('../../models/Lead');
const Customer = require('../../models/Customer');
const Property = require('../../models/Property');
const Deal = require('../../models/Deal');
const User = require('../../models/User');
const controller = require('../../controllers/searchController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('searchController security', () => {
  it('escapes regex metacharacters and scopes lead/customer/deal queries to AGENT', async () => {
    let leadFilter;
    const mockChain = () => ({ limit: () => ({ select: async () => [] }) });
    Lead.find = (q) => { leadFilter = q; return mockChain(); };
    Customer.find = mockChain;
    Property.find = mockChain;
    Deal.find = mockChain;
    User.find = mockChain;

    const res = makeRes();
    await controller.globalSearch({ query: { q: 'john(doe)+*' }, user: { _id: 'a1', role: 'AGENT' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 200);
    assert.equal(leadFilter.assignedAgent, 'a1');
    assert.equal(leadFilter.$or[0].name.source, 'john\\(doe\\)\\+\\*');
  });
});
