/**
 * Validation Utilities
 * Provides comprehensive validation schemas and utilities
 */

const { HttpsError } = require('firebase-functions/v2/https');

/**
 * Common validation patterns
 */
const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s\-\(\)]+$/,
  url: /^https?:\/\/.+/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
  username: /^[a-zA-Z0-9_-]{3,20}$/,
  strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
};

/**
 * User validation schemas
 */
const USER_SCHEMAS = {
  create: {
    email: { required: true, type: 'string', pattern: PATTERNS.email },
    displayName: { required: false, type: 'string', minLength: 2, maxLength: 50 },
    photoURL: { required: false, type: 'string', pattern: PATTERNS.url },
    role: { required: false, type: 'string', enum: ['user', 'admin', 'moderator'] }
  },
  
  update: {
    displayName: { required: false, type: 'string', minLength: 2, maxLength: 50 },
    photoURL: { required: false, type: 'string', pattern: PATTERNS.url },
    phoneNumber: { required: false, type: 'string', pattern: PATTERNS.phone },
    bio: { required: false, type: 'string', maxLength: 500 }
  },
  
  search: {
    query: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    limit: { required: false, type: 'number', min: 1, max: 100 },
    page: { required: false, type: 'number', min: 1 }
  }
};

/**
 * Database operation schemas
 */
const DATABASE_SCHEMAS = {
  create: {
    collection: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    data: { required: true, type: 'object' },
    docId: { required: false, type: 'string', minLength: 1, maxLength: 100 }
  },
  
  get: {
    collection: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    docId: { required: true, type: 'string', minLength: 1, maxLength: 100 }
  },
  
  update: {
    collection: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    docId: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    data: { required: true, type: 'object' }
  },
  
  query: {
    collection: { required: true, type: 'string', minLength: 1, maxLength: 100 },
    where: { required: false, type: 'object' },
    orderBy: { required: false, type: 'string' },
    limit: { required: false, type: 'number', min: 1, max: 1000 },
    page: { required: false, type: 'number', min: 1 }
  }
};

/**
 * Email validation schema
 */
const EMAIL_SCHEMAS = {
  send: {
    to: { required: true, type: 'string', pattern: PATTERNS.email },
    subject: { required: true, type: 'string', minLength: 1, maxLength: 200 },
    body: { required: true, type: 'string', minLength: 1, maxLength: 10000 },
    template: { required: false, type: 'string' },
    variables: { required: false, type: 'object' }
  }
};

/**
 * Advanced validation function
 */
const validateData = (data, schema, options = {}) => {
  const errors = [];
  const { strict = false, allowExtra = true } = options;
  
  // Check for required fields
  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      continue;
    }
    
    if (value !== undefined && value !== null && value !== '') {
      // Type validation
      if (rules.type) {
        const actualType = Array.isArray(value) ? 'array' : typeof value;
        if (actualType !== rules.type) {
          errors.push(`${field} must be of type ${rules.type}, got ${actualType}`);
          continue;
        }
      }
      
      // String validations
      if (rules.type === 'string' && typeof value === 'string') {
        if (rules.minLength && value.length < rules.minLength) {
          errors.push(`${field} must be at least ${rules.minLength} characters`);
        }
        
        if (rules.maxLength && value.length > rules.maxLength) {
          errors.push(`${field} must be no more than ${rules.maxLength} characters`);
        }
        
        if (rules.pattern && !rules.pattern.test(value)) {
          errors.push(`${field} format is invalid`);
        }
      }
      
      // Number validations
      if (rules.type === 'number' && typeof value === 'number') {
        if (rules.min !== undefined && value < rules.min) {
          errors.push(`${field} must be at least ${rules.min}`);
        }
        
        if (rules.max !== undefined && value > rules.max) {
          errors.push(`${field} must be no more than ${rules.max}`);
        }
      }
      
      // Array validations
      if (rules.type === 'array' && Array.isArray(value)) {
        if (rules.minItems && value.length < rules.minItems) {
          errors.push(`${field} must have at least ${rules.minItems} items`);
        }
        
        if (rules.maxItems && value.length > rules.maxItems) {
          errors.push(`${field} must have no more than ${rules.maxItems} items`);
        }
      }
      
      // Enum validation
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
      }
      
      // Custom validation
      if (rules.validate && typeof rules.validate === 'function') {
        const customError = rules.validate(value);
        if (customError) {
          errors.push(`${field}: ${customError}`);
        }
      }
    }
  }
  
  // Check for extra fields in strict mode
  if (strict && !allowExtra) {
    const allowedFields = Object.keys(schema);
    const extraFields = Object.keys(data).filter(field => !allowedFields.includes(field));
    if (extraFields.length > 0) {
      errors.push(`Extra fields not allowed: ${extraFields.join(', ')}`);
    }
  }
  
  if (errors.length > 0) {
    throw new HttpsError('invalid-argument', `Validation errors: ${errors.join('; ')}`);
  }
  
  return true;
};

/**
 * Sanitize data by removing dangerous content
 */
const sanitizeData = (data) => {
  if (typeof data === 'string') {
    return data
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  }
  
  if (Array.isArray(data)) {
    return data.map(sanitizeData);
  }
  
  if (data && typeof data === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeData(value);
    }
    return sanitized;
  }
  
  return data;
};

/**
 * Validate and sanitize combined
 */
const validateAndSanitize = (data, schema, options = {}) => {
  const sanitized = sanitizeData(data);
  validateData(sanitized, schema, options);
  return sanitized;
};

module.exports = {
  PATTERNS,
  USER_SCHEMAS,
  DATABASE_SCHEMAS,
  EMAIL_SCHEMAS,
  validateData,
  sanitizeData,
  validateAndSanitize
};