/**
 * User Management Functions
 * Handles user CRUD operations via Firebase Functions
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');

const db = getFirestore();

/**
 * Get user by ID
 */
exports.getUserById = onCall(async (request) => {
  try {
    const { userId } = request.data;
    
    if (!userId) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found');
    }

    const userData = userDoc.data();
    
    // Remove sensitive data if not the user themselves or admin
    if (request.auth.uid !== userId && userData.role !== 'admin') {
      delete userData.email;
      delete userData.phoneNumber;
    }

    return { success: true, user: userData };
    
  } catch (error) {
    logger.error('Error getting user:', error);
    throw new HttpsError('internal', 'Failed to get user');
  }
});

/**
 * Get all users (admin only)
 */
exports.getAllUsers = onCall(async (request) => {
  try {
    const { page = 1, limit = 10, orderBy = 'createdAt', orderDirection = 'desc' } = request.data;
    
    // Check if user is authenticated and is admin
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      throw new HttpsError('permission-denied', 'Admin access required');
    }

    let query = db.collection('users')
      .orderBy(orderBy, orderDirection)
      .limit(limit);

    if (page > 1) {
      const offset = (page - 1) * limit;
      const snapshot = await db.collection('users')
        .orderBy(orderBy, orderDirection)
        .limit(offset)
        .get();
      
      if (!snapshot.empty) {
        const lastDoc = snapshot.docs[snapshot.docs.length - 1];
        query = query.startAfter(lastDoc);
      }
    }

    const snapshot = await query.get();
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Get total count
    const totalSnapshot = await db.collection('users').get();
    const total = totalSnapshot.size;

    return {
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
    
  } catch (error) {
    logger.error('Error getting all users:', error);
    throw new HttpsError('internal', 'Failed to get users');
  }
});

/**
 * Update user (admin only or self)
 */
exports.updateUser = onCall(async (request) => {
  try {
    const { userId, updates } = request.data;
    
    if (!userId || !updates) {
      throw new HttpsError('invalid-argument', 'User ID and updates are required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const currentUserDoc = await db.collection('users').doc(request.auth.uid).get();
    const currentUser = currentUserDoc.data();
    
    // Check permissions: user can update themselves or admin can update anyone
    if (request.auth.uid !== userId && currentUser.role !== 'admin') {
      throw new HttpsError('permission-denied', 'Unauthorized to update this user');
    }

    // Define allowed fields based on user role
    let allowedFields;
    if (currentUser.role === 'admin') {
      allowedFields = ['displayName', 'email', 'phoneNumber', 'role', 'status'];
    } else {
      allowedFields = ['displayName', 'phoneNumber'];
    }

    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    filteredUpdates.updatedAt = FieldValue.serverTimestamp();

    await db.collection('users').doc(userId).update(filteredUpdates);
    
    logger.info(`User ${userId} updated by ${request.auth.uid}`);
    return { success: true, message: 'User updated successfully' };
    
  } catch (error) {
    logger.error('Error updating user:', error);
    throw new HttpsError('internal', 'Failed to update user');
  }
});

/**
 * Delete user (admin only)
 */
exports.deleteUser = onCall(async (request) => {
  try {
    const { userId } = request.data;
    
    if (!userId) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    // Check if user is authenticated and is admin
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const currentUserDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!currentUserDoc.exists || currentUserDoc.data().role !== 'admin') {
      throw new HttpsError('permission-denied', 'Admin access required');
    }

    // Prevent admin from deleting themselves
    if (request.auth.uid === userId) {
      throw new HttpsError('invalid-argument', 'Cannot delete your own account');
    }

    await db.collection('users').doc(userId).delete();
    
    logger.info(`User ${userId} deleted by admin ${request.auth.uid}`);
    return { success: true, message: 'User deleted successfully' };
    
  } catch (error) {
    logger.error('Error deleting user:', error);
    throw new HttpsError('internal', 'Failed to delete user');
  }
});

/**
 * Search users (admin only)
 */
exports.searchUsers = onCall(async (request) => {
  try {
    const { searchTerm, limit = 10 } = request.data;
    
    if (!searchTerm) {
      throw new HttpsError('invalid-argument', 'Search term is required');
    }

    // Check if user is authenticated and is admin
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      throw new HttpsError('permission-denied', 'Admin access required');
    }

    // Search by email or display name
    const emailQuery = db.collection('users')
      .where('email', '>=', searchTerm)
      .where('email', '<=', searchTerm + '\uf8ff')
      .limit(limit);

    const nameQuery = db.collection('users')
      .where('displayName', '>=', searchTerm)
      .where('displayName', '<=', searchTerm + '\uf8ff')
      .limit(limit);

    const [emailSnapshot, nameSnapshot] = await Promise.all([
      emailQuery.get(),
      nameQuery.get()
    ]);

    const users = new Map();
    
    emailSnapshot.docs.forEach(doc => {
      users.set(doc.id, { id: doc.id, ...doc.data() });
    });
    
    nameSnapshot.docs.forEach(doc => {
      users.set(doc.id, { id: doc.id, ...doc.data() });
    });

    return {
      success: true,
      users: Array.from(users.values()).slice(0, limit)
    };
    
  } catch (error) {
    logger.error('Error searching users:', error);
    throw new HttpsError('internal', 'Failed to search users');
  }
});