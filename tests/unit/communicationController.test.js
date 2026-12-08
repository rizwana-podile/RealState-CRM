const test = require('node:test');
const assert = require('node:assert/strict');
const communicationController = require('../../backend/controllers/communicationController');

function createRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; }
  };
}

test('buildCommunicationPayload validates subject, type, ObjectIds, and binds agent to caller', () => {
  assert.ok(communicationController._helpers.buildCommunicationPayload({ subject: '  ' }, 'u1').error);
  assert.ok(communicationController._helpers.buildCommunicationPayload({ subject: 'Call', type: 'SMS' }, 'u1').error);
  assert.ok(communicationController._helpers.buildCommunicationPayload({ subject: 'Call', customer: 'bad-id' }, 'u1').error);

  const ok = communicationController._helpers.buildCommunicationPayload(
    { subject: '  Follow-up call ', type: 'WhatsApp', agent: 'spoofed-agent', notes: ' Interested ' },
    'real-agent-id'
  );
  assert.equal(ok.error, null);
  assert.equal(ok.payload.agent, 'real-agent-id');
  assert.equal(ok.payload.subject, 'Follow-up call');
  assert.equal(ok.payload.notes, 'Interested');
});

test('getCommunications returns 400 for invalid customer ObjectId or type filter', async () => {
  const resBadId = createRes();
  await communicationController.getCommunications({ query: { customer: 'not-valid' } }, resBadId, (e) => { throw e; });
  assert.equal(resBadId.statusCode, 400);

  const resBadType = createRes();
  await communicationController.getCommunications({ query: { type: 'InvalidType' } }, resBadType, (e) => { throw e; });
  assert.equal(resBadType.statusCode, 400);
});
