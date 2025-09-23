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
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
      title: 'Profile Updated',
      description: 'You updated your profile information',
      time: '2 hours ago',
      type: 'success'
    },
    {
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
      title: 'Email Sent',
      description: 'Welcome email sent successfully',
      time: '1 day ago',
      type: 'info'
    },
    {
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      title: 'Account Verified',
      description: 'Your account has been successfully verified',
      time: '2 days ago',
      type: 'success'
    },
    {
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      title: 'Welcome!',
      description: 'Welcome to your new dashboard',
      time: '3 days ago',
      type: 'info'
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
      blue: 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200/50 text-blue-600',
      green: 'bg-gradient-to-br from-green-50 to-green-100 border-green-200/50 text-green-600',
      purple: 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200/50 text-purple-600',
      orange: 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200/50 text-orange-600'
    };

    return (
      <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 hover:shadow-2xl hover:bg-white/70 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group ring-1 ring-white/20">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide truncate mb-2">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mb-0 group-hover:text-blue-600 transition-colors duration-200">{value}</p>
          </div>
          <div className="ml-4 flex-shrink-0">
            {typeof icon === 'string' ? (
              <span className="text-2xl">{icon}</span>
            ) : (
              <div className={`p-3 rounded-2xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ${colorClasses[color]} ring-2 ring-white/30`}>
                {icon}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ActivityItem = ({ icon, title, description, time, type }) => (
    <div className="flex items-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 hover:bg-white/80 hover:shadow-xl transition-all duration-300 group hover:scale-105">
      <div className={`p-3 rounded-2xl mr-4 flex-shrink-0 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ring-2 ring-white/30 ${
        type === 'success' ? 'bg-gradient-to-br from-green-50 to-green-100' :
        type === 'warning' ? 'bg-gradient-to-br from-yellow-50 to-yellow-100' :
        type === 'info' ? 'bg-gradient-to-br from-blue-50 to-blue-100' :
        'bg-gradient-to-br from-gray-50 to-gray-100'
      }`}>
        <div className={`w-5 h-5 ${
          type === 'success' ? 'text-green-600' :
          type === 'warning' ? 'text-yellow-600' :
          type === 'info' ? 'text-blue-600' :
          'text-gray-600'
        }`}>
          {icon}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-gray-800 transition-colors duration-200">{title}</p>
        <p className="text-xs text-gray-600 truncate group-hover:text-gray-700 transition-colors duration-200">{description}</p>
      </div>
      <div className="text-xs text-gray-500 ml-2 flex-shrink-0 group-hover:text-gray-600 transition-colors duration-200">{time}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {/* Page Title */}
        <div className="text-center py-12 mb-10 bg-white/40 backdrop-blur-xl rounded-3xl border border-white/30 shadow-2xl ring-1 ring-white/20">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl shadow-2xl ring-4 ring-white/20">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">Dashboard</h1>
          <p className="text-xl text-gray-600 font-medium px-4">Welcome to your personal dashboard</p>
        </div>
      
      {/* Dashboard Header */}
        <div className="mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div className="flex-1">
              <nav className="text-sm text-gray-500 mb-3 font-medium">
                  <span>Dashboard</span>
                  <span className="mx-2 text-gray-400">›</span>
                  <span className="text-blue-600 font-semibold">Overview</span>
                </nav>
              <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
            </div>
          </div>
          
          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105">
              <svg className="mr-3 w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="font-semibold">Overview</span>
            </button>
            <button 
              onClick={() => navigate('/compose')}
              className="group bg-white/50 backdrop-blur-sm hover:bg-white/70 text-gray-700 border-2 border-white/30 hover:border-white/50 px-6 py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105"
            >
              <svg className="mr-3 w-5 h-5 text-gray-600 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span className="hidden sm:inline font-semibold">Compose Email</span>
              <span className="sm:hidden font-semibold">Compose</span>
            </button>
            <button 
              onClick={() => navigate('/profile')}
              className="group bg-white/50 backdrop-blur-sm hover:bg-white/70 text-gray-700 border-2 border-white/30 hover:border-white/50 px-6 py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105"
            >
              <svg className="mr-3 w-5 h-5 text-gray-600 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="hidden sm:inline font-semibold">View Profile</span>
              <span className="sm:hidden font-semibold">Profile</span>
            </button>
          </div>
        </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stats Cards */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            <div className="animate-slide-in" style={{animationDelay: '0.1s'}}>
              <StatCard
                title="Emails Sent"
                value={stats.emailsSent}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                }
                color="blue"
              />
            </div>
            <div className="animate-slide-in" style={{animationDelay: '0.2s'}}>
              <StatCard
                title="Last Login"
                value={stats.lastLogin}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                color="green"
              />
            </div>
            <div className="animate-slide-in" style={{animationDelay: '0.3s'}}>
              <StatCard
                title="Account Status"
                value={stats.userStatus}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                color="purple"
              />
            </div>
          </div>

          {/* Welcome Section */}
          <div className="animate-slide-in" style={{animationDelay: '0.35s'}}>
            <div className="bg-white/50 backdrop-blur-xl border border-white/30 rounded-3xl p-8 shadow-2xl ring-1 ring-white/20 hover:bg-white/60 transition-all duration-300">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Welcome back, {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}! 👋
                </h3>
                <p className="text-gray-600 mb-6 text-lg">
                  Here's what's happening with your account today.
                </p>
              </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
              <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/40 hover:shadow-xl hover:bg-white/80 transition-all duration-300 group hover:scale-105">
                <div className="flex items-center mb-3">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0 w-10 h-10 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ring-2 ring-white/30">
                    <svg className="text-blue-600 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base mb-0">Quick Actions</h4>
                </div>
                <p className="text-sm text-gray-600 mb-0 leading-relaxed">Send your first email or update your profile</p>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/40 hover:shadow-xl hover:bg-white/80 transition-all duration-300 group hover:scale-105">
                <div className="flex items-center mb-3">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0 w-10 h-10 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ring-2 ring-white/30">
                    <svg className="text-green-600 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base mb-0">Account Status</h4>
                </div>
                <p className="text-sm text-gray-600 mb-0 leading-relaxed">Your account is active and ready to use</p>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-1 animate-slide-in" style={{animationDelay: '0.4s'}}>
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-8 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-2 rounded-xl mr-3 shadow-lg ring-2 ring-white/30">
                <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              Recent Activity
            </h3>
            <div className="space-y-2">
              {activities.map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Dashboard;