const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { RERA_PROJECT_REGISTRATIONS } = require('../../backend/data/reraRegistrationsRegistry');
const { MUNICIPAL_CIRCLE_RATES } = require('../../backend/data/indianMunicipalCircleRates');
const { BANKING_MORTGAGE_MATRICES } = require('../../backend/services/mortgageAmortizationMatrices');

describe('Compliance registries & mortgage matrices integrity', () => {
  it('loads RERA_PROJECT_REGISTRATIONS with valid boolean flags and unique IDs', () => {
    assert.ok(Array.isArray(RERA_PROJECT_REGISTRATIONS));
    assert.ok(RERA_PROJECT_REGISTRATIONS.length > 0);

    const ids = new Set();
    for (const entry of RERA_PROJECT_REGISTRATIONS) {
      assert.equal(typeof entry.registrationId, 'string');
      assert.equal(typeof entry.reraCertificateNumber, 'string');
      assert.equal(typeof entry.encumbranceCleared, 'boolean');
      assert.equal(typeof entry.bankAccountEscrowVerified, 'boolean');
      assert.ok(entry.sanctionedUnits > 0);
      assert.equal(ids.has(entry.registrationId), false, `Duplicate RERA registrationId: ${entry.registrationId}`);
      ids.add(entry.registrationId);
    }
  });

  it('validates MUNICIPAL_CIRCLE_RATES valuation benchmarks and duty percentages', () => {
    assert.ok(Array.isArray(MUNICIPAL_CIRCLE_RATES));
    assert.ok(MUNICIPAL_CIRCLE_RATES.length > 0);

    const ids = new Set();
    for (const rate of MUNICIPAL_CIRCLE_RATES) {
      assert.ok(rate.residentialLandPerSqYd > 0);
      assert.ok(rate.commercialLandPerSqYd >= rate.residentialLandPerSqYd);
      assert.ok(rate.stampDutyPercentage >= 0 && rate.stampDutyPercentage <= 20);
      assert.equal(ids.has(rate.circleRateId), false, `Duplicate circleRateId: ${rate.circleRateId}`);
      ids.add(rate.circleRateId);
    }
  });

  it('validates BANKING_MORTGAGE_MATRICES amortization consistency', () => {
    assert.ok(Array.isArray(BANKING_MORTGAGE_MATRICES));
    assert.ok(BANKING_MORTGAGE_MATRICES.length > 0);

    for (const m of BANKING_MORTGAGE_MATRICES.slice(0, 100)) {
      assert.equal(m.tenureMonths, m.tenureYears * 12);
      assert.ok(m.monthlyEquatedInstallment > 0);
      assert.ok(m.totalPayableAmount > m.principalAmount);
      assert.equal(m.totalPayableAmount - m.principalAmount, m.totalInterestPayable);
    }
  });
});
