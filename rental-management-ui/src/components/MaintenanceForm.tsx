import React, { useState, useEffect } from 'react';

interface MaintenanceFormProps {
  maintenance?: any;
  properties?: any[];
  units?: any[];
  tenants?: any[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ 
  maintenance, 
  properties = [], 
  units = [], 
  tenants = [], 
  onSubmit, 
  isLoading = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyId: 0,
    unitId: 0,
    tenantId: 0,
    priority: 'medium',
    status: 'open',
    estimatedCost: 0,
    actualCost: 0,
    scheduledDate: '',
    completedDate: '',
    assignedTo: '',
    contractorName: '',
    contractorPhone: '',
    completionNotes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filteredUnits, setFilteredUnits] = useState<any[]>([]);
  const [filteredTenants, setFilteredTenants] = useState<any[]>([]);

  useEffect(() => {
    if (maintenance) {
      setFormData({
        title: maintenance.title || '',
        description: maintenance.description || '',
        propertyId: maintenance.propertyId || 0,
        unitId: maintenance.unitId || 0,
        tenantId: maintenance.tenantId || 0,
        priority: maintenance.priority || 'medium',
        status: maintenance.status || 'open',
        estimatedCost: maintenance.estimatedCost || 0,
        actualCost: maintenance.actualCost || 0,
        scheduledDate: maintenance.scheduledDate ? new Date(maintenance.scheduledDate).toISOString().split('T')[0] : '',
        completedDate: maintenance.completedDate ? new Date(maintenance.completedDate).toISOString().split('T')[0] : '',
        assignedTo: maintenance.assignedTo || '',
        contractorName: maintenance.contractorName || '',
        contractorPhone: maintenance.contractorPhone || '',
        completionNotes: maintenance.completionNotes || ''
      });
    }
  }, [maintenance]);

  // Filter units when property changes
  useEffect(() => {
    if (formData.propertyId > 0) {
      const propertyUnits = units.filter((unit: any) => unit.propertyId === formData.propertyId);
      setFilteredUnits(propertyUnits);
      
      // If current unit is not in filtered units, reset unit selection
      if (formData.unitId > 0 && !propertyUnits.find((u: any) => u.id === formData.unitId)) {
        setFormData(prev => ({ ...prev, unitId: 0, tenantId: 0 }));
      }
    } else {
      setFilteredUnits([]);
      setFormData(prev => ({ ...prev, unitId: 0, tenantId: 0 }));
    }
  }, [formData.propertyId, units]);

  // Filter tenants when unit changes
  useEffect(() => {
    if (formData.unitId > 0) {
      const unitTenants = tenants.filter((tenant: any) => {
        // Find active leases for this unit
        return tenant.leases?.some((lease: any) => 
          lease.unitId === formData.unitId && lease.status === 'active'
        );
      });
      setFilteredTenants(unitTenants);
      
      // If current tenant is not in filtered tenants, reset tenant selection
      if (formData.tenantId > 0 && !unitTenants.find((t: any) => t.id === formData.tenantId)) {
        setFormData(prev => ({ ...prev, tenantId: 0 }));
      }
    } else {
      setFilteredTenants([]);
      setFormData(prev => ({ ...prev, tenantId: 0 }));
    }
  }, [formData.unitId, tenants]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.propertyId === 0) {
      newErrors.propertyId = 'Property is required';
    }

    if (formData.unitId === 0) {
      newErrors.unitId = 'Unit is required';
    }

    if (formData.estimatedCost < 0) {
      newErrors.estimatedCost = 'Estimated cost cannot be negative';
    }

    if (formData.actualCost < 0) {
      newErrors.actualCost = 'Actual cost cannot be negative';
    }

    if (formData.scheduledDate && formData.completedDate) {
      const scheduledDate = new Date(formData.scheduledDate);
      const completedDate = new Date(formData.completedDate);
      
      if (completedDate < scheduledDate) {
        newErrors.completedDate = 'Completion date cannot be before scheduled date';
      }
    }

    if (formData.status === 'completed' && !formData.completedDate) {
      newErrors.completedDate = 'Completion date is required when status is completed';
    }

    if (formData.status === 'completed' && formData.actualCost <= 0) {
      newErrors.actualCost = 'Actual cost is required when status is completed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'estimatedCost' || name === 'actualCost' || name === 'propertyId' || name === 'unitId' || name === 'tenantId'
        ? parseFloat(value) || 0
        : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Get selected property, unit, and tenant for display
  const selectedProperty = properties.find((p: any) => p.id === formData.propertyId);
  const selectedUnit = filteredUnits.find((u: any) => u.id === formData.unitId);
  const selectedTenant = filteredTenants.find((t: any) => t.id === formData.tenantId);

  // Calculate cost difference
  const costDifference = formData.actualCost > 0 && formData.estimatedCost > 0 
    ? formData.actualCost - formData.estimatedCost 
    : 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Title */}
        <div className="md:col-span-2">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.title ? 'border-red-500' : ''
            }`}
            placeholder="Brief description of the maintenance issue"
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
        </div>

        {/* Property */}
        <div>
          <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700">
            Property *
          </label>
          <select
            id="propertyId"
            name="propertyId"
            value={formData.propertyId}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.propertyId ? 'border-red-500' : ''
            }`}
          >
            <option value={0}>Select a property</option>
            {properties.map((property: any) => (
              <option key={property.id} value={property.id}>
                {property.name} - {property.address}
              </option>
            ))}
          </select>
          {errors.propertyId && <p className="mt-1 text-sm text-red-600">{errors.propertyId}</p>}
        </div>

        {/* Unit */}
        <div>
          <label htmlFor="unitId" className="block text-sm font-medium text-gray-700">
            Unit *
          </label>
          <select
            id="unitId"
            name="unitId"
            value={formData.unitId}
            onChange={handleChange}
            disabled={formData.propertyId === 0}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.unitId ? 'border-red-500' : ''
            } ${formData.propertyId === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          >
            <option value={0}>
              {formData.propertyId === 0 ? 'Select a property first' : 'Select a unit'}
            </option>
            {filteredUnits.map((unit: any) => (
              <option key={unit.id} value={unit.id}>
                Unit {unit.unitNumber} - {unit.type}
              </option>
            ))}
          </select>
          {errors.unitId && <p className="mt-1 text-sm text-red-600">{errors.unitId}</p>}
          {formData.propertyId > 0 && filteredUnits.length === 0 && (
            <p className="mt-1 text-sm text-orange-600">No units found for this property</p>
          )}
        </div>

        {/* Tenant */}
        <div>
          <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700">
            Tenant
          </label>
          <select
            id="tenantId"
            name="tenantId"
            value={formData.tenantId}
            onChange={handleChange}
            disabled={formData.unitId === 0}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              formData.unitId === 0 ? 'bg-gray-100 cursor-not-allowed' : ''
            }`}
          >
            <option value={0}>
              {formData.unitId === 0 ? 'Select a unit first' : 'Select a tenant (optional)'}
            </option>
            {filteredTenants.map((tenant: any) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.firstName} {tenant.lastName} - {tenant.email}
              </option>
            ))}
          </select>
          {formData.unitId > 0 && filteredTenants.length === 0 && (
            <p className="mt-1 text-sm text-orange-600">No active tenants for this unit</p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Estimated Cost */}
        <div>
          <label htmlFor="estimatedCost" className="block text-sm font-medium text-gray-700">
            Estimated Cost
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="estimatedCost"
              name="estimatedCost"
              value={formData.estimatedCost}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.estimatedCost ? 'border-red-500' : ''
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.estimatedCost && <p className="mt-1 text-sm text-red-600">{errors.estimatedCost}</p>}
        </div>

        {/* Actual Cost */}
        <div>
          <label htmlFor="actualCost" className="block text-sm font-medium text-gray-700">
            Actual Cost
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="actualCost"
              name="actualCost"
              value={formData.actualCost}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.actualCost ? 'border-red-500' : ''
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.actualCost && <p className="mt-1 text-sm text-red-600">{errors.actualCost}</p>}
        </div>

        {/* Scheduled Date */}
        <div>
          <label htmlFor="scheduledDate" className="block text-sm font-medium text-gray-700">
            Scheduled Date
          </label>
          <input
            type="date"
            id="scheduledDate"
            name="scheduledDate"
            value={formData.scheduledDate}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        {/* Completed Date */}
        <div>
          <label htmlFor="completedDate" className="block text-sm font-medium text-gray-700">
            Completed Date
          </label>
          <input
            type="date"
            id="completedDate"
            name="completedDate"
            value={formData.completedDate}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.completedDate ? 'border-red-500' : ''
            }`}
          />
          {errors.completedDate && <p className="mt-1 text-sm text-red-600">{errors.completedDate}</p>}
        </div>

        {/* Assigned To */}
        <div>
          <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700">
            Assigned To
          </label>
          <input
            type="text"
            id="assignedTo"
            name="assignedTo"
            value={formData.assignedTo}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Staff member or contractor name"
          />
        </div>

        {/* Contractor Name */}
        <div>
          <label htmlFor="contractorName" className="block text-sm font-medium text-gray-700">
            Contractor Name
          </label>
          <input
            type="text"
            id="contractorName"
            name="contractorName"
            value={formData.contractorName}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Contractor or company name"
          />
        </div>

        {/* Contractor Phone */}
        <div>
          <label htmlFor="contractorPhone" className="block text-sm font-medium text-gray-700">
            Contractor Phone
          </label>
          <input
            type="tel"
            id="contractorPhone"
            name="contractorPhone"
            value={formData.contractorPhone}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Phone number"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
            errors.description ? 'border-red-500' : ''
          }`}
          placeholder="Detailed description of the maintenance issue"
        />
        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
      </div>

      {/* Completion Notes */}
      {formData.status === 'completed' && (
        <div>
          <label htmlFor="completionNotes" className="block text-sm font-medium text-gray-700">
            Completion Notes
          </label>
          <textarea
            id="completionNotes"
            name="completionNotes"
            value={formData.completionNotes}
            onChange={handleChange}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Notes about the completed work"
          />
        </div>
      )}

      {/* Maintenance Summary */}
      {selectedProperty && selectedUnit && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Maintenance Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
            <div>
              <span className="font-medium">Property:</span>{' '}
              {selectedProperty.name}
            </div>
            <div>
              <span className="font-medium">Unit:</span>{' '}
              Unit {selectedUnit.unitNumber} - {selectedUnit.type}
            </div>
            {selectedTenant && (
              <div>
                <span className="font-medium">Tenant:</span>{' '}
                {selectedTenant.firstName} {selectedTenant.lastName}
              </div>
            )}
            <div>
              <span className="font-medium">Priority:</span>{' '}
              <span className={`capitalize px-2 py-1 text-xs rounded-full ${
                formData.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                formData.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                formData.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {formData.priority}
              </span>
            </div>
            {formData.estimatedCost > 0 && (
              <div>
                <span className="font-medium">Estimated Cost:</span> ${formData.estimatedCost}
              </div>
            )}
            {formData.actualCost > 0 && (
              <div>
                <span className="font-medium">Actual Cost:</span> ${formData.actualCost}
                {costDifference !== 0 && (
                  <span className={`ml-2 ${costDifference > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ({costDifference > 0 ? '+' : ''}${costDifference.toFixed(2)} {costDifference > 0 ? 'over' : 'under'})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  );
};

export default MaintenanceForm;







