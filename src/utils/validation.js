/**
 * Validation utilities for database operations and error handling
 */

export class ErrorHandler {
  static handle(error, context = '') {
    console.error(`Error in ${context}:`, error);
    
    // Return a user-friendly error message
    if (error.code) {
      switch (error.code) {
        case 'permission-denied':
          return 'You do not have permission to perform this action.';
        case 'not-found':
          return 'The requested resource was not found.';
        case 'already-exists':
          return 'This resource already exists.';
        case 'invalid-argument':
          return 'Invalid data provided.';
        case 'unauthenticated':
          return 'Please log in to continue.';
        default:
          return 'An unexpected error occurred. Please try again.';
      }
    }
    
    return error.message || 'An unexpected error occurred.';
  }

  static async withErrorHandling(operation, context = '') {
    try {
      return await operation();
    } catch (error) {
      const message = this.handle(error, context);
      throw new Error(message);
    }
  }
}

export class DatabaseValidation {
  static validateUserId(userId) {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('Valid user ID is required');
    }
    return userId.trim();
  }

  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('Valid email address is required');
    }
    return email.toLowerCase().trim();
  }

  static validateUserData(userData) {
    if (!userData || typeof userData !== 'object') {
      throw new Error('User data must be an object');
    }

    const required = ['email'];
    for (const field of required) {
      if (!userData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    if (userData.email) {
      userData.email = this.validateEmail(userData.email);
    }

    return userData;
  }

  static validateEmailData(emailData) {
    if (!emailData || typeof emailData !== 'object') {
      throw new Error('Email data must be an object');
    }

    const required = ['to', 'subject', 'body'];
    for (const field of required) {
      if (!emailData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    if (emailData.to) {
      emailData.to = this.validateEmail(emailData.to);
    }

    return emailData;
  }

  static validateProjectData(projectData) {
    if (!projectData || typeof projectData !== 'object') {
      throw new Error('Project data must be an object');
    }

    const required = ['name', 'userId'];
    for (const field of required) {
      if (!projectData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    return projectData;
  }

  static validateTaskData(taskData) {
    if (!taskData || typeof taskData !== 'object') {
      throw new Error('Task data must be an object');
    }

    const required = ['title', 'projectId', 'userId'];
    for (const field of required) {
      if (!taskData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    return taskData;
  }

  static sanitizeInput(input) {
    if (typeof input === 'string') {
      return input.trim().replace(/[<>]/g, '');
    }
    return input;
  }
}