import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    emailsSent: 0,
    lastLogin: 'Just now',
    userStatus: 'Active'
  });

  const [activities] = useState([
    {
      icon: '🎉',
      title: 'Welcome!',
      description: 'Your account has been successfully created.',
      time: 'Just now'
    },
    {
      icon: '🔐',
      title: 'Security',
      description: 'Two-factor authentication enabled.',
      time: '2 hours ago'
    },
    {
      icon: '📧',
      title: 'Email',
      description: 'Email verification completed.',
      time: '1 day ago'
    }
  ]);

  useEffect(() => {
    // Update last login time when component mounts
    setStats(prev => ({
      ...prev,
      lastLogin: new Date().toLocaleTimeString()
    }));
  }, []);

  const StatCard = ({ title, value, icon, color = 'blue' }) => {
    const colorClasses = {
      blue: 'bg-blue-50 border-blue-200 text-blue-600',
      green: 'bg-green-50 border-green-200 text-green-600',
      purple: 'bg-purple-50 border-purple-200 text-purple-600',
      orange: 'bg-orange-50 border-orange-200 text-orange-600'
    };

    return (
      <div className={`card ${colorClasses[color]} hover:shadow-md transition-all duration-200`}>
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{title}</p>
            <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1">{value}</p>
          </div>
          <div className="ml-3 flex-shrink-0">
            {typeof icon === 'string' ? (
              <span className="text-xl sm:text-2xl">{icon}</span>
            ) : (
              <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
                {icon}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ActivityItem = ({ icon, title, description, time }) => (
    <div className="flex items-start p-3 sm:p-4 hover:bg-gray-50 rounded-lg transition-colors duration-150">
      <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
        <span className="text-sm sm:text-base">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm sm:text-base font-medium text-gray-900 truncate">{title}</p>
        <p className="text-xs sm:text-sm text-gray-500 mt-1 line-clamp-2">{description}</p>
        <p className="text-xs text-gray-400 mt-1">{time}</p>
      </div>
    </div>
  );

  return (
    <div className="main-content px-2 sm:px-4 lg:px-0 animate-fade-in">
      {/* Page Title */}
      <div className="text-center py-6 sm:py-8 mb-6 sm:mb-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl mx-2 sm:mx-0 border border-blue-100">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-2 sm:mb-3">Dashboard</h1>
        <p className="text-base sm:text-lg text-gray-600 px-4">Welcome to your personal dashboard</p>
      </div>
      
      {/* Dashboard Header */}
      <div className="mb-8 sm:mb-10 mx-2 sm:mx-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4 sm:gap-0">
          <div className="flex-1">
            <nav className="text-sm text-gray-500 mb-2">
                <span>Dashboard</span>
                <span className="mx-2">&gt;</span>
                <span className="text-blue-600">Overview</span>
              </nav>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Dashboard Overview</h2>
          </div>
        </div>
        
        {/* Navigation Buttons */}
        <div className="flex flex-col xs:flex-row gap-3">
          <button className="btn btn-primary w-full xs:w-auto">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Overview
          </button>
          <button 
            onClick={() => navigate('/compose')}
            className="btn btn-secondary w-full xs:w-auto"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span className="hidden sm:inline">Compose Email</span>
            <span className="sm:hidden">Compose</span>
          </button>
          <button 
            onClick={() => navigate('/profile')}
            className="btn btn-secondary w-full xs:w-auto"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="hidden sm:inline">View Profile</span>
            <span className="sm:hidden">Profile</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Stats Cards */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            <div className="animate-slide-in" style={{animationDelay: '0.1s'}}>
              <StatCard
                title="Emails Sent"
                value={stats.emailsSent}
                icon="📊"
                color="blue"
              />
            </div>
            <div className="animate-slide-in" style={{animationDelay: '0.2s'}}>
              <StatCard
                title="Last Login"
                value={stats.lastLogin}
                icon="🕒"
                color="green"
              />
            </div>
            <div className="animate-slide-in sm:col-span-2 lg:col-span-1" style={{animationDelay: '0.3s'}}>
              <StatCard
                title="Account Status"
                value={stats.userStatus}
                icon="✅"
                color="purple"
              />
            </div>
          </div>

          {/* Welcome Section */}
          <div className="animate-slide-in" style={{animationDelay: '0.35s'}}>
            <div className="card bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
              <div className="flex-1">
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-2">
                  Welcome back, {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}! 👋
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">
                  Here's what's happening with your account today.
                </p>
              </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
              <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-blue-100">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Quick Actions</h4>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">Send your first email or update your profile</p>
              </div>
              
              <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-blue-100">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Account Status</h4>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">Your account is active and ready to use</p>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-1 animate-slide-in" style={{animationDelay: '0.4s'}}>
          <div className="card">
            <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent Activity
            </h3>
            <div className="space-y-1">
              {activities.map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;