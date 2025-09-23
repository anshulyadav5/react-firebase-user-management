import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const EmailComposer = () => {
  const navigate = useNavigate();
  const { sendEmail } = useAuth();
  const [emailData, setEmailData] = useState({
    to: '',
    subject: '',
    message: ''
  });
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);

  const handleInputChange = (e) => {
    setEmailData({
      ...emailData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setSendStatus(null);

    try {
      if (sendEmail) {
        await sendEmail(emailData);
        setSendStatus({ type: 'success', message: 'Email sent successfully!' });
        setEmailData({ to: '', subject: '', message: '' });
      } else {
        // Simulate email sending
        await new Promise(resolve => setTimeout(resolve, 2000));
        setSendStatus({ type: 'success', message: 'Email sent successfully!' });
        setEmailData({ to: '', subject: '', message: '' });
      }
    } catch {
      setSendStatus({ type: 'error', message: 'Failed to send email. Please try again.' });
    } finally {
      setIsSending(false);
    }
  };

  const isFormValid = emailData.to && emailData.subject && emailData.message;

  return (
    <div className="main-content animate-fade-in">
      {/* Page Title */}
      <div className="text-center py-6 sm:py-8 mb-6 sm:mb-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl mx-2 sm:mx-0 border border-purple-100">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-2 sm:mb-3 px-4">Compose Email</h1>
        <p className="text-base sm:text-lg text-gray-600 px-4">Create and send professional emails</p>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4 sm:gap-0 px-2 sm:px-0">
        <div className="flex-1">
          <nav className="text-sm text-gray-500 mb-2">
            <span>Dashboard</span>
            <span className="mx-2">&gt;</span>
            <span className="text-blue-600">Compose Email</span>
          </nav>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Compose Email</h2>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm w-full sm:w-auto"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>
      </div>

      {/* Status Messages */}
      {sendStatus && (
        <div className={`status-message mb-6 mx-2 sm:mx-0 animate-fade-in ${
          sendStatus.type === 'success' ? 'status-success' : 'status-error'
        }`}>
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {sendStatus.type === 'success' ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
          </svg>
          {sendStatus.message}
        </div>
      )}

      {/* Email Composer Form */}
      <div className="card mx-2 sm:mx-0 animate-slide-in">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800">New Message</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* To Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                type="email"
                name="to"
                value={emailData.to}
                onChange={handleInputChange}
                placeholder="recipient@example.com"
                required
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Subject Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <input
                type="text"
                name="subject"
                value={emailData.subject}
                onChange={handleInputChange}
                placeholder="Enter email subject"
                required
                className="form-input pl-10"
              />
            </div>
          </div>

          {/* Message Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <textarea
                name="message"
                value={emailData.message}
                onChange={handleInputChange}
                placeholder="Type your message here..."
                required
                rows={8}
                className="form-input resize-none"
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                {emailData.message.length} characters
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={!isFormValid || isSending}
              className="bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm w-full sm:w-auto"
            >
              {isSending ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                  Sending...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Send Email
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={() => setEmailData({ to: '', subject: '', message: '' })}
              className="bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm w-full sm:w-auto"
              disabled={isSending}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear
            </button>
            
            <button
              type="button"
              className="bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm w-full sm:w-auto"
              disabled={isSending}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              Attach File
            </button>
          </div>
        </form>
      </div>

      {/* Email Tips */}
      <div className="card mt-6 mx-2 sm:mx-0 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 animate-slide-in" style={{animationDelay: '0.2s'}}>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Email Tips
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <h4 className="font-medium text-gray-800 mb-2">📝 Subject Line</h4>
            <p className="text-sm text-gray-600">Keep it clear and concise to improve open rates</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <h4 className="font-medium text-gray-800 mb-2">✨ Professional Tone</h4>
            <p className="text-sm text-gray-600">Use proper grammar and maintain a professional voice</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailComposer;