const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Notification = require('../../models/Notification');
const controller = require('../../controllers/notificationController');
const makeRes = () => ({ statusCode: 200, body: null, status(c){this.statusCode=c;return this;}, json(d){this.body=d;return this;} });

describe('notificationController guards', () => {
  it('returns 400 for bad ObjectId and 404 when missing', async () => {
    const r1 = makeRes();
    await controller.markAsRead({ params: { id: 'bad' }, user: { _id: 'u1' } }, r1, (e) => { throw e; });
    assert.equal(r1.statusCode, 400);

    Notification.findOneAndDelete = async () => null;
    const r2 = makeRes();
    await controller.deleteNotification({ params: { id: new mongoose.Types.ObjectId().toString() }, user: { _id: 'u1' } }, r2, (e) => { throw e; });
    assert.equal(r2.statusCode, 404);
  });
});
