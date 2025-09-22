/**
 * API Routes
 * Provides REST-style endpoints for all backend operations
 */

const { onRequest } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
const { logger } = require('firebase-functions');
const { requireAuth, requireAdmin, logRequest } = require('../middleware/authMiddleware');
const { validateData } = require('../utils/validators');
const { logRequest: logApiRequest, logResponse } = require('../utils/logger');

const db = getFirestore();
const auth = getAuth();

// CORS configuration
const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

/**
 * Handle CORS preflight requests
 */
const handleCors = (req, res, next) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', req.get('Origin') || '*');
  res.set('Access-Control-Allow-Credentials', 'true');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.set('Access-Control-Max-Age', '3600');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }
  
  next();
};

/**
 * Parse authorization header and verify token
 */
const parseAuth = async (req) => {
  const authHeader = req.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  try {
    const decodedToken = await auth.verifyIdToken(token);
    return {
      uid: decodedToken.uid,
      token: decodedToken
    };
  } catch (error) {
    logger.error('Error verifying token:', error);
    return null;
  }
};

/**
 * Create standardized API response
 */
const createResponse = (success, data = null, message = null, statusCode = 200) => {
  return {
    success,
    data,
    message,
    timestamp: new Date().toISOString(),
    statusCode
  };
};

/**
 * Error handler middleware
 */
const handleError = (error, req, res) => {
  logger.error('API Error:', error);
  
  let statusCode = 500;
  let message = 'Internal server error';
  
  if (error.code === 'auth/id-token-expired') {
    statusCode = 401;
    message = 'Token expired';
  } else if (error.code === 'auth/invalid-id-token') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (error.code === 'permission-denied') {
    statusCode = 403;
    message = 'Permission denied';
  } else if (error.code === 'not-found') {
    statusCode = 404;
    message = 'Resource not found';
  } else if (error.code === 'invalid-argument') {
    statusCode = 400;
    message = error.message || 'Invalid request data';
  }
  
  res.status(statusCode).json(createResponse(false, null, message, statusCode));
};

/**
 * Main API handler
 */
exports.api = onRequest({ cors: corsOptions }, async (req, res) => {
  try {
    // Handle CORS
    handleCors(req, res, () => {});
    if (req.method === 'OPTIONS') return;

    // Parse request
    const path = req.path.replace('/api', '').split('/').filter(p => p);
    const method = req.method.toLowerCase();
    const startTime = Date.now();

    // Parse authentication
    const authData = await parseAuth(req);
    
    // Create request object similar to onCall format
    const requestObj = {
      auth: authData,
      data: method === 'get' ? req.query : req.body,
      rawRequest: req
    };

    logApiRequest(`${method.toUpperCase()} /${path.join('/')}`, requestObj);

    let result;

    // Route handling
    if (path[0] === 'auth') {
      result = await handleAuthRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'users') {
      result = await handleUserRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'database') {
      result = await handleDatabaseRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'email') {
      result = await handleEmailRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'analytics') {
      result = await handleAnalyticsRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'notifications') {
      result = await handleNotificationRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'backup') {
      result = await handleBackupRoutes(path.slice(1), method, requestObj);
    } else if (path[0] === 'health') {
      result = await handleHealthCheck();
    } else {
      throw new Error('Route not found');
    }

    const duration = Date.now() - startTime;
    logResponse(`${method.toUpperCase()} /${path.join('/')}`, result, duration);

    res.status(200).json(createResponse(true, result.data || result, result.message));

  } catch (error) {
    handleError(error, req, res);
  }
});

/**
 * Authentication routes
 */
const handleAuthRoutes = async (path, method, request) => {
  const authFunctions = require('../auth/authFunctions');
  
  switch (`${method}:${path[0]}`) {
    case 'post:profile':
      return await authFunctions.createUserProfile.handler(request);
    case 'put:profile':
      return await authFunctions.updateUserProfile.handler(request);
    case 'delete:profile':
      return await authFunctions.deleteUserAccount.handler(request);
    case 'post:login':
      return await authFunctions.trackUserLogin.handler(request);
    default:
      throw new Error('Auth route not found');
  }
};

/**
 * User management routes
 */
const handleUserRoutes = async (path, method, request) => {
  const userFunctions = require('../users/userFunctions');
  
  switch (`${method}:${path[0]}`) {
    case 'get:profile':
      if (path[1]) {
        request.data = { ...request.data, userId: path[1] };
      }
      return await userFunctions.getUserById.handler(request);
    case 'get:all':
      return await userFunctions.getAllUsers.handler(request);
    case 'put:update':
      if (path[1]) {
        request.data = { ...request.data, userId: path[1] };
      }
      return await userFunctions.updateUser.handler(request);
    case 'delete:delete':
      if (path[1]) {
        request.data = { ...request.data, userId: path[1] };
      }
      return await userFunctions.deleteUser.handler(request);
    case 'get:search':
      return await userFunctions.searchUsers.handler(request);
    default:
      throw new Error('User route not found');
  }
};

/**
 * Database routes
 */
const handleDatabaseRoutes = async (path, method, request) => {
  const dbFunctions = require('../database/databaseFunctions');
  
  switch (`${method}:${path[0]}`) {
    case 'post:create':
      return await dbFunctions.createDocument.handler(request);
    case 'get:get':
      if (path[1] && path[2]) {
        request.data = { 
          ...request.data, 
          collection: path[1], 
          documentId: path[2] 
        };
      }
      return await dbFunctions.getDocument.handler(request);
    case 'put:update':
      if (path[1] && path[2]) {
        request.data = { 
          ...request.data, 
          collection: path[1], 
          documentId: path[2] 
        };
      }
      return await dbFunctions.updateDocument.handler(request);
    case 'delete:delete':
      if (path[1] && path[2]) {
        request.data = { 
          ...request.data, 
          collection: path[1], 
          documentId: path[2] 
        };
      }
      return await dbFunctions.deleteDocument.handler(request);
    case 'get:query':
      if (path[1]) {
        request.data = { ...request.data, collection: path[1] };
      }
      return await dbFunctions.queryDocuments.handler(request);
    case 'post:batch':
      return await dbFunctions.batchOperations.handler(request);
    default:
      throw new Error('Database route not found');
  }
};

/**
 * Email routes
 */
const handleEmailRoutes = async (path, method, request) => {
  const emailFunctions = require('../services/emailService');
  
  switch (`${method}:${path[0]}`) {
    case 'post:send':
      return await emailFunctions.sendEmail.handler(request);
    case 'post:bulk':
      return await emailFunctions.sendBulkEmail.handler(request);
    case 'get:templates':
      return await emailFunctions.getEmailTemplates.handler(request);
    case 'get:history':
      return await emailFunctions.getEmailHistory.handler(request);
    default:
      throw new Error('Email route not found');
  }
};

/**
 * Analytics routes
 */
const handleAnalyticsRoutes = async (path, method, request) => {
  const analyticsFunctions = require('../services/analyticsService');
  
  switch (`${method}:${path[0]}`) {
    case 'post:track':
      return await analyticsFunctions.trackActivity.handler(request);
    case 'get:user':
      return await analyticsFunctions.getUserAnalytics.handler(request);
    case 'get:system':
      return await analyticsFunctions.getSystemMetrics.handler(request);
    case 'post:report':
      return await analyticsFunctions.generateReport.handler(request);
    case 'get:popular':
      return await analyticsFunctions.getPopularContent.handler(request);
    default:
      throw new Error('Analytics route not found');
  }
};

/**
 * Notification routes
 */
const handleNotificationRoutes = async (path, method, request) => {
  const notificationFunctions = require('../services/notificationService');
  
  switch (`${method}:${path[0]}`) {
    case 'post:send':
      return await notificationFunctions.sendNotification.handler(request);
    case 'get:user':
      return await notificationFunctions.getUserNotifications.handler(request);
    case 'put:read':
      if (path[1]) {
        request.data = { ...request.data, notificationId: path[1] };
      }
      return await notificationFunctions.markNotificationRead.handler(request);
    case 'put:preferences':
      return await notificationFunctions.updateNotificationPreferences.handler(request);
    case 'post:subscribe':
      return await notificationFunctions.subscribeToTopic.handler(request);
    case 'post:unsubscribe':
      return await notificationFunctions.unsubscribeFromTopic.handler(request);
    case 'put:token':
      return await notificationFunctions.updateFCMToken.handler(request);
    case 'get:stats':
      return await notificationFunctions.getNotificationStats.handler(request);
    default:
      throw new Error('Notification route not found');
  }
};

/**
 * Backup routes
 */
const handleBackupRoutes = async (path, method, request) => {
  const backupFunctions = require('../utils/backupService');
  
  switch (`${method}:${path[0]}`) {
    case 'post:create':
      return await backupFunctions.createBackup.handler(request);
    case 'post:restore':
      return await backupFunctions.restoreBackup.handler(request);
    case 'get:list':
      return await backupFunctions.listBackups.handler(request);
    case 'delete:delete':
      if (path[1]) {
        request.data = { ...request.data, backupId: path[1] };
      }
      return await backupFunctions.deleteBackup.handler(request);
    case 'post:maintenance':
      return await backupFunctions.performMaintenance.handler(request);
    default:
      throw new Error('Backup route not found');
  }
};

/**
 * Health check endpoint
 */
const handleHealthCheck = async () => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      firestore: 'healthy',
      auth: 'healthy',
      functions: 'healthy'
    }
  };

  try {
    // Test Firestore connection
    await db.collection('health').doc('test').get();
    
    // Test Auth service
    await auth.listUsers(1);
    
  } catch (error) {
    health.status = 'unhealthy';
    health.error = error.message;
    logger.error('Health check failed:', error);
  }

  return health;
};

module.exports = exports;