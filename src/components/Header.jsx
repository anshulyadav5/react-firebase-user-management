import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const getInitials = () => {
    if (currentUser?.displayName) {
      return currentUser.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return currentUser?.email?.[0]?.toUpperCase() || 'U';
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false); // Close mobile menu after navigation
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo and Title */}
          <div className="flex items-center min-w-0 flex-1">
            <div className="flex-shrink-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white truncate">SMTP Chat App</h1>
            </div>
            <div className="hidden xl:block ml-4">
              <p className="text-blue-100 text-sm">Send emails through Firebase Functions with authentication</p>
            </div>
          </div>
          
          {/* Navigation Links and User Menu */}
          {currentUser && (
            <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
              {/* Desktop Navigation Links */}
              <div className="hidden lg:flex items-center space-x-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-blue-100 hover:text-white px-2 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/compose')}
                  className="text-blue-100 hover:text-white px-2 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  Compose
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="text-blue-100 hover:text-white px-2 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  Profile
                </button>
              </div>

              {/* Mobile Menu Button */}
              <div className="lg:hidden">
                <button
                  onClick={toggleMobileMenu}
                  className="text-white hover:text-blue-100 p-1.5 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white/20"
                  aria-label="Toggle mobile menu"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                  </svg>
                </button>
              </div>

              {/* User Info and Logout */}
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1.5 sm:px-3 sm:py-2">
                <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 bg-white/20 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">
                  {getInitials()}
                </div>
                <div className="hidden md:block min-w-0">
                  <span className="text-white text-xs sm:text-sm font-medium truncate block max-w-24 lg:max-w-32">
                    {currentUser.displayName || currentUser.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 focus:bg-red-600 text-white px-1.5 py-1 sm:px-2 sm:py-1.5 lg:px-3 lg:py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-blue-600 flex items-center gap-1 flex-shrink-0"
                  aria-label="Logout from your account"
                  title="Logout"
                >
                  <svg 
                    className="w-3 h-3 sm:w-4 sm:h-4" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24" 
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                    />
                  </svg>
                  <span className="hidden sm:inline lg:inline">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {currentUser && isMobileMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-blue-700/50 backdrop-blur-sm rounded-lg mt-2 mx-2 sm:mx-0">
              <button
                onClick={() => handleNavigation('/dashboard')}
                className="text-blue-100 hover:text-white hover:bg-blue-600/30 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 w-full text-left"
              >
                📊 Dashboard
              </button>
              <button
                onClick={() => handleNavigation('/compose')}
                className="text-blue-100 hover:text-white hover:bg-blue-600/30 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 w-full text-left"
              >
                ✉️ Compose
              </button>
              <button
                onClick={() => handleNavigation('/profile')}
                className="text-blue-100 hover:text-white hover:bg-blue-600/30 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 w-full text-left"
              >
                👤 Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Header;