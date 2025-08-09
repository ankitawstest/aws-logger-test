const express = require('express');
const logger = require('../config/logger');
const router = express.Router();

// Test endpoint 1: Simple health check
router.get('/health', (req, res) => {
  logger.info('Health check requested', { requestId: req.requestId });
  
  const healthData = {
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    memory: process.memoryUsage(),
    version: process.version,
    requestId: req.requestId
  };
  
  logger.info('Health check completed', { 
    requestId: req.requestId,
    uptime: healthData.uptime,
    memoryUsage: healthData.memory.used
  });
  
  res.json(healthData);
});

// Test endpoint 2: User operations with different log levels
router.post('/users', (req, res) => {
  const { name, email, age } = req.body;
  
  logger.info('User creation attempt', { 
    requestId: req.requestId,
    name: name ? 'provided' : 'missing',
    email: email ? 'provided' : 'missing',
    age: age || 'not provided'
  });
  
  try {
    // Input validation
    const errors = [];
    if (!name) errors.push('name is required');
    if (!email) errors.push('email is required');
    if (email && !email.includes('@')) errors.push('invalid email format');
    if (age && (age < 0 || age > 150)) errors.push('invalid age');
    
    if (errors.length > 0) {
      logger.warn('User creation failed - validation errors', { 
        requestId: req.requestId,
        errors,
        inputData: { name: !!name, email: !!email, age }
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
        requestId: req.requestId,
        timestamp: new Date().toISOString()
      });
    }
    
    // Simulate user creation
    const user = {
      id: Math.floor(Math.random() * 10000),
      name,
      email,
      age: age || null,
      createdAt: new Date().toISOString()
    };
    
    logger.info('User created successfully', { 
      requestId: req.requestId,
      userId: user.id, 
      name: user.name, 
      email: user.email,
      processingTime: '15ms' // simulate
    });
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user,
      requestId: req.requestId,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Unexpected error during user creation', {
      requestId: req.requestId,
      error: error.message,
      stack: error.stack,
      inputData: { name, email, age }
    });
    
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      requestId: req.requestId,
      timestamp: new Date().toISOString()
    });
  }
});

// Test endpoint 3: Get users with query parameters
router.get('/users', (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  
  logger.info('Users list requested', {
    requestId: req.requestId,
    page: parseInt(page),
    limit: parseInt(limit),
    search: search || null
  });
  
  // Simulate database query
  const mockUsers = Array.from({ length: parseInt(limit) }, (_, i) => ({
    id: i + 1 + (page - 1) * limit,
    name: `User ${i + 1 + (page - 1) * limit}`,
    email: `user${i + 1 + (page - 1) * limit}@example.com`,
    createdAt: new Date().toISOString()
  }));
  
  const filteredUsers = search 
    ? mockUsers.filter(user => user.name.toLowerCase().includes(search.toLowerCase()))
    : mockUsers;
  
  logger.info('Users list retrieved', {
    requestId: req.requestId,
    totalReturned: filteredUsers.length,
    page: parseInt(page),
    limit: parseInt(limit),
    filtered: !!search
  });
  
  res.json({
    success: true,
    data: filteredUsers,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: filteredUsers.length
    },
    requestId: req.requestId,
    timestamp: new Date().toISOString()
  });
});

// Test endpoint 4: Simulate different error types
router.get('/simulate-error/:type', (req, res) => {
  const { type } = req.params;
  
  logger.warn('Error simulation requested', { 
    requestId: req.requestId,
    errorType: type 
  });
  
  switch (type) {
    case 'validation':
      const validationError = new Error('Invalid input parameters');
      validationError.status = 400;
      throw validationError;
      
    case 'auth':
      const authError = new Error('Authentication failed');
      authError.status = 401;
      throw authError;
      
    case 'notfound':
      const notFoundError = new Error('Resource not found');
      notFoundError.status = 404;
      throw notFoundError;
      
    case 'server':
    default:
      throw new Error('Internal server error simulation');
  }
});

module.exports = router;