const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { getDayBounds, getReportDateRange } = require('../../backend/utils/dateRange');
const { getSalesReport, getLeadReport, getFinanceReport } = require('../../backend/controllers/reportController');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(p) { this.body = p; return this; },
  };
}

describe('Date range validation helpers', () => {
  it('computes day bounds without mutating invalid or valid dates', () => {
    const res = getDayBounds('2026-06-15T14:30:00Z');
    assert.ok(res.start instanceof Date);
    assert.ok(res.end instanceof Date);
    assert.ok(res.start < res.end);
    assert.equal(getDayBounds('not-a-date').error, 'Invalid date parameter');
  });

  it('computes Week/Month/Year ranges without mutating referenceDate', () => {
    const ref = new Date('2026-06-15T12:00:00.000Z');
    const origTime = ref.getTime();
    const { from, to, error } = getReportDateRange('Month', undefined, undefined, ref);

    assert.equal(error, undefined);
    assert.equal(ref.getTime(), origTime);
    assert.equal(to.getTime(), origTime);
    assert.ok(from < to);
  });

  it('rejects invalid dateFilter, invalid Custom dates, and inverted Custom ranges', () => {
    assert.ok(getReportDateRange('Decade').error);
    assert.ok(getReportDateRange('Custom', '2026-06-01', null).error);
    assert.ok(getReportDateRange('Custom', 'invalid-date', '2026-06-10').error);
    assert.ok(getReportDateRange('Custom', '2026-06-20', '2026-06-10').error);
  });

  it('returns 400 on invalid Custom dates in report controllers', async () => {
    for (const handler of [getSalesReport, getLeadReport, getFinanceReport]) {
      const res = createMockRes();
      await handler(
        { query: { dateFilter: 'Custom', from: '2026-07-01', to: '2026-06-01' } },
        res,
        (err) => { throw err; }
      );
      assert.equal(res.statusCode, 400);
      assert.equal(res.body.success, false);
    }
  });
});
