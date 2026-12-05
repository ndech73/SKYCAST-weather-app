import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
process.env.JWT_ISSUER = 'skycast-api';
process.env.JWT_AUDIENCE = 'skycast-web';

const {
  getAllowedOrigins,
  getAuthCookieOptions,
  getCookieValue,
  isTrustedOrigin,
  signSessionToken,
  verifySessionToken
} = await import('./authSession.js');
const { getSafeRequestPath } = await import('./requestLog.js');
const { requireAuth, requireTrustedOrigin } = await import('../middleware/authMiddleware.js');
const { createAuthRateLimiter } = await import('../middleware/authRateLimiter.js');

test('session tokens are signed for one user and session', () => {
  const token = signSessionToken({ userId: 42, sessionId: 'session-id' });
  const claims = verifySessionToken(token);

  assert.equal(claims.sub, '42');
  assert.equal(claims.sid, 'session-id');
  assert.equal(claims.iss, 'skycast-api');
  assert.equal(claims.aud, 'skycast-web');
});

test('session verification rejects a modified signature', () => {
  const token = signSessionToken({ userId: 42, sessionId: 'session-id' });
  const modifiedToken = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

  assert.throws(() => verifySessionToken(modifiedToken));
});

test('session verification rejects expired tokens', () => {
  const token = jwt.sign(
    { sid: 'session-id' },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      subject: '42',
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      expiresIn: -1
    }
  );

  assert.throws(() => verifySessionToken(token), { name: 'TokenExpiredError' });
});

test('cookie parsing safely handles missing and malformed values', () => {
  assert.equal(getCookieValue('other=value'), null);
  assert.equal(getCookieValue('skycast_session=first%20value'), 'first value');
  assert.equal(getCookieValue('skycast_session=%E0%A4%A'), null);
});

test('authentication cookies are HttpOnly and scoped to auth endpoints', () => {
  const options = getAuthCookieOptions();

  assert.equal(options.httpOnly, true);
  assert.equal(options.path, '/api/auth');
  assert.equal(options.sameSite, 'lax');
});

test('reset token paths are redacted before being written to logs', () => {
  assert.equal(
    getSafeRequestPath({ path: '/api/auth/verify-reset-token/sensitive-token' }),
    '/api/auth/verify-reset-token/[redacted]'
  );
});

test('session origin checks reject missing and unconfigured browser origins', () => {
  assert.equal(isTrustedOrigin(undefined), false);
  assert.equal(isTrustedOrigin('https://untrusted.example'), false);
  assert.equal(isTrustedOrigin(getAllowedOrigins()[0]), true);
});

test('protected middleware rejects requests without a session cookie', async () => {
  const response = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  let nextCalled = false;

  await requireAuth({ headers: {} }, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.success, false);
  assert.equal(nextCalled, false);
});

test('unsafe auth endpoints reject requests without a trusted Origin', () => {
  const response = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  let nextCalled = false;

  requireTrustedOrigin({ get: () => undefined }, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 403);
  assert.equal(nextCalled, false);
});

test('auth rate limits reject requests over the configured threshold', async () => {
  const response = {
    statusCode: 0,
    headers: {},
    body: null,
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  let nextCalled = false;
  const limiter = createAuthRateLimiter({
    prefix: 'test',
    limit: 1,
    windowMs: 60_000,
    message: 'Too many requests',
    recordHit: async () => ({ hits: 2, resetAt: new Date(Date.now() + 30_000) })
  });

  await limiter({ ip: '127.0.0.1' }, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 429);
  assert.equal(response.body.message, 'Too many requests');
  assert.ok(Number(response.headers['Retry-After']) > 0);
  assert.ok(Number(response.headers['Retry-After']) <= 30);
  assert.equal(nextCalled, false);
});
