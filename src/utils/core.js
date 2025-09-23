/**
 * Core Utilities
 * Combined utility functions for helpers, formatters, and validation
 * Consolidates common functionality to reduce file fragmentation
 */

import { logger } from './logger';

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

export class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export const validation = {
  // Email validation
  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) throw new ValidationError('Email is required', 'email');
    if (!emailRegex.test(value)) throw new ValidationError('Please enter a valid email address', 'email');
    return true;
  },

  // Password validation
  password: (value, minLength = 6) => {
    if (!value) throw new ValidationError('Password is required', 'password');
    if (value.length < minLength) throw new ValidationError(`Password must be at least ${minLength} characters long`, 'password');
    return true;
  },

  // Strong password validation
  strongPassword: (value) => {
    if (!value) throw new ValidationError('Password is required', 'password');
    if (value.length < 8) throw new ValidationError('Password must be at least 8 characters long', 'password');
    if (!/(?=.*[a-z])/.test(value)) throw new ValidationError('Password must contain at least one lowercase letter', 'password');
    if (!/(?=.*[A-Z])/.test(value)) throw new ValidationError('Password must contain at least one uppercase letter', 'password');
    if (!/(?=.*\d)/.test(value)) throw new ValidationError('Password must contain at least one number', 'password');
    if (!/(?=.*[@$!%*?&])/.test(value)) throw new ValidationError('Password must contain at least one special character', 'password');
    return true;
  },

  // Required field validation
  required: (value, fieldName = 'Field') => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      throw new ValidationError(`${fieldName} is required`, fieldName.toLowerCase());
    }
    return true;
  },

  // Phone validation
  phone: (value) => {
    const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
    if (value && !phoneRegex.test(value)) {
      throw new ValidationError('Please enter a valid phone number', 'phone');
    }
    return true;
  },

  // Name validation
  name: (value, fieldName = 'Name') => {
    if (value && value.length < 2) {
      throw new ValidationError(`${fieldName} must be at least 2 characters long`, fieldName.toLowerCase());
    }
    return true;
  },

  // URL validation
  url: (value) => {
    const urlRegex = /^https?:\/\/.+/;
    if (value && !urlRegex.test(value)) {
      throw new ValidationError('Please enter a valid URL', 'url');
    }
    return true;
  },

  // Confirm password validation
  confirmPassword: (password, confirmPassword) => {
    if (password !== confirmPassword) {
      throw new ValidationError('Passwords do not match', 'confirmPassword');
    }
    return true;
  }
};

// ============================================================================
// HELPER UTILITIES
// ============================================================================

export const helpers = {
  // Generate unique ID
  generateId: (prefix = '') => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `${prefix}${prefix ? '_' : ''}${timestamp}_${randomStr}`;
  },

  // Deep clone object
  deepClone: (obj) => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => helpers.deepClone(item));
    if (typeof obj === 'object') {
      const cloned = {};
      Object.keys(obj).forEach(key => {
        cloned[key] = helpers.deepClone(obj[key]);
      });
      return cloned;
    }
  },

  // Check if object is empty
  isEmpty: (obj) => {
    if (obj === null || obj === undefined) return true;
    if (typeof obj === 'string') return obj.trim().length === 0;
    if (Array.isArray(obj)) return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
  },

  // Debounce function
  debounce: (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  },

  // Throttle function
  throttle: (func, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        func.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Retry function with exponential backoff
  retry: async (fn, maxAttempts = 3, baseDelay = 1000) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxAttempts) throw error;
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  },

  // Array utilities
  array: {
    unique: (arr, key = null) => {
      if (!key) return [...new Set(arr)];
      const seen = new Set();
      return arr.filter(item => {
        const value = typeof key === 'function' ? key(item) : item[key];
        if (seen.has(value)) return false;
        seen.add(value);
        return true;
      });
    },

    groupBy: (arr, key) => {
      return arr.reduce((groups, item) => {
        const group = typeof key === 'function' ? key(item) : item[key];
        groups[group] = groups[group] || [];
        groups[group].push(item);
        return groups;
      }, {});
    },

    sortBy: (arr, key, direction = 'asc') => {
      return [...arr].sort((a, b) => {
        const aVal = typeof key === 'function' ? key(a) : a[key];
        const bVal = typeof key === 'function' ? key(b) : b[key];
        if (direction === 'desc') return bVal > aVal ? 1 : -1;
        return aVal > bVal ? 1 : -1;
      });
    },

    chunk: (arr, size) => {
      const chunks = [];
      for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
      }
      return chunks;
    }
  },

  // Object utilities
  object: {
    pick: (obj, keys) => {
      const result = {};
      keys.forEach(key => {
        if (key in obj) result[key] = obj[key];
      });
      return result;
    },

    omit: (obj, keys) => {
      const result = { ...obj };
      keys.forEach(key => delete result[key]);
      return result;
    },

    get: (obj, path, defaultValue = undefined) => {
      const keys = path.split('.');
      let result = obj;
      for (const key of keys) {
        if (result == null || typeof result !== 'object') return defaultValue;
        result = result[key];
      }
      return result !== undefined ? result : defaultValue;
    }
  },

  // String utilities
  string: {
    random: (length = 8, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') => {
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    },

    slugify: (str) => {
      return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    },

    escapeHtml: (str) => {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }
  },

  // Storage utilities
  storage: {
    set: (key, value, expirationHours = null) => {
      try {
        const item = {
          value,
          timestamp: Date.now(),
          expiration: expirationHours ? Date.now() + (expirationHours * 60 * 60 * 1000) : null
        };
        localStorage.setItem(key, JSON.stringify(item));
        return true;
      } catch (error) {
        logger.error('Storage set error:', error);
        return false;
      }
    },

    get: (key, defaultValue = null) => {
      try {
        const item = localStorage.getItem(key);
        if (!item) return defaultValue;
        
        const parsed = JSON.parse(item);
        if (parsed.expiration && Date.now() > parsed.expiration) {
          localStorage.removeItem(key);
          return defaultValue;
        }
        
        return parsed.value;
      } catch (error) {
        logger.error('Storage get error:', error);
        return defaultValue;
      }
    },

    remove: (key) => {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        logger.error('Storage remove error:', error);
        return false;
      }
    }
  }
};

// ============================================================================
// FORMATTER UTILITIES
// ============================================================================

export const formatters = {
  // Date formatting
  date: (date, options = {}) => {
    if (!date) return '';
    
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid Date';
    
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options
    };
    
    return dateObj.toLocaleDateString('en-US', defaultOptions);
  },

  // Time formatting
  time: (date, options = {}) => {
    if (!date) return '';
    
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid Time';
    
    const defaultOptions = {
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };
    
    return dateObj.toLocaleTimeString('en-US', defaultOptions);
  },

  // DateTime formatting
  dateTime: (date, options = {}) => {
    if (!date) return '';
    
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid DateTime';
    
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };
    
    return dateObj.toLocaleString('en-US', defaultOptions);
  },

  // Relative time formatting
  relativeTime: (date) => {
    if (!date) return '';
    
    const now = new Date();
    const dateObj = date instanceof Date ? date : new Date(date);
    const diffMs = now - dateObj;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  },

  // Currency formatting
  currency: (amount, currency = 'USD', locale = 'en-US') => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency
    }).format(amount);
  },

  // Number formatting
  number: (num, options = {}) => {
    const defaultOptions = {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
      ...options
    };
    return new Intl.NumberFormat('en-US', defaultOptions).format(num);
  },

  // Percentage formatting
  percentage: (value, decimals = 1) => {
    return `${(value * 100).toFixed(decimals)}%`;
  },

  // Phone formatting
  phone: (phoneNumber) => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phoneNumber;
  },

  // Name formatting
  name: (firstName, lastName) => {
    return [firstName, lastName].filter(Boolean).join(' ');
  },

  // Initials formatting
  initials: (firstName, lastName) => {
    return [firstName, lastName].map(name => name?.[0]?.toUpperCase()).filter(Boolean).join('');
  },

  // File size formatting
  fileSize: (bytes) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  },

  // Text truncation
  truncate: (text, maxLength = 50, suffix = '...') => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength - suffix.length) + suffix;
  },

  // Capitalize first letter
  capitalize: (text) => {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },

  // Title case formatting
  titleCase: (text) => {
    return text.replace(/\w\S*/g, (txt) => 
      txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  },

  // Convert camelCase to readable text
  camelToReadable: (text) => {
    return text
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  },

  // Status formatting with colors
  status: (status) => {
    const statusMap = {
      active: { text: 'Active', color: 'green' },
      inactive: { text: 'Inactive', color: 'gray' },
      pending: { text: 'Pending', color: 'yellow' },
      suspended: { text: 'Suspended', color: 'red' },
      completed: { text: 'Completed', color: 'blue' }
    };
    return statusMap[status] || { text: status, color: 'gray' };
  }
};

// ============================================================================
// ERROR HANDLING
// ============================================================================

export class ErrorHandler {
  static handleValidationErrors(errors) {
    if (Array.isArray(errors)) {
      return errors.map(error => error.message || error).join(', ');
    }
    return errors.message || errors;
  }

  static handleFirestoreError(error) {
    const errorMap = {
      'permission-denied': 'You do not have permission to perform this action',
      'not-found': 'The requested document was not found',
      'already-exists': 'A document with this ID already exists',
      'resource-exhausted': 'Too many requests. Please try again later',
      'unauthenticated': 'You must be logged in to perform this action'
    };
    
    return errorMap[error.code] || error.message || 'An unexpected error occurred';
  }

  static async safeExecute(operation, errorMessage = 'Operation failed') {
    try {
      return await operation();
    } catch (error) {
      logger.error(errorMessage, error);
      throw new Error(errorMessage);
    }
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  validation,
  helpers,
  formatters,
  ErrorHandler,
  ValidationError
};