import React, { useState, useEffect } from 'react';

interface LeaseFormProps {
  lease?: any;
  tenants?: any[];
  units?: any[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

const LeaseForm: React.FC<LeaseFormProps> = ({ lease, tenants = [], units = [], onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState({
    tenantId: 0,
    unitId: 0,
    startDate: '',
    endDate: '',
    monthlyRent: 0,
    securityDeposit: 0,
    status: 'active',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (lease) {
      setFormData({
        tenantId: lease.tenantId || 0,
        unitId: lease.unitId || 0,
        startDate: lease.startDate ? new Date(lease.startDate).toISOString().split('T')[0] : '',
        endDate: lease.endDate ? new Date(lease.endDate).toISOString().split('T')[0] : '',
        monthlyRent: lease.monthlyRent || 0,
        securityDeposit: lease.securityDeposit || 0,
        status: lease.status || 'active',
        notes: lease.notes || ''
      });
    }
  }, [lease]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.tenantId === 0) {
      newErrors.tenantId = 'Tenant is required';
    }

    if (formData.unitId === 0) {
      newErrors.unitId = 'Unit is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      
      if (startDate >= endDate) {
        newErrors.endDate = 'End date must be after start date';
      }

      if (startDate < new Date()) {
        newErrors.startDate = 'Start date cannot be in the past';
      }
    }

    if (formData.monthlyRent < 0) {
      newErrors.monthlyRent = 'Monthly rent cannot be negative';
    }

    if (formData.securityDeposit < 0) {
      newErrors.securityDeposit = 'Security deposit cannot be negative';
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
      [name]: name === 'monthlyRent' || name === 'securityDeposit' || name === 'tenantId' || name === 'unitId'
        ? parseFloat(value) || 0
        : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Filter available units (vacant units only for new leases)
  const availableUnits = lease ? units : units.filter((unit: any) => unit.status === 'vacant');

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tenant */}
        <div>
          <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700">
            Tenant *
          </label>
          <select
            id="tenantId"
            name="tenantId"
            value={formData.tenantId}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.tenantId ? 'border-red-500' : ''
            }`}
          >
            <option value={0}>Select a tenant</option>
            {tenants.map((tenant: any) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.firstName} {tenant.lastName} - {tenant.email}
              </option>
            ))}
          </select>
          {errors.tenantId && <p className="mt-1 text-sm text-red-600">{errors.tenantId}</p>}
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
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.unitId ? 'border-red-500' : ''
            }`}
          >
            <option value={0}>Select a unit</option>
            {availableUnits.map((unit: any) => (
              <option key={unit.id} value={unit.id}>
                Unit {unit.unitNumber} - {unit.property?.name} ({unit.type})
              </option>
            ))}
          </select>
          {errors.unitId && <p className="mt-1 text-sm text-red-600">{errors.unitId}</p>}
          {!lease && availableUnits.length === 0 && (
            <p className="mt-1 text-sm text-orange-600">No vacant units available</p>
          )}
        </div>

        {/* Start Date */}
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
            Start Date *
          </label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.startDate ? 'border-red-500' : ''
            }`}
          />
          {errors.startDate && <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>}
        </div>

        {/* End Date */}
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
            End Date *
          </label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.endDate ? 'border-red-500' : ''
            }`}
          />
          {errors.endDate && <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>}
        </div>

        {/* Monthly Rent */}
        <div>
          <label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700">
            Monthly Rent *
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="monthlyRent"
              name="monthlyRent"
              value={formData.monthlyRent}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.monthlyRent ? 'border-red-500' : ''
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.monthlyRent && <p className="mt-1 text-sm text-red-600">{errors.monthlyRent}</p>}
        </div>

        {/* Security Deposit */}
        <div>
          <label htmlFor="securityDeposit" className="block text-sm font-medium text-gray-700">
            Security Deposit
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="securityDeposit"
              name="securityDeposit"
              value={formData.securityDeposit}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.securityDeposit ? 'border-red-500' : ''
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.securityDeposit && <p className="mt-1 text-sm text-red-600">{errors.securityDeposit}</p>}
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
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="terminated">Terminated</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Lease Duration Display */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Lease Duration
          </label>
          <div className="mt-1 p-2 bg-gray-50 rounded-md text-sm text-gray-600">
            {formData.startDate && formData.endDate ? (
              (() => {
                const start = new Date(formData.startDate);
                const end = new Date(formData.endDate);
                const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
                const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                return `${months} months (${days} days)`;
              })()
            ) : (
              'Select start and end dates'
            )}
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          placeholder="Enter any additional notes about the lease"
        />
      </div>

      {/* Lease Summary */}
      {formData.tenantId && formData.unitId && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Lease Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
            <div>
              <span className="font-medium">Tenant:</span>{' '}
              {tenants.find((t: any) => t.id === formData.tenantId)?.firstName} {' '}
              {tenants.find((t: any) => t.id === formData.tenantId)?.lastName}
            </div>
            <div>
              <span className="font-medium">Unit:</span>{' '}
              Unit {units.find((u: any) => u.id === formData.unitId)?.unitNumber} - {' '}
              {units.find((u: any) => u.id === formData.unitId)?.property?.name}
            </div>
            <div>
              <span className="font-medium">Monthly Rent:</span> {formData.monthlyRent > 0 ? `$${formData.monthlyRent}` : 'Not set'}
            </div>
            <div>
              <span className="font-medium">Security Deposit:</span> {formData.securityDeposit > 0 ? `$${formData.securityDeposit}` : 'Not set'}
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

export default LeaseForm;







