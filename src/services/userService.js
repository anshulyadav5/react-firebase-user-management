/**
 * User Service
 * Handles user-related operations using Firebase Functions
 */

import { 
  collection, 
  doc, 
  updateDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  limit, 
  writeBatch, 
  increment, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { User } from '../models/User';
import { ErrorHandler } from '../utils/validation';
import { logger } from '../utils';
import { DatabaseService } from './databaseService';

// Use the USERS collection constant from DatabaseService
const USERS_COLLECTION = DatabaseService.COLLECTIONS.USERS;

export class UserService {
  /**
   * Create a new user profile
   */
  static async createUser(userData) {
    try {
      // Validate required fields
      if (!userData.email || !userData.displayName) {
        throw new Error('Email and display name are required');
      }

      // Use Firebase Functions for user creation
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.createUserProfile(userData);
      
      if (result.success) {
        return { success: true, user: result.data };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error creating user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId) {
    try {
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.getUserById(userId);
      
      if (result.success) {
        return { success: true, user: result.data };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error getting user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update user profile
   */
  static async updateUser(userId, updates) {
    try {
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.updateUser(userId, updates);
      
      if (result.success) {
        return { success: true, user: result.data };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error updating user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete user
   */
  static async deleteUser(userId) {
    try {
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.deleteUser(userId);
      
      if (result.success) {
        return { success: true };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error deleting user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all users with pagination
   */
  static async getAllUsers(limit = 50, startAfter = null) {
    try {
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.getAllUsers(limit, startAfter);
      
      if (result.success) {
        return { success: true, users: result.data.users, lastDoc: result.data.lastDoc };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error getting users:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Search users
   */
  static async searchUsers(query, filters = {}) {
    try {
      const { FunctionsService } = await import('./functionsService');
      const result = await FunctionsService.searchUsers(query, filters);
      
      if (result.success) {
        return { success: true, users: result.data };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      logger.error('Error searching users:', error);
      return { success: false, error: error.message };
    }
  }



  /**
   * Get users by role
   */
  static async getUsersByRole(role, limitCount = 10) {
    try {
      const q = query(
        collection(db, USERS_COLLECTION),
        where('role', '==', role),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      const users = [];
      
      querySnapshot.forEach((doc) => {
        users.push(User.fromFirestore(doc));
      });

      return users;
    } catch (error) {
      logger.error('Error getting users by role', { 
        role, 
        limitCount, 
        error: error.message,
        component: 'UserService',
        action: 'getUsersByRole'
      });
      throw new Error(`Failed to get users by role: ${error.message}`);
    }
  }

  /**
   * Get active users count
   */
  static async getActiveUsersCount() {
    try {
      const q = query(
        collection(db, USERS_COLLECTION),
        where('isActive', '==', true)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      logger.error('Error getting active users count', { 
        error: error.message,
        component: 'UserService',
        action: 'getActiveUsersCount'
      });
      throw new Error(`Failed to get active users count: ${error.message}`);
    }
  }

  /**
   * Batch update users
   */
  static async batchUpdateUsers(updates) {
    try {
      const batch = writeBatch(db);

      updates.forEach(({ userId, data }) => {
        const docRef = doc(db, USERS_COLLECTION, userId);
        batch.update(docRef, {
          ...data,
          updatedAt: serverTimestamp()
        });
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error batch updating users:', error);
      throw new Error(`Failed to batch update users: ${error.message}`);
    }
  }

  /**
   * Update user login stats
   */
  static async updateLoginStats(userId) {
    try {
      const docRef = doc(db, USERS_COLLECTION, userId);
      
      await updateDoc(docRef, {
        'stats.loginCount': increment(1),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return true;
    } catch (error) {
      console.error('Error updating login stats:', error);
      throw new Error(`Failed to update login stats: ${error.message}`);
    }
  }

  /**
   * Toggle user active status
   */
  static async toggleUserStatus(userId) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const docRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(docRef, {
        isActive: !user.isActive,
        updatedAt: serverTimestamp()
      });

      return !user.isActive;
    } catch (error) {
      console.error('Error toggling user status:', error);
      throw new Error(`Failed to toggle user status: ${error.message}`);
    }
  }
}

export default UserService;