/**
 * Database Service
 * Provides structured database operations for all application entities
 */

import { FirestoreService } from './firestoreService.js';
import { DatabaseModels } from '../models/Database.js';
import { ErrorHandler, DatabaseValidation } from '../utils/validation.js';
import { serverTimestamp } from 'firebase/firestore';

export class DatabaseService {
  // Collection names
  static COLLECTIONS = {
    USERS: 'users',
    EMAILS: 'emails',
    PROJECTS: 'projects',
    TASKS: 'tasks',
    NOTIFICATIONS: 'notifications',
    SETTINGS: 'settings',
    ANALYTICS: 'analytics'
  };

  // User Operations
  static async createUser(userData) {
    return ErrorHandler.safeExecute(async () => {
      const validationErrors = DatabaseValidation.validateUser(userData);
      ErrorHandler.handleValidationErrors(validationErrors);

      const user = {
        ...userData,
        role: userData.role || 'user',
        status: 'active',
        lastLogin: null,
        emailsSent: 0,
        projectsCreated: 0,
        tasksCompleted: 0,
        preferences: {
          theme: 'light',
          notifications: true,
          emailUpdates: true
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };
      return await FirestoreService.create(this.COLLECTIONS.USERS, user, userData.uid);
    }, 'Failed to create user');
  }

  static async getUserById(userId) {
    return await FirestoreService.getById(this.COLLECTIONS.USERS, userId);
  }

  static async updateUser(userId, updates) {
    return await FirestoreService.update(this.COLLECTIONS.USERS, userId, updates);
  }

  static async deleteUser(userId) {
    return await FirestoreService.delete(this.COLLECTIONS.USERS, userId);
  }

  static async getAllUsers(options = {}) {
    return await FirestoreService.getAll(this.COLLECTIONS.USERS, options);
  }

  static async searchUsers(searchTerm) {
    return await FirestoreService.search(this.COLLECTIONS.USERS, 'displayName', searchTerm);
  }

  // Email Operations
  static async createEmail(emailData) {
    const email = {
      ...emailData,
      status: 'draft',
      sentAt: null,
      deliveredAt: null,
      openedAt: null,
      clickedAt: null
    };
    return await FirestoreService.create(this.COLLECTIONS.EMAILS, email);
  }

  static async getEmailById(emailId) {
    return await FirestoreService.getById(this.COLLECTIONS.EMAILS, emailId);
  }

  static async updateEmail(emailId, updates) {
    return await FirestoreService.update(this.COLLECTIONS.EMAILS, emailId, updates);
  }

  static async deleteEmail(emailId) {
    return await FirestoreService.delete(this.COLLECTIONS.EMAILS, emailId);
  }

  static async getUserEmails(userId, options = {}) {
    const whereConditions = [{ field: 'userId', operator: '==', value: userId }];
    return await FirestoreService.getAll(this.COLLECTIONS.EMAILS, {
      ...options,
      whereConditions
    });
  }

  // Project Operations
  static async createProject(projectData) {
    return ErrorHandler.safeExecute(async () => {
      const validationErrors = DatabaseValidation.validateProject(projectData);
      ErrorHandler.handleValidationErrors(validationErrors);

      const project = {
        ...projectData,
        status: projectData.status || 'active',
        progress: 0,
        tasksCount: 0,
        completedTasks: 0,
        members: projectData.members || [],
        tags: projectData.tags || [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      return await FirestoreService.create(this.COLLECTIONS.PROJECTS, project);
    }, 'Failed to create project');
  }

  static async getProjectById(projectId) {
    return await FirestoreService.getById(this.COLLECTIONS.PROJECTS, projectId);
  }

  static async updateProject(projectId, updates) {
    return await FirestoreService.update(this.COLLECTIONS.PROJECTS, projectId, updates);
  }

  static async deleteProject(projectId) {
    return await FirestoreService.delete(this.COLLECTIONS.PROJECTS, projectId);
  }

  static async getUserProjects(userId, options = {}) {
    const whereConditions = [
      { field: 'members', operator: 'array-contains', value: userId }
    ];
    return await FirestoreService.getAll(this.COLLECTIONS.PROJECTS, {
      ...options,
      whereConditions
    });
  }

  // Task Operations
  static async createTask(taskData) {
    return ErrorHandler.safeExecute(async () => {
      const validationErrors = DatabaseValidation.validateTask(taskData);
      ErrorHandler.handleValidationErrors(validationErrors);

      const task = {
        ...taskData,
        status: taskData.status || 'pending',
        priority: taskData.priority || 'medium',
        progress: 0,
        timeSpent: 0,
        comments: [],
        attachments: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      return await FirestoreService.create(this.COLLECTIONS.TASKS, task);
    }, 'Failed to create task');
  }

  static async getTaskById(taskId) {
    return await FirestoreService.getById(this.COLLECTIONS.TASKS, taskId);
  }

  static async updateTask(taskId, updates) {
    return await FirestoreService.update(this.COLLECTIONS.TASKS, taskId, updates);
  }

  static async deleteTask(taskId) {
    return await FirestoreService.delete(this.COLLECTIONS.TASKS, taskId);
  }

  static async getProjectTasks(projectId, options = {}) {
    const whereConditions = [{ field: 'projectId', operator: '==', value: projectId }];
    return await FirestoreService.getAll(this.COLLECTIONS.TASKS, {
      ...options,
      whereConditions
    });
  }

  static async getUserTasks(userId, options = {}) {
    const whereConditions = [{ field: 'assignedTo', operator: '==', value: userId }];
    return await FirestoreService.getAll(this.COLLECTIONS.TASKS, {
      ...options,
      whereConditions
    });
  }

  // Notification Operations
  static async createNotification(notificationData) {
    const notification = {
      ...notificationData,
      read: false,
      type: notificationData.type || 'info',
      priority: notificationData.priority || 'normal'
    };
    return await FirestoreService.create(this.COLLECTIONS.NOTIFICATIONS, notification);
  }

  static async getNotificationById(notificationId) {
    return await FirestoreService.getById(this.COLLECTIONS.NOTIFICATIONS, notificationId);
  }

  static async updateNotification(notificationId, updates) {
    return await FirestoreService.update(this.COLLECTIONS.NOTIFICATIONS, notificationId, updates);
  }

  static async deleteNotification(notificationId) {
    return await FirestoreService.delete(this.COLLECTIONS.NOTIFICATIONS, notificationId);
  }

  static async getUserNotifications(userId, options = {}) {
    const whereConditions = [{ field: 'userId', operator: '==', value: userId }];
    return await FirestoreService.getAll(this.COLLECTIONS.NOTIFICATIONS, {
      ...options,
      whereConditions
    });
  }

  static async markNotificationAsRead(notificationId) {
    return await this.updateNotification(notificationId, { read: true });
  }

  // Settings Operations
  static async getUserSettings(userId) {
    return await FirestoreService.getById(this.COLLECTIONS.SETTINGS, userId);
  }

  static async updateUserSettings(userId, settings) {
    return await FirestoreService.update(this.COLLECTIONS.SETTINGS, userId, settings);
  }

  static async createUserSettings(userId, settings) {
    const defaultSettings = {
      theme: 'light',
      language: 'en',
      notifications: {
        email: true,
        push: true,
        desktop: false
      },
      privacy: {
        profileVisible: true,
        showEmail: false,
        showLastSeen: true
      },
      ...settings
    };
    return await FirestoreService.create(this.COLLECTIONS.SETTINGS, defaultSettings, userId);
  }

  // Analytics Operations
  static async recordAnalytics(analyticsData) {
    const analytics = {
      ...analyticsData,
      timestamp: serverTimestamp(),
      sessionId: analyticsData.sessionId || null,
      userAgent: analyticsData.userAgent || null
    };
    return await FirestoreService.create(this.COLLECTIONS.ANALYTICS, analytics);
  }

  static async getAnalytics(options = {}) {
    return await FirestoreService.getAll(this.COLLECTIONS.ANALYTICS, options);
  }

  // Batch Operations
  static async batchOperations(operations) {
    return await FirestoreService.batchWrite(operations);
  }

  // Utility Methods
  static async getCollectionStats(collectionName) {
    try {
      const result = await FirestoreService.getAll(collectionName, { limitCount: 1000 });
      if (result.success) {
        return {
          success: true,
          count: result.data.length,
          lastUpdated: new Date().toISOString()
        };
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async searchAcrossCollections(searchTerm, collections = []) {
    const results = {};
    const searchPromises = collections.map(async (collection) => {
      const result = await FirestoreService.search(collection, 'name', searchTerm);
      results[collection] = result;
    });
    
    await Promise.all(searchPromises);
    return { success: true, results };
  }
}