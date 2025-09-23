import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState({});
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfileData({
        firstName: currentUser.displayName?.split(' ')[0] || '',
        lastName: currentUser.displayName?.split(' ')[1] || '',
        email: currentUser.email || '',
        phone: currentUser.phoneNumber || '',
        bio: currentUser.bio || ''
      });
    }
  }, [currentUser]);

  const handleEdit = (field) => {
    setIsEditing({ ...isEditing, [field]: true });
  };

  const handleSave = (field) => {
    setIsEditing({ ...isEditing, [field]: false });
    // Here you would typically call an API to update the user profile
    if (updateUserProfile) {
      updateUserProfile(profileData);
    }
  };

  const handleCancel = (field) => {
    setIsEditing({ ...isEditing, [field]: false });
    // Reset the field to original value
    if (currentUser) {
      setProfileData(prev => ({
        ...prev,
        [field]: field === 'firstName' ? currentUser.displayName?.split(' ')[0] || '' :
                field === 'lastName' ? currentUser.displayName?.split(' ')[1] || '' :
                field === 'email' ? currentUser.email || '' :
                field === 'phone' ? currentUser.phoneNumber || '' :
                field === 'bio' ? currentUser.bio || '' : prev[field]
      }));
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData({ ...profileData, [field]: value });
  };

  const getInitials = () => {
    if (currentUser?.displayName) {
      return currentUser.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return currentUser?.email?.[0]?.toUpperCase() || 'U';
  };

  const InfoItem = ({ label, field, value, editable = true }) => (
    <div className="border-b border-gray-200 py-2 sm:py-3 lg:py-4">
      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{label}</label>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
        {isEditing[field] ? (
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type={field === 'email' ? 'email' : field === 'bio' ? 'text' : 'text'}
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
              className="flex-1 px-3 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              placeholder={`Enter ${label.toLowerCase()}`}
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleSave(field)}
                className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded text-sm transition-colors flex-1 sm:flex-none min-h-[44px] flex items-center justify-center"
              >
                Save
              </button>
              <button
                onClick={() => handleCancel(field)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded text-sm transition-colors flex-1 sm:flex-none min-h-[44px] flex items-center justify-center"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full min-h-[44px]">
            <span className="text-sm sm:text-base text-gray-900 break-words flex-1 mr-2 py-2">{value || '-'}</span>
            {editable && (
              <button
                onClick={() => handleEdit(field)}
                className="text-blue-600 hover:text-blue-700 text-lg sm:text-xl flex-shrink-0 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="Edit"
              >
                ✏️
              </button>
            )}
          </div>
        )}
      </div>
      {field === 'email' && (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
          ✓ Verified
        </span>
      )}
    </div>
  );

  return (
    <div className="main-content animate-fade-in bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen">
      {/* Page Title */}
      <div className="text-center py-4 sm:py-6 lg:py-8 mb-4 sm:mb-6 lg:mb-8 bg-white/60 backdrop-blur-xl rounded-3xl mx-2 sm:mx-0 border border-white/30 shadow-2xl ring-1 ring-white/20">
        <div className="flex items-center justify-center mb-2 sm:mb-3">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-3 rounded-2xl mr-3 shadow-lg ring-2 ring-white/30">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent px-4">Profile</h1>
        </div>
        <p className="text-sm sm:text-base lg:text-lg text-gray-600 px-4">Manage your account information and settings</p>
      </div>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 lg:mb-8 gap-3 sm:gap-4 px-2 sm:px-0">
        <div className="flex-1 min-w-0">
          <nav className="text-xs sm:text-sm text-gray-500 mb-2">
            <span>Dashboard</span>
            <span className="mx-2">&gt;</span>
            <span className="text-blue-600">Profile</span>
          </nav>
          <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-800 truncate">User Profile</h2>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-white/70 backdrop-blur-sm text-gray-700 hover:bg-white/90 hover:text-gray-900 focus:ring-blue-500 inline-flex items-center justify-center font-medium rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 text-sm w-full sm:w-auto min-h-[44px] shadow-lg border border-white/40 hover:shadow-xl hover:scale-105 group"
        >
          <svg className="w-4 h-4 mr-2 flex-shrink-0 group-hover:rotate-12 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="truncate">Back to Dashboard</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 px-2 sm:px-0">
        {/* Profile Picture Section */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-6 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300 text-center animate-slide-in">
            <div className="mb-4 sm:mb-6">
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Profile Picture"
                  className="w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 xl:w-40 xl:h-40 rounded-full mx-auto object-cover border-4 border-white/50 shadow-2xl ring-2 ring-white/30"
                />
              ) : (
                <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 xl:w-40 xl:h-40 rounded-full mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold shadow-2xl border-4 border-white/50 ring-2 ring-white/30">
                  {getInitials()}
                </div>
              )}
            </div>
            <button className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 focus:ring-blue-500 inline-flex items-center justify-center font-medium rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 text-sm w-full min-h-[44px] shadow-lg hover:shadow-xl hover:scale-105 group">
              <svg className="w-4 h-4 mr-2 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate">Change Photo</span>
            </button>
          </div>

          {/* Account Stats */}
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-6 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300 mt-4 sm:mt-6 animate-slide-in" style={{animationDelay: '0.1s'}}>
            <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-2 rounded-xl mr-3 shadow-lg ring-2 ring-white/30">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="truncate">Account Stats</span>
            </h3>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center p-2 sm:p-3 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 hover:bg-white/80 transition-all duration-200">
                <span className="text-xs sm:text-sm text-gray-600 font-medium">Member since</span>
                <span className="text-xs sm:text-sm font-semibold text-gray-800 text-right">
                  {currentUser?.metadata?.creationTime ? 
                    new Date(currentUser.metadata.creationTime).toLocaleDateString() : 
                    'Recently'
                  }
                </span>
              </div>
              <div className="flex justify-between items-center p-2 sm:p-3 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 hover:bg-white/80 transition-all duration-200">
                <span className="text-xs sm:text-sm text-gray-600 font-medium">Last login</span>
                <span className="text-xs sm:text-sm font-semibold text-gray-800 text-right">
                  {currentUser?.metadata?.lastSignInTime ? 
                    new Date(currentUser.metadata.lastSignInTime).toLocaleDateString() : 
                    'Today'
                  }
                </span>
              </div>
              <div className="flex justify-between items-center p-2 sm:p-3 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 hover:bg-white/80 transition-all duration-200">
                <span className="text-xs sm:text-sm text-gray-600 font-medium">Emails sent</span>
                <span className="text-xs sm:text-sm font-semibold text-blue-600">0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-6 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300 animate-slide-in" style={{animationDelay: '0.2s'}}>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-2 rounded-xl mr-3 shadow-lg ring-2 ring-white/30">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span className="truncate">Personal Information</span>
            </h3>
            
            <div className="space-y-1">
              <InfoItem 
                label="First Name" 
                field="firstName" 
                value={profileData.firstName} 
              />
              <InfoItem 
                label="Last Name" 
                field="lastName" 
                value={profileData.lastName} 
              />
              <InfoItem 
                label="Email Address" 
                field="email" 
                value={profileData.email} 
                editable={false}
              />
              <InfoItem 
                label="Phone Number" 
                field="phone" 
                value={profileData.phone} 
              />
              <InfoItem 
                label="Bio" 
                field="bio" 
                value={profileData.bio} 
              />
            </div>
          </div>

          {/* Security Section */}
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-6 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300 mt-6 animate-slide-in" style={{animationDelay: '0.3s'}}>
            <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-2 rounded-xl mr-3 shadow-lg ring-2 ring-white/30">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              Security Settings
            </h3>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-white/60 backdrop-blur-sm border border-white/40 rounded-2xl hover:bg-white/80 hover:shadow-lg transition-all duration-300 gap-4 sm:gap-0 group">
                <div className="flex items-center flex-1">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center mr-4 shadow-lg ring-2 ring-white/30 group-hover:scale-110 transition-transform duration-200">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">Password</h4>
                    <p className="text-sm text-gray-600">Last updated 30 days ago</p>
                  </div>
                </div>
                <button className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 focus:ring-blue-500 inline-flex items-center justify-center font-medium rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 text-sm w-full sm:w-auto shadow-lg hover:shadow-xl hover:scale-105">
                  Change Password
                </button>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-white/60 backdrop-blur-sm border border-white/40 rounded-2xl hover:bg-white/80 hover:shadow-lg transition-all duration-300 gap-4 sm:gap-0 group">
                <div className="flex items-center flex-1">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl flex items-center justify-center mr-4 shadow-lg ring-2 ring-white/30 group-hover:scale-110 transition-transform duration-200">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">Two-Factor Authentication</h4>
                    <p className="text-sm text-gray-600">Add an extra layer of security</p>
                  </div>
                </div>
                <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 focus:ring-green-500 inline-flex items-center justify-center font-medium rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 text-sm w-full sm:w-auto shadow-lg hover:shadow-xl hover:scale-105">
                  Enable 2FA
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;