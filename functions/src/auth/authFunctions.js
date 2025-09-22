/**
 * Authentication Functions
 * Handles user authentication, profile management, and login tracking
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
const { logger } = require('firebase-functions');
const { requireAuth, logRequest } = require('../middleware/authMiddleware');
const { validateData, sanitizeData } = require('../utils/validators');
const { logAuthEvent, logUserAction } = require('../utils/logger');

const db = getFirestore();
const auth = getAuth();

/**
 * Create user profile in Firestore
 */
exports.createUserProfile = onCall(async (request) => {
  try {
    logRequest('createUserProfile', request);
    
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const { displayName, email, photoURL, customClaims = {} } = request.data;
    const userId = request.auth.uid;

    // Validate and sanitize input data
    const profileData = {
      uid: userId,
      email: sanitizeData(email || request.auth.token.email),
      displayName: sanitizeData(displayName || request.auth.token.name || ''),
      photoURL: sanitizeData(photoURL || request.auth.token.picture || ''),
      emailVerified: request.auth.token.email_verified || false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      lastLoginAt: FieldValue.serverTimestamp(),
      loginCount: 1,
      isActive: true,
      role: 'user',
      customClaims: sanitizeData(customClaims),
      notificationPreferences: {
        pushNotifications: true,
        emailNotifications: true,
        inAppNotifications: true
      }
    };

    // Check if profile already exists
    const existingProfile = await db.collection('users').doc(userId).get();
    if (existingProfile.exists) {
      logAuthEvent('profile_creation_attempted', userId, { reason: 'profile_already_exists' });
      throw new HttpsError('already-exists', 'User profile already exists');
    }

    // Create user profile
    await db.collection('users').doc(userId).set(profileData);
    
    logAuthEvent('profile_created', userId, { email: profileData.email });
    logUserAction(userId, 'profile_created', { email: profileData.email });

    return { 
      success: true, 
      message: 'User profile created successfully',
      profile: {
        uid: profileData.uid,
        email: profileData.email,
        displayName: profileData.displayName,
        photoURL: profileData.photoURL
      }
    };

  } catch (error) {
    logger.error('Error creating user profile:', error);
    if (error instanceof HttpsError) {
      throw error;
    }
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