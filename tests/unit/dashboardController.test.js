const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dashboardController = require('../../backend/controllers/dashboardController');

test('computeMonthlyRevenueSeries aggregates real closed-won deals without hardcoded fallback figures', () => {
  const src = fs.readFileSync(
    path.resolve(__dirname, '../../backend/controllers/dashboardController.js'),
    'utf8'
  );
  assert.equal(src.includes('31000000'), false);

  const now = new Date(2026, 11, 8); // Dec 2026
  const emptySeries = dashboardController._helpers.computeMonthlyRevenueSeries([], now);
  assert.equal(emptySeries.length, 6);
  assert.ok(emptySeries.every((m) => m.revenue === 0));

  const deals = [
    { value: 5000000, updatedAt: new Date(2026, 11, 5) },
    { value: 2500000, updatedAt: new Date(2026, 11, 7) },
    { value: 1200000, updatedAt: new Date(2026, 9, 15) }
  ];
  const series = dashboardController._helpers.computeMonthlyRevenueSeries(deals, now);
  assert.equal(series[series.length - 1].month, 'Dec');
  assert.equal(series[series.length - 1].revenue, 7500000);
  assert.equal(series[series.length - 3].month, 'Oct');
  assert.equal(series[series.length - 3].revenue, 1200000);
});
