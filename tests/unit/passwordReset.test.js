const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const User = require('../../backend/models/User');
const { forgotPassword, resetPassword, changePassword } = require('../../backend/controllers/authController');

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

describe('Auth password reset & change security', () => {
  const originalFindOne = User.findOne;
  const originalFindById = User.findById;

  afterEach(() => {
    User.findOne = originalFindOne;
    User.findById = originalFindById;
  });

  it('generates a SHA-256 hashed reset token with future expiration', () => {
    const user = new User({ name: 'Test User', email: 'test@estateflow.com', password: 'Password123' });
    const rawToken = user.createPasswordResetToken(15 * 60 * 1000);

    assert.equal(typeof rawToken, 'string');
    assert.equal(rawToken.length, 64);
    assert.notEqual(user.resetPasswordToken, rawToken);
    assert.equal(user.resetPasswordToken, User.hashResetToken(rawToken));
    assert.ok(user.resetPasswordExpires > new Date());
  });

  it('returns uniform 200 on forgotPassword when email does not exist (prevents enumeration)', async () => {
    User.findOne = async () => null;

    const req = { body: { email: 'nonexistent@estateflow.com' } };
    const res = createMockRes();

    await forgotPassword(req, res, (err) => { throw err; });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.resetToken, undefined);
  });

  it('rejects resetPassword when token is missing or newPassword is too short', async () => {
    const resNoToken = createMockRes();
    await resetPassword({ body: { email: 'a@b.com', newPassword: 'Password123' } }, resNoToken, (err) => { throw err; });
    assert.equal(resNoToken.statusCode, 400);

    const resShortPwd = createMockRes();
    await resetPassword({ body: { token: 'abc123', newPassword: '123' } }, resShortPwd, (err) => { throw err; });
    assert.equal(resShortPwd.statusCode, 400);
  });

  it('rejects invalid/expired reset tokens and accepts valid ones', async () => {
    const user = new User({ name: 'Reset User', email: 'reset@estateflow.com', password: 'OldPassword1' });
    const rawToken = user.createPasswordResetToken(60000);
    let saved = false;
    user.save = async () => {
      saved = true;
      return user;
    };

    User.findOne = (query) => ({
      select: async () => {
        if (query.resetPasswordToken === User.hashResetToken(rawToken)) {
          return user;
        }
        return null;
      },
    });

    const badRes = createMockRes();
    await resetPassword({ body: { token: 'wrong-token', newPassword: 'NewPassword1' } }, badRes, (err) => { throw err; });
    assert.equal(badRes.statusCode, 400);
    assert.equal(saved, false);

    const okRes = createMockRes();
    await resetPassword({ body: { token: rawToken, newPassword: 'NewPassword1' } }, okRes, (err) => { throw err; });
    assert.equal(okRes.statusCode, 200);
    assert.equal(saved, true);
    assert.equal(user.resetPasswordToken, undefined);
    assert.equal(user.resetPasswordExpires, undefined);
  });

  it('enforces minimum password length on changePassword', async () => {
    const res = createMockRes();
    await changePassword(
      { user: { id: '507f1f77bcf86cd799439011' }, body: { currentPassword: 'OldPassword1', newPassword: '123' } },
      res,
      (err) => { throw err; }
    );
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /at least 6/i);
  });
});
