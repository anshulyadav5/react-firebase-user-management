import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { currentUser } = useAuth();

  return (
    <footer className="bg-dark text-light py-4 mt-auto">
      <div className="container">
        <div className="row">
          {/* Company Info */}
          <div className="col-md-4 mb-3 mb-md-0">
            <div className="d-flex align-items-center mb-2">
              <div className="bg-primary rounded-circle p-2 me-2">
                <span className="text-white fw-bold">E</span>
              </div>
              <h5 className="mb-0 fw-bold">UserManager</h5>
            </div>
            <p className="text-muted small mb-0">
              A comprehensive user management system built with React and Firebase.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-md-4 mb-3 mb-md-0">
            <h6 className="fw-bold mb-3">Quick Links</h6>
            <ul className="list-unstyled">
              {currentUser && (
                <>
                  <li className="mb-2">
                    <a href="/dashboard" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">📊</span>Dashboard
                    </a>
                  </li>
                  <li className="mb-2">
                    <a href="/users" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">👥</span>User Management
                    </a>
                  </li>
                  <li className="mb-2">
                    <a href="/database" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">🗄️</span>Database
                    </a>
                  </li>
                  <li className="mb-2">
                    <a href="/profile" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">👤</span>Profile
                    </a>
                  </li>
                </>
              )}
              {!currentUser && (
                <>
                  <li className="mb-2">
                    <a href="/" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">🏠</span>Home
                    </a>
                  </li>
                  <li className="mb-2">
                    <a href="/auth" className="text-light text-decoration-none small hover-link">
                      <span className="me-2">🔐</span>Sign In
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="col-md-4">
            <h6 className="fw-bold mb-3">Connect</h6>
            <div className="d-flex flex-column">
              <div className="mb-2">
                <span className="text-muted small">
                  <span className="me-2">📧</span>support@usermanager.com
                </span>
              </div>
              <div className="mb-3">
                <span className="text-muted small">
                  <span className="me-2">📱</span>+1 (555) 123-4567
                </span>
              </div>
              <div className="d-flex gap-3">
                <a 
                  href="https://facebook.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-light text-decoration-none social-link"
                  title="Facebook"
                >
                  <span className="fs-5">📘</span>
                </a>
                <a 
                  href="https://twitter.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-light text-decoration-none social-link"
                  title="Twitter"
                >
                  <span className="fs-5">🐦</span>
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-light text-decoration-none social-link"
                  title="LinkedIn"
                >
                  <span className="fs-5">💼</span>
                </a>
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-light text-decoration-none social-link"
                  title="Instagram"
                >
                  <span className="fs-5">📷</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <hr className="my-4 border-secondary" />

        {/* Copyright */}
        <div className="row align-items-center">
          <div className="col-md-6">
            <p className="text-muted small mb-0">
              © {currentYear} User Management System. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="d-flex justify-content-md-end gap-3">
              <a href="/privacy" className="text-muted text-decoration-none small hover-link">
                Privacy Policy
              </a>
              <a href="/terms" className="text-muted text-decoration-none small hover-link">
                Terms of Service
              </a>
              <a href="/help" className="text-muted text-decoration-none small hover-link">
                Help
              </a>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hover-link:hover {
          color: #0d6efd !important;
          transition: color 0.2s ease;
        }
        
        .social-link:hover {
          transform: translateY(-2px);
          transition: transform 0.2s ease;
        }
      `}</style>
    </footer>
  );
};

export default Footer;