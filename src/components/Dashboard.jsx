import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    emailsSent: '0',
    lastLogin: 'Today',
    userStatus: 'Active'
  });

  const [activities] = useState([
    { type: 'login', description: 'Logged in successfully', time: '2 min ago' },
    { type: 'profile', description: 'Profile updated', time: '1 hour ago' },
    { type: 'email', description: 'Email sent to team', time: '3 hours ago' },
    { type: 'security', description: 'Password changed', time: '1 day ago' },
    { type: 'login', description: 'Logged in from new device', time: '2 days ago' }
  ]);

  useEffect(() => {
    if (currentUser) {
      const lastLoginDate = currentUser.metadata?.lastSignInTime 
        ? new Date(currentUser.metadata.lastSignInTime).toLocaleDateString()
        : 'Today';
      
      setStats(prev => ({
        ...prev,
        lastLogin: lastLoginDate
      }));
    }
  }, [currentUser]);

  // Icons (using simple divs with text for better mobile compatibility)
  const DatabaseIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>📊</div>;
  const EmailIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>✉️</div>;
  const EditIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>✏️</div>;
  const CheckIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>✅</div>;
  const UserIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>👤</div>;
  const PlusIcon = ({ className }) => <div className={`${className} flex items-center justify-center font-bold`}>➕</div>;

  const StatCard = ({ title, value, icon, color }) => (
    <div className="group bg-white/60 backdrop-blur-xl rounded-2xl p-4 md:p-6 shadow-xl border border-white/30 hover:bg-white/80 transition-all duration-300 hover:scale-105 hover:shadow-2xl ring-1 ring-white/20">
      <div className="flex items-center justify-between mb-3">
        <div className={`bg-gradient-to-br ${
          color === 'blue' ? 'from-blue-500 to-blue-600' :
          color === 'green' ? 'from-green-500 to-green-600' :
          color === 'purple' ? 'from-purple-500 to-purple-600' :
          'from-gray-500 to-gray-600'
        } p-2 md:p-3 rounded-xl shadow-lg ring-2 ring-white/30 group-hover:scale-110 transition-transform duration-200`}>
          <div className="text-white text-sm md:text-base">{icon}</div>
        </div>
      </div>
      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-xs md:text-sm text-gray-600 font-medium">{title}</p>
    </div>
  );

  const ActivityItem = ({ type, description, time }) => (
    <div className="group flex items-start p-3 md:p-4 bg-white/40 backdrop-blur-sm rounded-xl hover:bg-white/60 transition-all duration-200 border border-white/20 hover:border-white/40 hover:shadow-lg">
      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center mr-3 md:mr-4 flex-shrink-0 shadow-md ring-2 ring-white/30 ${
        type === 'login' ? 'bg-gradient-to-br from-blue-100 to-blue-200' :
        type === 'profile' ? 'bg-gradient-to-br from-green-100 to-green-200' :
        type === 'email' ? 'bg-gradient-to-br from-purple-100 to-purple-200' :
        type === 'security' ? 'bg-gradient-to-br from-red-100 to-red-200' :
        'bg-gradient-to-br from-gray-100 to-gray-200'
      } group-hover:scale-110 transition-transform duration-200`}>
        <span className="text-xs md:text-sm">
          {type === 'login' ? '🔐' : type === 'profile' ? '👤' : type === 'email' ? '✉️' : type === 'security' ? '🔒' : '📝'}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm md:text-base font-medium text-gray-900 truncate group-hover:text-gray-700 transition-colors duration-200">{description}</p>
        <p className="text-xs text-gray-600 truncate group-hover:text-gray-700 transition-colors duration-200 mt-1">{time}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-8 animate-fade-in">
        {/* Page Title - Enhanced for mobile */}
        <div className="text-center py-6 md:py-12 mb-6 md:mb-10 bg-white/40 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-white/30 shadow-2xl ring-1 ring-white/20">
          <div className="flex justify-center mb-4 md:mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 md:p-4 rounded-xl md:rounded-2xl shadow-2xl ring-4 ring-white/20">
              <DatabaseIcon className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2 md:mb-4">Dashboard</h1>
          <p className="text-base md:text-xl text-gray-600 font-medium px-4">Welcome to your personal dashboard</p>
        </div>
      
        {/* Dashboard Header - Enhanced for mobile */}
        <div className="mb-6 md:mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 md:mb-8 gap-4">
            <div className="flex-1">
              <nav className="text-xs md:text-sm text-gray-500 mb-2 md:mb-3 font-medium">
                <span>Dashboard</span>
                <span className="mx-2 text-gray-400">›</span>
                <span className="text-blue-600 font-semibold">Overview</span>
              </nav>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard Overview</h2>
            </div>
          </div>
          
          {/* Navigation Buttons - Enhanced for mobile */}
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
            <button className="group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 md:px-6 py-3 md:py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105 min-h-[48px]">
              <DatabaseIcon className="mr-2 md:mr-3 w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-semibold text-sm md:text-base">Overview</span>
            </button>
            <button 
              onClick={() => navigate('/compose')}
              className="group bg-white/50 backdrop-blur-sm hover:bg-white/70 text-gray-700 border-2 border-white/30 hover:border-white/50 px-4 md:px-6 py-3 md:py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105 min-h-[48px]"
            >
              <EditIcon className="mr-2 md:mr-3 w-4 h-4 md:w-5 md:h-5 text-gray-600 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-200" />
              <span className="font-semibold text-sm md:text-base">Compose</span>
            </button>
            <button 
              onClick={() => navigate('/profile')}
              className="group bg-white/50 backdrop-blur-sm hover:bg-white/70 text-gray-700 border-2 border-white/30 hover:border-white/50 px-4 md:px-6 py-3 md:py-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105 min-h-[48px]"
            >
              <span className="font-semibold text-sm md:text-base">Profile</span>
            </button>
          </div>
        </div>

        {/* Main Dashboard Grid - Enhanced responsive layout */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
          {/* Stats Cards */}
          <div className="xl:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-10">
              <div className="animate-slide-in" style={{animationDelay: '0.1s'}}>
                <StatCard
                  title="Emails Sent"
                  value={stats.emailsSent}
                  icon={<EmailIcon className="w-4 h-4 md:w-6 md:h-6" />}
                  color="blue"
                />
              </div>
              <div className="animate-slide-in" style={{animationDelay: '0.2s'}}>
                <StatCard
                  title="Last Login"
                  value={stats.lastLogin}
                  icon={<EmailIcon className="w-4 h-4 md:w-6 md:h-6" />}
                  color="green"
                />
              </div>
              <div className="animate-slide-in sm:col-span-2 lg:col-span-1" style={{animationDelay: '0.3s'}}>
                <StatCard
                  title="Account Status"
                  value={stats.userStatus}
                  icon={<CheckIcon className="w-4 h-4 md:w-6 md:h-6" />}
                  color="purple"
                />
              </div>
            </div>

            {/* Welcome Section - Enhanced for mobile */}
            <div className="animate-slide-in" style={{animationDelay: '0.35s'}}>
              <div className="bg-white/50 backdrop-blur-xl border border-white/30 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-2xl ring-1 ring-white/20 hover:bg-white/60 transition-all duration-300">
                <div className="flex-1">
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3">
                    Welcome back, {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}! 👋
                  </h3>
                  <p className="text-gray-600 mb-4 md:mb-6 text-base md:text-lg">
                    Here's what's happening with your account today.
                  </p>
                </div>
              
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-4 md:mt-6">
                  <div className="bg-white/70 backdrop-blur-sm p-4 md:p-6 rounded-xl md:rounded-2xl shadow-lg border border-white/40 hover:shadow-xl hover:bg-white/80 transition-all duration-300 group hover:scale-105">
                    <div className="flex items-center mb-3">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl md:rounded-2xl flex items-center justify-center mr-3 md:mr-4 flex-shrink-0 w-8 h-8 md:w-10 md:h-10 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ring-2 ring-white/30">
                        <EmailIcon className="text-blue-600 w-4 h-4 md:w-5 md:h-5" />
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm md:text-base mb-0">Quick Actions</h4>
                    </div>
                    <p className="text-xs md:text-sm text-gray-600 mb-0 leading-relaxed">Send your first email or update your profile</p>
                  </div>
                  
                  <div className="bg-white/70 backdrop-blur-sm p-4 md:p-6 rounded-xl md:rounded-2xl shadow-lg border border-white/40 hover:shadow-xl hover:bg-white/80 transition-all duration-300 group hover:scale-105">
                    <div className="flex items-center mb-3">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl md:rounded-2xl flex items-center justify-center mr-3 md:mr-4 flex-shrink-0 w-8 h-8 md:w-10 md:h-10 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-200 ring-2 ring-white/30">
                        <CheckIcon className="text-green-600 w-4 h-4 md:w-5 md:h-5" />
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm md:text-base mb-0">Account Status</h4>
                    </div>
                    <p className="text-xs md:text-sm text-gray-600 mb-0 leading-relaxed">Your account is active and ready to use</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity - Enhanced for mobile */}
          <div className="xl:col-span-1 animate-slide-in" style={{animationDelay: '0.4s'}}>
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl md:rounded-3xl shadow-2xl border border-white/30 p-4 md:p-8 ring-1 ring-white/20 hover:bg-white/70 transition-all duration-300">
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-4 md:mb-6 flex items-center">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-2 rounded-xl mr-2 md:mr-3 shadow-lg ring-2 ring-white/30">
                  <CheckIcon className="w-4 h-4 md:w-6 md:h-6 text-blue-600 flex-shrink-0" />
                </div>
                Recent Activity
              </h3>
              <div className="space-y-2 md:space-y-3">
                {activities.map((activity, index) => (
                  <ActivityItem key={index} {...activity} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Mobile Styles */}
      <style>{`
        /* Desktop-specific improvements */
        @media (min-width: 992px) {
          .min-h-screen {
            min-height: 100vh;
          }
          
          .max-w-7xl {
            max-width: 1600px;
          }
          
          .dashboard-title {
            font-size: 4rem !important;
            margin-bottom: 2rem;
          }
          
          .dashboard-subtitle {
            font-size: 1.5rem !important;
          }
          
          .stat-card {
            padding: 2rem !important;
            border-radius: 1.5rem !important;
          }
          
          .stat-card h3 {
            font-size: 2rem !important;
            margin-bottom: 0.75rem;
          }
          
          .stat-card p {
            font-size: 1rem !important;
          }
          
          .welcome-section {
            padding: 3rem !important;
            border-radius: 2rem !important;
          }
          
          .welcome-section h3 {
            font-size: 2rem !important;
            margin-bottom: 1.5rem;
          }
          
          .welcome-section p {
            font-size: 1.25rem !important;
            margin-bottom: 2rem;
          }
          
          .quick-action-card {
            padding: 2rem !important;
            border-radius: 1.5rem !important;
          }
          
          .quick-action-card h4 {
            font-size: 1.25rem !important;
          }
          
          .quick-action-card p {
            font-size: 1rem !important;
          }
          
          .activity-section {
            padding: 3rem !important;
            border-radius: 2rem !important;
          }
          
          .activity-section h3 {
            font-size: 1.5rem !important;
            margin-bottom: 2rem;
          }
          
          .activity-item {
            padding: 1.5rem !important;
            border-radius: 1rem !important;
          }
          
          .activity-item p:first-child {
            font-size: 1rem !important;
          }
          
          .activity-item p:last-child {
            font-size: 0.875rem !important;
          }
          
          .nav-button {
            padding: 1rem 2rem !important;
            font-size: 1.125rem !important;
            border-radius: 1rem !important;
          }
          
          .page-title-section {
            padding: 4rem !important;
            margin-bottom: 3rem;
            border-radius: 2.5rem !important;
          }
          
          .dashboard-grid {
            gap: 2.5rem !important;
          }
          
          .stats-grid {
            gap: 2rem !important;
            margin-bottom: 3rem;
          }
        }
        
        /* Large desktop improvements */
        @media (min-width: 1200px) {
          .max-w-7xl {
            max-width: 1800px;
          }
          
          .dashboard-title {
            font-size: 4.5rem !important;
          }
          
          .dashboard-subtitle {
            font-size: 1.75rem !important;
          }
          
          .page-title-section {
            padding: 5rem !important;
          }
          
          .welcome-section {
            padding: 4rem !important;
          }
          
          .activity-section {
            padding: 4rem !important;
          }
          
          .stat-card {
            padding: 2.5rem !important;
          }
          
          .quick-action-card {
            padding: 2.5rem !important;
          }
          
          .dashboard-grid {
            gap: 3rem !important;
          }
        }
        
        /* Ultra-wide desktop */
        @media (min-width: 1400px) {
          .max-w-7xl {
            max-width: 2000px;
          }
          
          .dashboard-title {
            font-size: 5rem !important;
          }
          
          .dashboard-subtitle {
            font-size: 2rem !important;
          }
          
          .page-title-section {
            padding: 6rem !important;
          }
          
          .welcome-section {
            padding: 5rem !important;
          }
          
          .activity-section {
            padding: 5rem !important;
          }
          
          .dashboard-grid {
            gap: 4rem !important;
          }
        }
        
        @media (max-width: 640px) {
          .animate-slide-in {
            animation-delay: 0s !important;
          }
          
          .group:hover {
            transform: none !important;
          }
          
          .hover\\:scale-105:hover {
            transform: scale(1.02) !important;
          }
          
          .hover\\:scale-110:hover {
            transform: scale(1.05) !important;
          }
        }
        
        @media (max-width: 480px) {
          .text-3xl {
            font-size: 1.75rem !important;
          }
          
          .text-2xl {
            font-size: 1.5rem !important;
          }
          
          .px-4 {
            padding-left: 1rem !important;
            padding-right: 1rem !important;
          }
          
          .py-3 {
            padding-top: 0.75rem !important;
            padding-bottom: 0.75rem !important;
          }
        }
        
        /* Enhanced touch targets for mobile */
        @media (max-width: 991.98px) {
          button {
            min-height: 48px;
          }
          
          .group {
            min-height: 44px;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;

const quickStats = [
  {
    title: "Total Users",
    value: users.length,
    icon: <UserIcon className="w-5 h-5" />,
    color: "bg-blue-500",
    textColor: "text-blue-600"
  },
  {
    title: "Emails Sent",
    value: "1,234",
    icon: <EmailIcon className="w-5 h-5" />,
    color: "bg-green-500",
    textColor: "text-green-600"
  },
  {
    title: "Active Sessions",
    value: "89",
    icon: <CheckIcon className="w-5 h-5" />,
    color: "bg-purple-500",
    textColor: "text-purple-600"
  },
  {
    title: "New Signups",
    value: "23",
    icon: <PlusIcon className="w-5 h-5" />,
    color: "bg-orange-500",
    textColor: "text-orange-600"
  }
];
