/**
 * Database Configuration and Utilities
 * Provides database connection, configuration, and utility functions
 */

const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');

// Initialize Firestore
const db = getFirestore();

/**
 * Database configuration
 */
const dbConfig = {
  // Collection names
  collections: {
    users: 'users',
    userProfiles: 'userProfiles',
    analytics: 'analytics',
    notifications: 'notifications',
    emailLogs: 'emailLogs',
    backups: 'backups',
    webhookEvents: 'webhookEvents',
    auditLogs: 'auditLogs',
    systemMetrics: 'systemMetrics',
    subscriptions: 'subscriptions',
    payments: 'payments',
    sessions: 'sessions',
    apiKeys: 'apiKeys',
    settings: 'settings'
  },
  
  // Batch operation limits
  batchLimits: {
    maxOperations: 500,
    maxSize: 10 * 1024 * 1024 // 10MB
  },
  
  // Query limits
  queryLimits: {
    defaultLimit: 50,
    maxLimit: 1000
  },
  
  // Retry configuration
  retry: {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 5000
  }
};

/**
 * Database utility functions
 */
class DatabaseUtils {
  
  /**
   * Get a document with retry logic
   */
  static async getDocument(collection, docId, options = {}) {
    const { retries = 3, includeMetadata = false } = options;
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const docRef = db.collection(collection).doc(docId);
        const doc = await docRef.get();
        
        if (!doc.exists) {
          return null;
        }
        
        const data = doc.data();
        
        if (includeMetadata) {
          return {
            id: doc.id,
            data,
            metadata: {
              createTime: doc.createTime,
              updateTime: doc.updateTime,
              readTime: doc.readTime
            }
          };
        }
        
        return { id: doc.id, ...data };
        
      } catch (error) {
        if (attempt === retries) {
          logger.error(`Failed to get document after ${retries} attempts:`, error);
          throw error;
        }
        
        const delay = Math.min(
          dbConfig.retry.baseDelay * Math.pow(2, attempt - 1),
          dbConfig.retry.maxDelay
        );
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  /**
   * Create or update a document with automatic timestamps
   */
  static async setDocument(collection, docId, data, options = {}) {
    const { merge = false, addTimestamps = true } = options;
    
    try {
      const docRef = db.collection(collection).doc(docId);
      const timestamp = FieldValue.serverTimestamp();
      
      let documentData = { ...data };
      
      if (addTimestamps) {
        if (merge) {
          documentData.updatedAt = timestamp;
        } else {
          documentData.createdAt = timestamp;
          documentData.updatedAt = timestamp;
        }
      }
      
      await docRef.set(documentData, { merge });
      
      return { id: docId, ...documentData };
      
    } catch (error) {
      logger.error('Error setting document:', error);
      throw error;
    }
  }
  
  /**
   * Add a document with automatic ID generation
   */
  static async addDocument(collection, data, options = {}) {
    const { addTimestamps = true } = options;
    
    try {
      const collectionRef = db.collection(collection);
      const timestamp = FieldValue.serverTimestamp();
      
      let documentData = { ...data };
      
      if (addTimestamps) {
        documentData.createdAt = timestamp;
        documentData.updatedAt = timestamp;
      }
      
      const docRef = await collectionRef.add(documentData);
      
      return { id: docRef.id, ...documentData };
      
    } catch (error) {
      logger.error('Error adding document:', error);
      throw error;
    }
  }
  
  /**
   * Update a document with automatic timestamp
   */
  static async updateDocument(collection, docId, data, options = {}) {
    const { addTimestamp = true, merge = false } = options;
    
    try {
      const docRef = db.collection(collection).doc(docId);
      
      let updateData = { ...data };
      
      if (addTimestamp) {
        updateData.updatedAt = FieldValue.serverTimestamp();
      }
      
      if (merge) {
        await docRef.set(updateData, { merge: true });
      } else {
        await docRef.update(updateData);
      }
      
      return { id: docId, ...updateData };
      
    } catch (error) {
      logger.error('Error updating document:', error);
      throw error;
    }
  }
  
  /**
   * Delete a document
   */
  static async deleteDocument(collection, docId) {
    try {
      const docRef = db.collection(collection).doc(docId);
      await docRef.delete();
      
      return { id: docId, deleted: true };
      
    } catch (error) {
      logger.error('Error deleting document:', error);
      throw error;
    }
  }
  
  /**
   * Query documents with pagination and filtering
   */
  static async queryDocuments(collection, options = {}) {
    const {
      where = [],
      orderBy = [],
      limit = dbConfig.queryLimits.defaultLimit,
      startAfter = null,
      select = null
    } = options;
    
    try {
      let query = db.collection(collection);
      
      // Apply where clauses
      where.forEach(([field, operator, value]) => {
        query = query.where(field, operator, value);
      });
      
      // Apply ordering
      orderBy.forEach(([field, direction = 'asc']) => {
        query = query.orderBy(field, direction);
      });
      
      // Apply pagination
      if (startAfter) {
        query = query.startAfter(startAfter);
      }
      
      // Apply limit
      const queryLimit = Math.min(limit, dbConfig.queryLimits.maxLimit);
      query = query.limit(queryLimit);
      
      // Apply field selection
      if (select && select.length > 0) {
        query = query.select(...select);
      }
      
      const snapshot = await query.get();
      
      const documents = [];
      snapshot.forEach(doc => {
        documents.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return {
        documents,
        hasMore: documents.length === queryLimit,
        lastDocument: documents.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null
      };
      
    } catch (error) {
      logger.error('Error querying documents:', error);
      throw error;
    }
  }
  
  /**
   * Perform batch operations
   */
  static async batchOperations(operations) {
    try {
      if (operations.length > dbConfig.batchLimits.maxOperations) {
        throw new Error(`Batch size exceeds limit of ${dbConfig.batchLimits.maxOperations}`);
      }
      
      const batch = db.batch();
      const timestamp = FieldValue.serverTimestamp();
      
      operations.forEach(operation => {
        const { type, collection, docId, data } = operation;
        const docRef = db.collection(collection).doc(docId);
        
        switch (type) {
          case 'set':
            batch.set(docRef, {
              ...data,
              createdAt: timestamp,
              updatedAt: timestamp
            });
            break;
            
          case 'update':
            batch.update(docRef, {
              ...data,
              updatedAt: timestamp
            });
            break;
            
          case 'delete':
            batch.delete(docRef);
            break;
            
          default:
            throw new Error(`Unknown batch operation type: ${type}`);
        }
      });
      
      await batch.commit();
      
      return {
        success: true,
        operationsCount: operations.length,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      logger.error('Error performing batch operations:', error);
      throw error;
    }
  }
  
  /**
   * Get collection statistics
   */
  static async getCollectionStats(collection) {
    try {
      const snapshot = await db.collection(collection).get();
      
      let totalSize = 0;
      let documentCount = 0;
      
      snapshot.forEach(doc => {
        documentCount++;
        // Approximate document size calculation
        totalSize += JSON.stringify(doc.data()).length;
      });
      
      return {
        collection,
        documentCount,
        approximateSize: totalSize,
        lastUpdated: new Date().toISOString()
      };
      
    } catch (error) {
      logger.error('Error getting collection stats:', error);
      throw error;
    }
  }
  
  /**
   * Create database indexes programmatically
   */
  static async createIndexes() {
    try {
      // Note: Firestore indexes are typically created through the Firebase console
      // or using the Firebase CLI. This is a placeholder for index management.
      
      const indexConfigs = [
        {
          collection: 'users',
          fields: [
            { field: 'email', order: 'ASCENDING' },
            { field: 'createdAt', order: 'DESCENDING' }
          ]
        },
        {
          collection: 'analytics',
          fields: [
            { field: 'userId', order: 'ASCENDING' },
            { field: 'timestamp', order: 'DESCENDING' }
          ]
        },
        {
          collection: 'notifications',
          fields: [
            { field: 'userId', order: 'ASCENDING' },
            { field: 'read', order: 'ASCENDING' },
            { field: 'createdAt', order: 'DESCENDING' }
          ]
        }
      ];
      
      logger.info('Index configurations defined:', indexConfigs);
      
      return {
        message: 'Index configurations logged. Create indexes using Firebase CLI or console.',
        configs: indexConfigs
      };
      
    } catch (error) {
      logger.error('Error in index management:', error);
      throw error;
    }
  }
  
  /**
   * Backup collection data
   */
  static async backupCollection(collection, options = {}) {
    const { batchSize = 100, includeSubcollections = false } = options;
    
    try {
      const backupData = [];
      let lastDoc = null;
      let hasMore = true;
      
      while (hasMore) {
        let query = db.collection(collection).limit(batchSize);
        
        if (lastDoc) {
          query = query.startAfter(lastDoc);
        }
        
        const snapshot = await query.get();
        
        if (snapshot.empty) {
          hasMore = false;
          break;
        }
        
        for (const doc of snapshot.docs) {
          const docData = {
            id: doc.id,
            data: doc.data()
          };
          
          if (includeSubcollections) {
            const subcollections = await doc.ref.listCollections();
            docData.subcollections = {};
            
            for (const subcollection of subcollections) {
              const subSnapshot = await subcollection.get();
              docData.subcollections[subcollection.id] = [];
              
              subSnapshot.forEach(subDoc => {
                docData.subcollections[subcollection.id].push({
                  id: subDoc.id,
                  data: subDoc.data()
                });
              });
            }
          }
          
          backupData.push(docData);
        }
        
        lastDoc = snapshot.docs[snapshot.docs.length - 1];
        hasMore = snapshot.docs.length === batchSize;
      }
      
      return {
        collection,
        documentCount: backupData.length,
        data: backupData,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      logger.error('Error backing up collection:', error);
      throw error;
    }
  }
  
  /**
   * Restore collection data
   */
  static async restoreCollection(collection, backupData, options = {}) {
    const { overwrite = false, batchSize = 500 } = options;
    
    try {
      const batches = [];
      let currentBatch = db.batch();
      let operationCount = 0;
      
      for (const docData of backupData.data) {
        const docRef = db.collection(collection).doc(docData.id);
        
        if (overwrite) {
          currentBatch.set(docRef, docData.data);
        } else {
          currentBatch.set(docRef, docData.data, { merge: true });
        }
        
        operationCount++;
        
        if (operationCount >= batchSize) {
          batches.push(currentBatch);
          currentBatch = db.batch();
          operationCount = 0;
        }
      }
      
      if (operationCount > 0) {
        batches.push(currentBatch);
      }
      
      // Execute all batches
      for (const batch of batches) {
        await batch.commit();
      }
      
      return {
        collection,
        restoredCount: backupData.data.length,
        batchCount: batches.length,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      logger.error('Error restoring collection:', error);
      throw error;
    }
  }
}

/**
 * Database connection health check
 */
const healthCheck = async () => {
  try {
    // Test basic connectivity
    const testDoc = await db.collection('health').doc('test').get();
    
    // Test write operation
    await db.collection('health').doc('test').set({
      timestamp: FieldValue.serverTimestamp(),
      status: 'healthy'
    });
    
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      latency: Date.now() - Date.now() // Placeholder for actual latency measurement
    };
    
  } catch (error) {
    logger.error('Database health check failed:', error);
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

module.exports = {
  db,
  dbConfig,
  DatabaseUtils,
  healthCheck,
  FieldValue,
  Timestamp
};