import React from 'react';

// Base Icon component with common props
const Icon = ({ className = "w-5 h-5", children, ...props }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    {...props}
  >
    {children}
  </svg>
);

// Email Icon
export const EmailIcon = ({ className = "w-5 h-5", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
    />
  </Icon>
);

// Dashboard Icon
export const DashboardIcon = ({ className = "w-5 h-5", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" 
    />
  </Icon>
);

// Edit/Compose Icon
export const EditIcon = ({ className = "w-5 h-5", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
    />
  </Icon>
);

// User/Profile Icon
export const UserIcon = ({ className = "w-5 h-5", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
    />
  </Icon>
);

// Menu Icon (Hamburger/Close)
export const MenuIcon = ({ isOpen = false, className = "w-5 h-5", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} 
    />
  </Icon>
);

// Logout Icon
export const LogoutIcon = ({ className = "w-4 h-4", ...props }) => (
  <Icon className={className} {...props}>
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
    />
  </Icon>
);

export default {
  Email: EmailIcon,
  Dashboard: DashboardIcon,
  Edit: EditIcon,
  User: UserIcon,
  Menu: MenuIcon,
  Logout: LogoutIcon,
};