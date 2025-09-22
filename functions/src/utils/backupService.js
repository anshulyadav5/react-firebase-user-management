/**
 * Backup Service
 * Handles database backup, restore, and maintenance operations
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const { logger } = require('firebase-functions');
const { requireAdmin, logRequest } = require('../middleware/authMiddleware');

const db = getFirestore();
const storage = getStorage();

/**
 * Create database backup (admin only)
 */
exports.createBackup = onCall(async (request) => {
  try {
    logRequest('createBackup', request);
    await requireAdmin(request);
    
    const { 
      collections = ['users', 'activities', 'notifications', 'reports'],
      includeSubcollections = false,
      compressionLevel = 'standard'
    } = request.data;
    
    const backupId = `backup_${Date.now()}`;
    const backupData = {
      id: backupId,
      collections: {},
      metadata: {
        createdAt: new Date(),
        createdBy: request.auth.uid,
        totalDocuments: 0,
        totalSize: 0,
        compressionLevel,
        includeSubcollections
      }
    };
    
    let totalDocuments = 0;
    let totalSize = 0;
    
    // Backup each collection
    for (const collectionName of collections) {
      try {
        logger.info(`Backing up collection: ${collectionName}`);
        
        const collectionRef = db.collection(collectionName);
        const snapshot = await collectionRef.get();
        
        const documents = {};
        
        for (const doc of snapshot.docs) {
          const docData = doc.data();
          
          // Convert Firestore timestamps to ISO strings
          const serializedData = JSON.parse(JSON.stringify(docData, (key, value) => {
            if (value && typeof value === 'object' && value._seconds !== undefined) {
              return new Date(value._seconds * 1000).toISOString();
            }
            return value;
          }));
          
          documents[doc.id] = serializedData;
          totalDocuments++;
          totalSize += JSON.stringify(serializedData).length;
          
          // Backup subcollections if requested
          if (includeSubcollections) {
            const subcollections = await doc.ref.listCollections();
            if (subcollections.length > 0) {
              documents[doc.id]._subcollections = {};
              
              for (const subcollection of subcollections) {
                const subSnapshot = await subcollection.get();
                const subDocuments = {};
                
                subSnapshot.docs.forEach(subDoc => {
                  const subDocData = subDoc.data();
                  const serializedSubData = JSON.parse(JSON.stringify(subDocData, (key, value) => {
                    if (value && typeof value === 'object' && value._seconds !== undefined) {
                      return new Date(value._seconds * 1000).toISOString();
                    }
                    return value;
                  }));
                  
                  subDocuments[subDoc.id] = serializedSubData;
                  totalDocuments++;
                  totalSize += JSON.stringify(serializedSubData).length;
                });
                
                documents[doc.id]._subcollections[subcollection.id] = subDocuments;
              }
            }
          }
        }
        
        backupData.collections[collectionName] = {
          documents,
          count: snapshot.size,
          backedUpAt: new Date()
        };
        
        logger.info(`Completed backup for collection: ${collectionName} (${snapshot.size} documents)`);
        
      } catch (error) {
        logger.error(`Error backing up collection ${collectionName}:`, error);
        backupData.collections[collectionName] = {
          error: error.message,
          backedUpAt: new Date()
        };
      }
    }
    
    backupData.metadata.totalDocuments = totalDocuments;
    backupData.metadata.totalSize = totalSize;
    
    // Store backup metadata in Firestore
    await db.collection('backups').doc(backupId).set({
      id: backupId,
      status: 'completed',
      collections: collections,
      metadata: backupData.metadata,
      createdAt: FieldValue.serverTimestamp()
    });
    
    // Store backup data in Cloud Storage
    const bucket = storage.bucket();
    const backupFile = bucket.file(`backups/${backupId}.json`);
    
    await backupFile.save(JSON.stringify(backupData, null, 2), {
      metadata: {
        contentType: 'application/json',
        metadata: {
          backupId,
          createdBy: request.auth.uid,
          totalDocuments: totalDocuments.toString(),
          totalSize: totalSize.toString()
        }
      }
    });
    
    logger.info(`Backup completed: ${backupId} (${totalDocuments} documents, ${(totalSize / 1024 / 1024).toFixed(2)} MB)`);
    
    return {
      success: true,
      backup: {
        id: backupId,
        totalDocuments,
        totalSize,
        collections: Object.keys(backupData.collections),
        createdAt: backupData.metadata.createdAt
      }
    };
    
  } catch (error) {
    logger.error('Error creating backup:', error);
    throw new HttpsError('internal', 'Failed to create backup');
  }
});

/**
 * Restore from backup (admin only)
 */
exports.restoreBackup = onCall(async (request) => {
  try {
    logRequest('restoreBackup', request);
    await requireAdmin(request);
    
    const { 
      backupId, 
      collections = [], 
      overwriteExisting = false,
      dryRun = false 
    } = request.data;
    
    if (!backupId) {
      throw new HttpsError('invalid-argument', 'Backup ID is required');
    }
    
    // Get backup metadata
    const backupDoc = await db.collection('backups').doc(backupId).get();
    if (!backupDoc.exists) {
      throw new HttpsError('not-found', 'Backup not found');
    }
    
    // Download backup data from Cloud Storage
    const bucket = storage.bucket();
    const backupFile = bucket.file(`backups/${backupId}.json`);
    
    const [exists] = await backupFile.exists();
    if (!exists) {
      throw new HttpsError('not-found', 'Backup file not found in storage');
    }
    
    const [backupContent] = await backupFile.download();
    const backupData = JSON.parse(backupContent.toString());
    
    const restoreResults = {
      id: `restore_${Date.now()}`,
      backupId,
      collections: {},
      metadata: {
        startedAt: new Date(),
        startedBy: request.auth.uid,
        dryRun,
        overwriteExisting
      }
    };
    
    const collectionsToRestore = collections.length > 0 
      ? collections 
      : Object.keys(backupData.collections);
    
    let totalRestored = 0;
    let totalErrors = 0;
    
    // Restore each collection
    for (const collectionName of collectionsToRestore) {
      try {
        logger.info(`${dryRun ? 'Simulating' : 'Restoring'} collection: ${collectionName}`);
        
        const collectionBackup = backupData.collections[collectionName];
        if (!collectionBackup || collectionBackup.error) {
          restoreResults.collections[collectionName] = {
            error: collectionBackup?.error || 'Collection not found in backup',
            restoredAt: new Date()
          };
          continue;
        }
        
        const documents = collectionBackup.documents;
        let restoredCount = 0;
        let errorCount = 0;
        
        if (!dryRun) {
          const batch = db.batch();
          let batchCount = 0;
          
          for (const [docId, docData] of Object.entries(documents)) {
            try {
              const docRef = db.collection(collectionName).doc(docId);
              
              // Check if document exists
              if (!overwriteExisting) {
                const existingDoc = await docRef.get();
                if (existingDoc.exists) {
                  logger.warn(`Skipping existing document: ${collectionName}/${docId}`);
                  continue;
                }
              }
              
              // Prepare document data (remove subcollections for main document)
              const { _subcollections, ...mainDocData } = docData;
              
              // Convert ISO strings back to Firestore timestamps
              const firestoreData = JSON.parse(JSON.stringify(mainDocData, (key, value) => {
                if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
                  return FieldValue.serverTimestamp();
                }
                return value;
              }));
              
              batch.set(docRef, firestoreData, { merge: !overwriteExisting });
              batchCount++;
              restoredCount++;
              
              // Commit batch every 500 operations
              if (batchCount >= 500) {
                await batch.commit();
                batchCount = 0;
              }
              
              // Restore subcollections
              if (_subcollections) {
                for (const [subCollectionName, subDocuments] of Object.entries(_subcollections)) {
                  const subBatch = db.batch();
                  let subBatchCount = 0;
                  
                  for (const [subDocId, subDocData] of Object.entries(subDocuments)) {
                    const subDocRef = docRef.collection(subCollectionName).doc(subDocId);
                    
                    const firestoreSubData = JSON.parse(JSON.stringify(subDocData, (key, value) => {
                      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
                        return FieldValue.serverTimestamp();
                      }
                      return value;
                    }));
                    
                    subBatch.set(subDocRef, firestoreSubData, { merge: !overwriteExisting });
                    subBatchCount++;
                    
                    if (subBatchCount >= 500) {
                      await subBatch.commit();
                      subBatchCount = 0;
                    }
                  }
                  
                  if (subBatchCount > 0) {
                    await subBatch.commit();
                  }
                }
              }
              
            } catch (docError) {
              logger.error(`Error restoring document ${collectionName}/${docId}:`, docError);
              errorCount++;
            }
          }
          
          // Commit remaining batch operations
          if (batchCount > 0) {
            await batch.commit();
          }
        } else {
          // Dry run - just count documents
          restoredCount = Object.keys(documents).length;
        }
        
        restoreResults.collections[collectionName] = {
          documentsRestored: restoredCount,
          errors: errorCount,
          restoredAt: new Date()
        };
        
        totalRestored += restoredCount;
        totalErrors += errorCount;
        
        logger.info(`${dryRun ? 'Simulated' : 'Completed'} restore for collection: ${collectionName} (${restoredCount} documents)`);
        
      } catch (error) {
        logger.error(`Error restoring collection ${collectionName}:`, error);
        restoreResults.collections[collectionName] = {
          error: error.message,
          restoredAt: new Date()
        };
        totalErrors++;
      }
    }
    
    restoreResults.metadata.completedAt = new Date();
    restoreResults.metadata.totalRestored = totalRestored;
    restoreResults.metadata.totalErrors = totalErrors;
    
    // Log restore operation
    if (!dryRun) {
      await db.collection('restore_logs').add(restoreResults);
    }
    
    logger.info(`${dryRun ? 'Simulated' : 'Completed'} restore: ${totalRestored} documents, ${totalErrors} errors`);
    
    return {
      success: true,
      restore: restoreResults
    };
    
  } catch (error) {
    logger.error('Error restoring backup:', error);
    throw new HttpsError('internal', 'Failed to restore backup');
  }
});

/**
 * List available backups (admin only)
 */
exports.listBackups = onCall(async (request) => {
  try {
    logRequest('listBackups', request);
    await requireAdmin(request);
    
    const { limit = 20, orderBy = 'createdAt', orderDirection = 'desc' } = request.data;
    
    const snapshot = await db.collection('backups')
      .orderBy(orderBy, orderDirection)
      .limit(limit)
      .get();
    
    const backups = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate()
    }));
    
    return { success: true, backups };
    
  } catch (error) {
    logger.error('Error listing backups:', error);
    throw new HttpsError('internal', 'Failed to list backups');
  }
});

/**
 * Delete backup (admin only)
 */
exports.deleteBackup = onCall(async (request) => {
  try {
    logRequest('deleteBackup', request);
    await requireAdmin(request);
    
    const { backupId } = request.data;
    
    if (!backupId) {
      throw new HttpsError('invalid-argument', 'Backup ID is required');
    }
    
    // Delete from Firestore
    await db.collection('backups').doc(backupId).delete();
    
    // Delete from Cloud Storage
    const bucket = storage.bucket();
    const backupFile = bucket.file(`backups/${backupId}.json`);
    
    const [exists] = await backupFile.exists();
    if (exists) {
      await backupFile.delete();
    }
    
    return { success: true, message: 'Backup deleted successfully' };
    
  } catch (error) {
    logger.error('Error deleting backup:', error);
    throw new HttpsError('internal', 'Failed to delete backup');
  }
});

/**
 * Scheduled backup (runs daily at 2 AM UTC)
 */
exports.scheduledBackup = onSchedule('0 2 * * *', async (event) => {
  try {
    logger.info('Starting scheduled backup');
    
    const backupResult = await exports.createBackup.handler({
      auth: { uid: 'system' },
      data: {
        collections: ['users', 'activities', 'notifications', 'reports', 'analytics'],
        includeSubcollections: true,
        compressionLevel: 'high'
      }
    });
    
    logger.info('Scheduled backup completed:', backupResult);
    
    // Clean up old backups (keep last 30 days)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30);
    
    const oldBackupsSnapshot = await db.collection('backups')
      .where('createdAt', '<', cutoffDate)
      .get();
    
    const batch = db.batch();
    const bucket = storage.bucket();
    
    for (const doc of oldBackupsSnapshot.docs) {
      batch.delete(doc.ref);
      
      // Delete from storage
      const backupFile = bucket.file(`backups/${doc.id}.json`);
      const [exists] = await backupFile.exists();
      if (exists) {
        await backupFile.delete();
      }
    }
    
    if (!oldBackupsSnapshot.empty) {
      await batch.commit();
      logger.info(`Cleaned up ${oldBackupsSnapshot.size} old backups`);
    }
    
  } catch (error) {
    logger.error('Error in scheduled backup:', error);
  }
});

/**
 * Database maintenance (admin only)
 */
exports.performMaintenance = onCall(async (request) => {
  try {
    logRequest('performMaintenance', request);
    await requireAdmin(request);
    
    const { 
      cleanupOldActivities = true,
      cleanupOldNotifications = true,
      optimizeIndexes = true,
      daysToKeep = 90 
    } = request.data;
    
    const maintenanceResults = {
      id: `maintenance_${Date.now()}`,
      startedAt: new Date(),
      startedBy: request.auth.uid,
      operations: {}
    };
    
    // Clean up old activities
    if (cleanupOldActivities) {
      try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        const oldActivitiesSnapshot = await db.collection('activities')
          .where('timestamp', '<', cutoffDate)
          .limit(1000)
          .get();
        
        if (!oldActivitiesSnapshot.empty) {
          const batch = db.batch();
          oldActivitiesSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
          });
          await batch.commit();
          
          maintenanceResults.operations.cleanupActivities = {
            deleted: oldActivitiesSnapshot.size,
            success: true
          };
        } else {
          maintenanceResults.operations.cleanupActivities = {
            deleted: 0,
            success: true,
            message: 'No old activities to clean up'
          };
        }
      } catch (error) {
        maintenanceResults.operations.cleanupActivities = {
          success: false,
          error: error.message
        };
      }
    }
    
    // Clean up old notifications
    if (cleanupOldNotifications) {
      try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        const oldNotificationsSnapshot = await db.collection('notifications')
          .where('createdAt', '<', cutoffDate)
          .where('read', '==', true)
          .limit(1000)
          .get();
        
        if (!oldNotificationsSnapshot.empty) {
          const batch = db.batch();
          oldNotificationsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
          });
          await batch.commit();
          
          maintenanceResults.operations.cleanupNotifications = {
            deleted: oldNotificationsSnapshot.size,
            success: true
          };
        } else {
          maintenanceResults.operations.cleanupNotifications = {
            deleted: 0,
            success: true,
            message: 'No old notifications to clean up'
          };
        }
      } catch (error) {
        maintenanceResults.operations.cleanupNotifications = {
          success: false,
          error: error.message
        };
      }
    }
    
    maintenanceResults.completedAt = new Date();
    
    // Log maintenance operation
    await db.collection('maintenance_logs').add(maintenanceResults);
    
    return { success: true, maintenance: maintenanceResults };
    
  } catch (error) {
    logger.error('Error performing maintenance:', error);
    throw new HttpsError('internal', 'Failed to perform maintenance');
  }
});

module.exports = exports;