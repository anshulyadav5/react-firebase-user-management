import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { EmailIcon, DashboardIcon, EditIcon, UserIcon, MenuIcon, LogoutIcon } from './ui/Icons';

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
    <nav className="bg-blue-600 shadow-lg sticky top-0 border-b border-blue-700">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex justify-between items-center w-full py-2 sm:py-3">
          {/* Logo and Title */}
          <div className="flex items-center flex-grow min-w-0">
            <div className="flex items-center min-w-0">
              <div className="bg-white bg-opacity-25 rounded p-2 mr-2 sm:mr-3 flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
                <EmailIcon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-white mb-0 text-lg sm:text-xl font-bold truncate">User Management System</h1>
                <p className="text-blue-200 mb-0 text-xs sm:text-sm hidden sm:block truncate">Secure Authentication & Email Platform</p>
              </div>
            </div>
          </div>
          
          {/* Navigation Links and User Menu */}
          {currentUser && (
            <div className="flex items-center flex-shrink-0">
              {/* Desktop Navigation Links */}
              <div className="hidden lg:flex items-center mr-2 lg:mr-3 space-x-1">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-blue-200 hover:text-white px-2 lg:px-3 py-2 mr-1 flex items-center gap-1 lg:gap-2 transition-colors duration-200 bg-transparent border-none text-sm"
                >
                  <DashboardIcon className="w-5 h-5" />
                  <span className="hidden xl:inline">Dashboard</span>
                </button>
                <button
                  onClick={() => navigate('/compose')}
                  className="text-blue-200 hover:text-white px-2 lg:px-3 py-2 mr-1 flex items-center gap-1 lg:gap-2 transition-colors duration-200 bg-transparent border-none text-sm"
                >
                  <EditIcon className="w-5 h-5" />
                  <span className="hidden xl:inline">Compose</span>
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="text-blue-200 hover:text-white px-2 lg:px-3 py-2 mr-1 flex items-center gap-1 lg:gap-2 transition-colors duration-200 bg-transparent border-none text-sm"
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="hidden xl:inline">Profile</span>
                </button>
              </div>

              {/* Mobile Menu Button */}
              <div className="lg:hidden">
                <button
                  onClick={toggleMobileMenu}
                  className="text-white p-2 bg-transparent border-none hover:bg-white hover:bg-opacity-10 transition-colors duration-200 rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Toggle mobile menu"
                >
                  <MenuIcon isOpen={isMobileMenuOpen} className="w-5 h-5" />
                </button>
              </div>

              {/* User Info and Logout */}
              <div className="flex items-center bg-white bg-opacity-10 rounded px-2 sm:px-3 py-1.5 sm:py-2 mr-1 sm:mr-2 border border-white border-opacity-25">
                <div className="bg-white bg-opacity-25 rounded-full flex items-center justify-center text-white font-bold border border-white border-opacity-25 w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm">
                  {getInitials()}
                </div>
                <div className="hidden md:block ml-2 min-w-0 flex-1">
                  <p className="text-white mb-0 text-xs sm:text-sm font-medium truncate max-w-[100px] sm:max-w-[120px]">
                    {currentUser.displayName || currentUser.email}
                  </p>
                  <p className="text-blue-200 mb-0 truncate text-xs max-w-[100px] sm:max-w-[120px]">
                    {currentUser.email}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 inline-flex items-center justify-center font-medium rounded transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm gap-1 sm:gap-2 ml-1 sm:ml-2"
                  aria-label="Logout from your account"
                  title="Logout"
                >
                  <LogoutIcon 
                    className="w-4 h-4"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {currentUser && isMobileMenuOpen && (
          <div className="lg:hidden">
            <div className="px-3 pt-3 pb-4 mt-3 bg-blue-700 rounded mx-1 sm:mx-0">
              <button
                onClick={() => handleNavigation('/dashboard')}
                className="text-blue-200 hover:text-white flex items-center gap-3 px-3 py-3 w-full text-left bg-transparent border-none transition-colors duration-200 rounded-md min-h-[48px] text-base"
              >
                <DashboardIcon className="w-5 h-5 flex-shrink-0" />
                Dashboard
              </button>
              <button
                onClick={() => handleNavigation('/compose')}
                className="text-blue-200 hover:text-white flex items-center gap-3 px-3 py-3 w-full text-left bg-transparent border-none transition-colors duration-200 rounded-md min-h-[48px] text-base"
              >
                <EditIcon className="w-5 h-5 flex-shrink-0" />
                Compose Email
              </button>
              <button
                onClick={() => handleNavigation('/profile')}
                className="text-blue-200 hover:text-white flex items-center gap-3 px-3 py-3 w-full text-left bg-transparent border-none transition-colors duration-200 rounded-md min-h-[48px] text-base"
              >
                <UserIcon className="w-5 h-5 flex-shrink-0" />
                Profile Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Header;