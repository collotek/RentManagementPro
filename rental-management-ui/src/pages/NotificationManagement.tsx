import React, { useState, useEffect } from 'react';
import {
  BellIcon,
  CogIcon,
  PlusIcon,
  PauseIcon,
  PlayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
  UsersIcon,
  BuildingOfficeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import NotificationTemplateModal from '../components/NotificationTemplateModal';
import CustomNotificationModal from '../components/CustomNotificationModal';

interface NotificationTemplate {
  id: number;
  type: string;
  name: string;
  description: string;
  enabled: boolean;
  timingConfig: string;
  messageConfig: string;
  targetConfig: string;
  createdAt: string;
  updatedAt: string;
}

interface CustomNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  priority: string;
  targetType: string;
  targetConfig: string;
  actionUrl: string;
  actionText: string;
  scheduledFor: string | null;
  isSent: boolean;
  createdAt: string;
  sentAt: string | null;
}

const NotificationManagement: React.FC = () => {
  // State for templates
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);

  // State for custom notifications
  const [customNotifications, setCustomNotifications] = useState<CustomNotification[]>([]);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [selectedTenants, setSelectedTenants] = useState<number[]>([]);

  // State for template overrides
  const [overrides, setOverrides] = useState<any[]>([]);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    // Mock templates
    setTemplates([
      {
        id: 1,
        type: 'payment_reminder',
        name: 'Rent Payment Reminder',
        description: 'Automated rent payment reminders',
        enabled: true,
        timingConfig: '{"advanceDays": 5, "dueDateReminder": true, "overdueDays": [1, 3, 5, 7]}',
        messageConfig: '{"title": "Rent Payment Due Soon", "body": "Your rent payment of ${amount} is due in ${days} days", "actionText": "Pay Now"}',
        targetConfig: '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z'
      },
      {
        id: 2,
        type: 'maintenance_update',
        name: 'Maintenance Status Update',
        description: 'Maintenance request status updates',
        enabled: true,
        timingConfig: '{"statusChange": true, "completionAlert": true, "emergencyAlert": true}',
        messageConfig: '{"title": "Maintenance Update", "body": "Your maintenance request #${requestId} status: ${status}", "actionText": "View Details"}',
        targetConfig: '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z'
      },
      {
        id: 3,
        type: 'lease_expiry',
        name: 'Lease Expiration Warning',
        description: 'Lease expiration and renewal reminders',
        enabled: true,
        timingConfig: '{"expiryDays": [30, 14, 7, 1], "renewalReminder": true}',
        messageConfig: '{"title": "Lease Expiring Soon", "body": "Your lease for ${unit} expires in ${days} days", "actionText": "Renew Lease"}',
        targetConfig: '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z'
      }
    ]);

    // Mock custom notifications
    setCustomNotifications([
      {
        id: 1,
        title: 'Electricity Bill Payment Reminder',
        message: 'Please pay your electricity bill by Jan 15th',
        type: 'Payment',
        priority: 'High',
        targetType: 'all',
        targetConfig: '{}',
        actionUrl: '/bills/electricity',
        actionText: 'View Bill',
        scheduledFor: null,
        isSent: true,
        createdAt: '2025-01-04T10:00:00Z',
        sentAt: '2025-01-04T10:05:00Z'
      },
      {
        id: 2,
        title: 'Property Maintenance Notice',
        message: 'Scheduled maintenance for all units on Jan 20th',
        type: 'Maintenance',
        priority: 'Normal',
        targetType: 'property',
        targetConfig: '{"propertyIds": [1, 2]}',
        actionUrl: '/maintenance/scheduled',
        actionText: 'View Details',
        scheduledFor: '2025-01-20T09:00:00Z',
        isSent: false,
        createdAt: '2025-01-04T11:00:00Z',
        sentAt: null
      }
    ]);
  }, []);

  // Template management functions
  const handleEditTemplate = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    setIsEditingTemplate(true);
    setIsTemplateModalOpen(true);
  };

  const handleCreateTemplate = () => {
    setSelectedTemplate(null);
    setIsEditingTemplate(false);
    setIsTemplateModalOpen(true);
  };

  const handleSaveTemplate = (templateData: Partial<NotificationTemplate>) => {
    if (isEditingTemplate && selectedTemplate) {
      // Update existing template
      setTemplates(prev => prev.map(t => 
        t.id === selectedTemplate.id 
          ? { ...t, ...templateData, updatedAt: new Date().toISOString() }
          : t
      ));
      console.log(`Template ${selectedTemplate.id} updated`);
    } else {
      // Create new template
      const newTemplate = {
        ...templateData,
        id: Date.now(), // In real app, this would come from API
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as NotificationTemplate;
      setTemplates(prev => [...prev, newTemplate]);
      console.log('New template created');
    }
  };

  const handleToggleTemplate = async (templateId: number) => {
    setTemplates(prev => prev.map(t => 
      t.id === templateId ? { ...t, enabled: !t.enabled } : t
    ));
    console.log(`Template ${templateId} ${templates.find(t => t.id === templateId)?.enabled ? 'disabled' : 'enabled'}`);
  };

  const handleDeleteTemplate = async (templateId: number) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      console.log(`Template ${templateId} deleted`);
    }
  };

  // Custom notification functions
  const handleCreateCustomNotification = () => {
    setIsCustomModalOpen(true);
  };

  const handleCreateBroadcast = () => {
    setIsBroadcastModalOpen(true);
  };

  const handleCreateRandomNotification = () => {
    // Pre-populate with random selection
    const randomTenants = [1, 2, 3, 4, 5, 6, 7, 8].sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 1);
    setSelectedTenants(randomTenants);
    setIsCustomModalOpen(true);
  };

  const handleSaveCustomNotification = (notificationData: any) => {
    const newNotification = {
      ...notificationData,
      id: Date.now(), // In real app, this would come from API
      createdAt: new Date().toISOString(),
      isSent: notificationData.isImmediate,
      sentAt: notificationData.isImmediate ? new Date().toISOString() : null
    } as CustomNotification;
    
    setCustomNotifications(prev => [newNotification, ...prev]);
    console.log('Custom notification created');
  };

  const handleSendCustomNotification = async (notificationId: number) => {
    setCustomNotifications(prev => prev.map(n => 
      n.id === notificationId ? { ...n, isSent: true, sentAt: new Date().toISOString() } : n
    ));
    console.log(`Custom notification ${notificationId} sent`);
  };

  const handleDeleteCustomNotification = async (notificationId: number) => {
    if (window.confirm('Are you sure you want to delete this custom notification?')) {
      setCustomNotifications(prev => prev.filter(n => n.id !== notificationId));
      console.log(`Custom notification ${notificationId} deleted`);
    }
  };

  // Override functions
  const handleCreateOverride = (templateId: number) => {
    setSelectedTemplate(templates.find(t => t.id === templateId) || null);
    setIsOverrideModalOpen(true);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'normal': return 'text-blue-600 bg-blue-100';
      case 'low': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'payment': return '💰';
      case 'maintenance': return '🔧';
      case 'lease': return '📄';
      case 'system': return '⚙️';
      default: return '🔔';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      {/* Header */}
      <div className="mb-8 bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900">Notification Management</h1>
        <p className="text-gray-600 mt-2">Manage notification templates, create custom notifications, and control auto-generated alerts</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
          onClick={handleCreateCustomNotification}
          className="flex items-center gap-3 p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
        >
          <PlusIcon className="w-6 h-6" />
          <div className="text-left">
            <div className="font-semibold">Create Custom Notification</div>
            <div className="text-sm opacity-90">Send targeted message to tenants</div>
          </div>
        </button>

        <button
          onClick={handleCreateBroadcast}
          className="flex items-center gap-3 p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
        >
          <UsersIcon className="w-6 h-6" />
          <div className="text-left">
            <div className="font-semibold">Broadcast to All</div>
            <div className="text-sm opacity-90">Send message to all tenants</div>
          </div>
        </button>

        <button
          onClick={handleCreateRandomNotification}
          className="flex items-center gap-3 p-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-md hover:shadow-lg"
        >
          <ExclamationTriangleIcon className="w-6 h-6" />
          <div className="text-left">
            <div className="font-semibold">Random User</div>
            <div className="text-sm opacity-90">Send to random tenant(s)</div>
          </div>
        </button>

        <button
          onClick={handleCreateTemplate}
          className="flex items-center gap-3 p-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg"
        >
          <CogIcon className="w-6 h-6" />
          <div className="text-left">
            <div className="font-semibold">Create Template</div>
            <div className="text-sm opacity-90">Add new notification template</div>
          </div>
        </button>
      </div>

      {/* Templates Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Notification Templates</h2>
          <p className="text-gray-600 mt-1">Manage automated notification templates and their settings</p>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {templates.map((template) => (
              <div key={template.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">{getTypeIcon(template.type)}</div>
                  <div>
                    <h3 className="font-medium text-gray-900">{template.name}</h3>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 text-xs rounded-full ${template.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {template.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <span className="text-xs text-gray-500">Type: {template.type}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleTemplate(template.id)}
                    className={`p-2 rounded-md ${template.enabled ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                    title={template.enabled ? 'Disable template' : 'Enable template'}
                  >
                    {template.enabled ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                  </button>
                  
                  <button
                    onClick={() => handleEditTemplate(template)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                    title="Edit template"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={() => handleCreateOverride(template.id)}
                    className="p-2 text-orange-600 hover:bg-orange-50 rounded-md"
                    title="Create override"
                  >
                    <ExclamationTriangleIcon className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                    title="Delete template"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom Notifications Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Custom Notifications</h2>
          <p className="text-gray-600 mt-1">View and manage custom notifications and broadcasts</p>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {customNotifications.map((notification) => (
              <div key={notification.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">{getTypeIcon(notification.type)}</div>
                  <div>
                    <h3 className="font-medium text-gray-900">{notification.title}</h3>
                    <p className="text-sm text-gray-600">{notification.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                      <span className="text-xs text-gray-500">Target: {notification.targetType}</span>
                      {notification.scheduledFor && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          Scheduled: {new Date(notification.scheduledFor).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {!notification.isSent && (
                    <button
                      onClick={() => handleSendCustomNotification(notification.id)}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                    >
                      Send Now
                    </button>
                  )}
                  
                  {notification.isSent && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-md flex items-center gap-1">
                      <CheckIcon className="w-4 h-4" />
                      Sent
                    </span>
                  )}
                  
                  <button
                    onClick={() => handleDeleteCustomNotification(notification.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                    title="Delete notification"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <NotificationTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        template={selectedTemplate}
        isEditing={isEditingTemplate}
        onSave={handleSaveTemplate}
      />

      <CustomNotificationModal
        isOpen={isCustomModalOpen}
        onClose={() => {
          setIsCustomModalOpen(false);
          setSelectedTenants([]);
        }}
        isBroadcast={false}
        onSave={handleSaveCustomNotification}
        preSelectedTenants={selectedTenants}
      />

      <CustomNotificationModal
        isOpen={isBroadcastModalOpen}
        onClose={() => setIsBroadcastModalOpen(false)}
        isBroadcast={true}
        onSave={handleSaveCustomNotification}
      />

      {/* Override Modal - Placeholder for now */}
      {isOverrideModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Create Template Override</h3>
            <p className="text-gray-600 mb-4">Override configuration form would go here</p>
            <div className="flex gap-2">
              <button
                onClick={() => setIsOverrideModalOpen(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => setIsOverrideModalOpen(false)}
                className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
              >
                Create Override
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationManagement;
