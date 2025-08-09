const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const logger = require('./config/logger');
const { requestLogger, errorLogger } = require('./middleware/logging');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use(requestLogger);

// Routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  logger.info('Root endpoint accessed', { requestId: req.requestId });
  
  res.json({
    success: true,
    message: 'Node.js CloudWatch Agent Test API',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    endpoints: [
      'GET /api/health - Health check',
      'POST /api/users - Create user',
      'GET /api/users - List users with pagination',
      'GET /api/simulate-error/:type - Simulate errors (validation, auth, notfound, server)'
    ],
    requestId: req.requestId,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  logger.warn('Route not found', { 
    requestId: req.requestId,
    method: req.method, 
    url: req.originalUrl,
    userAgent: req.get('User-Agent')
  });
  
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    requestId: req.requestId,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorLogger);

// Start server
app.listen(PORT, () => {
  logger.info('Server started successfully', {
    port: PORT,
    environment: process.env.NODE_ENV,
    logLevel: logger.level,
    nodeVersion: process.version,
    pid: process.pid
  });
  
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Logs will be written to ./logs/ directory`);
  console.log(`🔍 Log level: ${logger.level}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});