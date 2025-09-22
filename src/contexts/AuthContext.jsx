import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { UserService } from '../services/userService';
import { User } from '../models/User';
import { logger } from '../utils';

const AuthContext = createContext();

// Custom hook for using auth context
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Create or update user profile in database
  async function createUserProfile(authUser, additionalData = {}) {
    try {
      const userData = {
        uid: authUser.uid,
        email: authUser.email,
        displayName: authUser.displayName || '',
        photoURL: authUser.photoURL || '',
        emailVerified: authUser.emailVerified,
        ...additionalData
      };

      // Check if user already exists
      let existingUser = await UserService.getUserById(authUser.uid);
      
      if (!existingUser) {
        // Create new user profile
        await UserService.createUser(userData);
        existingUser = await UserService.getUserById(authUser.uid);
      } else {
        // Update existing user with latest auth data
        await UserService.updateUser(authUser.uid, {
          email: authUser.email,
          displayName: authUser.displayName || existingUser.displayName,
          photoURL: authUser.photoURL || existingUser.photoURL,
          emailVerified: authUser.emailVerified,
          lastLoginAt: new Date()
        });
        existingUser = await UserService.getUserById(authUser.uid);
      }

      setUserProfile(existingUser);
      return existingUser;
    } catch (error) {
      logger.error('Error creating/updating user profile:', error);
      return null;
    }
  }

  function signup(email, password, additionalData = {}) {
    return createUserWithEmailAndPassword(auth, email, password)
      .then(async (result) => {
        // Create user profile in database
        await createUserProfile(result.user, additionalData);
        return result;
      });
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
      .then(async (result) => {
        // Update user profile on login
        await createUserProfile(result.user);
        // Update login stats
        await UserService.updateLoginStats(result.user.uid);
        return result;
      });
  }

  function logout() {
    return signOut(auth);
  }

  function updateUserProfile(updates) {
    return updateProfile(auth.currentUser, updates);
  }

  // OAuth Authentication Functions
  async function signInWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      const result = await signInWithPopup(auth, provider);
      
      // Create/update user profile in database
      await createUserProfile(result.user);
      await UserService.updateLoginStats(result.user.uid);
      
      return result;
    } catch (error) {
      // Handle specific OAuth errors
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        throw new Error('An account already exists with the same email address but different sign-in credentials.');
      }
      throw new Error(error.message || 'Failed to sign in with Google');
    }
  }

  async function signInWithGitHub() {
    try {
      const provider = new GithubAuthProvider();
      provider.addScope('user:email');
      const result = await signInWithPopup(auth, provider);
      
      // Create/update user profile in database
      await createUserProfile(result.user);
      await UserService.updateLoginStats(result.user.uid);
      
      return result;
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        throw new Error('An account already exists with the same email address but different sign-in credentials.');
      }
      throw new Error(error.message || 'Failed to sign in with GitHub');
    }
  }

  async function signInWithMicrosoft() {
    try {
      const provider = new OAuthProvider('microsoft.com');
      provider.addScope('email');
      provider.addScope('profile');
      const result = await signInWithPopup(auth, provider);
      
      // Create/update user profile in database
      await createUserProfile(result.user);
      await UserService.updateLoginStats(result.user.uid);
      
      return result;
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        throw new Error('An account already exists with the same email address but different sign-in credentials.');
      }
      throw new Error(error.message || 'Failed to sign in with Microsoft');
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Load user profile from database
        try {
          const profile = await UserService.getUserById(user.uid);
          setUserProfile(profile);
        } catch (error) {
          logger.error('Error loading user profile:', error);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    logout,
    updateUserProfile,
    signInWithGoogle,
    signInWithGitHub,
    signInWithMicrosoft,
    createUserProfile,
    UserService // Expose UserService for components that need direct database access
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// Export components and hooks
export { AuthProvider, useAuth };