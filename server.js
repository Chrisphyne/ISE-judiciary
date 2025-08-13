import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

// Import actual modules instead of mocks
import logger from './src/utils/logger.js';
import { initializeDatabase } from './src/database/connection.js';
import { createCaseTables } from './src/database/schema.js';
import { initializeCaseData } from './src/database/csvParser.js';
import errorHandler from './src/middleware/errorHandler.js';
import authMiddleware from './src/middleware/auth.js';
import authRoutes from './src/routes/auth.js';
import userRoutes from './src/routes/users.js';
import caseRoutes from './src/routes/cases.js';
import courtRoutes from './src/routes/courts.js';
import iprsRoutes from './src/routes/iprs.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database and case data with actual functions
const initializeApp = async () => {
  try {
    await initializeDatabase();
    await createCaseTables();
    await initializeCaseData();
    logger.info('Application initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize application:', error);
    process.exit(1);
  }
};

// Initialize the application
initializeApp();

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Configure CORS for both development and production
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://192.168.1.56:5173',
      process.env.FRONTEND_URL,
      process.env.PRODUCTION_FRONTEND_URL
    ].filter(Boolean);

    // In production, also allow any subdomain of your GCP domain
    if (process.env.NODE_ENV === 'production') {
      // Allow any GCP domain patterns
      const gcpPatterns = [
        /^https:\/\/.*\.googleapis\.com$/,
        /^https:\/\/.*\.googleusercontent\.com$/,
        /^https:\/\/.*\.appspot\.com$/,
        /^https:\/\/.*\.cloudfunctions\.net$/,
        /^https:\/\/.*\.run\.app$/
      ];
      
      // Check if origin matches any GCP pattern
      const isGcpDomain = gcpPatterns.some(pattern => pattern.test(origin));
      if (isGcpDomain) {
        return callback(null, true);
      }
    }
    
    // Check against explicitly allowed origins
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      logger.warn(`CORS: Origin ${origin} not allowed`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with'],
  optionsSuccessStatus: 200 // For legacy browser support
};

app.use(cors(corsOptions));

// Handle OPTIONS preflight requests
app.options('*', cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // limit each IP to 500 requests per windowMs (increased for development)
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version 
  });
});

// API routes with actual imported modules
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/cases', authMiddleware, caseRoutes);
app.use('/api/courts', authMiddleware, courtRoutes);
app.use('/api/iprs', iprsRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Try to start the server with error handling for port conflicts
const startServer = (port) => {
  const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
  const server = app.listen(port, host, () => {
    logger.info(`Judicial Management System API running on ${host}:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      logger.warn(`Port ${port} is already in use, trying port ${port + 1}`);
      startServer(port + 1);
    } else {
      logger.error('Server error:', error);
    }
  });
};

startServer(PORT);

export default app;
