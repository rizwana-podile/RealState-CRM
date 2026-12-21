const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Task = require('../../models/Task');
const controller = require('../../controllers/taskController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('taskController allowlist', () => {
  it('sets completedAt server-side and ignores spoofed completedAt', async () => {
    const doc = { _id: 't1', status: 'Pending', completedAt: null, save: async () => {} };
    Task.findById = (id) => id === 't1' && !doc.saved ? Object.assign(Promise.resolve(doc), { populate: async () => doc }) : { populate: async () => doc };
    const fakeDate = new Date('2020-01-01T00:00:00Z');
    const res = makeRes();
    await controller.updateTask({ params: { id: 't1' }, body: { status: 'Completed', completedAt: fakeDate } }, res, (e) => { throw e; });
    assert.equal(res.statusCode, 200);
    assert.notEqual(doc.completedAt.getFullYear(), 2020);
  });
});
