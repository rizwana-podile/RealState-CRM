const MAX_SEARCH_LENGTH = 120;

/**
 * Escape RegExp special characters in untrusted search strings to prevent
 * SyntaxError crashes and ReDoS in MongoDB $regex queries.
 */
function escapeRegex(value, maxLength = MAX_SEARCH_LENGTH) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Clamp pagination inputs into safe integer bounds.
 */
function parsePagination(pageInput, limitInput, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const parsedPage = Number.parseInt(pageInput, 10);
  const parsedLimit = Number.parseInt(limitInput, 10);

  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1
      ? Math.min(parsedLimit, maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

/**
 * Restrict sort fields to an explicit allowlist.
 */
function sanitizeSortField(field, allowedFields, fallback = 'createdAt') {
  if (typeof field !== 'string') return fallback;
  return allowedFields.includes(field) ? field : fallback;
}

module.exports = {
  escapeRegex,
  parsePagination,
  sanitizeSortField,
};
