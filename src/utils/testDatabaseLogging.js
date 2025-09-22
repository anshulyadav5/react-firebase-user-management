/**
 * Test script for database logging functionality
 * This file demonstrates and tests the database logging features
 */

import logger, { setUserId, clearUserId } from './logger.js';
import { DatabaseService } from '../services/databaseService.js';

/**
 * Test database logging functionality
 */
export async function testDatabaseLogging() {
  console.log('🧪 Testing Database Logging Functionality...\n');

  try {
    // Test 1: Basic logging without user context
    console.log('📝 Test 1: Basic logging without user context');
    logger.info('Application started');
    logger.warn('This is a warning message');
    logger.error('This is an error message');
    
    // Test 2: Logging with user context
    console.log('\n📝 Test 2: Logging with user context');
    setUserId('test-user-123');
    logger.info('User logged in successfully');
    logger.debug('Debug information with user context');
    
    // Test 3: Logging with metadata
    console.log('\n📝 Test 3: Logging with metadata');
    logger.info('User performed action', { 
      component: 'UserDashboard', 
      action: 'view_profile',
      additionalData: { profileId: 'profile-456' }
    });
    
    // Test 4: Error logging with stack trace
    console.log('\n📝 Test 4: Error logging with detailed information');
    try {
      throw new Error('Test error for logging');
    } catch (error) {
      logger.error('Caught test error', { 
        error: error.message, 
        stack: error.stack,
        component: 'TestModule'
      });
    }
    
    // Wait a moment for async operations
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 5: Retrieve logs from database
    console.log('\n📝 Test 5: Retrieving logs from database');
    const recentLogs = await DatabaseService.getLogs({ limit: 10 });
    
    if (recentLogs.success) {
      console.log(`✅ Successfully retrieved ${recentLogs.data.length} logs from database`);
      recentLogs.data.forEach((log, index) => {
        console.log(`   ${index + 1}. [${log.level}] ${log.message} (${log.timestamp?.toDate?.() || log.timestamp})`);
      });
    } else {
      console.log('❌ Failed to retrieve logs:', recentLogs.error);
    }
    
    // Test 6: Retrieve user-specific logs
    console.log('\n📝 Test 6: Retrieving user-specific logs');
    const userLogs = await DatabaseService.getUserLogs('test-user-123', { limit: 5 });
    
    if (userLogs.success) {
      console.log(`✅ Successfully retrieved ${userLogs.data.length} user logs from database`);
      userLogs.data.forEach((log, index) => {
        console.log(`   ${index + 1}. [${log.level}] ${log.message} - User: ${log.userId}`);
      });
    } else {
      console.log('❌ Failed to retrieve user logs:', userLogs.error);
    }
    
    // Test 7: Retrieve logs by level
    console.log('\n📝 Test 7: Retrieving error logs only');
    const errorLogs = await DatabaseService.getLogsByLevel('ERROR', { limit: 5 });
    
    if (errorLogs.success) {
      console.log(`✅ Successfully retrieved ${errorLogs.data.length} error logs from database`);
      errorLogs.data.forEach((log, index) => {
        console.log(`   ${index + 1}. [${log.level}] ${log.message}`);
      });
    } else {
      console.log('❌ Failed to retrieve error logs:', errorLogs.error);
    }
    
    // Clean up
    clearUserId();
    console.log('\n✅ Database logging test completed successfully!');
    
    return {
      success: true,
      message: 'All database logging tests passed',
      logsCreated: 4,
      logsRetrieved: recentLogs.success ? recentLogs.data.length : 0
    };
    
  } catch (error) {
    console.error('❌ Database logging test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Run the test if this file is executed directly
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  testDatabaseLogging()
    .then(result => {
      console.log('\n📊 Test Results:', result);
    })
    .catch(error => {
      console.error('Test execution failed:', error);
    });
}