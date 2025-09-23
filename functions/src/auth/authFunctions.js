/**
 * Authentication Functions
 * Handles authentication-related Firebase Functions
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');

const auth = getAuth();
const db = getFirestore();

/**
 * Create user profile after authentication
 */
exports.createUserProfile = onCall(async (request) => {
  try {
    const { uid, email, displayName, photoURL } = request.data;
    
    if (!uid) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    const userProfile = {
      uid,
      email: email || null,
      displayName: displayName || null,
      photoURL: photoURL || null,
      role: 'user',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: new Date(),
      loginCount: 1
    };

    await db.collection('users').doc(uid).set(userProfile);
    
    logger.info(`User profile created for ${uid}`);
    return { success: true, message: 'User profile created successfully' };
    
  } catch (error) {
    logger.error('Error creating user profile:', error);
    throw new HttpsError('internal', 'Failed to create user profile');
  }
});

/**
 * Update user profile
 */
exports.updateUserProfile = onCall(async (request) => {
  try {
    const { uid, updates } = request.data;
    
    if (!uid) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    // Validate user is authenticated and can update this profile
    if (!request.auth || request.auth.uid !== uid) {
      throw new HttpsError('permission-denied', 'Unauthorized to update this profile');
    }

    const allowedUpdates = ['displayName', 'photoURL', 'phoneNumber'];
    const filteredUpdates = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    filteredUpdates.updatedAt = new Date();

    await db.collection('users').doc(uid).update(filteredUpdates);
    
    logger.info(`User profile updated for ${uid}`);
    return { success: true, message: 'User profile updated successfully' };
    
  } catch (error) {
    logger.error('Error updating user profile:', error);
    throw new HttpsError('internal', 'Failed to update user profile');
  }
});

/**
 * Delete user account and data
 */
exports.deleteUserAccount = onCall(async (request) => {
  try {
    const { uid } = request.data;
    
    if (!uid) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    // Validate user is authenticated and can delete this account
    if (!request.auth || request.auth.uid !== uid) {
      throw new HttpsError('permission-denied', 'Unauthorized to delete this account');
    }

    // Delete user data from Firestore
    await db.collection('users').doc(uid).delete();
    
    // Delete user from Firebase Auth
    await auth.deleteUser(uid);
    
    logger.info(`User account deleted for ${uid}`);
    return { success: true, message: 'User account deleted successfully' };
    
  } catch (error) {
    logger.error('Error deleting user account:', error);
    throw new HttpsError('internal', 'Failed to delete user account');
  }
});

/**
 * Update user login tracking
 */
exports.trackUserLogin = onCall(async (request) => {
  try {
    const { uid } = request.data;
    
    if (!uid) {
      throw new HttpsError('invalid-argument', 'User ID is required');
    }

    // Validate user is authenticated
    if (!request.auth || request.auth.uid !== uid) {
      throw new HttpsError('permission-denied', 'Unauthorized');
    }

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User profile not found');
    }

    const currentLoginCount = userDoc.data().loginCount || 0;
    
    await userRef.update({
      lastLoginAt: new Date(),
      loginCount: currentLoginCount + 1,
      updatedAt: new Date()
    });
    
    logger.info(`Login tracked for user ${uid}`);
    return { success: true, message: 'Login tracked successfully' };
    
  } catch (error) {
    logger.error('Error tracking user login:', error);
    throw new HttpsError('internal', 'Failed to track user login');
  }
});