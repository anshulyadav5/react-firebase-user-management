/**
 * Database Models
 * Defines the structure and validation for database collections
 */

export class DatabaseModels {
  // User Model
  static User = {
    schema: {
      uid: { type: 'string', required: true },
      email: { type: 'string', required: true },
      displayName: { type: 'string', required: false },
      photoURL: { type: 'string', required: false },
      role: { type: 'string', enum: ['user', 'admin', 'moderator'], default: 'user' },
      status: { type: 'string', enum: ['active', 'inactive', 'suspended'], default: 'active' },
      lastLogin: { type: 'timestamp', required: false },
      emailsSent: { type: 'number', default: 0 },
      projectsCreated: { type: 'number', default: 0 },
      tasksCompleted: { type: 'number', default: 0 },
      preferences: {
        theme: { type: 'string', enum: ['light', 'dark'], default: 'light' },
        notifications: { type: 'boolean', default: true },
        emailUpdates: { type: 'boolean', default: true }
      },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.uid) errors.push('UID is required');
      if (!data.email) errors.push('Email is required');
      if (data.role && !['user', 'admin', 'moderator'].includes(data.role)) {
        errors.push('Invalid role');
      }
      return { isValid: errors.length === 0, errors };
    }
  };

  // Email Model
  static Email = {
    schema: {
      userId: { type: 'string', required: true },
      to: { type: 'array', required: true },
      cc: { type: 'array', required: false },
      bcc: { type: 'array', required: false },
      subject: { type: 'string', required: true },
      body: { type: 'string', required: true },
      attachments: { type: 'array', required: false },
      status: { type: 'string', enum: ['draft', 'sent', 'delivered', 'failed'], default: 'draft' },
      priority: { type: 'string', enum: ['low', 'normal', 'high'], default: 'normal' },
      sentAt: { type: 'timestamp', required: false },
      deliveredAt: { type: 'timestamp', required: false },
      openedAt: { type: 'timestamp', required: false },
      clickedAt: { type: 'timestamp', required: false },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.userId) errors.push('User ID is required');
      if (!data.to || !Array.isArray(data.to) || data.to.length === 0) {
        errors.push('At least one recipient is required');
      }
      if (!data.subject) errors.push('Subject is required');
      if (!data.body) errors.push('Body is required');
      return { isValid: errors.length === 0, errors };
    }
  };

  // Project Model
  static Project = {
    schema: {
      name: { type: 'string', required: true },
      description: { type: 'string', required: false },
      ownerId: { type: 'string', required: true },
      members: { type: 'array', required: false },
      status: { type: 'string', enum: ['active', 'completed', 'archived', 'cancelled'], default: 'active' },
      priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' },
      startDate: { type: 'timestamp', required: false },
      endDate: { type: 'timestamp', required: false },
      dueDate: { type: 'timestamp', required: false },
      tasksCount: { type: 'number', default: 0 },
      completedTasks: { type: 'number', default: 0 },
      progress: { type: 'number', default: 0 },
      tags: { type: 'array', required: false },
      budget: { type: 'number', required: false },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.name) errors.push('Project name is required');
      if (!data.ownerId) errors.push('Owner ID is required');
      if (data.progress && (data.progress < 0 || data.progress > 100)) {
        errors.push('Progress must be between 0 and 100');
      }
      return { isValid: errors.length === 0, errors };
    }
  };

  // Task Model
  static Task = {
    schema: {
      title: { type: 'string', required: true },
      description: { type: 'string', required: false },
      projectId: { type: 'string', required: true },
      assignedTo: { type: 'string', required: false },
      createdBy: { type: 'string', required: true },
      status: { type: 'string', enum: ['pending', 'in-progress', 'completed', 'cancelled'], default: 'pending' },
      priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
      dueDate: { type: 'timestamp', required: false },
      completedAt: { type: 'timestamp', required: false },
      estimatedHours: { type: 'number', default: 0 },
      actualHours: { type: 'number', default: 0 },
      tags: { type: 'array', required: false },
      dependencies: { type: 'array', required: false },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.title) errors.push('Task title is required');
      if (!data.projectId) errors.push('Project ID is required');
      if (!data.createdBy) errors.push('Creator ID is required');
      if (data.estimatedHours && data.estimatedHours < 0) {
        errors.push('Estimated hours cannot be negative');
      }
      return { isValid: errors.length === 0, errors };
    }
  };

  // Notification Model
  static Notification = {
    schema: {
      userId: { type: 'string', required: true },
      title: { type: 'string', required: true },
      message: { type: 'string', required: true },
      type: { type: 'string', enum: ['info', 'success', 'warning', 'error'], default: 'info' },
      priority: { type: 'string', enum: ['low', 'normal', 'high'], default: 'normal' },
      read: { type: 'boolean', default: false },
      actionUrl: { type: 'string', required: false },
      actionText: { type: 'string', required: false },
      expiresAt: { type: 'timestamp', required: false },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.userId) errors.push('User ID is required');
      if (!data.title) errors.push('Title is required');
      if (!data.message) errors.push('Message is required');
      return { isValid: errors.length === 0, errors };
    }
  };

  // Settings Model
  static Settings = {
    schema: {
      userId: { type: 'string', required: true },
      theme: { type: 'string', enum: ['light', 'dark'], default: 'light' },
      language: { type: 'string', default: 'en' },
      notifications: {
        email: { type: 'boolean', default: true },
        push: { type: 'boolean', default: true },
        desktop: { type: 'boolean', default: false }
      },
      privacy: {
        profileVisible: { type: 'boolean', default: true },
        showEmail: { type: 'boolean', default: false },
        showLastSeen: { type: 'boolean', default: true }
      },
      preferences: {
        dateFormat: { type: 'string', default: 'MM/DD/YYYY' },
        timeFormat: { type: 'string', enum: ['12h', '24h'], default: '12h' },
        timezone: { type: 'string', default: 'UTC' }
      },
      createdAt: { type: 'timestamp', required: true },
      updatedAt: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.userId) errors.push('User ID is required');
      return { isValid: errors.length === 0, errors };
    }
  };

  // Analytics Model
  static Analytics = {
    schema: {
      userId: { type: 'string', required: false },
      event: { type: 'string', required: true },
      category: { type: 'string', required: true },
      action: { type: 'string', required: true },
      label: { type: 'string', required: false },
      value: { type: 'number', required: false },
      sessionId: { type: 'string', required: false },
      userAgent: { type: 'string', required: false },
      ip: { type: 'string', required: false },
      referrer: { type: 'string', required: false },
      timestamp: { type: 'timestamp', required: true }
    },
    
    validate(data) {
      const errors = [];
      if (!data.event) errors.push('Event is required');
      if (!data.category) errors.push('Category is required');
      if (!data.action) errors.push('Action is required');
      return { isValid: errors.length === 0, errors };
    }
  };

  // Generic validation method
  static validateModel(modelName, data) {
    const model = this[modelName];
    if (!model) {
      return { isValid: false, errors: ['Invalid model name'] };
    }
    return model.validate(data);
  }

  // Get all model names
  static getModelNames() {
    return ['User', 'Email', 'Project', 'Task', 'Notification', 'Settings', 'Analytics'];
  }

  // Get model schema
  static getSchema(modelName) {
    const model = this[modelName];
    return model ? model.schema : null;
  }
}