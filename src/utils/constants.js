/**
 * Application Constants
 * Centralized constants and configuration values
 */

// API Routes
export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email'
  },
  USERS: {
    BASE: '/users',
    PROFILE: '/users/profile',
    UPDATE: '/users/update',
    DELETE: '/users/delete',
    LIST: '/users/list'
  }
};

// Application Routes (consolidated from constants/index.js)
export const APP_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  USERS: '/users',
  SETTINGS: '/settings',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password'
};

// Legacy ROUTES export for backward compatibility
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  COMPOSE: '/compose',
  USER_MANAGEMENT: '/users',
  AUTH: '/auth'
};

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  MODERATOR: 'moderator',
  GUEST: 'guest'
};

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
  DELETED: 'deleted'
};

// Authentication Providers
export const AUTH_PROVIDERS = {
  EMAIL: 'email',
  GOOGLE: 'google',
  GITHUB: 'github',
  MICROSOFT: 'microsoft',
  FACEBOOK: 'facebook',
  TWITTER: 'twitter'
};

// Form Validation Rules
export const VALIDATION_RULES = {
  EMAIL: {
    REQUIRED: true,
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MAX_LENGTH: 254
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: false,
    REQUIRE_LOWERCASE: false,
    REQUIRE_NUMBERS: false,
    REQUIRE_SPECIAL_CHARS: false
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z\s]+$/
  },
  PHONE: {
    PATTERN: /^[\+]?[1-9][\d]{0,15}$/
  }
};

// UI Constants
export const UI_CONSTANTS = {
  BREAKPOINTS: {
    XS: 480,
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
    XXL: 1536
  },
  COLORS: {
    PRIMARY: '#3B82F6',
    SECONDARY: '#6B7280',
    SUCCESS: '#10B981',
    WARNING: '#F59E0B',
    ERROR: '#EF4444',
    INFO: '#06B6D4'
  },
  SIZES: {
    XS: 'xs',
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
    XL: 'xl'
  }
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50, 100],
  MAX_PAGE_SIZE: 100
};

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: {
    IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ALL: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  }
};

// Date Formats
export const DATE_FORMATS = {
  SHORT: 'MM/dd/yyyy',
  LONG: 'MMMM dd, yyyy',
  ISO: 'yyyy-MM-dd',
  DATETIME: 'MM/dd/yyyy HH:mm',
  TIME: 'HH:mm',
  RELATIVE: 'relative'
};

// Error Messages
export const ERROR_MESSAGES = {
  GENERIC: 'An unexpected error occurred. Please try again.',
  NETWORK: 'Network error. Please check your connection and try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied. You do not have permission to access this resource.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT: 'Request timeout. Please try again.',
  
  AUTH: {
    INVALID_CREDENTIALS: 'Invalid email or password.',
    EMAIL_NOT_VERIFIED: 'Please verify your email address.',
    ACCOUNT_DISABLED: 'Your account has been disabled.',
    TOO_MANY_ATTEMPTS: 'Too many failed attempts. Please try again later.',
    WEAK_PASSWORD: 'Password is too weak. Please choose a stronger password.',
    EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
    USER_NOT_FOUND: 'No account found with this email address.'
  },
  
  VALIDATION: {
    REQUIRED: 'This field is required.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    PASSWORD_TOO_SHORT: 'Password must be at least 6 characters long.',
    PASSWORDS_DONT_MATCH: 'Passwords do not match.',
    INVALID_PHONE: 'Please enter a valid phone number.',
    INVALID_URL: 'Please enter a valid URL.',
    FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
    INVALID_FILE_TYPE: 'Invalid file type.'
  }
};

// Success Messages
export const SUCCESS_MESSAGES = {
  GENERIC: 'Operation completed successfully.',
  SAVED: 'Changes saved successfully.',
  DELETED: 'Item deleted successfully.',
  CREATED: 'Item created successfully.',
  UPDATED: 'Item updated successfully.',
  
  AUTH: {
    LOGIN: 'Welcome back!',
    LOGOUT: 'You have been logged out successfully.',
    REGISTER: 'Account created successfully. Please verify your email.',
    PASSWORD_RESET: 'Password reset email sent. Please check your inbox.',
    PASSWORD_CHANGED: 'Password changed successfully.',
    EMAIL_VERIFIED: 'Email verified successfully.',
    PROFILE_UPDATED: 'Profile updated successfully.'
  }
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme',
  LANGUAGE: 'language',
  PREFERENCES: 'user_preferences',
  REMEMBER_ME: 'remember_me'
};

// Event Names
export const EVENTS = {
  AUTH: {
    LOGIN: 'auth:login',
    LOGOUT: 'auth:logout',
    TOKEN_EXPIRED: 'auth:token_expired',
    SESSION_TIMEOUT: 'auth:session_timeout'
  },
  USER: {
    PROFILE_UPDATED: 'user:profile_updated',
    PREFERENCES_CHANGED: 'user:preferences_changed'
  },
  THEME: {
    CHANGED: 'theme:changed'
  }
};

// Toast Configuration (consolidated from constants/index.js)
export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning'
};

export const TOAST_DURATION = 5000;

// Application Configuration (consolidated from constants/index.js)
export const APP_CONFIG = {
  name: 'React Firebase User Management',
  version: '1.0.0'
};

// Timeouts and Intervals
export const TIMEOUTS = {
  API_REQUEST: 30000, // 30 seconds
  DEBOUNCE: 300, // 300ms
  THROTTLE: 1000, // 1 second
  SESSION_WARNING: 300000, // 5 minutes
  SESSION_TIMEOUT: 1800000, // 30 minutes
  TOAST_DURATION: 5000, // 5 seconds
  LOADING_DELAY: 200 // 200ms
};

// Feature Flags
export const FEATURES = {
  DARK_MODE: true,
  MULTI_LANGUAGE: false,
  SOCIAL_LOGIN: true,
  EMAIL_VERIFICATION: true,
  TWO_FACTOR_AUTH: false,
  ANALYTICS: true,
  NOTIFICATIONS: true
};

// Environment
export const ENV = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production'
};

// Default Values
export const DEFAULTS = {
  THEME: 'light',
  LANGUAGE: 'en',
  TIMEZONE: 'UTC',
  DATE_FORMAT: DATE_FORMATS.SHORT,
  PAGE_SIZE: PAGINATION.DEFAULT_PAGE_SIZE,
  AVATAR: '/default-avatar.png'
};