const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const {
  isValidDealStage,
  validateAmount,
  calculatePaidTotal,
} = require('../../backend/utils/dealPaymentGuards');
const Deal = require('../../backend/models/Deal');
const Property = require('../../backend/models/Property');
const User = require('../../backend/models/User');
const { createPayment } = require('../../backend/controllers/paymentController');
const { updateStage } = require('../../backend/controllers/dealController');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(p) { this.body = p; return this; },
  };
}

describe('Deal and payment validation guards', () => {
  const originals = {
    DealFindById: Deal.findById,
    PropertyFindByIdAndUpdate: Property.findByIdAndUpdate,
    UserFindByIdAndUpdate: User.findByIdAndUpdate,
  };

  afterEach(() => {
    Deal.findById = originals.DealFindById;
    Property.findByIdAndUpdate = originals.PropertyFindByIdAndUpdate;
    User.findByIdAndUpdate = originals.UserFindByIdAndUpdate;
  });

  it('validates deal stages and positive/non-negative finite amounts', () => {
    assert.equal(isValidDealStage('Closed Won'), true);
    assert.equal(isValidDealStage('InvalidStage'), false);
    assert.equal(isValidDealStage(null), false);

    assert.equal(validateAmount(50000).valid, true);
    assert.equal(validateAmount(0).valid, false);
    assert.equal(validateAmount(0, { allowZero: true }).valid, true);
    assert.equal(validateAmount(-100, { allowZero: true }).valid, false);
    assert.equal(validateAmount(NaN).valid, false);
    assert.equal(validateAmount(Infinity).valid, false);
  });

  it('sums only Paid finite amounts in calculatePaidTotal', () => {
    const total = calculatePaidTotal([
      { status: 'Paid', amount: 100000 },
      { status: 'Pending', amount: 50000 },
      { status: 'Paid', amount: '25000' },
      { status: 'Failed', amount: 90000 },
      { status: 'Paid', amount: -10 },
    ]);
    assert.equal(total, 125000);
  });

  it('rejects createPayment with invalid amount, method, or missing customer/deal', async () => {
    const res1 = createMockRes();
    await createPayment({ user: { _id: 'u1', name: 'Fin' }, body: { amount: 5000 } }, res1, (e) => { throw e; });
    assert.equal(res1.statusCode, 400);

    const res2 = createMockRes();
    await createPayment(
      { user: { _id: 'u1', name: 'Fin' }, body: { customer: 'c1', deal: 'd1', amount: -500 } },
      res2,
      (e) => { throw e; }
    );
    assert.equal(res2.statusCode, 400);

    const res3 = createMockRes();
    await createPayment(
      { user: { _id: 'u1', name: 'Fin' }, body: { customer: 'c1', deal: 'd1', amount: 5000, paymentMethod: 'Crypto' } },
      res3,
      (e) => { throw e; }
    );
    assert.equal(res3.statusCode, 400);
  });

  it('prevents double-counting agent metrics when Closed Won is re-saved', async () => {
    let metricUpdates = 0;
    const fakeDeal = {
      _id: 'd1',
      stage: 'Closed Won',
      value: 5000000,
      property: { _id: 'p1', listingType: 'Sale' },
      agent: { _id: 'a1' },
      timeline: [],
      async save() { return this; },
    };

    Deal.findById = () => ({
      populate() { return this; },
      then(resolve) { return resolve(fakeDeal); },
    });
    Property.findByIdAndUpdate = async () => ({});
    User.findByIdAndUpdate = async () => {
      metricUpdates += 1;
      return {};
    };

    const badRes = createMockRes();
    await updateStage({ params: { id: 'd1' }, user: { name: 'Mgr' }, body: { stage: 'FakeStage' } }, badRes, (e) => { throw e; });
    assert.equal(badRes.statusCode, 400);

    const res = createMockRes();
    await updateStage({ params: { id: 'd1' }, user: { name: 'Mgr' }, body: { stage: 'Closed Won' } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 200);
    assert.equal(metricUpdates, 0);
  });
});
