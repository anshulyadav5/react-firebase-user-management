/**
 * Notification Service
 * Handles push notifications, in-app notifications, and notification preferences
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { logger } = require('firebase-functions');
const { requireAuth, requireAdmin, logRequest } = require('../middleware/authMiddleware');
const { validateData, sanitizeData } = require('../utils/validators');

const db = getFirestore();
const messaging = getMessaging();

// Notification schemas
const notificationSchemas = {
  sendNotification: {
    title: { type: 'string', required: true, maxLength: 100 },
    body: { type: 'string', required: true, maxLength: 500 },
    userId: { type: 'string', required: false },
    userIds: { type: 'array', required: false },
    topic: { type: 'string', required: false },
    data: { type: 'object', required: false },
    priority: { type: 'string', enum: ['high', 'normal'], default: 'normal' },
    type: { type: 'string', enum: ['info', 'warning', 'error', 'success'], default: 'info' }
  },
  updatePreferences: {
    pushNotifications: { type: 'boolean', required: false },
    emailNotifications: { type: 'boolean', required: false },
    inAppNotifications: { type: 'boolean', required: false },
    categories: { type: 'object', required: false }
  }
};

/**
 * Send push notification
 */
exports.sendNotification = onCall(async (request) => {
  try {
    logRequest('sendNotification', request);
    await requireAdmin(request);
    
    const validatedData = validateData(request.data, notificationSchemas.sendNotification);
    const { title, body, userId, userIds, topic, data = {}, priority, type } = validatedData;
    
    // Validate that at least one target is specified
    if (!userId && !userIds && !topic) {
      throw new HttpsError('invalid-argument', 'Must specify userId, userIds, or topic');
    }
    
    const notification = {
      title: sanitizeData(title),
      body: sanitizeData(body)
    };
    
    const messageData = {
      ...data,
      type,
      priority,
      timestamp: Date.now().toString()
    };
    
    let results = [];
    
    // Send to specific user
    if (userId) {
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        throw new HttpsError('not-found', 'User not found');
      }
      
      const userData = userDoc.data();
      if (userData.fcmToken && userData.notificationPreferences?.pushNotifications !== false) {
        const message = {
          notification,
          data: messageData,
          token: userData.fcmToken,
          android: {
            priority: priority === 'high' ? 'high' : 'normal'
          },
          apns: {
            payload: {
              aps: {
                priority: priority === 'high' ? 10 : 5
              }
            }
          }
        };
        
        try {
          const response = await messaging.send(message);
          results.push({ userId, success: true, messageId: response });
          
          // Store in-app notification
          await db.collection('notifications').add({
            userId,
            title,
            body,
            type,
            priority,
            data: messageData,
            read: false,
            createdAt: FieldValue.serverTimestamp()
          });
          
        } catch (error) {
          logger.error(`Failed to send notification to user ${userId}:`, error);
          results.push({ userId, success: false, error: error.message });
        }
      }
    }
    
    // Send to multiple users
    if (userIds && Array.isArray(userIds)) {
      const userDocs = await db.collection('users')
        .where(FieldValue.documentId(), 'in', userIds.slice(0, 10)) // Firestore limit
        .get();
      
      const tokens = [];
      const validUserIds = [];
      
      userDocs.docs.forEach(doc => {
        const userData = doc.data();
        if (userData.fcmToken && userData.notificationPreferences?.pushNotifications !== false) {
          tokens.push(userData.fcmToken);
          validUserIds.push(doc.id);
        }
      });
      
      if (tokens.length > 0) {
        const message = {
          notification,
          data: messageData,
          tokens,
          android: {
            priority: priority === 'high' ? 'high' : 'normal'
          },
          apns: {
            payload: {
              aps: {
                priority: priority === 'high' ? 10 : 5
              }
            }
          }
        };
        
        try {
          const response = await messaging.sendMulticast(message);
          results.push({
            type: 'multicast',
            successCount: response.successCount,
            failureCount: response.failureCount,
            responses: response.responses
          });
          
          // Store in-app notifications for all users
          const batch = db.batch();
          validUserIds.forEach(uid => {
            const notificationRef = db.collection('notifications').doc();
            batch.set(notificationRef, {
              userId: uid,
              title,
              body,
              type,
              priority,
              data: messageData,
              read: false,
              createdAt: FieldValue.serverTimestamp()
            });
          });
          await batch.commit();
          
        } catch (error) {
          logger.error('Failed to send multicast notification:', error);
          results.push({ type: 'multicast', success: false, error: error.message });
        }
      }
    }
    
    // Send to topic
    if (topic) {
      const message = {
        notification,
        data: messageData,
        topic,
        android: {
          priority: priority === 'high' ? 'high' : 'normal'
        },
        apns: {
          payload: {
            aps: {
              priority: priority === 'high' ? 10 : 5
            }
          }
        }
      };
      
      try {
        const response = await messaging.send(message);
        results.push({ topic, success: true, messageId: response });
      } catch (error) {
        logger.error(`Failed to send notification to topic ${topic}:`, error);
        results.push({ topic, success: false, error: error.message });
      }
    }
    
    // Log notification
    await db.collection('notification_logs').add({
      title,
      body,
      type,
      priority,
      targets: { userId, userIds, topic },
      results,
      sentBy: request.auth.uid,
      sentAt: FieldValue.serverTimestamp()
    });
    
    return { success: true, results };
    
  } catch (error) {
    logger.error('Error sending notification:', error);
    throw new HttpsError('internal', 'Failed to send notification');
  }
});

/**
 * Get user notifications
 */
exports.getUserNotifications = onCall(async (request) => {
  try {
    logRequest('getUserNotifications', request);
    const auth = requireAuth(request);
    
    const { limit = 20, lastDoc, unreadOnly = false } = request.data;
    
    let query = db.collection('notifications')
      .where('userId', '==', auth.uid)
      .orderBy('createdAt', 'desc')
      .limit(limit);
    
    if (unreadOnly) {
      query = query.where('read', '==', false);
    }
    
    if (lastDoc) {
      const lastDocRef = await db.collection('notifications').doc(lastDoc).get();
      if (lastDocRef.exists) {
        query = query.startAfter(lastDocRef);
      }
    }
    
    const snapshot = await query.get();
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate()
    }));
    
    // Get unread count
    const unreadSnapshot = await db.collection('notifications')
      .where('userId', '==', auth.uid)
      .where('read', '==', false)
      .get();
    
    const unreadCount = unreadSnapshot.size;
    
    return {
      success: true,
      notifications,
      unreadCount,
      hasMore: snapshot.docs.length === limit
    };
    
  } catch (error) {
    logger.error('Error getting user notifications:', error);
    throw new HttpsError('internal', 'Failed to get notifications');
  }
});

/**
 * Mark notification as read
 */
exports.markNotificationRead = onCall(async (request) => {
  try {
    logRequest('markNotificationRead', request);
    const auth = requireAuth(request);
    
    const { notificationId, markAll = false } = request.data;
    
    if (markAll) {
      // Mark all notifications as read for the user
      const batch = db.batch();
      const unreadSnapshot = await db.collection('notifications')
        .where('userId', '==', auth.uid)
        .where('read', '==', false)
        .get();
      
      unreadSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { 
          read: true, 
          readAt: FieldValue.serverTimestamp() 
        });
      });
      
      await batch.commit();
      
      return { success: true, message: 'All notifications marked as read' };
    } else {
      if (!notificationId) {
        throw new HttpsError('invalid-argument', 'Notification ID is required');
      }
      
      const notificationRef = db.collection('notifications').doc(notificationId);
      const notificationDoc = await notificationRef.get();
      
      if (!notificationDoc.exists) {
        throw new HttpsError('not-found', 'Notification not found');
      }
      
      const notificationData = notificationDoc.data();
      if (notificationData.userId !== auth.uid) {
        throw new HttpsError('permission-denied', 'Not authorized to update this notification');
      }
      
      await notificationRef.update({
        read: true,
        readAt: FieldValue.serverTimestamp()
      });
      
      return { success: true, message: 'Notification marked as read' };
    }
    
  } catch (error) {
    logger.error('Error marking notification as read:', error);
    throw new HttpsError('internal', 'Failed to mark notification as read');
  }
});

/**
 * Update notification preferences
 */
exports.updateNotificationPreferences = onCall(async (request) => {
  try {
    logRequest('updateNotificationPreferences', request);
    const auth = requireAuth(request);
    
    const validatedData = validateData(request.data, notificationSchemas.updatePreferences);
    
    const userRef = db.collection('users').doc(auth.uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found');
    }
    
    const currentPreferences = userDoc.data().notificationPreferences || {};
    const updatedPreferences = {
      ...currentPreferences,
      ...validatedData,
      updatedAt: FieldValue.serverTimestamp()
    };
    
    await userRef.update({
      notificationPreferences: updatedPreferences,
      updatedAt: FieldValue.serverTimestamp()
    });
    
    return { 
      success: true, 
      message: 'Notification preferences updated',
      preferences: updatedPreferences
    };
    
  } catch (error) {
    logger.error('Error updating notification preferences:', error);
    throw new HttpsError('internal', 'Failed to update notification preferences');
  }
});

/**
 * Subscribe to topic
 */
exports.subscribeToTopic = onCall(async (request) => {
  try {
    logRequest('subscribeToTopic', request);
    const auth = requireAuth(request);
    
    const { topic } = request.data;
    
    if (!topic) {
      throw new HttpsError('invalid-argument', 'Topic is required');
    }
    
    // Get user's FCM token
    const userDoc = await db.collection('users').doc(auth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    if (!userData.fcmToken) {
      throw new HttpsError('failed-precondition', 'User has no FCM token');
    }
    
    // Subscribe to topic
    await messaging.subscribeToTopic([userData.fcmToken], topic);
    
    // Update user's subscribed topics
    const currentTopics = userData.subscribedTopics || [];
    if (!currentTopics.includes(topic)) {
      await db.collection('users').doc(auth.uid).update({
        subscribedTopics: FieldValue.arrayUnion(topic),
        updatedAt: FieldValue.serverTimestamp()
      });
    }
    
    return { success: true, message: `Subscribed to topic: ${topic}` };
    
  } catch (error) {
    logger.error('Error subscribing to topic:', error);
    throw new HttpsError('internal', 'Failed to subscribe to topic');
  }
});

/**
 * Unsubscribe from topic
 */
exports.unsubscribeFromTopic = onCall(async (request) => {
  try {
    logRequest('unsubscribeFromTopic', request);
    const auth = requireAuth(request);
    
    const { topic } = request.data;
    
    if (!topic) {
      throw new HttpsError('invalid-argument', 'Topic is required');
    }
    
    // Get user's FCM token
    const userDoc = await db.collection('users').doc(auth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    if (!userData.fcmToken) {
      throw new HttpsError('failed-precondition', 'User has no FCM token');
    }
    
    // Unsubscribe from topic
    await messaging.unsubscribeFromTopic([userData.fcmToken], topic);
    
    // Update user's subscribed topics
    await db.collection('users').doc(auth.uid).update({
      subscribedTopics: FieldValue.arrayRemove(topic),
      updatedAt: FieldValue.serverTimestamp()
    });
    
    return { success: true, message: `Unsubscribed from topic: ${topic}` };
    
  } catch (error) {
    logger.error('Error unsubscribing from topic:', error);
    throw new HttpsError('internal', 'Failed to unsubscribe from topic');
  }
});

/**
 * Update FCM token
 */
exports.updateFCMToken = onCall(async (request) => {
  try {
    logRequest('updateFCMToken', request);
    const auth = requireAuth(request);
    
    const { token } = request.data;
    
    if (!token) {
      throw new HttpsError('invalid-argument', 'FCM token is required');
    }
    
    await db.collection('users').doc(auth.uid).update({
      fcmToken: token,
      fcmTokenUpdatedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    
    return { success: true, message: 'FCM token updated' };
    
  } catch (error) {
    logger.error('Error updating FCM token:', error);
    throw new HttpsError('internal', 'Failed to update FCM token');
  }
});

/**
 * Get notification statistics (admin only)
 */
exports.getNotificationStats = onCall(async (request) => {
  try {
    logRequest('getNotificationStats', request);
    await requireAdmin(request);
    
    const { period = '7d' } = request.data;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(period.replace('d', '')));
    
    // Get notification logs
    const logsSnapshot = await db.collection('notification_logs')
      .where('sentAt', '>=', startDate)
      .where('sentAt', '<=', endDate)
      .get();
    
    const logs = logsSnapshot.docs.map(doc => doc.data());
    
    // Calculate statistics
    const stats = {
      totalSent: logs.length,
      successfulSends: logs.filter(log => 
        log.results.some(result => result.success)
      ).length,
      failedSends: logs.filter(log => 
        log.results.every(result => !result.success)
      ).length,
      typeBreakdown: {},
      priorityBreakdown: {},
      dailyBreakdown: {}
    };
    
    logs.forEach(log => {
      // Type breakdown
      stats.typeBreakdown[log.type] = (stats.typeBreakdown[log.type] || 0) + 1;
      
      // Priority breakdown
      stats.priorityBreakdown[log.priority] = (stats.priorityBreakdown[log.priority] || 0) + 1;
      
      // Daily breakdown
      const date = log.sentAt.toDate().toISOString().split('T')[0];
      stats.dailyBreakdown[date] = (stats.dailyBreakdown[date] || 0) + 1;
    });
    
    // Get active users with notifications enabled
    const activeUsersSnapshot = await db.collection('users')
      .where('notificationPreferences.pushNotifications', '!=', false)
      .get();
    
    stats.activeSubscribers = activeUsersSnapshot.size;
    
    return { success: true, stats };
    
  } catch (error) {
    logger.error('Error getting notification stats:', error);
    throw new HttpsError('internal', 'Failed to get notification statistics');
  }
});

module.exports = exports;