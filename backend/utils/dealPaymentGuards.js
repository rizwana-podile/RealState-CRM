const DEAL_STAGES = [
  'New Opportunity',
  'Qualified',
  'Property Shortlisted',
  'Site Visit',
  'Negotiation',
  'Agreement',
  'Payment',
  'Closed Won',
  'Closed Lost',
];

const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'UPI', 'Card', 'Cheque'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

function isValidDealStage(stage) {
  return typeof stage === 'string' && DEAL_STAGES.includes(stage);
}

function validateAmount(rawAmount, { allowZero = false, label = 'Amount' } = {}) {
  const num = Number(rawAmount);
  if (rawAmount === undefined || rawAmount === null || rawAmount === '' || !Number.isFinite(num)) {
    return { valid: false, message: `${label} must be a valid finite number` };
  }
  if (allowZero ? num < 0 : num <= 0) {
    return {
      valid: false,
      message: allowZero ? `${label} cannot be negative` : `${label} must be greater than zero`,
    };
  }
  return { valid: true, value: num };
}

function calculatePaidTotal(payments) {
  if (!Array.isArray(payments)) return 0;
  return payments.reduce((sum, p) => {
    if (!p || p.status !== 'Paid') return sum;
    const amt = Number(p.amount);
    return Number.isFinite(amt) && amt > 0 ? sum + amt : sum;
  }, 0);
}

function filterAllowedKeys(source, allowedKeys) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

module.exports = {
  DEAL_STAGES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  isValidDealStage,
  validateAmount,
  calculatePaidTotal,
  filterAllowedKeys,
};
