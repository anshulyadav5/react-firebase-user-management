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
    ANALYTICS: 'analytics',
    LOGS: 'logs'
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

  // Email Operations (consolidated from utils/emailService.js)
  static async createEmail(emailData) {
    return ErrorHandler.safeExecute(async () => {
      const email = {
        ...emailData,
        timestamp: serverTimestamp(),
        status: emailData.status || 'sent',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      return await FirestoreService.create(this.COLLECTIONS.EMAILS, email);
    }, 'Failed to create email');
  }

  static async getEmailById(emailId) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.getById(this.COLLECTIONS.EMAILS, emailId);
    }, 'Failed to get email');
  }

  static async updateEmail(emailId, updates) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.EMAILS, emailId, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to update email');
  }

  static async deleteEmail(emailId) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.delete(this.COLLECTIONS.EMAILS, emailId);
    }, 'Failed to delete email');
  }

  static async getUserEmails(userId, options = {}) {
    return ErrorHandler.safeExecute(async () => {
      const queryOptions = {
        where: [['userId', '==', userId]],
        orderBy: [['timestamp', 'desc']],
        ...options
      };
      return await FirestoreService.query(this.COLLECTIONS.EMAILS, queryOptions);
    }, 'Failed to get user emails');
  }

  static async updateEmailStatus(emailId, status) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.EMAILS, emailId, {
        status,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to update email status');
  }

  // User Profile Operations (consolidated from utils/profileService.js)
  static async saveUserProfile(userId, profileData) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.USERS, userId, {
        ...profileData,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to save user profile');
  }

  static async uploadProfilePicture(userId, photoURL) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.USERS, userId, {
        photoURL,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to update profile picture');
  }

  static async deleteProfilePicture(userId) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.USERS, userId, {
        photoURL: null,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to delete profile picture');
  }

  static async updateUserStats(userId, stats) {
    return ErrorHandler.safeExecute(async () => {
      return await FirestoreService.update(this.COLLECTIONS.USERS, userId, {
        stats,
        updatedAt: serverTimestamp()
      });
    }, 'Failed to update user stats');
  }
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

  // Log Operations
  static async createLog(logData) {
    return ErrorHandler.safeExecute(async () => {
      const log = {
        level: logData.level,
        message: logData.message,
        timestamp: logData.timestamp || serverTimestamp(),
        userId: logData.userId || null,
        sessionId: logData.sessionId || null,
        component: logData.component || null,
        action: logData.action || null,
        metadata: logData.metadata || {},
        userAgent: logData.userAgent || null,
        ip: logData.ip || null,
        createdAt: serverTimestamp()
      };
      return await FirestoreService.create(this.COLLECTIONS.LOGS, log);
    }, 'Failed to create log entry');
  }

  static async getLogs(options = {}) {
    return ErrorHandler.safeExecute(async () => {
      const { 
        level = null, 
        userId = null, 
        startDate = null, 
        endDate = null,
        limit = 100,
        orderBy = 'timestamp',
        orderDirection = 'desc'
      } = options;

      let query = FirestoreService.getCollection(this.COLLECTIONS.LOGS);
      
      if (level) {
        query = FirestoreService.addWhereClause(query, 'level', '==', level);
      }
      
      if (userId) {
        query = FirestoreService.addWhereClause(query, 'userId', '==', userId);
      }
      
      if (startDate) {
        query = FirestoreService.addWhereClause(query, 'timestamp', '>=', startDate);
      }
      
      if (endDate) {
        query = FirestoreService.addWhereClause(query, 'timestamp', '<=', endDate);
      }

      query = FirestoreService.addOrderBy(query, orderBy, orderDirection);
      query = FirestoreService.addLimit(query, limit);

      return await FirestoreService.executeQuery(query);
    }, 'Failed to retrieve logs');
  }

  static async getLogsByLevel(level, options = {}) {
    return this.getLogs({ ...options, level });
  }

  static async getUserLogs(userId, options = {}) {
    return this.getLogs({ ...options, userId });
  }

  static async deleteOldLogs(daysToKeep = 30) {
    return ErrorHandler.safeExecute(async () => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
      
      const oldLogs = await FirestoreService.query(
        this.COLLECTIONS.LOGS,
        [['timestamp', '<', cutoffDate]]
      );
      
      if (oldLogs.length > 0) {
        const deletePromises = oldLogs.map(log => 
          FirestoreService.delete(this.COLLECTIONS.LOGS, log.id)
        );
        await Promise.all(deletePromises);
      }
      
      return { success: true, deletedCount: oldLogs.length };
    }, 'Failed to delete old logs');
  }
}