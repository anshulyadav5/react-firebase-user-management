import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../firebase/config';

export const profileService = {
  // Create or update user profile
  async saveUserProfile(userId, profileData) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...profileData,
        updatedAt: serverTimestamp()
      }, { merge: true });
      return { success: true };
    } catch (error) {
      console.error('Error saving profile:', error);
      return { success: false, error: error.message };
    }
  },

  // Get user profile
  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const docSnap = await getDoc(userRef);
      
      if (docSnap.exists()) {
        return { success: true, profile: docSnap.data() };
      } else {
        return { success: false, error: 'Profile not found' };
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      return { success: false, error: error.message };
    }
  },

  // Upload profile picture
  async uploadProfilePicture(userId, file) {
    try {
      const storageRef = ref(storage, `profile-pictures/${userId}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      // Update user profile with new photo URL
      await this.saveUserProfile(userId, { photoURL: downloadURL });
      
      return { success: true, photoURL: downloadURL };
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete profile picture
  async deleteProfilePicture(userId) {
    try {
      const storageRef = ref(storage, `profile-pictures/${userId}`);
      await deleteObject(storageRef);
      
      // Remove photo URL from user profile
      await this.saveUserProfile(userId, { photoURL: null });
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      return { success: false, error: error.message };
    }
  },

  // Update user stats
  async updateUserStats(userId, stats) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        stats: stats,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Error updating user stats:', error);
      return { success: false, error: error.message };
    }
  }
};