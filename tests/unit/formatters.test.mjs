import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatINR,
  formatDate,
  formatDateTime,
  sanitizeCsvCell,
  buildCsvContent,
} from '../../frontend/src/utils/formatters.js';

describe('Frontend formatters and CSV safety', () => {
  it('formats positive, negative, and invalid INR amounts safely', () => {
    assert.equal(formatINR(15000000), '₹1.50 Cr');
    assert.equal(formatINR(-250000), '-₹2.50 Lakh');
    assert.equal(formatINR(5000), '₹5,000');
    assert.equal(formatINR(Infinity), '₹0');
    assert.equal(formatINR(NaN), '₹0');
    assert.equal(formatINR(''), '₹0');
    assert.equal(formatINR(null), '₹0');
  });

  it('returns fallback dash for invalid date strings instead of Invalid Date', () => {
    assert.equal(formatDate('not-a-date'), '—');
    assert.equal(formatDateTime('bad-timestamp'), '—');
    assert.equal(formatDate(''), '—');
    assert.notEqual(formatDate('2026-06-15T10:00:00Z'), '—');
  });

  it('neutralizes CSV formula injection and quotes special characters', () => {
    assert.equal(sanitizeCsvCell('=CMD|"/C calc"!A0'), `"'=CMD|""/C calc""!A0"`);
    assert.equal(sanitizeCsvCell('+1234'), "'+1234");
    assert.equal(sanitizeCsvCell('-500'), "'-500");
    assert.equal(sanitizeCsvCell('@SUM(A1)'), "'@SUM(A1)");
    assert.equal(sanitizeCsvCell('Hyderabad, TS'), '"Hyderabad, TS"');
  });

  it('builds CSV output for rows and handles empty arrays', () => {
    assert.equal(buildCsvContent([]), '');
    const csv = buildCsvContent([{ name: 'Alice, B', formula: '=1+1' }]);
    assert.equal(csv, 'name,formula\n"Alice, B",\'=1+1');
  });
});
