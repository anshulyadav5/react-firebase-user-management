import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDqWoDY2P2EHaMBEyITbzZHAKKfbJNOu4w",
  authDomain: "react-firebase-user-mgmt.firebaseapp.com",
  projectId: "react-firebase-user-mgmt",
  storageBucket: "react-firebase-user-mgmt.firebasestorage.app",
  messagingSenderId: "648074916638",
  appId: "1:648074916638:web:0eba9fec4d471f9ef20f0f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

// Initialize Cloud Functions and get a reference to the service
export const functions = getFunctions(app);

export default app;