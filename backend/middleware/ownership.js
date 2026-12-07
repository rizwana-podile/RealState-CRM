/**
 * Enforce agent-level ownership on CRM records when the caller has the AGENT role.
 * Elevated roles (ADMIN, MANAGER, etc.) retain full visibility across the team.
 */
function canAccessAgentScopedRecord(user, assignedOwner) {
  if (!user) return false;
  if (user.role !== 'AGENT') return true;
  if (!assignedOwner) return false;

  const ownerId =
    typeof assignedOwner === 'object' && assignedOwner._id
      ? assignedOwner._id.toString()
      : assignedOwner.toString();

  return ownerId === user._id.toString();
}

module.exports = { canAccessAgentScopedRecord };
