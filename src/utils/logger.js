/**
 * Logger utility that respects environment variables for log levels
 * Provides controlled logging based on environment configuration
 * Supports both console and database logging
 */

import { DatabaseService } from '../services/databaseService.js';

// Log levels in order of severity
const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
};

// Get current log level from environment
const getCurrentLogLevel = () => {
  const envLogLevel = import.meta.env.VITE_LOG_LEVEL?.toUpperCase() || 'ERROR';
  return LOG_LEVELS[envLogLevel] !== undefined ? LOG_LEVELS[envLogLevel] : LOG_LEVELS.ERROR;
};

// Check if specific log types are enabled
const isConsoleLogsEnabled = () => {
  return import.meta.env.VITE_ENABLE_CONSOLE_LOGS === 'true';
};

const isErrorLogsEnabled = () => {
  return import.meta.env.VITE_ENABLE_ERROR_LOGS !== 'false'; // Default to true
};

const isDebugLogsEnabled = () => {
  return import.meta.env.VITE_ENABLE_DEBUG_LOGS === 'true';
};

const isDatabaseLogsEnabled = () => {
  return import.meta.env.VITE_ENABLE_DATABASE_LOGS === 'true';
};

// Logger class
class Logger {
  constructor() {
    this.currentLevel = getCurrentLogLevel();
    this.isDevelopment = import.meta.env.DEV;
    this.sessionId = this.generateSessionId();
    this.userId = null; // Will be set when user logs in
  }

  /**
   * Generate a unique session ID for tracking logs
   * @returns {string} - Unique session identifier
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Set the current user ID for logging context
   * @param {string} userId - Current user ID
   */
  setUserId(userId) {
    this.userId = userId;
  }

  /**
   * Clear the current user ID (on logout)
   */
  clearUserId() {
    this.userId = null;
  }

  /**
   * Check if a log level should be output
   * @param {number} level - Log level to check
   * @returns {boolean} - Whether to output the log
   */
  shouldLog(level) {
    return level >= this.currentLevel;
  }

  /**
   * Format log message with timestamp and level
   * @param {string} level - Log level name
   * @param {string} message - Log message
   * @returns {string} - Formatted message
   */
  formatMessage(level, message) {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}`;
  }

  /**
   * Save log to database if enabled
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {Object} metadata - Additional log metadata
   */
  async saveToDatabase(level, message, metadata = {}) {
    if (!isDatabaseLogsEnabled()) {
      return;
    }

    try {
      const logData = {
        level: level.toUpperCase(),
        message,
        timestamp: new Date(),
        userId: this.userId,
        sessionId: this.sessionId,
        component: metadata.component || null,
        action: metadata.action || null,
        metadata: {
          ...metadata,
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          url: typeof window !== 'undefined' ? window.location.href : null,
          isDevelopment: this.isDevelopment
        }
      };

      await DatabaseService.createLog(logData);
    } catch (error) {
      // Silently fail database logging to avoid infinite loops
      console.warn('Failed to save log to database:', error.message);
    }
  }

  /**
   * Debug logging - only in development and when enabled
   * @param {string} message - Debug message
   * @param {...any} args - Additional arguments
   */
  debug(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.DEBUG) && isDebugLogsEnabled() && this.isDevelopment) {
      console.debug(this.formatMessage('DEBUG', message), ...args);
      this.saveToDatabase('DEBUG', message, { args });
    }
  }

  /**
   * Info logging - controlled by console logs setting
   * @param {string} message - Info message
   * @param {...any} args - Additional arguments
   */
  info(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.INFO) && isConsoleLogsEnabled()) {
      console.info(this.formatMessage('INFO', message), ...args);
    }
    this.saveToDatabase('INFO', message, { args });
  }

  /**
   * Warning logging - controlled by console logs setting
   * @param {string} message - Warning message
   * @param {...any} args - Additional arguments
   */
  warn(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.WARN) && isConsoleLogsEnabled()) {
      console.warn(this.formatMessage('WARN', message), ...args);
    }
    this.saveToDatabase('WARN', message, { args });
  }

  /**
   * Error logging - controlled by error logs setting
   * @param {string} message - Error message
   * @param {...any} args - Additional arguments
   */
  error(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.ERROR) && isErrorLogsEnabled()) {
      console.error(this.formatMessage('ERROR', message), ...args);
    }
    this.saveToDatabase('ERROR', message, { args });
  }

  /**
   * Log method that respects the current log level
   * @param {string} message - Log message
   * @param {...any} args - Additional arguments
   */
  log(message, ...args) {
    if (isConsoleLogsEnabled()) {
      console.log(this.formatMessage('LOG', message), ...args);
    }
    this.saveToDatabase('LOG', message, { args });
  }
}

// Create and export singleton logger instance
const logger = new Logger();

export default logger;
export { logger };

// Export individual methods for convenience
export const { debug, info, warn, error, log } = logger;

// Export utility methods for user management
export const { setUserId, clearUserId } = logger;