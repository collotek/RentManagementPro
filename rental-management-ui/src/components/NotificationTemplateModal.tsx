import React, { useState, useEffect } from 'react';
import { XMarkIcon, CogIcon, ClockIcon, ChatBubbleLeftRightIcon, UsersIcon } from '@heroicons/react/24/outline';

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

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: NotificationTemplate | null;
  isEditing: boolean;
  onSave: (template: Partial<NotificationTemplate>) => void;
}

const NotificationTemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  template,
  isEditing,
  onSave
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    enabled: true,
    type: 'payment_reminder',
    timingConfig: {
      advanceDays: 5,
      dueDateReminder: true,
      overdueDays: [1, 3, 5, 7],
      statusChange: true,
      completionAlert: true,
      emergencyAlert: true,
      expiryDays: [30, 14, 7, 1],
      renewalReminder: true,
      immediate: true,
      scheduled: false
    },
    messageConfig: {
      title: '',
      body: '',
      actionText: ''
    },
    targetConfig: {
      allTenants: true,
      propertyIds: [] as number[],
      unitTypes: [] as string[],
      leaseStatus: ['active'] as string[]
    }
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'timing' | 'message' | 'targeting'>('basic');

  // Initialize form data when template changes
  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        description: template.description || '',
        enabled: template.enabled,
        type: template.type,
        timingConfig: template.timingConfig ? JSON.parse(template.timingConfig) : formData.timingConfig,
        messageConfig: template.messageConfig ? JSON.parse(template.messageConfig) : formData.messageConfig,
        targetConfig: template.targetConfig ? JSON.parse(template.targetConfig) : formData.targetConfig
      });
    } else {
      // Reset form for new template
      setFormData({
        name: '',
        description: '',
        enabled: true,
        type: 'payment_reminder',
        timingConfig: {
          advanceDays: 5,
          dueDateReminder: true,
          overdueDays: [1, 3, 5, 7],
          statusChange: true,
          completionAlert: true,
          emergencyAlert: true,
          expiryDays: [30, 14, 7, 1],
          renewalReminder: true,
          immediate: true,
          scheduled: false
        },
        messageConfig: {
          title: '',
          body: '',
          actionText: ''
        },
        targetConfig: {
          allTenants: true,
          propertyIds: [],
          unitTypes: [],
          leaseStatus: ['active']
        }
      });
    }
  }, [template]);

  const handleSave = () => {
    const templateData = {
      ...formData,
      timingConfig: JSON.stringify(formData.timingConfig),
      messageConfig: JSON.stringify(formData.messageConfig),
      targetConfig: JSON.stringify(formData.targetConfig)
    };
    
    onSave(templateData);
    onClose();
  };

  const handleTimingChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      timingConfig: {
        ...prev.timingConfig,
        [key]: value
      }
    }));
  };

  const handleMessageChange = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      messageConfig: {
        ...prev.messageConfig,
        [key]: value
      }
    }));
  };

  const handleTargetChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      targetConfig: {
        ...prev.targetConfig,
        [key]: value
      }
    }));
  };

  const getTimingFields = () => {
    switch (formData.type) {
      case 'payment_reminder':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Advance Reminder (days before due date)
              </label>
              <input
                type="number"
                value={formData.timingConfig.advanceDays}
                onChange={(e) => handleTimingChange('advanceDays', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                max="30"
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="dueDateReminder"
                checked={formData.timingConfig.dueDateReminder}
                onChange={(e) => handleTimingChange('dueDateReminder', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="dueDateReminder" className="ml-2 text-sm text-gray-700">
                Send reminder on due date
              </label>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Overdue Reminders (days after due date)
              </label>
              <div className="space-y-2">
                {[1, 3, 5, 7, 14, 30].map(day => (
                  <label key={day} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.timingConfig.overdueDays.includes(day)}
                      onChange={(e) => {
                        const newDays = e.target.checked
                          ? [...formData.timingConfig.overdueDays, day]
                          : formData.timingConfig.overdueDays.filter(d => d !== day);
                        handleTimingChange('overdueDays', newDays);
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{day} day{day !== 1 ? 's' : ''} overdue</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
        
      case 'maintenance_update':
        return (
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="statusChange"
                checked={formData.timingConfig.statusChange}
                onChange={(e) => handleTimingChange('statusChange', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="statusChange" className="ml-2 text-sm text-gray-700">
                Send on status change
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="completionAlert"
                checked={formData.timingConfig.completionAlert}
                onChange={(e) => handleTimingChange('completionAlert', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="completionAlert" className="ml-2 text-sm text-gray-700">
                Send completion alert
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="emergencyAlert"
                checked={formData.timingConfig.emergencyAlert}
                onChange={(e) => handleTimingChange('emergencyAlert', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="emergencyAlert" className="ml-2 text-sm text-gray-700">
                Send emergency alerts
              </label>
            </div>
          </div>
        );
        
      case 'lease_expiry':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expiry Reminders (days before expiry)
              </label>
              <div className="space-y-2">
                {[30, 14, 7, 1].map(day => (
                  <label key={day} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.timingConfig.expiryDays.includes(day)}
                      onChange={(e) => {
                        const newDays = e.target.checked
                          ? [...formData.timingConfig.expiryDays, day]
                          : formData.timingConfig.expiryDays.filter(d => d !== day);
                        handleTimingChange('expiryDays', newDays);
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{day} day{day !== 1 ? 's' : ''} before expiry</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="renewalReminder"
                checked={formData.timingConfig.renewalReminder}
                onChange={(e) => handleTimingChange('renewalReminder', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="renewalReminder" className="ml-2 text-sm text-gray-700">
                Send renewal reminders
              </label>
            </div>
          </div>
        );
        
      case 'system_alert':
        return (
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="immediate"
                checked={formData.timingConfig.immediate}
                onChange={(e) => handleTimingChange('immediate', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="immediate" className="ml-2 text-sm text-gray-700">
                Send immediately
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="scheduled"
                checked={formData.timingConfig.scheduled}
                onChange={(e) => handleTimingChange('scheduled', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="scheduled" className="ml-2 text-sm text-gray-700">
                Allow scheduling
              </label>
            </div>
          </div>
        );
        
      default:
        return <div>No timing configuration available for this type.</div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            {isEditing ? 'Edit Template' : 'Create Template'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'basic', name: 'Basic Info', icon: CogIcon },
              { id: 'timing', name: 'Timing', icon: ClockIcon },
              { id: 'message', name: 'Message', icon: ChatBubbleLeftRightIcon },
              { id: 'targeting', name: 'Targeting', icon: UsersIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter template name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Enter template description"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="payment_reminder">Payment Reminder</option>
                  <option value="maintenance_update">Maintenance Update</option>
                  <option value="lease_expiry">Lease Expiry</option>
                  <option value="system_alert">System Alert</option>
                </select>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="enabled"
                  checked={formData.enabled}
                  onChange={(e) => setFormData(prev => ({ ...prev, enabled: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="enabled" className="ml-2 text-sm text-gray-700">
                  Template is enabled
                </label>
              </div>
            </div>
          )}

          {activeTab === 'timing' && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Timing Configuration</h4>
              {getTimingFields()}
            </div>
          )}

          {activeTab === 'message' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Title
                </label>
                <input
                  type="text"
                  value={formData.messageConfig.title}
                  onChange={(e) => handleMessageChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter message title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Body
                </label>
                <textarea
                  value={formData.messageConfig.body}
                  onChange={(e) => handleMessageChange('body', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder="Enter message body (use ${variable} for dynamic content)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Available variables: {'${amount}'}, {'${days}'}, {'${unit}'}, {'${requestId}'}, {'${status}'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action Button Text
                </label>
                <input
                  type="text"
                  value={formData.messageConfig.actionText}
                  onChange={(e) => handleMessageChange('actionText', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Pay Now, View Details, Renew Lease"
                />
              </div>
            </div>
          )}

          {activeTab === 'targeting' && (
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="allTenants"
                  checked={formData.targetConfig.allTenants}
                  onChange={(e) => handleTargetChange('allTenants', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="allTenants" className="ml-2 text-sm text-gray-700">
                  Send to all tenants
                </label>
              </div>
              
              {!formData.targetConfig.allTenants && (
                <div className="space-y-4 pl-6 border-l-2 border-gray-200">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Property IDs (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.targetConfig.propertyIds.join(', ')}
                      onChange={(e) => {
                        const ids = e.target.value.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
                        handleTargetChange('propertyIds', ids);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1, 2, 3"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Unit Types
                    </label>
                    <div className="space-y-2">
                      {['Studio', '1BR', '2BR', '3BR', '4BR'].map(type => (
                        <label key={type} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.targetConfig.unitTypes.includes(type)}
                            onChange={(e) => {
                              const newTypes = e.target.checked
                                ? [...formData.targetConfig.unitTypes, type]
                                : formData.targetConfig.unitTypes.filter(t => t !== type);
                              handleTargetChange('unitTypes', newTypes);
                            }}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lease Status
                    </label>
                    <div className="space-y-2">
                      {['active', 'pending', 'expired'].map(status => (
                        <label key={status} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.targetConfig.leaseStatus.includes(status)}
                            onChange={(e) => {
                              const newStatuses = e.target.checked
                                ? [...formData.targetConfig.leaseStatus, status]
                                : formData.targetConfig.leaseStatus.filter(s => s !== status);
                              handleTargetChange('leaseStatus', newStatuses);
                            }}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 capitalize">{status}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {isEditing ? 'Update Template' : 'Create Template'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationTemplateModal;
