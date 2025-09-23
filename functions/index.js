/**
 * Firebase Functions Entry Point
 * Exports all cloud functions for the React Firebase User Management app
 */

const { initializeApp } = require('firebase-admin/app');
const { setGlobalOptions } = require('firebase-functions');

// Initialize Firebase Admin
initializeApp();

// Set global options for cost control
setGlobalOptions({ maxInstances: 10 });

// Import and export authentication functions
const {
  createUserProfile,
  updateUserProfile,
  deleteUserAccount,
  trackUserLogin
} = require('./src/auth/authFunctions');

exports.createUserProfile = createUserProfile;
exports.updateUserProfile = updateUserProfile;
exports.deleteUserAccount = deleteUserAccount;
exports.trackUserLogin = trackUserLogin;

// Import and export user management functions
const {
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  searchUsers
} = require('./src/users/userFunctions');

exports.getUserById = getUserById;
exports.getAllUsers = getAllUsers;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
exports.searchUsers = searchUsers;

// Import and export database functions
const {
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  queryDocuments,
  batchOperations
} = require('./src/database/databaseFunctions');

exports.createDocument = createDocument;
exports.getDocument = getDocument;
exports.updateDocument = updateDocument;
exports.deleteDocument = deleteDocument;
exports.queryDocuments = queryDocuments;
exports.batchOperations = batchOperations;
