/**
 * Simple browser-compatible test for logging functionality
 * Run this in the browser console to test logging
 */

// Test logging functionality in browser
window.testLogging = function() {
  console.log('🧪 Testing Logging Functionality...');
  
  // Import logger from global scope (if available)
  if (typeof window.logger === 'undefined') {
    console.log('❌ Logger not available in global scope');
    console.log('💡 Try running: import("./src/utils/logger.js").then(m => window.logger = m.default)');
    return;
  }
  
  const logger = window.logger;
  
  // Test 1: Basic logging
  console.log('📝 Test 1: Basic logging');
  logger.info('Test info message');
  logger.warn('Test warning message');
  logger.error('Test error message');
  
  // Test 2: Debug logging (if enabled)
  console.log('📝 Test 2: Debug logging');
  logger.debug('Test debug message');
  
  // Test 3: User context
  console.log('📝 Test 3: User context');
  logger.setUserId('test-user-browser');
  logger.info('Message with user context');
  
  console.log('✅ Logging test completed! Check the database for saved logs.');
  
  return {
    success: true,
    message: 'Browser logging test completed'
  };
};

// Auto-run if logger is available
if (typeof window !== 'undefined') {
  console.log('🔧 Logging test utility loaded. Run window.testLogging() to test.');
}