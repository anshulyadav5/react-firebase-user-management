/**
 * Database Functions
 * Handles Firestore database operations via Firebase Functions
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');

const db = getFirestore();

/**
 * Create document in collection
 */
exports.createDocument = onCall(async (request) => {
  try {
    const { collection: collectionName, data, docId } = request.data;
    
    if (!collectionName || !data) {
      throw new HttpsError('invalid-argument', 'Collection name and data are required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    // Add metadata
    const documentData = {
      ...data,
      createdBy: request.auth.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };

    let docRef;
    if (docId) {
      docRef = db.collection(collectionName).doc(docId);
      await docRef.set(documentData);
    } else {
      docRef = await db.collection(collectionName).add(documentData);
    }

    logger.info(`Document created in ${collectionName} by ${request.auth.uid}`);
    return { 
      success: true, 
      documentId: docRef.id,
      message: 'Document created successfully' 
    };
    
  } catch (error) {
    logger.error('Error creating document:', error);
    throw new HttpsError('internal', 'Failed to create document');
  }
});

/**
 * Get document by ID
 */
exports.getDocument = onCall(async (request) => {
  try {
    const { collection: collectionName, docId } = request.data;
    
    if (!collectionName || !docId) {
      throw new HttpsError('invalid-argument', 'Collection name and document ID are required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const docRef = db.collection(collectionName).doc(docId);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      throw new HttpsError('not-found', 'Document not found');
    }

    const data = doc.data();
    
    // Check if user has permission to read this document
    if (data.createdBy && data.createdBy !== request.auth.uid) {
      // Check if user is admin
      const userDoc = await db.collection('users').doc(request.auth.uid).get();
      if (!userDoc.exists || userDoc.data().role !== 'admin') {
        throw new HttpsError('permission-denied', 'Unauthorized to read this document');
      }
    }

    return { 
      success: true, 
      document: { id: doc.id, ...data }
    };
    
  } catch (error) {
    logger.error('Error getting document:', error);
    throw new HttpsError('internal', 'Failed to get document');
  }
});

/**
 * Update document
 */
exports.updateDocument = onCall(async (request) => {
  try {
    const { collection: collectionName, docId, updates } = request.data;
    
    if (!collectionName || !docId || !updates) {
      throw new HttpsError('invalid-argument', 'Collection name, document ID, and updates are required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const docRef = db.collection(collectionName).doc(docId);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      throw new HttpsError('not-found', 'Document not found');
    }

    const data = doc.data();
    
    // Check if user has permission to update this document
    if (data.createdBy && data.createdBy !== request.auth.uid) {
      // Check if user is admin
      const userDoc = await db.collection('users').doc(request.auth.uid).get();
      if (!userDoc.exists || userDoc.data().role !== 'admin') {
        throw new HttpsError('permission-denied', 'Unauthorized to update this document');
      }
    }

    const updateData = {
      ...updates,
      updatedBy: request.auth.uid,
      updatedAt: FieldValue.serverTimestamp()
    };

    await docRef.update(updateData);

    logger.info(`Document ${docId} updated in ${collectionName} by ${request.auth.uid}`);
    return { success: true, message: 'Document updated successfully' };
    
  } catch (error) {
    logger.error('Error updating document:', error);
    throw new HttpsError('internal', 'Failed to update document');
  }
});

/**
 * Delete document
 */
exports.deleteDocument = onCall(async (request) => {
  try {
    const { collection: collectionName, docId } = request.data;
    
    if (!collectionName || !docId) {
      throw new HttpsError('invalid-argument', 'Collection name and document ID are required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const docRef = db.collection(collectionName).doc(docId);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      throw new HttpsError('not-found', 'Document not found');
    }

    const data = doc.data();
    
    // Check if user has permission to delete this document
    if (data.createdBy && data.createdBy !== request.auth.uid) {
      // Check if user is admin
      const userDoc = await db.collection('users').doc(request.auth.uid).get();
      if (!userDoc.exists || userDoc.data().role !== 'admin') {
        throw new HttpsError('permission-denied', 'Unauthorized to delete this document');
      }
    }

    await docRef.delete();

    logger.info(`Document ${docId} deleted from ${collectionName} by ${request.auth.uid}`);
    return { success: true, message: 'Document deleted successfully' };
    
  } catch (error) {
    logger.error('Error deleting document:', error);
    throw new HttpsError('internal', 'Failed to delete document');
  }
});

/**
 * Query documents in collection
 */
exports.queryDocuments = onCall(async (request) => {
  try {
    const { 
      collection: collectionName, 
      filters = [], 
      orderBy, 
      orderDirection = 'asc',
      limit = 10,
      startAfter 
    } = request.data;
    
    if (!collectionName) {
      throw new HttpsError('invalid-argument', 'Collection name is required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    let query = db.collection(collectionName);

    // Apply filters
    filters.forEach(filter => {
      const { field, operator, value } = filter;
      query = query.where(field, operator, value);
    });

    // Apply ordering
    if (orderBy) {
      query = query.orderBy(orderBy, orderDirection);
    }

    // Apply pagination
    if (startAfter) {
      const startAfterDoc = await db.collection(collectionName).doc(startAfter).get();
      if (startAfterDoc.exists) {
        query = query.startAfter(startAfterDoc);
      }
    }

    query = query.limit(limit);

    const snapshot = await query.get();
    const documents = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter documents based on user permissions
    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    const isAdmin = userDoc.exists && userDoc.data().role === 'admin';

    const filteredDocuments = documents.filter(doc => {
      if (!doc.createdBy) return true; // Public documents
      if (doc.createdBy === request.auth.uid) return true; // User's own documents
      return isAdmin; // Admin can see all documents
    });

    return { 
      success: true, 
      documents: filteredDocuments,
      hasMore: snapshot.docs.length === limit
    };
    
  } catch (error) {
    logger.error('Error querying documents:', error);
    throw new HttpsError('internal', 'Failed to query documents');
  }
});

/**
 * Batch operations
 */
exports.batchOperations = onCall(async (request) => {
  try {
    const { operations } = request.data;
    
    if (!operations || !Array.isArray(operations)) {
      throw new HttpsError('invalid-argument', 'Operations array is required');
    }

    // Check if user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const batch = db.batch();
    
    for (const operation of operations) {
      const { type, collection: collectionName, docId, data } = operation;
      
      if (!type || !collectionName) {
        throw new HttpsError('invalid-argument', 'Operation type and collection are required');
      }

      const docRef = docId ? 
        db.collection(collectionName).doc(docId) : 
        db.collection(collectionName).doc();

      switch (type) {
        case 'create':
          batch.set(docRef, {
            ...data,
            createdBy: request.auth.uid,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
          });
          break;
          
        case 'update':
          batch.update(docRef, {
            ...data,
            updatedBy: request.auth.uid,
            updatedAt: FieldValue.serverTimestamp()
          });
          break;
          
        case 'delete':
          batch.delete(docRef);
          break;
          
        default:
          throw new HttpsError('invalid-argument', `Invalid operation type: ${type}`);
      }
    }

    await batch.commit();

    logger.info(`Batch operations completed by ${request.auth.uid}`);
    return { success: true, message: 'Batch operations completed successfully' };
    
  } catch (error) {
    logger.error('Error executing batch operations:', error);
    throw new HttpsError('internal', 'Failed to execute batch operations');
  }
});