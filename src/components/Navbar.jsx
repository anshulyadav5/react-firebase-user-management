import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { logger } from '../utils';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest('.navbar')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.HOME);
    } catch (error) {
      logger.error('Error logging out:', error);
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

  // Navigation items for authenticated users
  const navigationItems = [
    { name: 'Dashboard', path: ROUTES.DASHBOARD, icon: 'fas fa-tachometer-alt' },
    { name: 'Users', path: ROUTES.USER_MANAGEMENT, icon: 'fas fa-users' },
    { name: 'Database', path: ROUTES.DATABASE_MANAGER, icon: 'fas fa-database' },
    { name: 'Email', path: ROUTES.EMAIL_COMPOSER, icon: 'fas fa-envelope' },
    { name: 'Profile', path: ROUTES.PROFILE, icon: 'fas fa-user' }
  ];

  return (
    <div className="navbar-container">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top shadow-lg">
        <div className="container-fluid px-3 px-md-4">
          {/* Brand/Logo */}
          <Link 
            to={currentUser ? ROUTES.DASHBOARD : ROUTES.HOME} 
            className="navbar-brand d-flex align-items-center py-2"
          >
            <i className="fas fa-users-cog me-2 text-warning fs-4"></i>
            <span className="fw-bold fs-5 d-none d-sm-inline">UserManager</span>
            <span className="fw-bold d-sm-none">UM</span>
          </Link>

          {/* Mobile menu toggle - Enhanced for better touch targets */}
          <button 
            className="navbar-toggler border-0 p-2" 
            type="button" 
            onClick={toggleMobileMenu}
            aria-controls="navbarNav" 
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation"
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          {/* Navigation items */}
          <div className={`collapse navbar-collapse ${isMobileMenuOpen ? 'show' : ''}`} id="navbarNav">
            {currentUser ? (
              <>
                {/* Authenticated Navigation */}
                <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                  {navigationItems.map((item) => (
                    <li key={item.path} className="nav-item">
                      <Link
                        to={item.path}
                        className={`nav-link px-3 py-2 rounded-3 mx-1 d-flex align-items-center ${
                          location.pathname === item.path 
                            ? 'active bg-warning text-primary fw-bold' 
                            : 'text-white hover-bg-light'
                        }`}
                        style={{ minHeight: '44px' }}
                      >
                        <i className={`${item.icon} me-2 d-inline-block`} style={{ width: '16px' }}></i>
                        <span className="d-lg-inline d-xl-inline">{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                {/* User menu - Enhanced for mobile */}
                <div className="d-flex align-items-center gap-2">
                  {/* Standalone Logout Button */}
                  <button 
                    onClick={handleLogout}
                    className="btn btn-outline-danger d-flex align-items-center px-3 py-2"
                    style={{ minHeight: '44px' }}
                    title="Sign Out"
                  >
                    <i className="fas fa-sign-out-alt me-2"></i>
                    <span className="d-none d-lg-inline">Logout</span>
                  </button>
                  
                  <div className="dropdown">
                    <button 
                      className="btn btn-outline-light dropdown-toggle d-flex align-items-center px-3 py-2" 
                      type="button" 
                      id="userDropdown" 
                      data-bs-toggle="dropdown" 
                      aria-expanded="false"
                      style={{ minHeight: '44px' }}
                    >
                      <div className="bg-warning text-primary rounded-circle d-flex align-items-center justify-content-center me-2 flex-shrink-0" 
                           style={{width: '36px', height: '36px'}}>
                        <span className="fw-bold">{getInitials()}</span>
                      </div>
                      <span className="d-none d-md-inline text-truncate" style={{ maxWidth: '120px' }}>
                        {currentUser.displayName || currentUser.email?.split('@')[0]}
                      </span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0" 
                        aria-labelledby="userDropdown"
                        style={{ minWidth: '250px' }}>
                      <li>
                        <div className="dropdown-header py-3">
                          <div className="d-flex align-items-center">
                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                                 style={{width: '40px', height: '40px'}}>
                              <span className="fw-bold">{getInitials()}</span>
                            </div>
                            <div className="flex-grow-1">
                              <h6 className="mb-0 fw-bold text-dark">
                                {currentUser.displayName || 'User'}
                              </h6>
                              <small className="text-muted text-truncate d-block" style={{ maxWidth: '180px' }}>
                                {currentUser.email}
                              </small>
                            </div>
                          </div>
                        </div>
                      </li>
                      <li><hr className="dropdown-divider my-2" /></li>
                      <li>
                        <Link 
                          to={ROUTES.PROFILE}
                          className="dropdown-item d-flex align-items-center py-3 px-4"
                        >
                          <i className="fas fa-user me-3 text-primary" style={{ width: '20px' }}></i>
                          <span>My Profile</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to={ROUTES.DASHBOARD}
                          className="dropdown-item d-flex align-items-center py-3 px-4"
                        >
                          <i className="fas fa-tachometer-alt me-3 text-success" style={{ width: '20px' }}></i>
                          <span>Dashboard</span>
                        </Link>
                      </li>
                      <li><hr className="dropdown-divider my-2" /></li>
                      <li>
                        <button 
                          onClick={handleLogout}
                          className="dropdown-item d-flex align-items-center py-3 px-4 text-danger"
                        >
                          <i className="fas fa-sign-out-alt me-3" style={{ width: '20px' }}></i>
                          <span>Sign Out</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Unauthenticated Navigation */}
                <ul className="navbar-nav ms-auto">
                  <li className="nav-item">
                    <Link 
                      to={ROUTES.AUTH} 
                      className="btn btn-outline-light me-2 px-4 py-2 d-flex align-items-center"
                      style={{ minHeight: '44px' }}
                    >
                      <i className="fas fa-sign-in-alt me-2"></i>
                      <span>Sign In</span>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link 
                      to={ROUTES.AUTH} 
                      className="btn btn-warning text-primary fw-bold ms-2 px-4 py-2 d-flex align-items-center"
                      style={{ minHeight: '44px' }}
                    >
                      <i className="fas fa-user-plus me-2"></i>
                      <span>Sign Up</span>
                    </Link>
                  </li>
                </ul>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Custom Responsive Styles */}
      <style>{`
        .navbar-container .mobile-menu-button {
          transition: all 0.2s ease;
        }
        
        .navbar-container .mobile-menu-button:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
        
        .navbar-container .nav-item {
          transition: all 0.2s ease;
        }
        
        .navbar-container .nav-item:hover {
          color: #3b82f6;
          transform: translateY(-1px);
        }
        
        /* Desktop-specific improvements */
        @media (min-width: 992px) {
          .navbar-container .navbar-nav .nav-link {
            padding: 0.75rem 1rem !important;
            margin: 0 0.25rem;
            border-radius: 0.5rem;
            font-weight: 500;
            transition: all 0.2s ease;
          }
          
          .navbar-container .navbar-nav .nav-link:hover {
            background-color: rgba(255, 255, 255, 0.1);
            transform: translateY(-2px);
          }
          
          .navbar-container .navbar-nav .nav-link.active {
            background-color: #ffc107 !important;
            color: #0d6efd !important;
            box-shadow: 0 4px 8px rgba(255, 193, 7, 0.3);
          }
          
          .navbar-container .navbar-nav .nav-link span {
            display: inline !important;
          }
          
          .navbar-container .dropdown-menu {
            border: none;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
            border-radius: 0.75rem;
            padding: 0.5rem 0;
            margin-top: 0.5rem;
          }
          
          .navbar-container .dropdown-item {
            padding: 0.75rem 1.5rem;
            transition: all 0.2s ease;
          }
          
          .navbar-container .dropdown-item:hover {
            background-color: rgba(13, 110, 253, 0.1);
            transform: translateX(4px);
          }
          
          .navbar-container .container-fluid {
            max-width: 1400px;
            margin: 0 auto;
          }
        }
        
        /* Large desktop improvements */
        @media (min-width: 1200px) {
          .navbar-container .navbar-nav .nav-link {
            padding: 0.875rem 1.25rem !important;
            margin: 0 0.375rem;
            font-size: 1rem;
          }
          
          .navbar-container .navbar-brand {
            font-size: 1.5rem !important;
          }
          
          .navbar-container .navbar-brand i {
            font-size: 1.75rem !important;
          }
        }
        
        /* Ultra-wide desktop */
        @media (min-width: 1400px) {
          .navbar-container .container-fluid {
            max-width: 1600px;
          }
          
          .navbar-container .navbar-nav .nav-link {
            padding: 1rem 1.5rem !important;
            margin: 0 0.5rem;
          }
        }
        
        @media (max-width: 767.98px) {
          .navbar-container .mobile-menu {
            animation: slideDown 0.3s ease-out;
          }
          
          .navbar-container .nav-item {
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            margin: 0.25rem 0;
          }
          
          .navbar-container .nav-item:hover {
            background-color: rgba(59, 130, 246, 0.1);
            transform: none;
          }
        }
        
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        /* Enhanced touch targets for mobile */
        @media (max-width: 991.98px) {
          .navbar-container button,
          .navbar-container .nav-item {
            min-height: 44px;
            min-width: 44px;
          }
        }
      `}</style>
    </div>
  );
};

export default Navbar;