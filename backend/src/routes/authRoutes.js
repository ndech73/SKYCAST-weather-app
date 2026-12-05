import express from 'express';
import { 
  register, 
  login, 
  me,
  logout,
  forgotPassword, 
  resetPassword,
  verifyResetToken 
} from '../controllers/authControllers.js';
import { requireAuth, requireTrustedOrigin } from '../middleware/authMiddleware.js';
import {
  loginRateLimiter,
  passwordResetRateLimiter
} from '../middleware/authRateLimiter.js';

const router = express.Router();

// Auth routes
router.post('/register', requireTrustedOrigin, register);
router.post('/login', requireTrustedOrigin, loginRateLimiter, login);
router.get('/me', requireAuth, me);
router.post('/logout', requireTrustedOrigin, logout);
router.post('/forgot-password', requireTrustedOrigin, passwordResetRateLimiter, forgotPassword);
router.post('/reset-password', requireTrustedOrigin, passwordResetRateLimiter, resetPassword);
router.post('/verify-reset-token', requireTrustedOrigin, passwordResetRateLimiter, verifyResetToken);
router.get('/verify-reset-token/:token', passwordResetRateLimiter, verifyResetToken);

export default router;