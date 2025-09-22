/**
 * Analytics Service
 * Handles analytics, reporting, and metrics collection
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');
const { requireAuth, requireAdmin, logRequest } = require('../middleware/authMiddleware');

const db = getFirestore();

/**
 * Track user activity
 */
exports.trackActivity = onCall(async (request) => {
  try {
    logRequest('trackActivity', request);
    const auth = requireAuth(request);
    
    const { action, category, label, value, metadata = {} } = request.data;
    
    if (!action || !category) {
      throw new HttpsError('invalid-argument', 'Action and category are required');
    }
    
    const activityData = {
      userId: auth.uid,
      action,
      category,
      label: label || null,
      value: value || null,
      metadata,
      timestamp: FieldValue.serverTimestamp(),
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
      hour: new Date().getHours()
    };
    
    // Store individual activity
    await db.collection('activities').add(activityData);
    
    // Update daily aggregates
    const dailyStatsRef = db.collection('analytics')
      .doc('daily')
      .collection('stats')
      .doc(activityData.date);
    
    await dailyStatsRef.set({
      [`actions.${action}`]: FieldValue.increment(1),
      [`categories.${category}`]: FieldValue.increment(1),
      [`users.${auth.uid}`]: FieldValue.increment(1),
      totalActivities: FieldValue.increment(1),
      lastUpdated: FieldValue.serverTimestamp()
    }, { merge: true });
    
    // Update hourly aggregates
    const hourlyStatsRef = db.collection('analytics')
      .doc('hourly')
      .collection('stats')
      .doc(`${activityData.date}_${activityData.hour}`);
    
    await hourlyStatsRef.set({
      [`actions.${action}`]: FieldValue.increment(1),
      [`categories.${category}`]: FieldValue.increment(1),
      totalActivities: FieldValue.increment(1),
      date: activityData.date,
      hour: activityData.hour,
      lastUpdated: FieldValue.serverTimestamp()
    }, { merge: true });
    
    return { success: true, message: 'Activity tracked successfully' };
    
  } catch (error) {
    logger.error('Error tracking activity:', error);
    throw new HttpsError('internal', 'Failed to track activity');
  }
});

/**
 * Get user analytics (admin only)
 */
exports.getUserAnalytics = onCall(async (request) => {
  try {
    logRequest('getUserAnalytics', request);
    await requireAdmin(request);
    
    const { startDate, endDate, userId } = request.data;
    
    if (!startDate || !endDate) {
      throw new HttpsError('invalid-argument', 'Start date and end date are required');
    }
    
    let query = db.collection('activities')
      .where('date', '>=', startDate)
      .where('date', '<=', endDate)
      .orderBy('date', 'desc');
    
    if (userId) {
      query = query.where('userId', '==', userId);
    }
    
    const snapshot = await query.limit(1000).get();
    const activities = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate()
    }));
    
    // Aggregate data
    const analytics = {
      totalActivities: activities.length,
      uniqueUsers: new Set(activities.map(a => a.userId)).size,
      actionBreakdown: {},
      categoryBreakdown: {},
      dailyBreakdown: {},
      hourlyBreakdown: Array(24).fill(0)
    };
    
    activities.forEach(activity => {
      // Action breakdown
      analytics.actionBreakdown[activity.action] = 
        (analytics.actionBreakdown[activity.action] || 0) + 1;
      
      // Category breakdown
      analytics.categoryBreakdown[activity.category] = 
        (analytics.categoryBreakdown[activity.category] || 0) + 1;
      
      // Daily breakdown
      analytics.dailyBreakdown[activity.date] = 
        (analytics.dailyBreakdown[activity.date] || 0) + 1;
      
      // Hourly breakdown
      if (activity.hour !== undefined) {
        analytics.hourlyBreakdown[activity.hour]++;
      }
    });
    
    return { success: true, analytics };
    
  } catch (error) {
    logger.error('Error getting user analytics:', error);
    throw new HttpsError('internal', 'Failed to get user analytics');
  }
});

/**
 * Get system metrics (admin only)
 */
exports.getSystemMetrics = onCall(async (request) => {
  try {
    logRequest('getSystemMetrics', request);
    await requireAdmin(request);
    
    const { period = '7d' } = request.data;
    
    // Calculate date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }
    
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];
    
    // Get user metrics
    const usersSnapshot = await db.collection('users').get();
    const totalUsers = usersSnapshot.size;
    
    const activeUsersSnapshot = await db.collection('users')
      .where('lastLoginAt', '>=', startDate)
      .get();
    const activeUsers = activeUsersSnapshot.size;
    
    // Get activity metrics
    const activitiesSnapshot = await db.collection('activities')
      .where('date', '>=', startDateStr)
      .where('date', '<=', endDateStr)
      .get();
    
    const totalActivities = activitiesSnapshot.size;
    
    // Get daily stats
    const dailyStatsSnapshot = await db.collection('analytics')
      .doc('daily')
      .collection('stats')
      .where(FieldValue.documentId(), '>=', startDateStr)
      .where(FieldValue.documentId(), '<=', endDateStr)
      .orderBy(FieldValue.documentId())
      .get();
    
    const dailyStats = dailyStatsSnapshot.docs.map(doc => ({
      date: doc.id,
      ...doc.data(),
      lastUpdated: doc.data().lastUpdated?.toDate()
    }));
    
    // Calculate growth metrics
    const previousPeriodStart = new Date(startDate);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const previousActivitiesSnapshot = await db.collection('activities')
      .where('date', '>=', previousPeriodStart.toISOString().split('T')[0])
      .where('date', '<', startDateStr)
      .get();
    
    const previousActivities = previousActivitiesSnapshot.size;
    const activityGrowth = previousActivities > 0 
      ? ((totalActivities - previousActivities) / previousActivities * 100).toFixed(2)
      : 0;
    
    const metrics = {
      users: {
        total: totalUsers,
        active: activeUsers,
        activePercentage: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(2) : 0
      },
      activities: {
        total: totalActivities,
        growth: activityGrowth,
        averagePerDay: (totalActivities / Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)))).toFixed(2)
      },
      dailyStats,
      period: {
        start: startDateStr,
        end: endDateStr,
        days: Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))
      }
    };
    
    return { success: true, metrics };
    
  } catch (error) {
    logger.error('Error getting system metrics:', error);
    throw new HttpsError('internal', 'Failed to get system metrics');
  }
});

/**
 * Generate analytics report (admin only)
 */
exports.generateReport = onCall(async (request) => {
  try {
    logRequest('generateReport', request);
    await requireAdmin(request);
    
    const { 
      reportType = 'summary', 
      startDate, 
      endDate, 
      format = 'json',
      includeCharts = false 
    } = request.data;
    
    if (!startDate || !endDate) {
      throw new HttpsError('invalid-argument', 'Start date and end date are required');
    }
    
    const report = {
      id: `report_${Date.now()}`,
      type: reportType,
      period: { startDate, endDate },
      generatedAt: new Date(),
      data: {}
    };
    
    switch (reportType) {
      case 'summary':
        // Get summary metrics
        const summaryMetrics = await exports.getSystemMetrics.handler({
          data: { period: 'custom', startDate, endDate }
        });
        report.data = summaryMetrics.metrics;
        break;
        
      case 'user_activity':
        // Get detailed user activity
        const userAnalytics = await exports.getUserAnalytics.handler({
          data: { startDate, endDate }
        });
        report.data = userAnalytics.analytics;
        break;
        
      case 'performance':
        // Get performance metrics
        const performanceSnapshot = await db.collection('performance_logs')
          .where('date', '>=', startDate)
          .where('date', '<=', endDate)
          .get();
        
        const performanceData = performanceSnapshot.docs.map(doc => doc.data());
        report.data = {
          totalRequests: performanceData.length,
          averageResponseTime: performanceData.reduce((sum, p) => sum + (p.responseTime || 0), 0) / performanceData.length,
          errorRate: (performanceData.filter(p => p.status >= 400).length / performanceData.length * 100).toFixed(2)
        };
        break;
        
      default:
        throw new HttpsError('invalid-argument', 'Invalid report type');
    }
    
    // Store report
    await db.collection('reports').add(report);
    
    return { 
      success: true, 
      report: format === 'json' ? report : { id: report.id, downloadUrl: `reports/${report.id}` }
    };
    
  } catch (error) {
    logger.error('Error generating report:', error);
    throw new HttpsError('internal', 'Failed to generate report');
  }
});

/**
 * Get popular content/features (admin only)
 */
exports.getPopularContent = onCall(async (request) => {
  try {
    logRequest('getPopularContent', request);
    await requireAdmin(request);
    
    const { period = '7d', limit = 10 } = request.data;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(period.replace('d', '')));
    
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];
    
    // Get page views
    const pageViewsSnapshot = await db.collection('activities')
      .where('category', '==', 'page_view')
      .where('date', '>=', startDateStr)
      .where('date', '<=', endDateStr)
      .get();
    
    const pageViews = {};
    pageViewsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      const page = data.label || data.action;
      pageViews[page] = (pageViews[page] || 0) + 1;
    });
    
    // Get feature usage
    const featureUsageSnapshot = await db.collection('activities')
      .where('category', '==', 'feature_usage')
      .where('date', '>=', startDateStr)
      .where('date', '<=', endDateStr)
      .get();
    
    const featureUsage = {};
    featureUsageSnapshot.docs.forEach(doc => {
      const data = doc.data();
      const feature = data.action;
      featureUsage[feature] = (featureUsage[feature] || 0) + 1;
    });
    
    // Sort and limit results
    const topPages = Object.entries(pageViews)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([page, views]) => ({ page, views }));
    
    const topFeatures = Object.entries(featureUsage)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([feature, usage]) => ({ feature, usage }));
    
    return {
      success: true,
      data: {
        topPages,
        topFeatures,
        period: { start: startDateStr, end: endDateStr }
      }
    };
    
  } catch (error) {
    logger.error('Error getting popular content:', error);
    throw new HttpsError('internal', 'Failed to get popular content');
  }
});

module.exports = {
  // Export handlers for internal use
  getSystemMetrics: { handler: exports.getSystemMetrics },
  getUserAnalytics: { handler: exports.getUserAnalytics }
};