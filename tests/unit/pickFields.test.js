const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { pickAllowedFields } = require('../../backend/utils/pickFields');
const User = require('../../backend/models/User');
const { createUser, updateUser } = require('../../backend/controllers/userController');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Mass-assignment sanitization helpers', () => {
  const originalFindById = User.findById;
  const originalFindOne = User.findOne;

  afterEach(() => {
    User.findById = originalFindById;
    User.findOne = originalFindOne;
  });

  it('picks only allowlisted keys and strips protected or undefined properties', () => {
    const input = {
      name: 'Priya',
      role: 'AGENT',
      _id: 'injected-id',
      password: 'hacked',
      metrics: { dealsClosed: 999 },
      avatar: undefined,
    };

    const sanitized = pickAllowedFields(input, ['name', 'phone', 'role', 'avatar']);
    assert.deepEqual(sanitized, { name: 'Priya', role: 'AGENT' });
    assert.equal(Object.prototype.hasOwnProperty.call(sanitized, '_id'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(sanitized, 'password'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(sanitized, 'metrics'), false);
  });

  it('returns empty object for non-object or array inputs', () => {
    assert.deepEqual(pickAllowedFields(null, ['name']), {});
    assert.deepEqual(pickAllowedFields(['name'], ['name']), {});
    assert.deepEqual(pickAllowedFields('bad', ['name']), {});
  });

  it('strips password/metrics/email from updateUser and blocks non-ADMIN assigning ADMIN role', async () => {
    const fakeUser = {
      _id: 'u1',
      name: 'Old Name',
      email: 'agent@estateflow.com',
      role: 'AGENT',
      password: 'hashed_password',
      metrics: { dealsClosed: 2 },
      async save() { return this; },
    };
    User.findById = async () => fakeUser;

    // Attempt to promote to ADMIN as MANAGER
    const resEscalation = createMockRes();
    await updateUser(
      { params: { id: 'u1' }, user: { role: 'MANAGER' }, body: { role: 'ADMIN' } },
      resEscalation,
      (err) => { throw err; }
    );
    assert.equal(resEscalation.statusCode, 403);
    assert.equal(fakeUser.role, 'AGENT');

    // Attempt mass assignment of password, email, metrics alongside allowed name
    const resSanitized = createMockRes();
    await updateUser(
      {
        params: { id: 'u1' },
        user: { role: 'ADMIN' },
        body: { name: 'Updated Name', password: 'plain', email: 'other@x.com', metrics: { dealsClosed: 999 } },
      },
      resSanitized,
      (err) => { throw err; }
    );
    assert.equal(resSanitized.statusCode, 200);
    assert.equal(fakeUser.name, 'Updated Name');
    assert.equal(fakeUser.password, 'hashed_password');
    assert.equal(fakeUser.email, 'agent@estateflow.com');
    assert.equal(fakeUser.metrics.dealsClosed, 2);
  });

  it('blocks MANAGER from creating ADMIN users', async () => {
    User.findOne = async () => null;
    const res = createMockRes();
    await createUser(
      { user: { role: 'MANAGER' }, body: { name: 'Rogue', email: 'rogue@estateflow.com', role: 'ADMIN' } },
      res,
      (err) => { throw err; }
    );
    assert.equal(res.statusCode, 403);
  });
});
