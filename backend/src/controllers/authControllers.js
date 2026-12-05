import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '../config/db.js';
import {
  getAuthCookieName,
  getAuthCookieOptions,
  getSessionTtlSeconds,
  getCookieValue,
  signSessionToken,
  verifySessionToken
} from '../utils/authSession.js';
import {
  isPasswordResetEmailConfigured,
  sendPasswordResetEmail
} from '../services/passwordResetEmail.js';

// Input sanitization function
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.trim().substring(0, 255);
};

// Enhanced password strength validation
const validatePassword = (password) => {
  if (typeof password !== 'string') return false;
  
  const requirements = {
    minLength: password.length >= 8,
    maxLength: password.length <= 100,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumbers: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    noSpaces: !/\s/.test(password)
  };

  return Object.values(requirements).every(req => req === true);
};

// Email validation
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
};

// Username validation
const validateUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  return usernameRegex.test(username) && username.length >= 3 && username.length <= 30;
};

// Hash password
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Verify password
const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// Register controller
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Input validation
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required'
      });
    }

    // Sanitize inputs
    const sanitizedUsername = sanitizeInput(username);
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Validate inputs
    if (!validateUsername(sanitizedUsername)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-30 characters and can only contain letters, numbers, and underscores'
      });
    }

    if (!validateEmail(sanitizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 8-100 characters with uppercase, lowercase, number, and special character'
      });
    }

    // Check if username or email already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: sanitizedUsername },
          { email: sanitizedEmail }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.username === sanitizedUsername) {
        return res.status(409).json({
          success: false,
          message: 'Username already taken'
        });
      } else {
        return res.status(409).json({
          success: false,
          message: 'User with this email already exists'
        });
      }
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);
    
    const newUser = await prisma.user.create({
      data: {
        username: sanitizedUsername,
        email: sanitizedEmail,
        password: passwordHash,
      },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please log in.',
      user: newUser
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

// Login controller
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const sanitizedEmail = sanitizeInput(email).toLowerCase();
    if (!validateEmail(sanitizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: sanitizedEmail }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const expiresAt = new Date(Date.now() + getSessionTtlSeconds() * 1000);
    const session = await prisma.authSession.create({
      data: { userId: user.id, expiresAt }
    });
    const token = signSessionToken({ userId: user.id, sessionId: session.id });
    res.cookie(getAuthCookieName(), token, {
      ...getAuthCookieOptions(),
      maxAge: getSessionTtlSeconds() * 1000
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: { 
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.username // Use username as display name
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

export const me = (req, res) => res.json({ success: true, user: req.user });

export const logout = async (req, res) => {
  try {
    const token = getCookieValue(req.headers.cookie, getAuthCookieName());
    if (token) {
      try {
        const claims = verifySessionToken(token);
        if (typeof claims.sid === 'string') {
          await prisma.authSession.updateMany({
            where: { id: claims.sid, revokedAt: null },
            data: { revokedAt: new Date() }
          });
        }
      } catch (error) {
        if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') {
          throw error;
        }
      }
    }

    res.clearCookie(getAuthCookieName(), getAuthCookieOptions());
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error.message);
    return res.status(500).json({ success: false, message: 'Logout failed. Please try again.' });
  }
};

// Forgot password controller
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    if (!isPasswordResetEmailConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Password reset is temporarily unavailable. Please try again later.'
      });
    }

    const sanitizedEmail = sanitizeInput(email).toLowerCase();
    if (!validateEmail(sanitizedEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    const user = await prisma.user.findUnique({
      where: { email: sanitizedEmail }
    });

    if (!user) {
      return res.status(202).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    const resetToken = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.resetToken.deleteMany({ where: { userId: user.id, used: false } });
    await prisma.resetToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt
      }
    });

    try {
      await sendPasswordResetEmail(sanitizedEmail, resetToken);
    } catch (error) {
      console.error('Password reset email delivery failed:', error.message);
      await prisma.resetToken.deleteMany({ where: { tokenHash } });
      return res.status(503).json({
        success: false,
        message: 'We could not deliver the reset email. Please verify the email service settings and try again.'
      });
    }

    return res.status(202).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset request'
    });
  }
};

// Reset password controller
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (
      typeof token !== 'string' ||
      token.length < 20 ||
      token.length > 200 ||
      typeof newPassword !== 'string' ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'Token and new password are required'
      });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 8-100 characters with uppercase, lowercase, number, and special character'
      });
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const resetToken = await prisma.resetToken.findFirst({
      where: {
        tokenHash,
        used: false,
        expiresAt: { gt: new Date() }
      }
    });

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    const newPasswordHash = await hashPassword(newPassword);

    const resetApplied = await prisma.$transaction(async (transaction) => {
      const consumed = await transaction.resetToken.updateMany({
        where: {
          id: resetToken.id,
          used: false,
          expiresAt: { gt: new Date() }
        },
        data: { used: true }
      });
      if (consumed.count !== 1) return false;

      await transaction.user.update({
        where: { id: resetToken.userId },
        data: { password: newPasswordHash }
      });
      await transaction.authSession.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      return true;
    });
    if (!resetApplied) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }
    
    res.json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password'
    });
  }
};

// Verify reset token controller
export const verifyResetToken = async (req, res) => {
  try {
    const token = req.params.token || req.body?.token;
    if (typeof token !== 'string' || token.length < 20 || token.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }
    const tokenHash = createHash('sha256').update(token).digest('hex');

    const resetToken = await prisma.resetToken.findFirst({
      where: {
        tokenHash,
        used: false,
        expiresAt: { gt: new Date() }
      }
    });

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    res.json({
      success: true,
      message: 'Token is valid'
    });
  } catch (error) {
    console.error('Token verification error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to verify token'
    });
  }
};