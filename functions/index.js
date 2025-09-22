const { initializeApp } = require('firebase-admin/app');

// Initialize Firebase Admin
initializeApp();

// Set global options
const globalOptions = {
  maxInstances: 10,
};

// Auth functions
const {
  createUserProfile,
  updateUserProfile,
  deleteUserAccount,
  trackUserLogin
} = require('./src/auth/authFunctions');

// User management functions
const {
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  searchUsers
} = require('./src/users/userFunctions');

// Database functions
const {
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  queryDocuments,
  batchOperations
} = require('./src/database/databaseFunctions');

// Email service functions
const {
  sendEmail,
  sendBulkEmail,
  getEmailTemplates,
  getEmailHistory
} = require('./src/services/emailService');

// Analytics service functions
const {
  trackActivity,
  getUserAnalytics,
  getSystemMetrics,
  generateReport,
  getPopularContent
} = require('./src/services/analyticsService');

// Notification service functions
const {
  sendNotification,
  getUserNotifications,
  markNotificationRead,
  updateNotificationPreferences,
  subscribeToTopic,
  unsubscribeFromTopic,
  updateFCMToken,
  getNotificationStats
} = require('./src/services/notificationService');

// Backup service functions
const {
  createBackup,
  restoreBackup,
  listBackups,
  deleteBackup,
  scheduledBackup,
  performMaintenance
} = require('./src/utils/backupService');

// Import services
const emailService = require('./src/services/emailService');
const analyticsService = require('./src/services/analyticsService');
const notificationService = require('./src/services/notificationService');
const backupService = require('./src/utils/backupService');

// Import API routes and webhooks
const apiRoutes = require('./src/api/apiRoutes');
const webhooks = require('./src/api/webhooks');

// Export all functions
module.exports = {
  // Auth functions
  ...authFunctions,
  
  // User functions
  ...userFunctions,
  
  // Database functions
  ...databaseFunctions,
  
  // Email service functions
  ...emailService,
  
  // Analytics service functions
  ...analyticsService,
  
  // Notification service functions
  ...notificationService,
  
  // Backup service functions
  ...backupService,
  
  // API routes and webhooks
  ...apiRoutes,
  ...webhooks
};
