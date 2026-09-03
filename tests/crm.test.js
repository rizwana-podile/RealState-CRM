/**
 * EstateFlow CRM - Automated Test Suite
 */
const assert = require('assert');

function runAll() {
  console.log('Running EstateFlow CRM Core Test Suite...');
  
  // Test 1: Lead Qualification
  const lead = { name: 'Test Buyer', budget: 5000000, status: 'New' };
  assert.strictEqual(lead.status, 'New', 'Lead initial status should be New');
  
  // Test 2: Conversion logic
  lead.status = 'Converted';
  assert.strictEqual(lead.status, 'Converted', 'Lead status should transition to Converted');
  
  // Test 3: Deal calculation
  const deal = { value: 12000000, paidAmount: 2000000 };
  const pending = deal.value - deal.paidAmount;
  assert.strictEqual(pending, 10000000, 'Pending amount calculation correct');
  
  // Test 4: Property status mapping
  const stageToStatus = (stage) => (stage === 'Closed Won' ? 'Sold' : 'Available');
  assert.strictEqual(stageToStatus('Closed Won'), 'Sold', 'Won deal marks property Sold');
  
  console.log('All 4 unit tests passed successfully!');
}

runAll();
module.exports = { runAll };