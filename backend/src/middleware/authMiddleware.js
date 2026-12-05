import { prisma } from '../config/db.js';
import {
  getAuthCookieName,
  getCookieValue,
  isTrustedOrigin,
  verifySessionToken
} from '../utils/authSession.js';

export const requireTrustedOrigin = (req, res, next) => {
  const origin = req.get('origin');
  if (!origin || !isTrustedOrigin(origin)) {
    return res.status(403).json({ success: false, message: 'Request origin is not allowed' });
  }
  next();
};

export const requireAuth = async (req, res, next) => {
  const token = getCookieValue(req.headers.cookie, getAuthCookieName());
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const claims = verifySessionToken(token);
    const userId = Number(claims.sub);
    if (!Number.isSafeInteger(userId) || typeof claims.sid !== 'string') {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }

    const session = await prisma.authSession.findUnique({
      where: { id: claims.sid },
      select: { userId: true, expiresAt: true, revokedAt: true }
    });

    if (
      !session ||
      session.userId !== userId ||
      session.revokedAt ||
      session.expiresAt <= new Date()
    ) {
      res.clearCookie(getAuthCookieName(), { path: '/api/auth' });
      return res.status(401).json({ success: false, message: 'Session expired or revoked' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, email: true }
    });
    if (!user) {
      res.clearCookie(getAuthCookieName(), { path: '/api/auth' });
      return res.status(401).json({ success: false, message: 'Session is no longer valid' });
    }

    req.auth = { userId, sessionId: claims.sid };
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.clearCookie(getAuthCookieName(), { path: '/api/auth' });
      return res.status(401).json({ success: false, message: 'Invalid or expired session' });
    }
    next(error);
  }
};
