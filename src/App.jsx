import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Auth from './components/Auth';
import Toast from './components/ui/Toast';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Lazy load main components
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const Profile = React.lazy(() => import('./components/Profile'));
const EmailComposer = React.lazy(() => import('./components/EmailComposer'));
const UserManagement = React.lazy(() => import('./components/UserManagement'));
const DatabaseManager = React.lazy(() => import('./components/DatabaseManager'));
import { emailService } from './utils/emailService';
import { profileService } from './utils/profileService';
import { ROUTES, TOAST_TYPES } from './constants';
import './App.css';

// Page title configuration
const PAGE_TITLES = {
  [ROUTES.HOME]: 'Home - User Management System',
  [ROUTES.DASHBOARD]: 'Dashboard - User Management System',
  [ROUTES.PROFILE]: 'Profile - User Management System',
  [ROUTES.COMPOSE]: 'Compose Email - User Management System',
  [ROUTES.USER_MANAGEMENT]: 'User Management - User Management System',
  '/database': 'Database Manager - User Management System',
  '/auth': 'Authentication - User Management System'
};

// Component to handle dynamic page titles
function PageTitle() {
  const location = useLocation();
  const { currentUser } = useAuth();
  
  useEffect(() => {
    const currentPath = location.pathname;
    let title = PAGE_TITLES[currentPath] || 'User Management System';
    
    // Add user-specific context if logged in
    if (currentUser && currentPath !== '/auth') {
      const userName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
      title = title.replace('User Management System', `${userName}'s Dashboard`);
    }
    
    document.title = title;
  }, [location.pathname, currentUser]);
  
  return null;
}

function AppContent() {
  const { currentUser } = useAuth();
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const hideToast = () => {
    setToast(null);
  };

  const handleSendEmail = async (emailData) => {
    try {
      const result = await emailService.sendEmail(emailData);
      showToast(result.message, TOAST_TYPES.SUCCESS);
      return result;
    } catch (error) {
      showToast(error.message, TOAST_TYPES.ERROR);
      throw error;
    }
  };

  const handleUpdateProfile = async (profileData) => {
    try {
      const result = await profileService.updateProfile(profileData);
      showToast(result.message, TOAST_TYPES.SUCCESS);
      return result;
    } catch (error) {
      showToast(error.message, TOAST_TYPES.ERROR);
      throw error;
    }
  };

  return (
    <div className="app-container min-h-screen bg-gray-50">
      <PageTitle />
      <Navbar />
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}
      
      <main className="main-content pt-16">{/* Add padding-top to account for fixed navbar */}
        {!currentUser ? (
          <div className="form-container">
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
              <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                  <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                    Welcome Back
                  </h1>
                  <p className="text-sm sm:text-base text-gray-600">
                    Sign in to your account to continue
                  </p>
                </div>
                <Auth />
              </div>
            </div>
          </div>
        ) : (
          <div className="authenticated-content">
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner size="large" text="Loading..." />
              </div>
            }>
              <Routes>
                <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                <Route 
                  path={ROUTES.DASHBOARD} 
                  element={
                    <Dashboard 
                      user={currentUser} 
                    />
                  } 
                />
                <Route 
                  path={ROUTES.COMPOSE} 
                  element={
                    <EmailComposer 
                      onSendEmail={handleSendEmail}
                    />
                  } 
                />
                <Route 
                  path={ROUTES.PROFILE} 
                  element={
                    <Profile 
                      user={currentUser}
                      onUpdateProfile={handleUpdateProfile}
                    />
                  } 
                />
                <Route 
                  path={ROUTES.USER_MANAGEMENT} 
                  element={<UserManagement />} 
                />
                <Route 
                  path="/database" 
                  element={<DatabaseManager />} 
                />
                <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
              </Routes>
            </Suspense>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
            <p>&copy; 2024 User Management System. All rights reserved.</p>
            <div className="flex space-x-4 mt-2 sm:mt-0">
              <span>Secure</span>
              <span>•</span>
              <span>Responsive</span>
              <span>•</span>
              <span>Modern</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
