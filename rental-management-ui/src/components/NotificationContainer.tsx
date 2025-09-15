import React, { useState, useEffect } from 'react';
import NotificationToast from './NotificationToast';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

const NotificationContainer: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const handleAuthorizationError = (event: CustomEvent) => {
      const { message, action, url } = event.detail;
      
      addNotification({
        type: 'error',
        title: 'Access Denied',
        message: message || 'You do not have permission to perform this action.',
        duration: 8000 // Show for 8 seconds
      });
    };

    // Listen for authorization errors
    window.addEventListener('authorizationError', handleAuthorizationError as EventListener);

    // Listen for custom notification events
    const handleCustomNotification = (event: CustomEvent) => {
      console.log('NotificationContainer: Received notification event:', event.detail);
      addNotification(event.detail);
    };

    window.addEventListener('showNotification', handleCustomNotification as EventListener);

    return () => {
      window.removeEventListener('authorizationError', handleAuthorizationError as EventListener);
      window.removeEventListener('showNotification', handleCustomNotification as EventListener);
    };
  }, []);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration ?? 5000
    };
    
    console.log('NotificationContainer: Adding notification:', newNotification);
    setNotifications(prev => [...prev, newNotification]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  // Utility function to show notifications from anywhere in the app
  const showNotification = React.useCallback((notification: Omit<Notification, 'id'>) => {
    console.log('NotificationContainer: Dispatching notification:', notification);
    window.dispatchEvent(new CustomEvent('showNotification', { detail: notification }));
  }, []);

  // Make showNotification available globally
  useEffect(() => {
    (window as any).showNotification = showNotification;
    
    // Add a test function for debugging
    (window as any).testNotification = () => {
      showNotification({
        type: 'success',
        title: 'Test Notification',
        message: 'This is a test notification to verify the system is working.',
        duration: 3000
      });
    };
    
    return () => {
      delete (window as any).showNotification;
      delete (window as any).testNotification;
    };
  }, [showNotification]);

  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-end justify-center px-4 py-6 pointer-events-none sm:p-6 sm:items-start sm:justify-end z-[60]"
    >
      <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
        {notifications.map((notification) => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onClose={removeNotification}
          />
        ))}
      </div>
    </div>
  );
};

export default NotificationContainer;


