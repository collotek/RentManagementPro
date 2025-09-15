import React, { useState, useEffect, useCallback } from 'react';
import {
  BellIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
  EyeIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ClockIcon,
  UserIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  WrenchScrewdriverIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { notificationsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Notifications: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  
  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    payment: {
      rentOverdue: true,
      paymentConfirmations: true,
      lateFeeNotifications: false,
      dueDateReminders: true
    },
    maintenance: {
      newRequests: true,
      statusUpdates: true,
      completionAlerts: true,
      emergencyAlerts: true
    },
    lease: {
      expirationWarnings: true,
      renewalReminders: true,
      newLeases: true,
      leaseViolations: true
    },
    system: {
      backupAlerts: false,
      securityAlerts: true,
      systemUpdates: true,
      performanceAlerts: false
    }
  });

  // API calls (commented out for mock data demonstration)
  // const getAllNotifications = useCallback(() => notificationsAPI.getAll(), []);
  // const getSystemAlerts = useCallback(() => notificationsAPI.getSystemAlerts(), []);
  // const getNotificationStats = useCallback(() => notificationsAPI.getStatistics(), []);

  // Mock data for demonstration
  const mockNotifications = [
    {
      id: 1,
      title: "Rent Payment Due Soon",
      message: "Rent payment of $1,200.00 is due in 5 days on Jan 15, 2025",
      type: "Payment",
      priority: "high",
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/payments/1",
      actionText: "View Payment",
      tenantName: "John Smith",
      propertyName: "Sunset Apartments",
      unitNumber: "1A"
    },
    {
      id: 2,
      title: "Rent Payment Overdue - 3 Days",
      message: "Rent payment of $1,200.00 is 3 days overdue. Late fee: $50.00",
      type: "Payment",
      priority: "urgent",
      isRead: false,
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/payments/2",
      actionText: "Pay Now",
      tenantName: "Jane Doe",
      propertyName: "Sunset Apartments",
      unitNumber: "2A"
    },
    {
      id: 3,
      title: "Payment Received",
      message: "✅ Rent payment of $1,200.00 received successfully. Thank you!",
      type: "Payment",
      priority: "normal",
      isRead: true,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/payments/3",
      actionText: "View Receipt",
      tenantName: "John Smith",
      propertyName: "Sunset Apartments",
      unitNumber: "1A"
    },
    {
      id: 4,
      title: "Maintenance Request Completed",
      message: "Maintenance request #123 has been completed in Unit 3A",
      type: "Maintenance",
      priority: "high",
      isRead: false,
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      actionUrl: "/app/maintenance/123",
      actionText: "View Details",
      tenantName: "Bob Johnson",
      propertyName: "Garden View Complex",
      unitNumber: "3A"
    },
    {
      id: 5,
      title: "New Maintenance Request",
      message: "New maintenance request submitted for Unit 4A - Plumbing issue",
      type: "Maintenance",
      priority: "normal",
      isRead: false,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/maintenance/124",
      actionText: "View Request",
      tenantName: "Alice Brown",
      propertyName: "Garden View Complex",
      unitNumber: "4A"
    },
    {
      id: 6,
      title: "Lease Expiring Soon",
      message: "Lease for Unit 4A expires in 30 days. Renewal options available.",
      type: "Lease",
      priority: "normal",
      isRead: false,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/leases/4",
      actionText: "View Lease",
      tenantName: "Alice Brown",
      propertyName: "Garden View Complex",
      unitNumber: "4A"
    },
    {
      id: 7,
      title: "Lease Renewal Reminder",
      message: "Lease renewal deadline approaching - 7 days left for Unit 5A",
      type: "Lease",
      priority: "high",
      isRead: false,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/leases/5",
      actionText: "Renew Lease",
      tenantName: "Charlie Wilson",
      propertyName: "Executive Townhomes",
      unitNumber: "5A"
    },
    {
      id: 8,
      title: "System Backup Completed",
      message: "Daily backup completed successfully at 2:00 AM",
      type: "System",
      priority: "normal",
      isRead: true,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      actionUrl: null,
      actionText: null,
      tenantName: null,
      propertyName: null,
      unitNumber: null
    },
    {
      id: 9,
      title: "New Property Added",
      message: "New property \"Sunset Apartments\" added to your portfolio",
      type: "System",
      priority: "low",
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      actionUrl: "/app/properties/1",
      actionText: "View Property",
      tenantName: null,
      propertyName: null,
      unitNumber: null
    }
  ];

  const mockStats = {
    totalNotifications: 9,
    unreadNotifications: 6,
    notificationsThisMonth: 8,
    readRate: 33.3
  };

  // Use mock data instead of API calls
  const notificationsState = { data: { notifications: mockNotifications }, loading: false, error: null };
  const systemAlertsState = { data: [], loading: false, error: null };
  const notificationStatsState = { data: mockStats, loading: false, error: null };

  const { data: notificationsData, loading: notificationsLoading, error: notificationsError } = notificationsState;
  const { data: systemAlertsData, loading: alertsLoading, error: alertsError } = systemAlertsState;
  const { data: notificationStatsData, loading: statsLoading, error: statsError } = notificationStatsState;

  // Refresh all data (mock implementation)
  const refreshAllData = async () => {
    // Mock refresh - in real implementation, this would call the API
    console.log('Refreshing notifications data...');
  };

  // Notification actions
  const handleMarkAsRead = async (notificationId: number) => {
    try {
      // In real implementation, this would call the API
      console.log(`Marking notification ${notificationId} as read`);
      // For demo purposes, we'll just log it
      alert(`Notification ${notificationId} marked as read!`);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // In real implementation, this would call the API
      console.log('Marking all notifications as read');
      alert('All notifications marked as read!');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    try {
      // In real implementation, this would call the API
      console.log(`Deleting notification ${notificationId}`);
      if (window.confirm('Are you sure you want to delete this notification?')) {
        alert(`Notification ${notificationId} deleted!`);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      // In real implementation, this would call the API
      console.log('Clearing all notifications');
      if (window.confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
        alert('All notifications cleared!');
      }
    } catch (error) {
      console.error('Error clearing all notifications:', error);
    }
  };

  const handleCreateAlert = () => {
    // In real implementation, this would open a modal or navigate to create alert page
    console.log('Creating new alert');
    alert('Create Alert functionality - would open alert creation modal');
  };

  const handleNotificationAction = (actionUrl: string, actionText: string) => {
    // In real implementation, this would navigate to the specific page
    console.log(`Navigating to: ${actionUrl}`);
    alert(`Would navigate to: ${actionUrl} (${actionText})`);
  };

  // Notification settings handlers
  const handleSettingChange = (category: string, setting: string, value: boolean) => {
    setNotificationSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }));
    console.log(`Setting changed: ${category}.${setting} = ${value}`);
  };

  const handleSaveSettings = async () => {
    try {
      // In real implementation, this would save to API
      console.log('Saving notification settings:', notificationSettings);
      alert('Notification settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings. Please try again.');
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all notification settings to default?')) {
      setNotificationSettings({
        payment: {
          rentOverdue: true,
          paymentConfirmations: true,
          lateFeeNotifications: false,
          dueDateReminders: true
        },
        maintenance: {
          newRequests: true,
          statusUpdates: true,
          completionAlerts: true,
          emergencyAlerts: true
        },
        lease: {
          expirationWarnings: true,
          renewalReminders: true,
          newLeases: true,
          leaseViolations: true
        },
        system: {
          backupAlerts: false,
          securityAlerts: true,
          systemUpdates: true,
          performanceAlerts: false
        }
      });
      alert('Settings reset to default values!');
    }
  };

  // Helper functions
  const getNotificationTypeFromPriority = (priority: string) => {
    switch (priority) {
      case 'urgent':
      case 'high':
        return 'alert';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'info';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Payment':
        return CurrencyDollarIcon;
      case 'Maintenance':
        return WrenchScrewdriverIcon;
      case 'Tenant':
        return UserIcon;
      case 'Property':
        return BuildingOfficeIcon;
      case 'Lease':
        return UserIcon;
      case 'Financial':
        return CurrencyDollarIcon;
      default:
        return BellIcon;
    }
  };

  // Process notifications data from mock data
  const allNotifications = mockNotifications.map((notification: any) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    type: getNotificationTypeFromPriority(notification.priority),
    priority: notification.priority,
    category: notification.type,
    timestamp: new Date(notification.createdAt).toLocaleString(),
    read: notification.isRead,
    action: notification.actionText || 'View Details',
    actionUrl: notification.actionUrl,
    icon: getCategoryIcon(notification.type),
  }));

  // Process notification statistics from API
  const notificationStats = [
    { 
      label: 'Total Notifications', 
      value: mockStats.totalNotifications.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Unread', 
      value: mockStats.unreadNotifications.toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'This Month', 
      value: mockStats.notificationsThisMonth.toString(), 
      color: 'text-orange-600' 
    },
    { 
      label: 'Read Rate', 
      value: `${mockStats.readRate.toFixed(1)}%`, 
      color: 'text-purple-600' 
    },
  ];

  // Process notification types from API data
  const notificationTypes = (notificationStatsData as any)?.NotificationsByType?.map((type: any) => ({
    name: type.Type,
    count: type.Count,
    color: getNotificationTypeColor(type.Type),
  })) || [];

  // Filter notifications based on search and filter criteria
  const notifications = allNotifications.filter((notification: any) => {
    const matchesSearch = searchTerm === '' || 
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || notification.category === filterType;
    const matchesPriority = filterPriority === 'all' || notification.priority === filterPriority;
    
    return matchesSearch && matchesType && matchesPriority;
  });

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'Payment':
        return 'bg-blue-100 text-blue-800';
      case 'Maintenance':
        return 'bg-green-100 text-green-800';
      case 'Tenant':
        return 'bg-orange-100 text-orange-800';
      case 'Property':
        return 'bg-purple-100 text-purple-800';
      case 'Lease':
        return 'bg-indigo-100 text-indigo-800';
      case 'Financial':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'alert':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warning':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'success':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return ExclamationTriangleIcon;
      case 'warning':
        return ExclamationTriangleIcon;
      case 'success':
        return CheckCircleIcon;
      case 'info':
        return InformationCircleIcon;
      default:
        return BellIcon;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Stay updated on important property management activities</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button
            onClick={refreshAllData}
            disabled={notificationsLoading || alertsLoading || statsLoading}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh all data"
          >
            <ArrowPathIcon className={`w-5 h-5 ${(notificationsLoading || alertsLoading || statsLoading) ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Notification Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsLoading ? (
          // Loading skeleton for notification stats
          [...Array(4)].map((_, index) => (
            <div key={index} className="card animate-pulse">
              <div className="text-center">
                <div className="h-8 bg-gray-300 rounded w-16 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
              </div>
            </div>
          ))
        ) : statsError ? (
          <div className="col-span-full">
            <ErrorMessage 
              message="Failed to load notification statistics" 
              onRetry={refreshAllData}
            />
          </div>
        ) : (
          notificationStats.map((stat) => (
            <div key={stat.label} className="card">
              <div className="text-center">
                <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <option value="all">All Types</option>
          <option value="Payment">Payment</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Tenant">Tenant</option>
          <option value="Property">Property</option>
          <option value="Lease">Lease</option>
          <option value="Financial">Financial</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <option value="all">All Priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button 
          onClick={handleCreateAlert}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Create Alert
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications List */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">All Notifications</h2>
            
            {notificationsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div className="h-4 bg-gray-300 rounded w-48"></div>
                          <div className="h-6 bg-gray-300 rounded-full w-16"></div>
                        </div>
                        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-24"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : notificationsError ? (
              <ErrorMessage 
                message="Failed to load notifications" 
                onRetry={refreshAllData}
              />
            ) : (
              <div className="space-y-4">
                {notifications.map((notification: any) => {
                const TypeIcon = getTypeIcon(notification.type);
                return (
                  <div key={notification.id} className={`border rounded-lg p-4 ${
                    notification.read ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-200'
                  }`}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${getTypeColor(notification.type)}`}>
                        <TypeIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-medium ${notification.read ? 'text-gray-700' : 'text-gray-900'}`}>
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(notification.priority)}`}>
                              {notification.priority}
                            </span>
                            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                              {notification.category}
                            </span>
                          </div>
                        </div>
                        <p className={`text-sm mb-3 ${notification.read ? 'text-gray-600' : 'text-gray-700'}`}>
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            {notification.timestamp}
                          </span>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleNotificationAction(notification.actionUrl, notification.action)}
                              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                              {notification.action}
                            </button>
                            <button 
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                              title="Mark as read"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteNotification(notification.id)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                              title="Delete notification"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </div>
        </div>

        {/* Notification Types Overview */}
        <div>
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Types</h2>
            
            {statsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg animate-pulse">
                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                    <div className="h-6 bg-gray-300 rounded-full w-8"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {notificationTypes.map((type: any) => (
                  <div key={type.name} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <span className="text-sm text-gray-700">{type.name}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${type.color}`}>
                      {type.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button 
                onClick={handleMarkAllAsRead}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <BellIcon className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-700">Mark All Read</span>
              </button>
              <button 
                onClick={handleClearAll}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <TrashIcon className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-700">Clear All</span>
              </button>
              <button 
                onClick={handleCreateAlert}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <PlusIcon className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-700">Create Alert</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Notification Settings</h2>
          <div className="flex gap-2">
            <button 
              onClick={handleResetSettings}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Reset
            </button>
            <button 
              onClick={handleSaveSettings}
              className="px-4 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Save Settings
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Payment Notifications</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.payment.rentOverdue}
                  onChange={(e) => handleSettingChange('payment', 'rentOverdue', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Rent overdue alerts</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.payment.paymentConfirmations}
                  onChange={(e) => handleSettingChange('payment', 'paymentConfirmations', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Payment confirmations</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.payment.lateFeeNotifications}
                  onChange={(e) => handleSettingChange('payment', 'lateFeeNotifications', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Late fee notifications</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.payment.dueDateReminders}
                  onChange={(e) => handleSettingChange('payment', 'dueDateReminders', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Due date reminders</span>
              </label>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Maintenance Alerts</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.maintenance.newRequests}
                  onChange={(e) => handleSettingChange('maintenance', 'newRequests', e.target.checked)}
                />
                <span className="text-sm text-gray-700">New requests</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.maintenance.statusUpdates}
                  onChange={(e) => handleSettingChange('maintenance', 'statusUpdates', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Status updates</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.maintenance.completionAlerts}
                  onChange={(e) => handleSettingChange('maintenance', 'completionAlerts', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Completion alerts</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.maintenance.emergencyAlerts}
                  onChange={(e) => handleSettingChange('maintenance', 'emergencyAlerts', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Emergency alerts</span>
              </label>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Lease Management</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.lease.expirationWarnings}
                  onChange={(e) => handleSettingChange('lease', 'expirationWarnings', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Expiration warnings</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.lease.renewalReminders}
                  onChange={(e) => handleSettingChange('lease', 'renewalReminders', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Renewal reminders</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.lease.newLeases}
                  onChange={(e) => handleSettingChange('lease', 'newLeases', e.target.checked)}
                />
                <span className="text-sm text-gray-700">New leases</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.lease.leaseViolations}
                  onChange={(e) => handleSettingChange('lease', 'leaseViolations', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Lease violations</span>
              </label>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">System Alerts</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.system.backupAlerts}
                  onChange={(e) => handleSettingChange('system', 'backupAlerts', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Backup alerts</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.system.securityAlerts}
                  onChange={(e) => handleSettingChange('system', 'securityAlerts', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Security alerts</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.system.systemUpdates}
                  onChange={(e) => handleSettingChange('system', 'systemUpdates', e.target.checked)}
                />
                <span className="text-sm text-gray-700">System updates</span>
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-600" 
                  checked={notificationSettings.system.performanceAlerts}
                  onChange={(e) => handleSettingChange('system', 'performanceAlerts', e.target.checked)}
                />
                <span className="text-sm text-gray-700">Performance alerts</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-4 h-4 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">Notification settings updated</p>
              <p className="text-xs text-gray-500">1 hour ago</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <BellIcon className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">New alert rule created</p>
              <p className="text-xs text-gray-500">3 hours ago</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <ExclamationTriangleIcon className="w-4 h-4 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">High priority notification sent</p>
              <p className="text-xs text-gray-500">5 hours ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;






