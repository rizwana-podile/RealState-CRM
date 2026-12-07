/**
 * Pick only explicitly allowlisted keys from an untrusted request body object.
 * Protects Mongoose documents against mass-assignment of internal or sensitive fields.
 */
function pickAllowedFields(source, allowedFields) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return {};
  }
  const picked = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      picked[field] = source[field];
    }
  }
  return picked;
}

module.exports = { pickAllowedFields };
