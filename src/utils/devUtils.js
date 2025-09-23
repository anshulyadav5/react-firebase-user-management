import { logger } from './logger';
import { QuickActions } from './quickActions';

/**
 * Development utilities setup
 * Provides development-only tools and debugging capabilities
 */
export function setupDevUtils() {
  try {
    // Make utilities available globally for development
    window.QuickActions = QuickActions;
    
    // Add development logging helpers
    window.devLogger = {
      test: () => logger.info('Development logger test', { component: 'devUtils' }),
      clear: () => console.clear(),
      level: (level) => logger.setLevel(level)
    };
    
    logger.info('Development utilities initialized', {
      component: 'devUtils',
      utilities: ['QuickActions', 'devLogger']
    });
    
  } catch (error) {
    logger.error('Failed to setup development utilities', {
      error: error.message,
      component: 'devUtils'
    });
  }
}

export default { setupDevUtils };