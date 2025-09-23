import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import { Toast, LoadingSpinner } from './components/ui';

// Lazy load main components
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const Profile = React.lazy(() => import('./components/Profile'));
const EmailComposer = React.lazy(() => import('./components/EmailComposer'));
const UserManagement = React.lazy(() => import('./components/UserManagement'));
const DatabaseManager = React.lazy(() => import('./components/DatabaseManager'));
const Landing = React.lazy(() => import('./components/Landing'));
const Navbar = React.lazy(() => import('./components/Navbar'));
const Footer = React.lazy(() => import('./components/Footer'));
const Auth = React.lazy(() => import('./components/Auth'));

import { DatabaseService, UserService } from './services';
import { ROUTES, TOAST_TYPES } from './utils/constants';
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
      const result = await DatabaseService.createEmail(emailData);
      showToast('Email sent successfully', TOAST_TYPES.SUCCESS);
      return result;
    } catch (error) {
      showToast(error.message, TOAST_TYPES.ERROR);
      throw error;
    }
  };

  const handleUpdateProfile = async (profileData) => {
    try {
      const result = await UserService.updateUser(currentUser.uid, profileData);
      showToast('Profile updated successfully', TOAST_TYPES.SUCCESS);
      return result;
    } catch (error) {
      showToast(error.message, TOAST_TYPES.ERROR);
      throw error;
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <PageTitle />
      <Navbar />
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}
      
      <main className="flex-grow-1">
        <Suspense fallback={
          <div className="d-flex align-items-center justify-content-center min-vh-100">
            <LoadingSpinner size="large" text="Loading..." />
          </div>
        }>
          <Routes>
            {/* Public routes */}
            <Route path={ROUTES.HOME} element={<Landing />} />
            <Route path={ROUTES.AUTH} element={
              <div className="container-fluid">
                <div className="min-vh-100 d-flex align-items-center justify-content-center py-5">
                  <div className="col-12 col-md-6 col-lg-4">
                    <div className="text-center mb-4">
                      <h1 className="display-5 fw-bold text-dark mb-3">
                        Welcome Back
                      </h1>
                      <p className="text-muted">
                        Sign in to your account to continue
                      </p>
                    </div>
                    <Auth />
                  </div>
                </div>
              </div>
            } />
            
            {/* Protected routes - only show if user is authenticated */}
            {currentUser && (
              <>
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
              </>
            )}
            
            {/* Fallback routes */}
            <Route path="*" element={
              currentUser ? 
                <Navigate to={ROUTES.DASHBOARD} replace /> : 
                <Navigate to={ROUTES.HOME} replace />
            } />
          </Routes>
        </Suspense>
      </main>
      
      <Footer />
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
