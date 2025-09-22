import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc, 
  doc,
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';

export const emailService = {
  // Send/Save email
  async sendEmail(emailData) {
    try {
      const docRef = await addDoc(collection(db, 'emails'), {
        ...emailData,
        timestamp: serverTimestamp(),
        status: 'sent'
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }
  },

  // Get user's emails
  async getUserEmails(userId) {
    try {
      const q = query(
        collection(db, 'emails'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const emails = [];
      querySnapshot.forEach((doc) => {
        emails.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, emails };
    } catch (error) {
      console.error('Error fetching emails:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete email
  async deleteEmail(emailId) {
    try {
      await deleteDoc(doc(db, 'emails', emailId));
      return { success: true };
    } catch (error) {
      console.error('Error deleting email:', error);
      return { success: false, error: error.message };
    }
  },

  // Update email status
  async updateEmailStatus(emailId, status) {
    try {
      await updateDoc(doc(db, 'emails', emailId), {
        status: status,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Error updating email status:', error);
      return { success: false, error: error.message };
    }
  }
};