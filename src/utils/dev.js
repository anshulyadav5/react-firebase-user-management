/**
 * Development Utilities
 * Combined development tools including logging, quick actions, and dev setup
 * Consolidates development-specific functionality
 */

// ============================================================================
// LOGGER
// ============================================================================

class Logger {
  constructor() {
    this.levels = {
      DEBUG: 0,
      INFO: 1,
      WARN: 2,
      ERROR: 3
    };
    
    this.currentLevel = process.env.NODE_ENV === 'production' 
      ? this.levels.WARN 
      : this.levels.DEBUG;
    
    this.colors = {
      DEBUG: '#6B7280',
      INFO: '#3B82F6', 
      WARN: '#F59E0B',
      ERROR: '#EF4444'
    };
  }

  setLevel(level) {
    this.currentLevel = this.levels[level] || this.levels.DEBUG;
  }

  shouldLog(level) {
    return this.levels[level] >= this.currentLevel;
  }

  formatMessage(level, message, ...args) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level}]`;
    
    if (typeof message === 'object') {
      return { prefix, message: JSON.stringify(message, null, 2), args };
    }
    
    return { prefix, message, args };
  }

  logToConsole(level, message, ...args) {
    if (!this.shouldLog(level)) return;
    
    const { prefix, message: formattedMessage, args: formattedArgs } = this.formatMessage(level, message, ...args);
    const color = this.colors[level];
    
    console.log(
      `%c${prefix}%c ${formattedMessage}`,
      `color: ${color}; font-weight: bold;`,
      'color: inherit;',
      ...formattedArgs
    );
  }

  async logToDatabase(level, message, metadata = {}) {
    if (process.env.NODE_ENV === 'production') return;
    
    try {
      // In a real app, you might want to store logs in Firestore
      // For now, we'll just store in localStorage for development
      const logs = JSON.parse(localStorage.getItem('dev_logs') || '[]');
      const logEntry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        level,
        message: typeof message === 'object' ? JSON.stringify(message) : message,
        metadata,
        url: window.location.href,
        userAgent: navigator.userAgent
      };
      
      logs.push(logEntry);
      
      // Keep only last 100 logs
      if (logs.length > 100) {
        logs.splice(0, logs.length - 100);
      }
      
      localStorage.setItem('dev_logs', JSON.stringify(logs));
    } catch (error) {
      console.error('Failed to log to database:', error);
    }
  }

  debug(message, ...args) {
    this.logToConsole('DEBUG', message, ...args);
    this.logToDatabase('DEBUG', message, { args });
  }

  info(message, ...args) {
    this.logToConsole('INFO', message, ...args);
    this.logToDatabase('INFO', message, { args });
  }

  warn(message, ...args) {
    this.logToConsole('WARN', message, ...args);
    this.logToDatabase('WARN', message, { args });
  }

  error(message, ...args) {
    this.logToConsole('ERROR', message, ...args);
    this.logToDatabase('ERROR', message, { args });
  }

  log(level, message, ...args) {
    switch (level.toUpperCase()) {
      case 'DEBUG':
        this.debug(message, ...args);
        break;
      case 'INFO':
        this.info(message, ...args);
        break;
      case 'WARN':
        this.warn(message, ...args);
        break;
      case 'ERROR':
        this.error(message, ...args);
        break;
      default:
        this.info(message, ...args);
    }
  }

  // Utility methods
  group(label) {
    console.group(label);
  }

  groupEnd() {
    console.groupEnd();
  }

  table(data) {
    console.table(data);
  }

  time(label) {
    console.time(label);
  }

  timeEnd(label) {
    console.timeEnd(label);
  }

  clear() {
    console.clear();
    localStorage.removeItem('dev_logs');
  }

  // Get stored logs
  getLogs() {
    try {
      return JSON.parse(localStorage.getItem('dev_logs') || '[]');
    } catch (error) {
      console.error('Failed to get logs:', error);
      return [];
    }
  }

  // Export logs
  exportLogs() {
    const logs = this.getLogs();
    const dataStr = JSON.stringify(logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dev-logs-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  }
}

// ============================================================================
// QUICK ACTIONS
// ============================================================================

class QuickActions {
  constructor(logger) {
    this.logger = logger;
    this.isEnabled = process.env.NODE_ENV === 'development';
  }

  // System status check
  async checkSystemStatus() {
    if (!this.isEnabled) return;
    
    this.logger.group('🔍 System Status Check');
    
    try {
      // Check localStorage usage
      const storageUsed = new Blob(Object.values(localStorage)).size;
      this.logger.info(`📦 LocalStorage Usage: ${(storageUsed / 1024).toFixed(2)} KB`);
      
      // Check memory usage (if available)
      if (performance.memory) {
        const memory = performance.memory;
        this.logger.info(`🧠 Memory Usage: ${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
      }
      
      // Check network status
      this.logger.info(`🌐 Network Status: ${navigator.onLine ? 'Online' : 'Offline'}`);
      
      // Check service worker status
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        this.logger.info(`⚙️ Service Worker: ${registration ? 'Registered' : 'Not Registered'}`);
      }
      
      // Check Firebase connection (if available)
      if (window.firebase) {
        this.logger.info('🔥 Firebase: Connected');
      }
      
    } catch (error) {
      this.logger.error('❌ System status check failed:', error);
    }
    
    this.logger.groupEnd();
  }

  // Clear all logs
  clearLogs() {
    if (!this.isEnabled) return;
    
    this.logger.clear();
    this.logger.info('🧹 All logs cleared');
  }

  // Performance analytics
  analyzePerformance() {
    if (!this.isEnabled) return;
    
    this.logger.group('📊 Performance Analytics');
    
    try {
      // Navigation timing
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation) {
        this.logger.info(`⏱️ Page Load Time: ${navigation.loadEventEnd - navigation.fetchStart}ms`);
        this.logger.info(`🔄 DOM Content Loaded: ${navigation.domContentLoadedEventEnd - navigation.fetchStart}ms`);
      }
      
      // Resource timing
      const resources = performance.getEntriesByType('resource');
      const slowResources = resources.filter(r => r.duration > 1000);
      if (slowResources.length > 0) {
        this.logger.warn(`🐌 Slow Resources (>1s):`, slowResources.map(r => ({
          name: r.name,
          duration: `${r.duration.toFixed(2)}ms`
        })));
      }
      
      // Largest Contentful Paint
      const lcp = performance.getEntriesByType('largest-contentful-paint');
      if (lcp.length > 0) {
        this.logger.info(`🎨 Largest Contentful Paint: ${lcp[lcp.length - 1].startTime.toFixed(2)}ms`);
      }
      
    } catch (error) {
      this.logger.error('❌ Performance analysis failed:', error);
    }
    
    this.logger.groupEnd();
  }

  // Run system tests
  async runSystemTests() {
    if (!this.isEnabled) return;
    
    this.logger.group('🧪 System Tests');
    
    const tests = [
      {
        name: 'LocalStorage Test',
        test: () => {
          const testKey = '__test__';
          localStorage.setItem(testKey, 'test');
          const result = localStorage.getItem(testKey) === 'test';
          localStorage.removeItem(testKey);
          return result;
        }
      },
      {
        name: 'SessionStorage Test',
        test: () => {
          const testKey = '__test__';
          sessionStorage.setItem(testKey, 'test');
          const result = sessionStorage.getItem(testKey) === 'test';
          sessionStorage.removeItem(testKey);
          return result;
        }
      },
      {
        name: 'IndexedDB Test',
        test: async () => {
          return new Promise((resolve) => {
            const request = indexedDB.open('__test__', 1);
            request.onsuccess = () => {
              request.result.close();
              indexedDB.deleteDatabase('__test__');
              resolve(true);
            };
            request.onerror = () => resolve(false);
          });
        }
      },
      {
        name: 'Fetch API Test',
        test: async () => {
          try {
            const response = await fetch('/favicon.ico', { method: 'HEAD' });
            return response.ok || response.status === 404; // 404 is acceptable for favicon
          } catch {
            return false;
          }
        }
      }
    ];
    
    for (const { name, test } of tests) {
      try {
        const result = await test();
        this.logger.info(`${result ? '✅' : '❌'} ${name}: ${result ? 'PASS' : 'FAIL'}`);
      } catch (error) {
        this.logger.error(`❌ ${name}: ERROR`, error);
      }
    }
    
    this.logger.groupEnd();
  }

  // Export application data
  exportData() {
    if (!this.isEnabled) return;
    
    try {
      const data = {
        localStorage: { ...localStorage },
        sessionStorage: { ...sessionStorage },
        logs: this.logger.getLogs(),
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      };
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `app-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      URL.revokeObjectURL(url);
      this.logger.info('📤 Application data exported');
    } catch (error) {
      this.logger.error('❌ Data export failed:', error);
    }
  }

  // Show help
  showHelp() {
    if (!this.isEnabled) return;
    
    this.logger.group('❓ Quick Actions Help');
    this.logger.info('Available commands:');
    this.logger.info('• QuickActions.checkSystemStatus() - Check system health');
    this.logger.info('• QuickActions.clearLogs() - Clear all logs');
    this.logger.info('• QuickActions.analyzePerformance() - Analyze performance metrics');
    this.logger.info('• QuickActions.runSystemTests() - Run system tests');
    this.logger.info('• QuickActions.exportData() - Export application data');
    this.logger.info('• QuickActions.showHelp() - Show this help');
    this.logger.groupEnd();
  }
}

// ============================================================================
// DEV SETUP
// ============================================================================

export function setupDevUtils() {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  // Create logger instance
  const logger = new Logger();
  
  // Create quick actions instance
  const quickActions = new QuickActions(logger);
  
  // Expose to global scope for easy access in console
  window.devLogger = logger;
  window.QuickActions = quickActions;
  
  // Log initialization
  logger.info('🚀 Development utilities initialized');
  logger.info('💡 Type "QuickActions.showHelp()" for available commands');
  
  return {
    logger,
    quickActions
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

// Create and export logger instance
export const logger = new Logger();

// Export individual classes and functions
export { Logger, QuickActions };

// Default export
export default setupDevUtils;