import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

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
              <li className="mb-2">
                <a href="/dashboard" className="text-light text-decoration-none small">
                  <span className="me-2">📊</span>Dashboard
                </a>
              </li>
              <li className="mb-2">
                <a href="/users" className="text-light text-decoration-none small">
                  <span className="me-2">👥</span>User Management
                </a>
              </li>
              <li className="mb-2">
                <a href="/database" className="text-light text-decoration-none small">
                  <span className="me-2">🗄️</span>Database
                </a>
              </li>
              <li className="mb-2">
                <a href="/profile" className="text-light text-decoration-none small">
                  <span className="me-2">👤</span>Profile
                </a>
              </li>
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
                <a href="#" className="text-light text-decoration-none">
                  <span className="fs-5">📘</span>
                </a>
                <a href="#" className="text-light text-decoration-none">
                  <span className="fs-5">🐦</span>
                </a>
                <a href="#" className="text-light text-decoration-none">
                  <span className="fs-5">💼</span>
                </a>
                <a href="#" className="text-light text-decoration-none">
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
              © {currentYear} UserManager. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="d-flex justify-content-md-end gap-3">
              <a href="#" className="text-muted text-decoration-none small">Privacy Policy</a>
              <a href="#" className="text-muted text-decoration-none small">Terms of Service</a>
              <a href="#" className="text-muted text-decoration-none small">Help</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;