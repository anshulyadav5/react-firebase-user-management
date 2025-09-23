import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../utils/constants';
import { logger } from '../utils';

const Landing = () => {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      logger.error('Error logging out:', error);
    }
  };

  return (
    <div className="landing-page">
      {/* Hero Section - Enhanced for mobile */}
      <section className="hero-section bg-gradient-primary text-white py-5">
        <div className="container">
          <div className="row align-items-center min-vh-75">
            <div className="col-lg-6 col-md-8 mx-auto text-center text-lg-start">
              <div className="hero-content py-4 py-md-5">
                <h1 className="display-4 display-md-3 fw-bold mb-4 lh-1">
                  Streamline Your 
                  <span className="text-warning d-block d-sm-inline"> User Management</span>
                </h1>
                <p className="lead mb-4 mb-md-5 fs-5 fs-md-4 opacity-90">
                  Powerful, secure, and intuitive user management system built with modern technologies. 
                  Manage users, databases, and communications all in one place.
                </p>
                
                {/* Enhanced CTA Buttons */}
                <div className="cta-buttons d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start">
                  {currentUser ? (
                    <>
                      <Link 
                        to={ROUTES.DASHBOARD} 
                        className="btn btn-warning btn-lg px-4 py-3 fw-bold text-primary d-flex align-items-center justify-content-center"
                        style={{ minHeight: '56px' }}
                      >
                        <i className="fas fa-tachometer-alt me-2"></i>
                        <span>Access Dashboard</span>
                      </Link>
                      <button 
                        onClick={handleLogout}
                        className="btn btn-outline-light btn-lg px-4 py-3 fw-bold d-flex align-items-center justify-content-center"
                        style={{ minHeight: '56px' }}
                      >
                        <i className="fas fa-sign-out-alt me-2"></i>
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link 
                        to={ROUTES.AUTH} 
                        className="btn btn-warning btn-lg px-4 py-3 fw-bold text-primary d-flex align-items-center justify-content-center"
                        style={{ minHeight: '56px' }}
                      >
                        <i className="fas fa-rocket me-2"></i>
                        <span>Start Free Trial</span>
                      </Link>
                      <Link 
                        to={ROUTES.AUTH} 
                        className="btn btn-outline-light btn-lg px-4 py-3 fw-bold d-flex align-items-center justify-content-center"
                        style={{ minHeight: '56px' }}
                      >
                        <i className="fas fa-sign-in-alt me-2"></i>
                        <span>Sign In</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            {/* Hero Image/Illustration - Responsive */}
            <div className="col-lg-6 d-none d-lg-block">
              <div className="hero-image text-center">
                <div className="position-relative">
                  <div className="bg-white bg-opacity-10 rounded-4 p-5 backdrop-blur">
                    <i className="fas fa-users-cog display-1 text-warning mb-4"></i>
                    <div className="row g-3">
                      <div className="col-6">
                        <div className="bg-white bg-opacity-20 rounded-3 p-3">
                          <i className="fas fa-database text-warning fs-3"></i>
                          <p className="small mb-0 mt-2 text-white-50">Database</p>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="bg-white bg-opacity-20 rounded-3 p-3">
                          <i className="fas fa-envelope text-warning fs-3"></i>
                          <p className="small mb-0 mt-2 text-white-50">Email</p>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="bg-white bg-opacity-20 rounded-3 p-3">
                          <i className="fas fa-users text-warning fs-3"></i>
                          <p className="small mb-0 mt-2 text-white-50">Users</p>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="bg-white bg-opacity-20 rounded-3 p-3">
                          <i className="fas fa-chart-line text-warning fs-3"></i>
                          <p className="small mb-0 mt-2 text-white-50">Analytics</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Enhanced Responsive Grid */}
      <section className="features-section py-5 py-md-6">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center mb-5">
              <h2 className="display-5 fw-bold text-primary mb-4">
                Everything You Need to Manage Users
              </h2>
              <p className="lead text-muted fs-5">
                Comprehensive tools and features designed to make user management effortless and secure.
              </p>
            </div>
          </div>
          
          <div className="row g-4 g-md-5">
            {/* Feature Cards - Enhanced for Mobile */}
            <div className="col-lg-4 col-md-6">
              <div className="feature-card h-100 p-4 p-md-5 rounded-4 shadow-sm border-0 bg-light">
                <div className="feature-icon mb-4">
                  <div className="bg-primary bg-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto" 
                       style={{width: '80px', height: '80px'}}>
                    <i className="fas fa-shield-alt text-white fs-2"></i>
                  </div>
                </div>
                <h4 className="fw-bold text-primary mb-3 text-center">Secure Authentication</h4>
                <p className="text-muted text-center mb-0">
                  Advanced security features with Firebase Authentication, including multi-factor authentication and secure session management.
                </p>
              </div>
            </div>
            
            <div className="col-lg-4 col-md-6">
              <div className="feature-card h-100 p-4 p-md-5 rounded-4 shadow-sm border-0 bg-light">
                <div className="feature-icon mb-4">
                  <div className="bg-success bg-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto" 
                       style={{width: '80px', height: '80px'}}>
                    <i className="fas fa-database text-white fs-2"></i>
                  </div>
                </div>
                <h4 className="fw-bold text-primary mb-3 text-center">Database Management</h4>
                <p className="text-muted text-center mb-0">
                  Powerful database tools for managing user data, with real-time updates and comprehensive data validation.
                </p>
              </div>
            </div>
            
            <div className="col-lg-4 col-md-6 mx-auto">
              <div className="feature-card h-100 p-4 p-md-5 rounded-4 shadow-sm border-0 bg-light">
                <div className="feature-icon mb-4">
                  <div className="bg-warning bg-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto" 
                       style={{width: '80px', height: '80px'}}>
                    <i className="fas fa-envelope text-white fs-2"></i>
                  </div>
                </div>
                <h4 className="fw-bold text-primary mb-3 text-center">Email Integration</h4>
                <p className="text-muted text-center mb-0">
                  Built-in email composer and management system for seamless communication with your users.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - Mobile Optimized */}
      <section className="stats-section bg-primary text-white py-5 py-md-6">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-6 col-md-3">
              <div className="stat-item">
                <h3 className="display-4 fw-bold text-warning mb-2">99.9%</h3>
                <p className="mb-0 fs-6 fs-md-5 opacity-90">Uptime</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="stat-item">
                <h3 className="display-4 fw-bold text-warning mb-2">10K+</h3>
                <p className="mb-0 fs-6 fs-md-5 opacity-90">Users</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="stat-item">
                <h3 className="display-4 fw-bold text-warning mb-2">24/7</h3>
                <p className="mb-0 fs-6 fs-md-5 opacity-90">Support</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="stat-item">
                <h3 className="display-4 fw-bold text-warning mb-2">5★</h3>
                <p className="mb-0 fs-6 fs-md-5 opacity-90">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Enhanced Mobile Layout */}
      <section className="cta-section py-5 py-md-6 bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center">
              <h2 className="display-5 fw-bold text-primary mb-4">
                Ready to Get Started?
              </h2>
              <p className="lead text-muted mb-5 fs-5">
                Join thousands of organizations already using our platform to manage their users effectively.
              </p>
              
              <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                {!currentUser && (
                  <>
                    <Link 
                      to={ROUTES.AUTH} 
                      className="btn btn-primary btn-lg px-5 py-3 fw-bold d-flex align-items-center justify-content-center"
                      style={{ minHeight: '56px' }}
                    >
                      <i className="fas fa-rocket me-2"></i>
                      <span>Get Started Free</span>
                    </Link>
                    <button 
                      className="btn btn-outline-primary btn-lg px-5 py-3 fw-bold d-flex align-items-center justify-content-center"
                      style={{ minHeight: '56px' }}
                    >
                      <i className="fas fa-calendar-alt me-2"></i>
                      <span>Schedule Demo</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Responsive Styles */}
      <style>{`
        .landing-container .hero-section {
          background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
        }
        
        .landing-container .feature-card {
          transition: all 0.3s ease;
        }
        
        .landing-container .feature-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }
        
        .landing-container .cta-button {
          transition: all 0.2s ease;
        }
        
        .landing-container .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
        }
        
        .landing-container .stat-card {
          transition: all 0.3s ease;
        }
        
        .landing-container .stat-card:hover {
          transform: scale(1.05);
        }
        
        /* Desktop-specific improvements */
        @media (min-width: 992px) {
          .landing-container .hero-section {
            min-height: 100vh;
            display: flex;
            align-items: center;
          }
          
          .landing-container .hero-title {
            font-size: 4rem !important;
            line-height: 1.1;
            margin-bottom: 2rem;
          }
          
          .landing-container .hero-subtitle {
            font-size: 1.5rem !important;
            line-height: 1.6;
            margin-bottom: 3rem;
          }
          
          .landing-container .features-section {
            padding: 8rem 0 !important;
          }
          
          .landing-container .features-section h2 {
            font-size: 3.5rem !important;
            margin-bottom: 2rem;
          }
          
          .landing-container .features-section .lead {
            font-size: 1.375rem !important;
            margin-bottom: 4rem;
          }
          
          .landing-container .feature-card {
            padding: 3rem !important;
            border-radius: 1.5rem !important;
          }
          
          .landing-container .feature-card .feature-icon {
            margin-bottom: 2rem;
          }
          
          .landing-container .feature-card .feature-icon > div {
            width: 100px !important;
            height: 100px !important;
          }
          
          .landing-container .feature-card .feature-icon i {
            font-size: 2.5rem !important;
          }
          
          .landing-container .feature-card h4 {
            font-size: 1.5rem !important;
            margin-bottom: 1.5rem;
          }
          
          .landing-container .feature-card p {
            font-size: 1.125rem !important;
            line-height: 1.7;
          }
          
          .landing-container .stats-section {
            padding: 6rem 0 !important;
          }
          
          .landing-container .stat-item h3 {
            font-size: 4rem !important;
            margin-bottom: 1rem;
          }
          
          .landing-container .stat-item p {
            font-size: 1.25rem !important;
          }
          
          .landing-container .cta-section {
            padding: 8rem 0 !important;
          }
          
          .landing-container .cta-section h2 {
            font-size: 3.5rem !important;
            margin-bottom: 2rem;
          }
          
          .landing-container .cta-section .lead {
            font-size: 1.375rem !important;
            margin-bottom: 3rem;
          }
          
          .landing-container .cta-section .btn {
            padding: 1rem 2.5rem !important;
            font-size: 1.125rem !important;
            min-height: 64px !important;
          }
        }
        
        /* Large desktop improvements */
        @media (min-width: 1200px) {
          .landing-container .hero-title {
            font-size: 4.5rem !important;
          }
          
          .landing-container .hero-subtitle {
            font-size: 1.75rem !important;
          }
          
          .landing-container .features-section {
            padding: 10rem 0 !important;
          }
          
          .landing-container .features-section h2 {
            font-size: 4rem !important;
          }
          
          .landing-container .cta-section {
            padding: 10rem 0 !important;
          }
          
          .landing-container .cta-section h2 {
            font-size: 4rem !important;
          }
          
          .landing-container .container {
            max-width: 1400px;
          }
        }
        
        /* Ultra-wide desktop */
        @media (min-width: 1400px) {
          .landing-container .hero-title {
            font-size: 5rem !important;
          }
          
          .landing-container .hero-subtitle {
            font-size: 2rem !important;
          }
          
          .landing-container .features-section h2 {
            font-size: 4.5rem !important;
          }
          
          .landing-container .cta-section h2 {
            font-size: 4.5rem !important;
          }
          
          .landing-container .container {
            max-width: 1600px;
          }
        }
        
        @media (max-width: 768px) {
          .landing-container .hero-title {
            font-size: 2.5rem !important;
            line-height: 1.2;
          }
          
          .landing-container .hero-subtitle {
            font-size: 1.1rem !important;
          }
          
          .landing-container .feature-card {
            margin-bottom: 1.5rem;
          }
          
          .landing-container .feature-card:hover {
            transform: none;
          }
          
          .landing-container .stat-card:hover {
            transform: scale(1.02);
          }
        }
        
        @media (max-width: 480px) {
          .landing-container .hero-title {
            font-size: 2rem !important;
          }
          
          .landing-container .hero-subtitle {
            font-size: 1rem !important;
          }
          
          .landing-container .cta-button {
            width: 100%;
            margin-bottom: 0.75rem;
          }
          
          .landing-container .feature-grid {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
        }
        
        /* Enhanced animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
        
        .landing-container .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .landing-container .animate-pulse {
          animation: pulse 2s infinite;
        }
      `}</style>
    </div>
  );
};

export default Landing;