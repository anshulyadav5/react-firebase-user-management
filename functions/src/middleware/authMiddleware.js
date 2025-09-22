/**
 * Authentication Middleware
 * Provides authentication and authorization utilities for Firebase Functions
 */

const { HttpsError } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');

const db = getFirestore();

/**
 * Verify user authentication
 */
const requireAuth = (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated');
  }
  return request.auth;
};

/**
 * Verify admin role
 */
const requireAdmin = async (request) => {
  const auth = requireAuth(request);
  
  const userDoc = await db.collection('users').doc(auth.uid).get();
  if (!userDoc.exists) {
    throw new HttpsError('not-found', 'User profile not found');
  }
  
  const userData = userDoc.data();
  if (userData.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin access required');
  }
  
  return { auth, userData };
};

/**
 * Verify user can access resource
 */
const requireOwnershipOrAdmin = async (request, resourceUserId) => {
  const auth = requireAuth(request);
  
  // User can access their own resources
  if (auth.uid === resourceUserId) {
    return { auth, isOwner: true, isAdmin: false };
  }
  
  // Check if user is admin
  const userDoc = await db.collection('users').doc(auth.uid).get();
  if (!userDoc.exists) {
    throw new HttpsError('not-found', 'User profile not found');
  }
  
  const userData = userDoc.data();
  if (userData.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Access denied');
  }
  
  return { auth, userData, isOwner: false, isAdmin: true };
};

/**
 * Rate limiting middleware
 */
const rateLimit = {
  requests: new Map(),
  
  check: (userId, maxRequests = 100, windowMs = 60000) => {
    const now = Date.now();
    const userRequests = rateLimit.requests.get(userId) || [];
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      throw new HttpsError('resource-exhausted', 'Rate limit exceeded');
    }
    
    validRequests.push(now);
    rateLimit.requests.set(userId, validRequests);
    
    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      rateLimit.cleanup();
    }
  },
  
  cleanup: () => {
    const now = Date.now();
    for (const [userId, requests] of rateLimit.requests.entries()) {
      const validRequests = requests.filter(time => now - time < 300000); // 5 minutes
      if (validRequests.length === 0) {
        rateLimit.requests.delete(userId);
      } else {
        rateLimit.requests.set(userId, validRequests);
      }
    }
  }
};

/**
 * Input validation middleware
 */
const validateInput = (data, schema) => {
  const errors = [];
  
  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      continue;
    }
    
    if (value !== undefined && value !== null) {
      if (rules.type && typeof value !== rules.type) {
        errors.push(`${field} must be of type ${rules.type}`);
      }
      
      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters`);
      }
      
      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must be no more than ${rules.maxLength} characters`);
      }
      
      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push(`${field} format is invalid`);
      }
      
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
      }
    }
  }
  
  if (errors.length > 0) {
    throw new HttpsError('invalid-argument', `Validation errors: ${errors.join(', ')}`);
  }
};

/**
 * Logging middleware
 */
const logRequest = (functionName, request) => {
  const userId = request.auth?.uid || 'anonymous';
  const timestamp = new Date().toISOString();
  
  logger.info(`[${timestamp}] ${functionName} called by ${userId}`, {
    functionName,
    userId,
    data: request.data,
    timestamp
  });
};

module.exports = {
  requireAuth,
  requireAdmin,
  requireOwnershipOrAdmin,
  rateLimit,
  validateInput,
  logRequest
};