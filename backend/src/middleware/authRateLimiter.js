import { createHash } from 'node:crypto';
import { prisma } from '../config/db.js';

const hashRateLimitKey = (prefix, ip) =>
  `${prefix}:${createHash('sha256').update(ip || 'unknown').digest('hex')}`;

const recordDatabaseHit = async (key, windowMs) => {
  const resetAt = new Date(Date.now() + windowMs);
  const [entry] = await prisma.$queryRaw`
    INSERT INTO "AuthRateLimit" ("key", "hits", "resetAt", "updatedAt")
    VALUES (${key}, 1, ${resetAt}, NOW())
    ON CONFLICT ("key") DO UPDATE SET
      "hits" = CASE
        WHEN "AuthRateLimit"."resetAt" <= NOW() THEN 1
        ELSE "AuthRateLimit"."hits" + 1
      END,
      "resetAt" = CASE
        WHEN "AuthRateLimit"."resetAt" <= NOW() THEN ${resetAt}
        ELSE "AuthRateLimit"."resetAt"
      END,
      "updatedAt" = NOW()
    RETURNING "hits", "resetAt"
  `;

  if (entry.hits === 1) {
    await prisma.authRateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  }
  return entry;
};

export const createAuthRateLimiter = ({
  prefix,
  limit,
  windowMs,
  message,
  recordHit = recordDatabaseHit
}) =>
  async (req, res, next) => {
    try {
      const key = hashRateLimitKey(prefix, req.ip);
      const entry = await recordHit(key, windowMs);

      if (entry.hits > limit) {
        res.set('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt.getTime() - Date.now()) / 1000))));
        return res.status(429).json({ success: false, message });
      }

      next();
    } catch (error) {
      next(error);
    }
  };

export const loginRateLimiter = createAuthRateLimiter({
  prefix: 'login',
  limit: 10,
  windowMs: 15 * 60 * 1000,
  message: 'Too many login attempts. Please try again later.'
});

export const passwordResetRateLimiter = createAuthRateLimiter({
  prefix: 'password-reset',
  limit: 5,
  windowMs: 60 * 60 * 1000,
  message: 'Too many password reset requests. Please try again later.'
});
