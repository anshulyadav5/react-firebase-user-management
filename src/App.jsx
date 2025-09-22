import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import Header from './components/Header';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import EmailComposer from './components/EmailComposer';
import Toast from './components/ui/Toast';
import { emailService } from './utils/emailService';
import { profileService } from './utils/profileService';
import { ROUTES, TOAST_TYPES } from './constants';
import './App.css';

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
    <div className="app-container">
      <Header />
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}
      
      <main className="main-content">
        {!currentUser ? (
          <div className="form-container">
            <Auth />
          </div>
        ) : (
          <div>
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
              <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            </Routes>
          </div>
        )}
      </main>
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
