import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const Auth = () => {
  const { login, signup, logout, currentUser, signInWithGoogle, signInWithGitHub, signInWithMicrosoft } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    confirmPassword: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Clear messages when switching between login/register
  useEffect(() => {
    setError('');
    setSuccess('');
  }, [isLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        setSuccess('Login successful!');
        navigate(ROUTES.DASHBOARD);
      } else {
        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        
        const displayName = `${formData.firstName} ${formData.lastName}`.trim();
        await signup(formData.email, formData.password, { displayName });
        setSuccess('Account created successfully!');
        navigate(ROUTES.DASHBOARD);
      }
    } catch (error) {
      setError(error.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // OAuth Sign-in Handlers
  const handleOAuthSignIn = async (provider, providerName) => {
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await provider();
      setSuccess(`Successfully signed in with ${providerName}!`);
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      setError(error.message || `Failed to sign in with ${providerName}`);
    } finally {
      setLoading(false);
    }
  };

  if (currentUser) {
    return (
      <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-4 bg-gradient-primary">
        <div className="col-11 col-sm-8 col-md-6 col-lg-4 col-xl-3">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body text-center p-4 p-md-5">
              <div className="mb-4">
                <div className="bg-success bg-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" 
                     style={{ width: '80px', height: '80px' }}>
                  <i className="fas fa-check text-white fs-2"></i>
                </div>
                <h3 className="fw-bold text-primary mb-3">Welcome Back!</h3>
                <div className="bg-light rounded-3 p-3 mb-4">
                  <p className="text-muted mb-1 small">Logged in as:</p>
                  <p className="text-primary fw-bold mb-0 text-truncate">{currentUser.email}</p>
                </div>
              </div>
              <div className="d-grid gap-3">
                <button
                  onClick={() => navigate(ROUTES.DASHBOARD)}
                  className="btn btn-primary btn-lg d-flex align-items-center justify-content-center"
                  style={{ minHeight: '48px' }}
                >
                  <i className="fas fa-tachometer-alt me-2"></i>
                  <span>Go to Dashboard</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate(ROUTES.HOME);
                  }}
                  className="btn btn-outline-danger btn-lg d-flex align-items-center justify-content-center"
                  style={{ minHeight: '48px' }}
                >
                  <i className="fas fa-sign-out-alt me-2"></i>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-4 px-3 bg-gradient-primary">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5 col-xxl-4">
          {/* Header - Enhanced for mobile */}
          <div className="text-center mb-4 mb-md-5">
            <div className="d-inline-flex align-items-center justify-content-center bg-white bg-opacity-20 backdrop-blur rounded-circle mb-3 mb-md-4" 
                 style={{ width: '80px', height: '80px' }}>
              <i className="fas fa-user-shield text-white fs-2"></i>
            </div>
            <h1 className="display-6 display-md-5 fw-bold text-white mb-2 mb-md-3">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-white-50 fs-6 fs-md-5 mb-0">
              {isLogin ? 'Sign in to your account to continue' : 'Join our secure platform today'}
            </p>
          </div>

          {/* Error/Success Messages - Enhanced for mobile */}
          {error && (
            <div className="alert alert-danger d-flex align-items-start mb-4 rounded-3 border-0 shadow-sm" role="alert">
              <i className="fas fa-exclamation-triangle me-3 mt-1 flex-shrink-0"></i>
              <div className="flex-grow-1">{error}</div>
            </div>
          )}
          
          {success && (
            <div className="alert alert-success d-flex align-items-start mb-4 rounded-3 border-0 shadow-sm" role="alert">
              <i className="fas fa-check-circle me-3 mt-1 flex-shrink-0"></i>
              <div className="flex-grow-1">{success}</div>
            </div>
          )}

          {/* Main Form - Enhanced responsive design */}
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-4 p-md-5">
              <form onSubmit={handleSubmit}>
                {!isLogin && (
                  <div className="row g-3 mb-4">
                    <div className="col-12 col-md-6">
                      <label htmlFor="firstName" className="form-label fw-semibold text-dark">
                        First Name <span className="text-danger">*</span>
                      </label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="form-control form-control-lg rounded-3 border-2"
                        placeholder="Enter first name"
                        style={{ minHeight: '48px' }}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="lastName" className="form-label fw-semibold text-dark">
                        Last Name <span className="text-danger">*</span>
                      </label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="form-control form-control-lg rounded-3 border-2"
                        placeholder="Enter last name"
                        style={{ minHeight: '48px' }}
                      />
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <label htmlFor="email" className="form-label fw-semibold text-dark">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-light border-2 rounded-start-3">
                      <i className="fas fa-envelope text-muted"></i>
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-control border-2 rounded-end-3"
                      placeholder="Enter your email"
                      style={{ minHeight: '48px' }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label fw-semibold text-dark">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-light border-2 rounded-start-3">
                      <i className="fas fa-lock text-muted"></i>
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={isLogin ? "current-password" : "new-password"}
                      required
                      value={formData.password}
                      onChange={handleInputChange}
                      className="form-control border-2"
                      placeholder="Enter your password"
                      style={{ minHeight: '48px' }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-2 rounded-end-3"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ minWidth: '48px' }}
                    >
                      <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                {!isLogin && (
                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label fw-semibold text-dark">
                      Confirm Password <span className="text-danger">*</span>
                    </label>
                    <div className="input-group input-group-lg">
                      <span className="input-group-text bg-light border-2 rounded-start-3">
                        <i className="fas fa-lock text-muted"></i>
                      </span>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className="form-control border-2"
                        placeholder="Confirm your password"
                        style={{ minHeight: '48px' }}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary border-2 rounded-end-3"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{ minWidth: '48px' }}
                      >
                        <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-lg w-100 mb-4 rounded-3 fw-bold d-flex align-items-center justify-content-center"
                  style={{ minHeight: '56px' }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                      <i className="fas fa-arrow-right ms-2"></i>
                    </>
                  )}
                </button>
              </form>

              {/* Divider - Enhanced design */}
              <div className="position-relative text-center my-4">
                <hr className="border-2" />
                <span className="position-absolute top-50 start-50 translate-middle bg-white px-4 text-muted fw-semibold">
                  Or continue with
                </span>
              </div>

              {/* OAuth Buttons - Enhanced for mobile */}
              <div className="d-grid gap-3">
                <button
                  type="button"
                  onClick={() => handleOAuthSignIn(signInWithGoogle, 'Google')}
                  disabled={loading}
                  className="btn btn-outline-danger btn-lg d-flex align-items-center justify-content-center rounded-3 fw-semibold"
                  style={{ minHeight: '52px' }}
                >
                  <i className="fab fa-google me-3 fs-5"></i>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuthSignIn(signInWithGitHub, 'GitHub')}
                  disabled={loading}
                  className="btn btn-outline-dark btn-lg d-flex align-items-center justify-content-center rounded-3 fw-semibold"
                  style={{ minHeight: '52px' }}
                >
                  <i className="fab fa-github me-3 fs-5"></i>
                  <span>Continue with GitHub</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuthSignIn(signInWithMicrosoft, 'Microsoft')}
                  disabled={loading}
                  className="btn btn-outline-primary btn-lg d-flex align-items-center justify-content-center rounded-3 fw-semibold"
                  style={{ minHeight: '52px' }}
                >
                  <i className="fab fa-microsoft me-3 fs-5"></i>
                  <span>Continue with Microsoft</span>
                </button>
              </div>
            </div>
          </div>

          {/* Toggle Login/Register - Enhanced for mobile */}
          <div className="text-center mt-4 mt-md-5">
            <div className="bg-white bg-opacity-10 backdrop-blur rounded-3 p-3 p-md-4">
              <p className="text-white mb-2 fs-6">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </p>
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="btn btn-warning btn-lg fw-bold text-primary px-4 py-2 rounded-3 d-flex align-items-center justify-content-center mx-auto"
                style={{ minHeight: '48px', maxWidth: '200px' }}
              >
                <i className={`fas ${isLogin ? 'fa-user-plus' : 'fa-sign-in-alt'} me-2`}></i>
                <span>{isLogin ? 'Sign Up' : 'Sign In'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Responsive Styles */}
      <style>{`
        .backdrop-blur {
          backdrop-filter: blur(10px);
        }
        
        .input-group-text {
          min-width: 48px;
        }
        
        .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        }
        
        .btn:focus {
          box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        }
        
        /* Desktop-specific improvements */
        @media (min-width: 992px) {
          .auth-container .container-fluid {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 3rem 2rem;
          }
          
          .auth-container .col-12 {
            max-width: 600px;
          }
          
          .auth-container .display-6 {
            font-size: 3rem !important;
            margin-bottom: 1.5rem;
          }
          
          .auth-container .text-white-50 {
            font-size: 1.25rem !important;
          }
          
          .auth-container .card {
            border-radius: 2rem !important;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15) !important;
          }
          
          .auth-container .card-body {
            padding: 4rem !important;
          }
          
          .auth-container .form-label {
            font-size: 1.125rem !important;
            margin-bottom: 0.75rem;
          }
          
          .auth-container .form-control,
          .auth-container .input-group-text {
            min-height: 56px !important;
            font-size: 1.125rem !important;
          }
          
          .auth-container .input-group-lg .form-control {
            font-size: 1.125rem !important;
          }
          
          .auth-container .btn-lg {
            min-height: 64px !important;
            font-size: 1.25rem !important;
            padding: 1rem 2rem;
          }
          
          .auth-container .oauth-button {
            min-height: 60px !important;
            font-size: 1.125rem !important;
          }
          
          .auth-container .alert {
            font-size: 1.125rem !important;
            padding: 1.25rem 1.5rem;
          }
          
          .auth-container .mb-4 {
            margin-bottom: 2rem !important;
          }
          
          .auth-container .mb-md-5 {
            margin-bottom: 3rem !important;
          }
          
          .auth-container .toggle-section {
            margin-top: 3rem !important;
          }
          
          .auth-container .toggle-section .bg-white {
            padding: 2rem !important;
            border-radius: 1.5rem !important;
          }
          
          .auth-container .toggle-section p {
            font-size: 1.125rem !important;
            margin-bottom: 1.5rem;
          }
          
          .auth-container .toggle-section .btn {
            min-height: 56px !important;
            font-size: 1.125rem !important;
            max-width: 250px !important;
          }
        }
        
        /* Large desktop improvements */
        @media (min-width: 1200px) {
          .auth-container .col-12 {
            max-width: 700px;
          }
          
          .auth-container .display-6 {
            font-size: 3.5rem !important;
          }
          
          .auth-container .text-white-50 {
            font-size: 1.375rem !important;
          }
          
          .auth-container .card-body {
            padding: 5rem !important;
          }
          
          .auth-container .form-label {
            font-size: 1.25rem !important;
          }
          
          .auth-container .form-control,
          .auth-container .input-group-text {
            min-height: 60px !important;
            font-size: 1.25rem !important;
          }
          
          .auth-container .btn-lg {
            min-height: 68px !important;
            font-size: 1.375rem !important;
          }
          
          .auth-container .oauth-button {
            min-height: 64px !important;
            font-size: 1.25rem !important;
          }
        }
        
        /* Ultra-wide desktop */
        @media (min-width: 1400px) {
          .auth-container .col-12 {
            max-width: 800px;
          }
          
          .auth-container .display-6 {
            font-size: 4rem !important;
          }
          
          .auth-container .text-white-50 {
            font-size: 1.5rem !important;
          }
          
          .auth-container .card-body {
            padding: 6rem !important;
          }
          
          .auth-container .btn-lg {
            min-height: 72px !important;
            font-size: 1.5rem !important;
          }
          
          .auth-container .oauth-button {
            min-height: 68px !important;
            font-size: 1.375rem !important;
          }
        }
        
        @media (max-width: 767.98px) {
          .auth-container .container-fluid {
            padding-left: 1rem !important;
            padding-right: 1rem !important;
          }
          
          .auth-container .card-body {
            padding: 2rem !important;
          }
          
          .auth-container .display-6 {
            font-size: 2rem !important;
          }
          
          .auth-container .input-group-lg .form-control {
            font-size: 1rem !important;
          }
          
          .auth-container .btn-lg {
            font-size: 1rem !important;
          }
        }
        
        @media (max-width: 575.98px) {
          .auth-container .card-body {
            padding: 1.5rem !important;
          }
          
          .auth-container .mb-4 {
            margin-bottom: 1.5rem !important;
          }
          
          .auth-container .mb-md-5 {
            margin-bottom: 1.5rem !important;
          }
        }
        
        @media (min-width: 768px) {
          .auth-container .card {
            max-width: none;
          }
        }
        
        /* Enhanced touch targets for mobile */
        @media (max-width: 991.98px) {
          .auth-container .btn, 
          .auth-container .form-control, 
          .auth-container .input-group-text {
            min-height: 48px;
          }
        }
      `}</style>
    </div>
  );
};

export default Auth;