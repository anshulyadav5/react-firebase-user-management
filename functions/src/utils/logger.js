/**
 * Logger Utility
 * Provides structured logging, error tracking, and performance monitoring
 */

const { logger } = require('firebase-functions');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const db = getFirestore();

// Log levels
const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
};

// Log categories
const LOG_CATEGORIES = {
  AUTH: 'auth',
  DATABASE: 'database',
  API: 'api',
  SECURITY: 'security',
  PERFORMANCE: 'performance',
  SYSTEM: 'system',
  USER_ACTION: 'user_action',
  EMAIL: 'email',
  NOTIFICATION: 'notification'
};

class Logger {
  constructor() {
    this.context = {};
    this.performanceTimers = new Map();
  }

  /**
   * Set context for all subsequent logs
   */
  setContext(context) {
    this.context = { ...this.context, ...context };
    return this;
  }

  /**
   * Clear context
   */
  clearContext() {
    this.context = {};
    return this;
  }

  /**
   * Create a structured log entry
   */
  createLogEntry(level, message, data = {}, category = LOG_CATEGORIES.SYSTEM) {
    return {
      level,
      message,
      category,
      data,
      context: this.context,
      timestamp: new Date(),
      environment: process.env.NODE_ENV || 'development'
    };
  }

  /**
   * Log info message
   */
  info(message, data = {}, category = LOG_CATEGORIES.SYSTEM) {
    const logEntry = this.createLogEntry(LOG_LEVELS.INFO, message, data, category);
    logger.info(message, logEntry);
    this.persistLog(logEntry);
    return this;
  }

  /**
   * Log warning message
   */
  warn(message, data = {}, category = LOG_CATEGORIES.SYSTEM) {
    const logEntry = this.createLogEntry(LOG_LEVELS.WARN, message, data, category);
    logger.warn(message, logEntry);
    this.persistLog(logEntry);
    return this;
  }

  /**
   * Log error message
   */
  error(message, error = null, data = {}, category = LOG_CATEGORIES.SYSTEM) {
    const errorData = {
      ...data,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: error.code
      } : null
    };

    const logEntry = this.createLogEntry(LOG_LEVELS.ERROR, message, errorData, category);
    logger.error(message, logEntry);
    this.persistLog(logEntry);
    
    // Send error to error tracking service if configured
    this.trackError(logEntry);
    
    return this;
  }

  /**
   * Log debug message (only in development)
   */
  debug(message, data = {}, category = LOG_CATEGORIES.SYSTEM) {
    if (process.env.NODE_ENV === 'development') {
      const logEntry = this.createLogEntry(LOG_LEVELS.DEBUG, message, data, category);
      logger.debug(message, logEntry);
    }
    return this;
  }

  /**
   * Log API request
   */
  logRequest(functionName, request, additionalData = {}) {
    const requestData = {
      functionName,
      userId: request.auth?.uid,
      userEmail: request.auth?.token?.email,
      requestData: this.sanitizeRequestData(request.data),
      userAgent: request.rawRequest?.headers?.['user-agent'],
      ip: request.rawRequest?.ip,
      ...additionalData
    };

    this.info(`API Request: ${functionName}`, requestData, LOG_CATEGORIES.API);
    return this;
  }

  /**
   * Log API response
   */
  logResponse(functionName, response, duration = null, additionalData = {}) {
    const responseData = {
      functionName,
      success: response.success || false,
      duration: duration ? `${duration}ms` : null,
      responseSize: JSON.stringify(response).length,
      ...additionalData
    };

    this.info(`API Response: ${functionName}`, responseData, LOG_CATEGORIES.API);
    return this;
  }

  /**
   * Log user action
   */
  logUserAction(userId, action, details = {}) {
    const actionData = {
      userId,
      action,
      details,
      timestamp: new Date()
    };

    this.info(`User Action: ${action}`, actionData, LOG_CATEGORIES.USER_ACTION);
    
    // Also track in analytics
    this.trackUserActivity(userId, action, details);
    
    return this;
  }

  /**
   * Log security event
   */
  logSecurityEvent(event, severity = 'medium', details = {}) {
    const securityData = {
      event,
      severity,
      details,
      timestamp: new Date()
    };

    const logLevel = severity === 'high' ? LOG_LEVELS.ERROR : 
                    severity === 'medium' ? LOG_LEVELS.WARN : LOG_LEVELS.INFO;

    this[logLevel.toLowerCase()](`Security Event: ${event}`, securityData, LOG_CATEGORIES.SECURITY);
    
    // Store security events separately for monitoring
    this.persistSecurityEvent(securityData);
    
    return this;
  }

  /**
   * Start performance timer
   */
  startTimer(name) {
    this.performanceTimers.set(name, Date.now());
    return this;
  }

  /**
   * End performance timer and log
   */
  endTimer(name, additionalData = {}) {
    const startTime = this.performanceTimers.get(name);
    if (startTime) {
      const duration = Date.now() - startTime;
      this.performanceTimers.delete(name);
      
      const performanceData = {
        operation: name,
        duration: `${duration}ms`,
        ...additionalData
      };

      this.info(`Performance: ${name}`, performanceData, LOG_CATEGORIES.PERFORMANCE);
      
      // Store performance metrics
      this.persistPerformanceMetric(name, duration, additionalData);
      
      return duration;
    }
    return null;
  }

  /**
   * Log database operation
   */
  logDatabaseOperation(operation, collection, documentId = null, data = {}) {
    const dbData = {
      operation,
      collection,
      documentId,
      ...data
    };

    this.info(`Database: ${operation} on ${collection}`, dbData, LOG_CATEGORIES.DATABASE);
    return this;
  }

  /**
   * Log authentication event
   */
  logAuthEvent(event, userId = null, details = {}) {
    const authData = {
      event,
      userId,
      details,
      timestamp: new Date()
    };

    this.info(`Auth: ${event}`, authData, LOG_CATEGORIES.AUTH);
    return this;
  }

  /**
   * Log email event
   */
  logEmailEvent(event, recipient, details = {}) {
    const emailData = {
      event,
      recipient: this.sanitizeEmail(recipient),
      details,
      timestamp: new Date()
    };

    this.info(`Email: ${event}`, emailData, LOG_CATEGORIES.EMAIL);
    return this;
  }

  /**
   * Sanitize request data (remove sensitive information)
   */
  sanitizeRequestData(data) {
    if (!data || typeof data !== 'object') return data;

    const sensitiveFields = ['password', 'token', 'secret', 'key', 'apiKey', 'privateKey'];
    const sanitized = { ...data };

    const sanitizeObject = (obj) => {
      for (const key in obj) {
        if (sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
          obj[key] = '[REDACTED]';
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitizeObject(obj[key]);
        }
      }
    };

    sanitizeObject(sanitized);
    return sanitized;
  }

  /**
   * Sanitize email for logging
   */
  sanitizeEmail(email) {
    if (!email || typeof email !== 'string') return email;
    
    const [localPart, domain] = email.split('@');
    if (!domain) return email;
    
    const sanitizedLocal = localPart.length > 2 
      ? localPart.substring(0, 2) + '*'.repeat(localPart.length - 2)
      : localPart;
    
    return `${sanitizedLocal}@${domain}`;
  }

  /**
   * Persist log to Firestore (async, non-blocking)
   */
  async persistLog(logEntry) {
    try {
      // Only persist important logs to avoid storage costs
      if (logEntry.level === LOG_LEVELS.ERROR || 
          logEntry.category === LOG_CATEGORIES.SECURITY ||
          logEntry.category === LOG_CATEGORIES.AUTH) {
        
        await db.collection('logs').add({
          ...logEntry,
          date: logEntry.timestamp.toISOString().split('T')[0], // For querying
          hour: logEntry.timestamp.getHours()
        });
      }
    } catch (error) {
      // Don't throw errors from logging to avoid infinite loops
      logger.error('Failed to persist log:', error);
    }
  }

  /**
   * Track error for monitoring
   */
  async trackError(logEntry) {
    try {
      await db.collection('error_tracking').add({
        message: logEntry.message,
        error: logEntry.data.error,
        category: logEntry.category,
        context: logEntry.context,
        timestamp: FieldValue.serverTimestamp(),
        date: logEntry.timestamp.toISOString().split('T')[0],
        resolved: false
      });
    } catch (error) {
      logger.error('Failed to track error:', error);
    }
  }

  /**
   * Persist security event
   */
  async persistSecurityEvent(securityData) {
    try {
      await db.collection('security_events').add({
        ...securityData,
        date: securityData.timestamp.toISOString().split('T')[0],
        investigated: false,
        createdAt: FieldValue.serverTimestamp()
      });
    } catch (error) {
      logger.error('Failed to persist security event:', error);
    }
  }

  /**
   * Persist performance metric
   */
  async persistPerformanceMetric(operation, duration, additionalData) {
    try {
      await db.collection('performance_metrics').add({
        operation,
        duration,
        ...additionalData,
        timestamp: FieldValue.serverTimestamp(),
        date: new Date().toISOString().split('T')[0],
        hour: new Date().getHours()
      });
    } catch (error) {
      logger.error('Failed to persist performance metric:', error);
    }
  }

  /**
   * Track user activity for analytics
   */
  async trackUserActivity(userId, action, details) {
    try {
      await db.collection('user_activities').add({
        userId,
        action,
        details,
        timestamp: FieldValue.serverTimestamp(),
        date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      logger.error('Failed to track user activity:', error);
    }
  }

  /**
   * Create a child logger with additional context
   */
  child(context) {
    const childLogger = new Logger();
    childLogger.context = { ...this.context, ...context };
    return childLogger;
  }

  /**
   * Measure function execution time
   */
  async measureAsync(name, asyncFunction, additionalData = {}) {
    this.startTimer(name);
    try {
      const result = await asyncFunction();
      this.endTimer(name, { ...additionalData, success: true });
      return result;
    } catch (error) {
      this.endTimer(name, { ...additionalData, success: false, error: error.message });
      throw error;
    }
  }

  /**
   * Measure synchronous function execution time
   */
  measure(name, syncFunction, additionalData = {}) {
    this.startTimer(name);
    try {
      const result = syncFunction();
      this.endTimer(name, { ...additionalData, success: true });
      return result;
    } catch (error) {
      this.endTimer(name, { ...additionalData, success: false, error: error.message });
      throw error;
    }
  }
}

// Create singleton instance
const appLogger = new Logger();

// Export both the class and singleton instance
module.exports = {
  Logger,
  logger: appLogger,
  LOG_LEVELS,
  LOG_CATEGORIES,
  
  // Convenience functions
  info: (message, data, category) => appLogger.info(message, data, category),
  warn: (message, data, category) => appLogger.warn(message, data, category),
  error: (message, error, data, category) => appLogger.error(message, error, data, category),
  debug: (message, data, category) => appLogger.debug(message, data, category),
  
  logRequest: (functionName, request, additionalData) => 
    appLogger.logRequest(functionName, request, additionalData),
  logResponse: (functionName, response, duration, additionalData) => 
    appLogger.logResponse(functionName, response, duration, additionalData),
  logUserAction: (userId, action, details) => 
    appLogger.logUserAction(userId, action, details),
  logSecurityEvent: (event, severity, details) => 
    appLogger.logSecurityEvent(event, severity, details),
  logDatabaseOperation: (operation, collection, documentId, data) => 
    appLogger.logDatabaseOperation(operation, collection, documentId, data),
  logAuthEvent: (event, userId, details) => 
    appLogger.logAuthEvent(event, userId, details),
  logEmailEvent: (event, recipient, details) => 
    appLogger.logEmailEvent(event, recipient, details),
    
  startTimer: (name) => appLogger.startTimer(name),
  endTimer: (name, additionalData) => appLogger.endTimer(name, additionalData),
  measureAsync: (name, asyncFunction, additionalData) => 
    appLogger.measureAsync(name, asyncFunction, additionalData),
  measure: (name, syncFunction, additionalData) => 
    appLogger.measure(name, syncFunction, additionalData),
    
  setContext: (context) => appLogger.setContext(context),
  clearContext: () => appLogger.clearContext(),
  child: (context) => appLogger.child(context)
};