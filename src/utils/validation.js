/**
 * Validation Utilities
 * Reusable validation functions for forms and data
 */

import { auth, db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { logger } from './logger';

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

  // Phone number validation
  phone: (value) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (value && !phoneRegex.test(value.replace(/\s/g, ''))) {
      throw new ValidationError('Please enter a valid phone number', 'phone');
    }
    return true;
  },

  // Name validation
  name: (value, fieldName = 'Name') => {
    if (!value) throw new Error(`${fieldName} is required`);
    if (value.length < 2) throw new Error(`${fieldName} must be at least 2 characters long`);
    if (value.length > 50) throw new Error(`${fieldName} must be less than 50 characters`);
    if (!/^[a-zA-Z\s]+$/.test(value)) throw new Error(`${fieldName} can only contain letters and spaces`);
    return true;
  },

  // URL validation
  url: (value) => {
    const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
    if (value && !urlRegex.test(value)) {
      throw new Error('Please enter a valid URL');
    }
    return true;
  },

  // Confirm password validation
  confirmPassword: (password, confirmPassword) => {
    if (!confirmPassword) throw new Error('Please confirm your password');
    if (password !== confirmPassword) throw new Error('Passwords do not match');
    return true;
  },

  // Age validation
  age: (value, minAge = 13, maxAge = 120) => {
    const age = parseInt(value);
    if (isNaN(age)) throw new Error('Please enter a valid age');
    if (age < minAge) throw new Error(`Age must be at least ${minAge}`);
    if (age > maxAge) throw new Error(`Age must be less than ${maxAge}`);
    return true;
  },

  // Date validation
  date: (value) => {
    const date = new Date(value);
    if (isNaN(date.getTime())) throw new Error('Please enter a valid date');
    return true;
  },

  // Future date validation
  futureDate: (value) => {
    const date = new Date(value);
    const now = new Date();
    if (isNaN(date.getTime())) throw new Error('Please enter a valid date');
    if (date <= now) throw new Error('Date must be in the future');
    return true;
  },

  // Past date validation
  pastDate: (value) => {
    const date = new Date(value);
    const now = new Date();
    if (isNaN(date.getTime())) throw new Error('Please enter a valid date');
    if (date >= now) throw new Error('Date must be in the past');
    return true;
  }
};

// Validation schema builder
export const createValidationSchema = (rules) => {
  const schema = {};
  
  Object.keys(rules).forEach(field => {
    schema[field] = (value) => {
      const fieldRules = Array.isArray(rules[field]) ? rules[field] : [rules[field]];
      
      for (const rule of fieldRules) {
        if (typeof rule === 'function') {
          rule(value);
        } else if (typeof rule === 'object' && rule.validator) {
          rule.validator(value, ...rule.params || []);
        }
      }
      
      return true;
    };
  });
  
  return schema;
};

// Error handling utilities
export class ErrorHandler {
  static handleValidationErrors(errors) {
    if (errors.length > 0) {
      const errorMessage = errors.map(error => error.message).join(', ');
      throw new ValidationError(errorMessage);
    }
  }

  static handleFirestoreError(error) {
    logger.error('Firestore Error:', error);
    
    switch (error.code) {
      case 'permission-denied':
        throw new Error('You do not have permission to perform this action');
      case 'not-found':
        throw new Error('The requested document was not found');
      case 'already-exists':
        throw new Error('A document with this ID already exists');
      case 'failed-precondition':
        throw new Error('The operation failed due to a precondition');
      case 'aborted':
        throw new Error('The operation was aborted due to a conflict');
      case 'out-of-range':
        throw new Error('The operation was attempted past the valid range');
      case 'unimplemented':
        throw new Error('This operation is not implemented or supported');
      case 'internal':
        throw new Error('An internal error occurred');
      case 'unavailable':
        throw new Error('The service is currently unavailable');
      case 'data-loss':
        throw new Error('Unrecoverable data loss or corruption');
      default:
        throw new Error(error.message || 'An unknown error occurred');
    }
  }

  static async safeExecute(operation, errorMessage = 'Operation failed') {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      
      if (error.code) {
        this.handleFirestoreError(error);
      }
      
      logger.error(errorMessage, error);
      throw new Error(`${errorMessage}: ${error.message}`);
    }
  }
}

// Database-specific validation utilities
export const DatabaseValidation = {
  validateUser: (userData) => {
    const errors = [];

    try {
      validation.required(userData.email, 'Email');
      validation.email(userData.email);
    } catch (error) {
      errors.push({ field: error.field, message: error.message });
    }

    if (userData.displayName) {
      try {
        validation.name(userData.displayName, 'Display Name');
      } catch (error) {
        errors.push({ field: error.field, message: error.message });
      }
    }

    if (userData.phone) {
      try {
        validation.phone(userData.phone);
      } catch (error) {
        errors.push({ field: error.field, message: error.message });
      }
    }

    return errors;
  },

  validateProject: (projectData) => {
    const errors = [];

    try {
      validation.required(projectData.name, 'Project Name');
      if (projectData.name && (projectData.name.length < 2 || projectData.name.length > 100)) {
        throw new ValidationError('Project name must be between 2 and 100 characters', 'name');
      }
    } catch (error) {
      errors.push({ field: error.field, message: error.message });
    }

    if (projectData.description && projectData.description.length > 500) {
      errors.push({ field: 'description', message: 'Description must be less than 500 characters' });
    }

    if (projectData.dueDate) {
      try {
        validation.date(projectData.dueDate);
      } catch (error) {
        errors.push({ field: error.field, message: error.message });
      }
    }

    return errors;
  },

  validateTask: (taskData) => {
    const errors = [];

    try {
      validation.required(taskData.title, 'Task Title');
      if (taskData.title && (taskData.title.length < 2 || taskData.title.length > 100)) {
        throw new ValidationError('Task title must be between 2 and 100 characters', 'title');
      }
    } catch (error) {
      errors.push({ field: error.field, message: error.message });
    }

    try {
      validation.required(taskData.projectId, 'Project ID');
    } catch (error) {
      errors.push({ field: error.field, message: error.message });
    }

    if (taskData.dueDate) {
      try {
        validation.date(taskData.dueDate);
      } catch (error) {
        errors.push({ field: error.field, message: error.message });
      }
    }

    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
    if (taskData.status && !validStatuses.includes(taskData.status)) {
      errors.push({ field: 'status', message: 'Invalid task status' });
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (taskData.priority && !validPriorities.includes(taskData.priority)) {
      errors.push({ field: 'priority', message: 'Invalid task priority' });
    }

    return errors;
  }
};