/**
 * Firebase Functions Service
 * Handles all Firebase Functions HTTP calls
 */

import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase/config';

export class FunctionsService {
  /**
   * Authentication Functions
   */
  
  static async createUserProfile(userData) {
    try {
      const createProfile = httpsCallable(functions, 'createUserProfile');
      const result = await createProfile(userData);
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async updateUserProfile(userId, updates) {
    try {
      const updateProfile = httpsCallable(functions, 'updateUserProfile');
      const result = await updateProfile({ userId, updates });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async deleteUserAccount(userId) {
    try {
      const deleteAccount = httpsCallable(functions, 'deleteUserAccount');
      const result = await deleteAccount({ userId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async trackUserLogin(userId) {
    try {
      const trackLogin = httpsCallable(functions, 'trackUserLogin');
      const result = await trackLogin({ userId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * User Management Functions
   */
  
  static async getUserById(userId) {
    try {
      const getUser = httpsCallable(functions, 'getUserById');
      const result = await getUser({ userId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async getAllUsers(limit = 50, startAfter = null) {
    try {
      const getUsers = httpsCallable(functions, 'getAllUsers');
      const result = await getUsers({ limit, startAfter });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async updateUser(userId, updates) {
    try {
      const updateUser = httpsCallable(functions, 'updateUser');
      const result = await updateUser({ userId, updates });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async deleteUser(userId) {
    try {
      const deleteUser = httpsCallable(functions, 'deleteUser');
      const result = await deleteUser({ userId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async searchUsers(query, filters = {}) {
    try {
      const searchUsers = httpsCallable(functions, 'searchUsers');
      const result = await searchUsers({ query, filters });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Database Functions
   */
  
  static async createDocument(collection, data, docId = null) {
    try {
      const createDoc = httpsCallable(functions, 'createDocument');
      const result = await createDoc({ collection, data, docId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async getDocument(collection, docId) {
    try {
      const getDoc = httpsCallable(functions, 'getDocument');
      const result = await getDoc({ collection, docId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async updateDocument(collection, docId, updates) {
    try {
      const updateDoc = httpsCallable(functions, 'updateDocument');
      const result = await updateDoc({ collection, docId, updates });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async deleteDocument(collection, docId) {
    try {
      const deleteDoc = httpsCallable(functions, 'deleteDocument');
      const result = await deleteDoc({ collection, docId });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async queryDocuments(collection, filters = [], orderBy = null, limit = 50) {
    try {
      const queryDocs = httpsCallable(functions, 'queryDocuments');
      const result = await queryDocs({ collection, filters, orderBy, limit });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async batchOperations(operations) {
    try {
      const batchOps = httpsCallable(functions, 'batchOperations');
      const result = await batchOps({ operations });
      return { success: true, data: result.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}