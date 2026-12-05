import jwt from 'jsonwebtoken';

const SESSION_TTL_SECONDS = 60 * 60;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes');
  }
  return secret;
};

export const getAllowedOrigins = () => {
  const configuredOrigins = process.env.CORS_ORIGINS
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins?.length) return configuredOrigins;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CORS_ORIGINS must be configured in production');
  }

  return [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173'
  ];
};

export const getAuthCookieName = () => process.env.AUTH_COOKIE_NAME || 'skycast_session';

export const getAuthCookieOptions = () => {
  const sameSite = (process.env.AUTH_COOKIE_SAME_SITE || 'lax').toLowerCase();
  if (!['strict', 'lax', 'none'].includes(sameSite)) {
    throw new Error('AUTH_COOKIE_SAME_SITE must be strict, lax, or none');
  }
  if (sameSite === 'none' && process.env.NODE_ENV !== 'production') {
    throw new Error('AUTH_COOKIE_SAME_SITE=none requires production HTTPS');
  }

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite,
    path: '/api/auth'
  };
};

export const signSessionToken = ({ userId, sessionId }) => jwt.sign(
  { sid: sessionId },
  getJwtSecret(),
  {
    algorithm: 'HS256',
    subject: String(userId),
    issuer: process.env.JWT_ISSUER || 'skycast-api',
    audience: process.env.JWT_AUDIENCE || 'skycast-web',
    expiresIn: SESSION_TTL_SECONDS
  }
);

export const verifySessionToken = (token) => jwt.verify(token, getJwtSecret(), {
  algorithms: ['HS256'],
  issuer: process.env.JWT_ISSUER || 'skycast-api',
  audience: process.env.JWT_AUDIENCE || 'skycast-web'
});

export const getSessionTtlSeconds = () => SESSION_TTL_SECONDS;

export const getCookieValue = (cookieHeader = '', cookieName = getAuthCookieName()) => {
  const cookie = cookieHeader
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${cookieName}=`));

  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice(cookieName.length + 1));
  } catch {
    return null;
  }
};

export const isTrustedOrigin = (origin) =>
  typeof origin === 'string' && getAllowedOrigins().includes(origin);
