/**
 * Browser-based logging test utility
 * Import this in the browser console to test logging functionality
 */

import logger, { setUserId, clearUserId } from './logger.js';
import { DatabaseService } from '../services/databaseService.js';

/**
 * Comprehensive logging test for browser environment
 */
export async function runLoggingTest() {
  console.log('🧪 Starting Browser Logging Test...\n');
  
  const results = {
    tests: [],
    success: true,
    errors: []
  };

  try {
    // Test 1: Basic Console Logging
    console.log('📝 Test 1: Basic Console Logging');
    logger.info('Test info message from browser');
    logger.warn('Test warning message from browser');
    logger.error('Test error message from browser');
    results.tests.push({ name: 'Basic Console Logging', status: 'passed' });

    // Test 2: Database Logging (if enabled)
    console.log('\n📝 Test 2: Database Logging');
    try {
      await logger.saveToDatabase('INFO', 'Browser test log entry', { 
        component: 'BrowserTest',
        action: 'test_logging'
      });
      results.tests.push({ name: 'Database Logging', status: 'passed' });
    } catch (error) {
      console.warn('Database logging failed:', error.message);
      results.tests.push({ name: 'Database Logging', status: 'failed', error: error.message });
      results.errors.push(`Database logging: ${error.message}`);
    }

    // Test 3: User Context Logging
    console.log('\n📝 Test 3: User Context Logging');
    setUserId('browser-test-user-123');
    logger.info('Message with user context from browser');
    results.tests.push({ name: 'User Context Logging', status: 'passed' });

    // Test 4: Metadata Logging
    console.log('\n📝 Test 4: Metadata Logging');
    logger.info('Message with metadata', {
      component: 'BrowserTest',
      action: 'metadata_test',
      data: { testId: 'browser-001', timestamp: Date.now() }
    });
    results.tests.push({ name: 'Metadata Logging', status: 'passed' });

    // Wait for async operations
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 5: Database Retrieval (if database logging is working)
    console.log('\n📝 Test 5: Database Log Retrieval');
    try {
      const recentLogs = await DatabaseService.getLogs({ limit: 5 });
      if (recentLogs.success && recentLogs.data.length > 0) {
        console.log(`✅ Retrieved ${recentLogs.data.length} logs from database`);
        recentLogs.data.forEach((log, index) => {
          console.log(`   ${index + 1}. [${log.level}] ${log.message}`);
        });
        results.tests.push({ name: 'Database Log Retrieval', status: 'passed', count: recentLogs.data.length });
      } else {
        console.log('⚠️ No logs retrieved or database access failed');
        results.tests.push({ name: 'Database Log Retrieval', status: 'warning', message: 'No logs found' });
      }
    } catch (error) {
      console.warn('Database retrieval failed:', error.message);
      results.tests.push({ name: 'Database Log Retrieval', status: 'failed', error: error.message });
      results.errors.push(`Database retrieval: ${error.message}`);
    }

    // Clean up
    clearUserId();
    
    console.log('\n✅ Browser logging test completed!');
    console.log('\n📊 Test Results Summary:');
    results.tests.forEach(test => {
      const status = test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⚠️';
      console.log(`   ${status} ${test.name}`);
      if (test.error) console.log(`      Error: ${test.error}`);
      if (test.count) console.log(`      Count: ${test.count}`);
    });

    if (results.errors.length > 0) {
      results.success = false;
      console.log('\n⚠️ Some tests failed. Check the errors above.');
    }

    return results;

  } catch (error) {
    console.error('❌ Browser logging test failed:', error);
    results.success = false;
    results.errors.push(`Test execution: ${error.message}`);
    return results;
  }
}

/**
 * Quick test function for immediate execution
 */
export function quickLogTest() {
  console.log('🚀 Quick Log Test');
  logger.info('Quick test message');
  logger.warn('Quick test warning');
  logger.error('Quick test error');
  console.log('✅ Quick test completed - check console and database');
}

// Auto-expose to window for easy access
if (typeof window !== 'undefined') {
  window.runLoggingTest = runLoggingTest;
  window.quickLogTest = quickLogTest;
  console.log('🔧 Browser logging test utilities loaded!');
  console.log('   Run: window.runLoggingTest() for full test');
  console.log('   Run: window.quickLogTest() for quick test');
}