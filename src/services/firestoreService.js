/**
 * Firestore Service
 * Generic service for common Firestore operations
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../firebase/config';

export class FirestoreService {
  /**
   * Create a new document
   */
  static async create(collectionName, data, customId = null) {
    try {
      const docData = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      if (customId) {
        const docRef = doc(db, collectionName, customId);
        await setDoc(docRef, docData);
        return { success: true, id: customId };
      } else {
        const docRef = await addDoc(collection(db, collectionName), docData);
        return { success: true, id: docRef.id };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get a document by ID
   */
  static async getById(collectionName, id) {
    try {
      const docRef = doc(db, collectionName, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { 
          success: true, 
          data: { id: docSnap.id, ...docSnap.data() } 
        };
      } else {
        return { success: false, error: 'Document not found' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Update a document
   */
  static async update(collectionName, id, data) {
    try {
      const docRef = doc(db, collectionName, id);
      const updateData = {
        ...data,
        updatedAt: serverTimestamp()
      };
      
      await updateDoc(docRef, updateData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete a document
   */
  static async delete(collectionName, id) {
    try {
      const docRef = doc(db, collectionName, id);
      await deleteDoc(docRef);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all documents from a collection with optional filtering and pagination
   */
  static async getAll(collectionName, options = {}) {
    try {
      const {
        whereConditions = [],
        orderByField = 'createdAt',
        orderDirection = 'desc',
        limitCount = 50,
        startAfterDoc = null
      } = options;

      let q = collection(db, collectionName);

      // Apply where conditions
      whereConditions.forEach(condition => {
        q = query(q, where(condition.field, condition.operator, condition.value));
      });

      // Apply ordering
      q = query(q, orderBy(orderByField, orderDirection));

      // Apply pagination
      if (startAfterDoc) {
        q = query(q, startAfter(startAfterDoc));
      }

      // Apply limit
      q = query(q, limit(limitCount));

      const querySnapshot = await getDocs(q);
      const documents = [];
      
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() });
      });

      return { 
        success: true, 
        data: documents,
        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1]
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Batch operations
   */
  static async batchWrite(operations) {
    try {
      const batch = writeBatch(db);

      operations.forEach(operation => {
        const { type, collectionName, id, data } = operation;
        const docRef = doc(db, collectionName, id);

        switch (type) {
          case 'create':
          case 'set':
            batch.set(docRef, {
              ...data,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
            break;
          case 'update':
            batch.update(docRef, {
              ...data,
              updatedAt: serverTimestamp()
            });
            break;
          case 'delete':
            batch.delete(docRef);
            break;
          default:
            throw new Error(`Unknown operation type: ${type}`);
        }
      });

      await batch.commit();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Search documents by text field
   */
  static async search(collectionName, field, searchTerm, limitCount = 20) {
    try {
      const q = query(
        collection(db, collectionName),
        where(field, '>=', searchTerm),
        where(field, '<=', searchTerm + '\uf8ff'),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      const documents = [];
      
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: documents };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}