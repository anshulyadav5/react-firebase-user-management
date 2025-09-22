/**
 * General Helper Utilities
 * Common utility functions used throughout the application
 */

import { logger } from './logger';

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

  // Sleep/delay function
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // Retry function with exponential backoff
  retry: async (fn, maxAttempts = 3, baseDelay = 1000) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxAttempts) {
          throw lastError;
        }
        
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await helpers.sleep(delay);
      }
    }
  },

  // Array utilities
  array: {
    // Remove duplicates from array
    unique: (arr, key = null) => {
      if (!Array.isArray(arr)) return [];
      
      if (key) {
        const seen = new Set();
        return arr.filter(item => {
          const value = item[key];
          if (seen.has(value)) return false;
          seen.add(value);
          return true;
        });
      }
      
      return [...new Set(arr)];
    },

    // Group array by key
    groupBy: (arr, key) => {
      if (!Array.isArray(arr)) return {};
      
      return arr.reduce((groups, item) => {
        const group = typeof key === 'function' ? key(item) : item[key];
        groups[group] = groups[group] || [];
        groups[group].push(item);
        return groups;
      }, {});
    },

    // Sort array by key
    sortBy: (arr, key, direction = 'asc') => {
      if (!Array.isArray(arr)) return [];
      
      return [...arr].sort((a, b) => {
        const aVal = typeof key === 'function' ? key(a) : a[key];
        const bVal = typeof key === 'function' ? key(b) : b[key];
        
        if (aVal < bVal) return direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    },

    // Chunk array into smaller arrays
    chunk: (arr, size) => {
      if (!Array.isArray(arr) || size <= 0) return [];
      
      const chunks = [];
      for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
      }
      return chunks;
    },

    // Flatten nested array
    flatten: (arr, depth = 1) => {
      if (!Array.isArray(arr)) return [];
      
      return depth > 0 
        ? arr.reduce((acc, val) => acc.concat(Array.isArray(val) ? helpers.array.flatten(val, depth - 1) : val), [])
        : arr.slice();
    }
  },

  // Object utilities
  object: {
    // Pick specific keys from object
    pick: (obj, keys) => {
      if (!obj || typeof obj !== 'object') return {};
      
      const picked = {};
      keys.forEach(key => {
        if (key in obj) {
          picked[key] = obj[key];
        }
      });
      return picked;
    },

    // Omit specific keys from object
    omit: (obj, keys) => {
      if (!obj || typeof obj !== 'object') return {};
      
      const omitted = { ...obj };
      keys.forEach(key => {
        delete omitted[key];
      });
      return omitted;
    },

    // Get nested value safely
    get: (obj, path, defaultValue = undefined) => {
      if (!obj || typeof obj !== 'object') return defaultValue;
      
      const keys = Array.isArray(path) ? path : path.split('.');
      let result = obj;
      
      for (const key of keys) {
        if (result === null || result === undefined || !(key in result)) {
          return defaultValue;
        }
        result = result[key];
      }
      
      return result;
    },

    // Set nested value safely
    set: (obj, path, value) => {
      if (!obj || typeof obj !== 'object') return obj;
      
      const keys = Array.isArray(path) ? path : path.split('.');
      const lastKey = keys.pop();
      let current = obj;
      
      for (const key of keys) {
        if (!(key in current) || typeof current[key] !== 'object') {
          current[key] = {};
        }
        current = current[key];
      }
      
      current[lastKey] = value;
      return obj;
    }
  },

  // String utilities
  string: {
    // Generate random string
    random: (length = 8, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') => {
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    },

    // Slugify string
    slugify: (str) => {
      if (!str) return '';
      
      return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    },

    // Escape HTML
    escapeHtml: (str) => {
      if (!str) return '';
      
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    },

    // Strip HTML tags
    stripHtml: (str) => {
      if (!str) return '';
      
      const div = document.createElement('div');
      div.innerHTML = str;
      return div.textContent || div.innerText || '';
    }
  },

  // URL utilities
  url: {
    // Build query string
    buildQuery: (params) => {
      if (!params || typeof params !== 'object') return '';
      
      const query = Object.keys(params)
        .filter(key => params[key] !== null && params[key] !== undefined && params[key] !== '')
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
        .join('&');
      
      return query ? `?${query}` : '';
    },

    // Parse query string
    parseQuery: (queryString) => {
      if (!queryString) return {};
      
      const params = {};
      const query = queryString.startsWith('?') ? queryString.slice(1) : queryString;
      
      query.split('&').forEach(param => {
        const [key, value] = param.split('=');
        if (key) {
          params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : '';
        }
      });
      
      return params;
    }
  },

  // Local storage utilities
  storage: {
    // Set item with expiration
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
        logger.error('Error setting localStorage item:', error);
        return false;
      }
    },

    // Get item with expiration check
    get: (key, defaultValue = null) => {
      try {
        const itemStr = localStorage.getItem(key);
        if (!itemStr) return defaultValue;
        
        const item = JSON.parse(itemStr);
        
        // Check expiration
        if (item.expiration && Date.now() > item.expiration) {
          localStorage.removeItem(key);
          return defaultValue;
        }
        
        return item.value;
      } catch (error) {
        logger.error('Error getting localStorage item:', error);
        return defaultValue;
      }
    },

    // Remove item
    remove: (key) => {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        logger.error('Error removing localStorage item:', error);
        return false;
      }
    },

    // Clear all items
    clear: () => {
      try {
        localStorage.clear();
        return true;
      } catch (error) {
        logger.error('Error clearing localStorage:', error);
        return false;
      }
    }
  }
};