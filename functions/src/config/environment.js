/**
 * Environment Configuration
 * Manages environment-specific settings and configurations
 */

const { logger } = require('firebase-functions');

/**
 * Environment types
 */
const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
  TEST: 'test'
};

/**
 * Get current environment
 */
const getCurrentEnvironment = () => {
  return process.env.NODE_ENV || process.env.FUNCTIONS_EMULATOR ? ENVIRONMENTS.DEVELOPMENT : ENVIRONMENTS.PRODUCTION;
};

/**
 * Environment-specific configurations
 */
const environmentConfigs = {
  [ENVIRONMENTS.DEVELOPMENT]: {
    // Development settings
    logging: {
      level: 'debug',
      enableConsole: true,
      enableFirestore: false
    },
    security: {
      enableCors: true,
      allowedOrigins: ['http://localhost:3000', 'http://localhost:5173'],
      enableRateLimit: false,
      rateLimitWindow: 15 * 60 * 1000, // 15 minutes
      rateLimitMax: 1000
    },
    database: {
      enableBackup: false,
      backupInterval: '0 2 * * *', // Daily at 2 AM
      retentionDays: 7
    },
    email: {
      provider: 'console', // Log emails to console instead of sending
      enableTemplates: true,
      enableTracking: false
    },
    analytics: {
      enableTracking: true,
      enableRealtime: true,
      batchSize: 10
    },
    notifications: {
      enablePush: false,
      enableEmail: false,
      enableInApp: true
    },
    cache: {
      ttl: 300, // 5 minutes
      maxSize: 100
    }
  },
  
  [ENVIRONMENTS.STAGING]: {
    // Staging settings
    logging: {
      level: 'info',
      enableConsole: true,
      enableFirestore: true
    },
    security: {
      enableCors: true,
      allowedOrigins: ['https://staging.yourapp.com'],
      enableRateLimit: true,
      rateLimitWindow: 15 * 60 * 1000,
      rateLimitMax: 500
    },
    database: {
      enableBackup: true,
      backupInterval: '0 2 * * *',
      retentionDays: 14
    },
    email: {
      provider: 'sendgrid',
      enableTemplates: true,
      enableTracking: true
    },
    analytics: {
      enableTracking: true,
      enableRealtime: true,
      batchSize: 50
    },
    notifications: {
      enablePush: true,
      enableEmail: true,
      enableInApp: true
    },
    cache: {
      ttl: 600, // 10 minutes
      maxSize: 500
    }
  },
  
  [ENVIRONMENTS.PRODUCTION]: {
    // Production settings
    logging: {
      level: 'warn',
      enableConsole: false,
      enableFirestore: true
    },
    security: {
      enableCors: true,
      allowedOrigins: ['https://yourapp.com', 'https://www.yourapp.com'],
      enableRateLimit: true,
      rateLimitWindow: 15 * 60 * 1000,
      rateLimitMax: 100
    },
    database: {
      enableBackup: true,
      backupInterval: '0 2 * * *',
      retentionDays: 30
    },
    email: {
      provider: 'sendgrid',
      enableTemplates: true,
      enableTracking: true
    },
    analytics: {
      enableTracking: true,
      enableRealtime: false,
      batchSize: 100
    },
    notifications: {
      enablePush: true,
      enableEmail: true,
      enableInApp: true
    },
    cache: {
      ttl: 1800, // 30 minutes
      maxSize: 1000
    }
  },
  
  [ENVIRONMENTS.TEST]: {
    // Test settings
    logging: {
      level: 'error',
      enableConsole: false,
      enableFirestore: false
    },
    security: {
      enableCors: false,
      allowedOrigins: [],
      enableRateLimit: false,
      rateLimitWindow: 0,
      rateLimitMax: 0
    },
    database: {
      enableBackup: false,
      backupInterval: null,
      retentionDays: 1
    },
    email: {
      provider: 'mock',
      enableTemplates: false,
      enableTracking: false
    },
    analytics: {
      enableTracking: false,
      enableRealtime: false,
      batchSize: 1
    },
    notifications: {
      enablePush: false,
      enableEmail: false,
      enableInApp: false
    },
    cache: {
      ttl: 60, // 1 minute
      maxSize: 10
    }
  }
};

/**
 * Get configuration for current environment
 */
const getConfig = (section = null) => {
  const currentEnv = getCurrentEnvironment();
  const config = environmentConfigs[currentEnv];
  
  if (!config) {
    logger.error(`Configuration not found for environment: ${currentEnv}`);
    return environmentConfigs[ENVIRONMENTS.DEVELOPMENT];
  }
  
  if (section) {
    return config[section] || {};
  }
  
  return config;
};

/**
 * Environment-specific secrets and API keys
 */
const getSecrets = () => {
  const currentEnv = getCurrentEnvironment();
  
  // In production, these should come from Firebase Functions config or Secret Manager
  const secrets = {
    [ENVIRONMENTS.DEVELOPMENT]: {
      sendgridApiKey: process.env.SENDGRID_API_KEY_DEV,
      stripeSecretKey: process.env.STRIPE_SECRET_KEY_DEV,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET_DEV,
      twilioAccountSid: process.env.TWILIO_ACCOUNT_SID_DEV,
      twilioAuthToken: process.env.TWILIO_AUTH_TOKEN_DEV,
      jwtSecret: process.env.JWT_SECRET_DEV || 'dev-secret-key',
      encryptionKey: process.env.ENCRYPTION_KEY_DEV || 'dev-encryption-key'
    },
    
    [ENVIRONMENTS.STAGING]: {
      sendgridApiKey: process.env.SENDGRID_API_KEY_STAGING,
      stripeSecretKey: process.env.STRIPE_SECRET_KEY_STAGING,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET_STAGING,
      twilioAccountSid: process.env.TWILIO_ACCOUNT_SID_STAGING,
      twilioAuthToken: process.env.TWILIO_AUTH_TOKEN_STAGING,
      jwtSecret: process.env.JWT_SECRET_STAGING,
      encryptionKey: process.env.ENCRYPTION_KEY_STAGING
    },
    
    [ENVIRONMENTS.PRODUCTION]: {
      sendgridApiKey: process.env.SENDGRID_API_KEY,
      stripeSecretKey: process.env.STRIPE_SECRET_KEY,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
      twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
      jwtSecret: process.env.JWT_SECRET,
      encryptionKey: process.env.ENCRYPTION_KEY
    },
    
    [ENVIRONMENTS.TEST]: {
      sendgridApiKey: 'test-sendgrid-key',
      stripeSecretKey: 'test-stripe-key',
      stripeWebhookSecret: 'test-webhook-secret',
      twilioAccountSid: 'test-twilio-sid',
      twilioAuthToken: 'test-twilio-token',
      jwtSecret: 'test-jwt-secret',
      encryptionKey: 'test-encryption-key'
    }
  };
  
  return secrets[currentEnv] || secrets[ENVIRONMENTS.DEVELOPMENT];
};

/**
 * Feature flags for environment-specific functionality
 */
const getFeatureFlags = () => {
  const currentEnv = getCurrentEnvironment();
  
  const featureFlags = {
    [ENVIRONMENTS.DEVELOPMENT]: {
      enableDebugMode: true,
      enableTestData: true,
      enableMockServices: true,
      enableDetailedLogging: true,
      enablePerformanceMonitoring: false,
      enableA11yTesting: true,
      enableExperimentalFeatures: true
    },
    
    [ENVIRONMENTS.STAGING]: {
      enableDebugMode: false,
      enableTestData: true,
      enableMockServices: false,
      enableDetailedLogging: true,
      enablePerformanceMonitoring: true,
      enableA11yTesting: true,
      enableExperimentalFeatures: true
    },
    
    [ENVIRONMENTS.PRODUCTION]: {
      enableDebugMode: false,
      enableTestData: false,
      enableMockServices: false,
      enableDetailedLogging: false,
      enablePerformanceMonitoring: true,
      enableA11yTesting: false,
      enableExperimentalFeatures: false
    },
    
    [ENVIRONMENTS.TEST]: {
      enableDebugMode: true,
      enableTestData: true,
      enableMockServices: true,
      enableDetailedLogging: false,
      enablePerformanceMonitoring: false,
      enableA11yTesting: false,
      enableExperimentalFeatures: false
    }
  };
  
  return featureFlags[currentEnv] || featureFlags[ENVIRONMENTS.DEVELOPMENT];
};

/**
 * Database connection strings for different environments
 */
const getDatabaseConfig = () => {
  const currentEnv = getCurrentEnvironment();
  
  const dbConfigs = {
    [ENVIRONMENTS.DEVELOPMENT]: {
      projectId: process.env.FIREBASE_PROJECT_ID_DEV || 'your-project-dev',
      databaseURL: process.env.FIREBASE_DATABASE_URL_DEV,
      useEmulator: true,
      emulatorHost: 'localhost',
      emulatorPort: 8080
    },
    
    [ENVIRONMENTS.STAGING]: {
      projectId: process.env.FIREBASE_PROJECT_ID_STAGING || 'your-project-staging',
      databaseURL: process.env.FIREBASE_DATABASE_URL_STAGING,
      useEmulator: false
    },
    
    [ENVIRONMENTS.PRODUCTION]: {
      projectId: process.env.FIREBASE_PROJECT_ID || 'your-project-prod',
      databaseURL: process.env.FIREBASE_DATABASE_URL,
      useEmulator: false
    },
    
    [ENVIRONMENTS.TEST]: {
      projectId: 'test-project',
      databaseURL: 'https://test-project.firebaseio.com',
      useEmulator: true,
      emulatorHost: 'localhost',
      emulatorPort: 8080
    }
  };
  
  return dbConfigs[currentEnv] || dbConfigs[ENVIRONMENTS.DEVELOPMENT];
};

/**
 * Validate environment configuration
 */
const validateConfig = () => {
  const currentEnv = getCurrentEnvironment();
  const config = getConfig();
  const secrets = getSecrets();
  
  const validationErrors = [];
  
  // Check required secrets for production
  if (currentEnv === ENVIRONMENTS.PRODUCTION) {
    const requiredSecrets = ['jwtSecret', 'encryptionKey'];
    
    requiredSecrets.forEach(secret => {
      if (!secrets[secret]) {
        validationErrors.push(`Missing required secret: ${secret}`);
      }
    });
  }
  
  // Check configuration completeness
  const requiredSections = ['logging', 'security', 'database', 'email', 'analytics'];
  
  requiredSections.forEach(section => {
    if (!config[section]) {
      validationErrors.push(`Missing configuration section: ${section}`);
    }
  });
  
  if (validationErrors.length > 0) {
    logger.error('Environment configuration validation failed:', validationErrors);
    return { valid: false, errors: validationErrors };
  }
  
  logger.info(`Environment configuration validated successfully for: ${currentEnv}`);
  return { valid: true, environment: currentEnv };
};

/**
 * Initialize environment
 */
const initializeEnvironment = () => {
  const currentEnv = getCurrentEnvironment();
  const validation = validateConfig();
  
  if (!validation.valid) {
    throw new Error(`Environment configuration invalid: ${validation.errors.join(', ')}`);
  }
  
  logger.info(`Environment initialized: ${currentEnv}`);
  
  return {
    environment: currentEnv,
    config: getConfig(),
    secrets: getSecrets(),
    featureFlags: getFeatureFlags(),
    databaseConfig: getDatabaseConfig()
  };
};

/**
 * Environment utilities
 */
const isProduction = () => getCurrentEnvironment() === ENVIRONMENTS.PRODUCTION;
const isDevelopment = () => getCurrentEnvironment() === ENVIRONMENTS.DEVELOPMENT;
const isStaging = () => getCurrentEnvironment() === ENVIRONMENTS.STAGING;
const isTest = () => getCurrentEnvironment() === ENVIRONMENTS.TEST;

module.exports = {
  ENVIRONMENTS,
  getCurrentEnvironment,
  getConfig,
  getSecrets,
  getFeatureFlags,
  getDatabaseConfig,
  validateConfig,
  initializeEnvironment,
  isProduction,
  isDevelopment,
  isStaging,
  isTest
};