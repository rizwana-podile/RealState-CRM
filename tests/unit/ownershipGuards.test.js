const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { canAccessAgentScopedRecord } = require('../../backend/middleware/ownership');
const Notification = require('../../backend/models/Notification');
const Lead = require('../../backend/models/Lead');
const { markAsRead, deleteNotification } = require('../../backend/controllers/notificationController');
const { updateLead } = require('../../backend/controllers/leadController');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(p) { this.body = p; return this; },
  };
}

describe('RBAC ownership and notification guards', () => {
  const origMark = Notification.findOneAndUpdate;
  const origDel = Notification.findOneAndDelete;
  const origLeadFindById = Lead.findById;

  afterEach(() => {
    Notification.findOneAndUpdate = origMark;
    Notification.findOneAndDelete = origDel;
    Lead.findById = origLeadFindById;
  });

  it('allows non-AGENT roles and owning AGENTs, rejects other AGENTs', () => {
    assert.equal(canAccessAgentScopedRecord(null, 'a1'), false);
    assert.equal(canAccessAgentScopedRecord({ _id: 'm1', role: 'MANAGER' }, 'a1'), true);
    assert.equal(canAccessAgentScopedRecord({ _id: 'a1', role: 'AGENT' }, 'a1'), true);
    assert.equal(canAccessAgentScopedRecord({ _id: 'a1', role: 'AGENT' }, { _id: 'a1' }), true);
    assert.equal(canAccessAgentScopedRecord({ _id: 'a1', role: 'AGENT' }, 'a2'), false);
    assert.equal(canAccessAgentScopedRecord({ _id: 'a1', role: 'AGENT' }, null), false);
  });

  it('returns 404 when notification is missing or not owned by caller', async () => {
    Notification.findOneAndUpdate = async () => null;
    Notification.findOneAndDelete = async () => null;

    const resRead = createMockRes();
    await markAsRead({ params: { id: 'n1' }, user: { _id: 'u1' } }, resRead, (e) => { throw e; });
    assert.equal(resRead.statusCode, 404);

    const resDel = createMockRes();
    await deleteNotification({ params: { id: 'n1' }, user: { _id: 'u1' } }, resDel, (e) => { throw e; });
    assert.equal(resDel.statusCode, 404);
  });

  it('blocks AGENT from updating another agent lead by ID', async () => {
    Lead.findById = async () => ({
      _id: 'lead1',
      assignedAgent: 'other-agent-id',
    });

    const res = createMockRes();
    await updateLead(
      { params: { id: 'lead1' }, user: { _id: 'agent-1', role: 'AGENT', name: 'Agent One' }, body: { status: 'Qualified' } },
      res,
      (e) => { throw e; }
    );
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
  });
});
