/**
 * Quick Actions Utility
 * Provides common utility functions for quick operations
 */

import { logger } from './logger';
import { DatabaseService } from '../services/databaseService';
import { UserService } from '../services/userService';

export class QuickActions {
  /**
   * Get system status and health check
   */
  static async getSystemStatus() {
    try {
      const status = {
        timestamp: new Date().toISOString(),
        database: 'checking...',
        users: 'checking...',
        logs: 'checking...'
      };

      // Check database connectivity
      try {
        const testResult = await DatabaseService.getCollectionStats('users');
        status.database = testResult.success ? 'connected' : 'error';
      } catch (error) {
        status.database = 'error';
        logger.error('Database check failed:', error);
      }

      // Check user service
      try {
        const userStats = await UserService.getUserStats();
        status.users = userStats.success ? `${userStats.data.totalUsers} users` : 'error';
      } catch (error) {
        status.users = 'error';
        logger.error('User service check failed:', error);
      }

      // Check logging system
      try {
        const recentLogs = await DatabaseService.getLogs({ limit: 5 });
        status.logs = recentLogs.success ? `${recentLogs.data.length} recent logs` : 'error';
      } catch (error) {
        status.logs = 'error';
        logger.error('Logging system check failed:', error);
      }

      logger.info('System status check completed', status);
      return { success: true, data: status };
    } catch (error) {
      logger.error('System status check failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Quick cleanup of old logs
   */
  static async cleanupOldLogs(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      const result = await DatabaseService.cleanupLogs(cutoffDate);
      logger.info(`Cleaned up logs older than ${daysOld} days`, result);
      
      return result;
    } catch (error) {
      logger.error('Log cleanup failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get quick analytics summary
   */
  static async getQuickAnalytics() {
    try {
      const analytics = {
        timestamp: new Date().toISOString(),
        totalUsers: 0,
        activeUsers: 0,
        totalLogs: 0,
        errorLogs: 0,
        recentActivity: []
      };

      // Get user stats
      const userStats = await UserService.getUserStats();
      if (userStats.success) {
        analytics.totalUsers = userStats.data.totalUsers || 0;
        analytics.activeUsers = userStats.data.activeUsers || 0;
      }

      // Get log stats
      const logStats = await DatabaseService.getLogs({ limit: 100 });
      if (logStats.success) {
        analytics.totalLogs = logStats.data.length;
        analytics.errorLogs = logStats.data.filter(log => log.level === 'error').length;
        analytics.recentActivity = logStats.data.slice(0, 10).map(log => ({
          time: log.timestamp,
          level: log.level,
          message: log.message.substring(0, 50) + (log.message.length > 50 ? '...' : '')
        }));
      }

      logger.info('Quick analytics generated', analytics);
      return { success: true, data: analytics };
    } catch (error) {
      logger.error('Quick analytics failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Test all system components
   */
  static async runSystemTest() {
    try {
      const testResults = {
        timestamp: new Date().toISOString(),
        tests: []
      };

      // Test 1: Database connectivity
      try {
        await DatabaseService.getCollectionStats('users');
        testResults.tests.push({ name: 'Database Connectivity', status: 'passed' });
      } catch (error) {
        testResults.tests.push({ name: 'Database Connectivity', status: 'failed', error: error.message });
      }

      // Test 2: User service
      try {
        await UserService.getUserStats();
        testResults.tests.push({ name: 'User Service', status: 'passed' });
      } catch (error) {
        testResults.tests.push({ name: 'User Service', status: 'failed', error: error.message });
      }

      // Test 3: Logging system
      try {
        logger.info('System test log entry');
        const logs = await DatabaseService.getLogs({ limit: 1 });
        testResults.tests.push({ 
          name: 'Logging System', 
          status: logs.success ? 'passed' : 'failed',
          details: logs.success ? `Retrieved ${logs.data.length} logs` : logs.error
        });
      } catch (error) {
        testResults.tests.push({ name: 'Logging System', status: 'failed', error: error.message });
      }

      const passedTests = testResults.tests.filter(test => test.status === 'passed').length;
      const totalTests = testResults.tests.length;
      
      testResults.summary = {
        passed: passedTests,
        failed: totalTests - passedTests,
        total: totalTests,
        success: passedTests === totalTests
      };

      logger.info('System test completed', testResults.summary);
      return { success: true, data: testResults };
    } catch (error) {
      logger.error('System test failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Export system data for backup
   */
  static async exportSystemData() {
    try {
      const exportData = {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        data: {}
      };

      // Export user data (limited for privacy)
      const users = await UserService.getAllUsers({ limit: 1000 });
      if (users.success) {
        exportData.data.users = users.data.map(user => ({
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt
        }));
      }

      // Export recent logs
      const logs = await DatabaseService.getLogs({ limit: 500 });
      if (logs.success) {
        exportData.data.logs = logs.data;
      }

      logger.info('System data exported', { 
        users: exportData.data.users?.length || 0,
        logs: exportData.data.logs?.length || 0
      });

      return { success: true, data: exportData };
    } catch (error) {
      logger.error('System data export failed:', error);
      return { success: false, error: error.message };
    }
  }
}

// Make QuickActions available globally in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  window.QuickActions = QuickActions;
}

export default QuickActions;