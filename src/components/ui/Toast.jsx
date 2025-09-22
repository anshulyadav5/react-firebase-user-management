import React from 'react';
import { TOAST_DURATION, TOAST_TYPES } from '../../utils/constants';

function Toast({ message, type, onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [onClose]);

  const getBackgroundColor = (type) => {
    switch (type) {
      case TOAST_TYPES.ERROR:
        return 'bg-red-500';
      case TOAST_TYPES.SUCCESS:
        return 'bg-green-500';
      case TOAST_TYPES.WARNING:
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  };
  
  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 ${getBackgroundColor(type)} text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2`}>
      <span>{message}</span>
      <button onClick={onClose} className="text-white hover:text-gray-200">
        ✕
      </button>
    </div>
  );
}

export default Toast;