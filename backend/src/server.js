import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import pushRoutes from './routes/pushRoutes.js';  // ← ADD THIS LINE
import { connectDB, prisma } from './config/db.js';
import {
  getAllowedOrigins,
  getAuthCookieOptions,
  getJwtSecret
} from './utils/authSession.js';

import logger from './utils/logger.js';
import errorHandler from './middleware/errorHandler.js';
import { getSafeRequestPath } from './utils/requestLog.js';

// Load environment variables
dotenv.config();

// ES module __dirname workaround
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingEnvVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}
getJwtSecret();
getAuthCookieOptions();
const allowedOrigins = getAllowedOrigins();
if (
  process.env.FRONTEND_URL &&
  !allowedOrigins.includes(new URL(process.env.FRONTEND_URL).origin)
) {
  throw new Error('FRONTEND_URL origin must be included in CORS_ORIGINS');
}
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error('TRUST_PROXY_HOPS must be a non-negative integer');
}

// Initialize Express app FIRST
const app = express();
app.set('trust proxy', trustProxyHops);

// CORS setup (before Helmet)
const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Set-Cookie'],
  maxAge: 86400,
  optionsSuccessStatus: 204
};
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: 'Origin is not allowed' });
  }
  next();
});
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Security
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: [
        "'self'",
        "http://localhost:5173",
        "ws://localhost:5173",
        "http://localhost:3001",
        "http://192.168.0.102:5173",  // ← ADD FOR MOBILE
        "http://192.168.0.102:3001",  // ← ADD FOR MOBILE
        "https://api.openweathermap.org",
        "https://api.open-meteo.com"
      ],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Parsing
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => { req.rawBody = buf; }
}));
app.use(express.urlencoded({
  extended: true,
  limit: '10mb'
}));

// Compression
app.use(compression());

// Request logging
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${getSafeRequestPath(req)} | Origin: ${req.headers.origin || 'none'}`);
  next();
});

// Response logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const emoji = res.statusCode < 400 ? '✅' : '❌';
    console.log(`${emoji} ${req.method} ${getSafeRequestPath(req)} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Test endpoints
app.get('/api/cors-test', (req, res) => {
  res.json({
    success: true,
    message: 'CORS is working!',
    origin: req.headers.origin || 'none',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/test-login', (req, res) => {
  console.log('🔐 Test login attempt:', req.body);
  res.json({
    success: true,
    message: 'Test login successful!',
    user: {
      id: 999,
      username: 'testuser',
      email: req.body.email || 'test@example.com',
      name: 'Test User'
    }
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'SkyCast Weather API',
    version: '2.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
  });
});

// Main application routes - ORDER MATTERS!
app.use('/api/auth', authRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/push', pushRoutes);  // ← ADD THIS LINE

// Also mount subscribe/unsubscribe at root /api level for compatibility
app.use('/api', pushRoutes);  // ← ADD THIS LINE (allows /api/subscribe to work)

// API documentation
app.get('/api/docs', (req, res) => {
  res.json({
    message: 'SkyCast Weather API Documentation',
    version: '2.0.0',
    endpoints: {
      'GET /health': 'Health check',
      'GET /api/cors-test': 'CORS test endpoint',
      'POST /api/test-login': 'Test login endpoint',
      'POST /api/auth/login': 'User login',
      'POST /api/auth/register': 'User registration',
      'GET /api/auth/me': 'Verify the current cookie-backed session',
      'POST /api/auth/logout': 'Revoke the current session',
      'POST /api/auth/forgot-password': 'Request a password reset email',
      'POST /api/auth/reset-password': 'Set a new password with a reset token',
      'POST /api/auth/verify-reset-token': 'Verify a password reset token',
      'GET /api/weather?lat=...&lon=...': 'Weather and air quality by coordinates',
      'GET /api/weather/current/:city': 'Current weather by city',
      'GET /api/weather/forecast/:city': 'Weather forecast',
      'GET /api/weather/grid': 'Global weather grid',
      'GET /api/weather/by-ip': 'Weather by IP location',
      'GET /api/weather/historical/:city': 'Historical weather data',
      // Push notification endpoints
      'GET /api/push/vapid-public-key': 'Get VAPID public key',
      'POST /api/subscribe': 'Subscribe to push notifications',
      'POST /api/unsubscribe': 'Unsubscribe from push notifications',
      'POST /api/push/send': 'Send notification to specific user',
      'POST /api/push/broadcast': 'Send notification to all users',
      'POST /api/push/weather-alert': 'Send weather alert notification',
      'GET /api/push/subscriptions': 'List all subscriptions (debug)'
    }
  });
});

// 404 handler - MUST be AFTER all routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: getSafeRequestPath(req),
    method: req.method,
    timestamp: new Date().toISOString(),
  });
});

// Global error handler - MUST be LAST
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

let server;

const startServer = async () => {
  await connectDB();
  logger.info('Database connected successfully');
  server = app.listen(PORT, "0.0.0.0", () => {
    console.log('========================================');
    console.log('🚀 SkyCast Backend Server');
    console.log(`📡 Port: ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🎯 Frontend: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
    console.log(`🌐 Listening on: 0.0.0.0:${PORT}`);
    console.log(`🔔 Push notifications: ${process.env.VAPID_PUBLIC ? 'Enabled' : 'Disabled'}`);
    console.log('========================================');
  });
  return server;
};

if (process.env.NODE_ENV !== 'test') {
  startServer().catch(async (error) => {
    logger.error('Server startup failed', { error: error.message });
    await prisma.$disconnect();
    process.exitCode = 1;
  });
}

// Graceful shutdown
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  if (!server) {
    prisma.$disconnect().finally(() => process.exit(0));
    return;
  }
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', err => {
  logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', err => {
  logger.error('Unhandled Rejection', { error: err.message, stack: err.stack });
  gracefulShutdown('UNHANDLED_REJECTION');
});

export default app;