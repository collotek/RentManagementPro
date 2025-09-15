import React, { useState, useEffect } from 'react';
import { XMarkIcon, UsersIcon, BuildingOfficeIcon, ClockIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface CustomNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  isBroadcast?: boolean;
  onSave: (notification: any) => void;
  preSelectedTenants?: number[];
}

const CustomNotificationModal: React.FC<CustomNotificationModalProps> = ({
  isOpen,
  onClose,
  isBroadcast = false,
  onSave,
  preSelectedTenants = []
}) => {
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'Payment',
    priority: 'Normal',
    targetType: 'all',
    targetConfig: {
      propertyIds: [] as number[],
      tenantIds: [] as number[],
      unitTypes: [] as string[]
    },
    actionUrl: '',
    actionText: '',
    scheduledFor: '',
    isImmediate: true
  });

  const [selectedTenants, setSelectedTenants] = useState<number[]>([]);
  const [selectedProperties, setSelectedProperties] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAllTenants, setShowAllTenants] = useState(false);

  // Set pre-selected tenants when modal opens
  useEffect(() => {
    if (isOpen && preSelectedTenants.length > 0) {
      setSelectedTenants(preSelectedTenants);
      setFormData(prev => ({ ...prev, targetType: 'specific' }));
    }
  }, [isOpen, preSelectedTenants]);

  // Mock data for demonstration
  const mockTenants = [
    { id: 1, name: 'John Doe', unit: '1A', property: 'Sunset Apartments', email: 'john.doe@email.com', phone: '555-0101' },
    { id: 2, name: 'Jane Smith', unit: '2B', property: 'Sunset Apartments', email: 'jane.smith@email.com', phone: '555-0102' },
    { id: 3, name: 'Mike Johnson', unit: '3C', property: 'Downtown Plaza', email: 'mike.johnson@email.com', phone: '555-0103' },
    { id: 4, name: 'Sarah Wilson', unit: '4A', property: 'Downtown Plaza', email: 'sarah.wilson@email.com', phone: '555-0104' },
    { id: 5, name: 'David Brown', unit: '5B', property: 'Garden Heights', email: 'david.brown@email.com', phone: '555-0105' },
    { id: 6, name: 'Lisa Garcia', unit: '6A', property: 'Garden Heights', email: 'lisa.garcia@email.com', phone: '555-0106' },
    { id: 7, name: 'Tom Wilson', unit: '7B', property: 'Sunset Apartments', email: 'tom.wilson@email.com', phone: '555-0107' },
    { id: 8, name: 'Emma Davis', unit: '8C', property: 'Downtown Plaza', email: 'emma.davis@email.com', phone: '555-0108' }
  ];

  const mockProperties = [
    { id: 1, name: 'Sunset Apartments', address: '123 Main St' },
    { id: 2, name: 'Downtown Plaza', address: '456 Oak Ave' },
    { id: 3, name: 'Garden Heights', address: '789 Pine Rd' }
  ];

  const handleSave = () => {
    let targetConfig = {};
    
    switch (formData.targetType) {
      case 'all':
        targetConfig = { allTenants: true };
        break;
      case 'specific':
        targetConfig = { tenantIds: selectedTenants };
        break;
      case 'property':
        targetConfig = { propertyIds: selectedProperties };
        break;
    }

    const notificationData = {
      ...formData,
      targetConfig: JSON.stringify(targetConfig),
      scheduledFor: formData.isImmediate ? null : formData.scheduledFor,
      isBroadcast: isBroadcast
    };
    
    onSave(notificationData);
    onClose();
  };

  const handleTargetTypeChange = (targetType: string) => {
    setFormData(prev => ({ ...prev, targetType }));
    setSelectedTenants([]);
    setSelectedProperties([]);
  };

  const handleTenantToggle = (tenantId: number) => {
    setSelectedTenants(prev => 
      prev.includes(tenantId) 
        ? prev.filter(id => id !== tenantId)
        : [...prev, tenantId]
    );
  };

  const handlePropertyToggle = (propertyId: number) => {
    setSelectedProperties(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  // Filter tenants based on search term
  const filteredTenants = mockTenants.filter(tenant => 
    tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.unit.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.property.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get tenants to display (all or filtered)
  const displayTenants = showAllTenants ? filteredTenants : filteredTenants.slice(0, 5);

  const handleSelectAllTenants = () => {
    if (selectedTenants.length === displayTenants.length) {
      setSelectedTenants([]);
    } else {
      setSelectedTenants(displayTenants.map(t => t.id));
    }
  };

  const handleSelectRandomTenants = () => {
    const randomCount = Math.floor(Math.random() * 3) + 1; // 1-3 random tenants
    const shuffled = [...displayTenants].sort(() => 0.5 - Math.random());
    setSelectedTenants(shuffled.slice(0, randomCount).map(t => t.id));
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            {isBroadcast ? 'Broadcast to All Tenants' : 'Create Custom Notification'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Notification Details</h4>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter notification title"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Enter notification message"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Payment">Payment</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Lease">Lease</option>
                  <option value="System">System</option>
                  <option value="General">General</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Targeting */}
          {!isBroadcast && (
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Targeting</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Who should receive this notification?
                </label>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetType"
                      value="all"
                      checked={formData.targetType === 'all'}
                      onChange={(e) => handleTargetTypeChange(e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700 flex items-center gap-2">
                      <UsersIcon className="w-4 h-4" />
                      All tenants
                    </span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetType"
                      value="property"
                      checked={formData.targetType === 'property'}
                      onChange={(e) => handleTargetTypeChange(e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700 flex items-center gap-2">
                      <BuildingOfficeIcon className="w-4 h-4" />
                      Specific properties
                    </span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetType"
                      value="specific"
                      checked={formData.targetType === 'specific'}
                      onChange={(e) => handleTargetTypeChange(e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700 flex items-center gap-2">
                      <UsersIcon className="w-4 h-4" />
                      Specific tenants
                    </span>
                  </label>
                </div>
              </div>

              {/* Property Selection */}
              {formData.targetType === 'property' && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">Select Properties</h5>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {mockProperties.map(property => (
                      <label key={property.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedProperties.includes(property.id)}
                          onChange={() => handlePropertyToggle(property.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          {property.name} - {property.address}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Tenant Selection */}
              {formData.targetType === 'specific' && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-900">Select Tenants</h5>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllTenants}
                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        {selectedTenants.length === displayTenants.length ? 'Deselect All' : 'Select All'}
                      </button>
                      <button
                        type="button"
                        onClick={handleSelectRandomTenants}
                        className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                      >
                        Random
                      </button>
                    </div>
                  </div>
                  
                  {/* Search */}
                  <div className="mb-3">
                    <input
                      type="text"
                      placeholder="Search tenants by name, email, unit, or property..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  {/* Tenant List */}
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {displayTenants.map(tenant => (
                      <label key={tenant.id} className="flex items-center p-2 hover:bg-gray-50 rounded">
                        <input
                          type="checkbox"
                          checked={selectedTenants.includes(tenant.id)}
                          onChange={() => handleTenantToggle(tenant.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <div className="ml-3 flex-1">
                          <div className="text-sm font-medium text-gray-900">{tenant.name}</div>
                          <div className="text-xs text-gray-500">
                            {tenant.unit} • {tenant.property} • {tenant.email}
                          </div>
                        </div>
                      </label>
                    ))}
                    
                    {filteredTenants.length > 5 && !showAllTenants && (
                      <button
                        type="button"
                        onClick={() => setShowAllTenants(true)}
                        className="w-full text-sm text-blue-600 hover:text-blue-800 py-2"
                      >
                        Show all {filteredTenants.length} tenants
                      </button>
                    )}
                  </div>
                  
                  {/* Selection Summary */}
                  {selectedTenants.length > 0 && (
                    <div className="mt-3 p-2 bg-blue-50 rounded-md">
                      <div className="text-sm text-blue-800">
                        <strong>{selectedTenants.length}</strong> tenant{selectedTenants.length !== 1 ? 's' : ''} selected
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        {selectedTenants.map(id => {
                          const tenant = mockTenants.find(t => t.id === id);
                          return tenant?.name;
                        }).join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Button */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Action Button (Optional)</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action URL
                </label>
                <input
                  type="text"
                  value={formData.actionUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, actionUrl: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/payments/123"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Button Text
                </label>
                <input
                  type="text"
                  value={formData.actionText}
                  onChange={(e) => setFormData(prev => ({ ...prev, actionText: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Pay Now"
                />
              </div>
            </div>
          </div>

          {/* Scheduling */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Scheduling</h4>
            
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="scheduling"
                  checked={formData.isImmediate}
                  onChange={(e) => setFormData(prev => ({ ...prev, isImmediate: true }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700 flex items-center gap-2">
                  <ExclamationTriangleIcon className="w-4 h-4" />
                  Send immediately
                </span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="scheduling"
                  checked={!formData.isImmediate}
                  onChange={(e) => setFormData(prev => ({ ...prev, isImmediate: false }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700 flex items-center gap-2">
                  <ClockIcon className="w-4 h-4" />
                  Schedule for later
                </span>
              </label>
            </div>
            
            {!formData.isImmediate && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledFor}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledFor: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Preview</h4>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-start gap-3">
                <div className="text-2xl">
                  {formData.type === 'Payment' && '💰'}
                  {formData.type === 'Maintenance' && '🔧'}
                  {formData.type === 'Lease' && '📄'}
                  {formData.type === 'System' && '⚙️'}
                  {formData.type === 'General' && '🔔'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="font-medium text-gray-900">{formData.title || 'Notification Title'}</h5>
                    <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(formData.priority)}`}>
                      {formData.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {formData.message || 'Notification message will appear here...'}
                  </p>
                  {formData.actionText && (
                    <button className="text-xs bg-blue-600 text-white px-3 py-1 rounded-md">
                      {formData.actionText}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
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
            disabled={!formData.title || !formData.message}
          >
            {isBroadcast ? 'Broadcast Message' : 'Create Notification'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomNotificationModal;
