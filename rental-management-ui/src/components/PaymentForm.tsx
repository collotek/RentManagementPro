import React, { useState, useEffect } from 'react';

interface PaymentFormProps {
  payment?: any;
  tenants?: any[];
  leases?: any[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ payment, tenants = [], leases = [], onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState({
    tenantId: 0,
    leaseId: 0,
    amount: 0,
    paymentDate: '',
    paymentMethod: 'check',
    paymentType: 'rent',
    status: 'completed',
    referenceNumber: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filteredLeases, setFilteredLeases] = useState<any[]>([]);

  useEffect(() => {
    if (payment) {
      setFormData({
        tenantId: payment.tenantId || 0,
        leaseId: payment.leaseId || 0,
        amount: payment.amount || 0,
        paymentDate: payment.paymentDate ? new Date(payment.paymentDate).toISOString().split('T')[0] : '',
        paymentMethod: payment.paymentMethod || 'check',
        paymentType: payment.paymentType || 'rent',
        status: payment.status || 'completed',
        referenceNumber: payment.referenceNumber || '',
        notes: payment.notes || ''
      });
    }
  }, [payment]);

  // Filter leases when tenant changes
  useEffect(() => {
    if (formData.tenantId > 0) {
      const tenantLeases = leases.filter((lease: any) => lease.tenantId === formData.tenantId);
      setFilteredLeases(tenantLeases);
      
      // If current lease is not in filtered leases, reset lease selection
      if (formData.leaseId > 0 && !tenantLeases.find((l: any) => l.id === formData.leaseId)) {
        setFormData(prev => ({ ...prev, leaseId: 0 }));
      }
    } else {
      setFilteredLeases([]);
      setFormData(prev => ({ ...prev, leaseId: 0 }));
    }
  }, [formData.tenantId, leases]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.tenantId === 0) {
      newErrors.tenantId = 'Tenant is required';
    }

    if (formData.leaseId === 0) {
      newErrors.leaseId = 'Lease is required';
    }

    if (formData.amount <= 0) {
      newErrors.amount = 'Payment amount must be greater than 0';
    }

    if (!formData.paymentDate) {
      newErrors.paymentDate = 'Payment date is required';
    }

    if (formData.paymentDate) {
      const paymentDate = new Date(formData.paymentDate);
      const today = new Date();
      if (paymentDate > today) {
        newErrors.paymentDate = 'Payment date cannot be in the future';
      }
    }

    if (!formData.paymentMethod.trim()) {
      newErrors.paymentMethod = 'Payment method is required';
    }

    if (!formData.paymentType.trim()) {
      newErrors.paymentType = 'Payment type is required';
    }

    if (!formData.status.trim()) {
      newErrors.status = 'Payment status is required';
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
      [name]: name === 'amount' || name === 'tenantId' || name === 'leaseId'
        ? parseFloat(value) || 0
        : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Get selected tenant and lease for display
  const selectedTenant = tenants.find((t: any) => t.id === formData.tenantId);
  const selectedLease = filteredLeases.find((l: any) => l.id === formData.leaseId);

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

        {/* Lease */}
        <div>
          <label htmlFor="leaseId" className="block text-sm font-medium text-gray-700">
            Lease *
          </label>
          <select
            id="leaseId"
            name="leaseId"
            value={formData.leaseId}
            onChange={handleChange}
            disabled={formData.tenantId === 0}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.leaseId ? 'border-red-500' : ''
            } ${formData.tenantId === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          >
            <option value={0}>
              {formData.tenantId === 0 ? 'Select a tenant first' : 'Select a lease'}
            </option>
            {filteredLeases.map((lease: any) => (
              <option key={lease.id} value={lease.id}>
                Unit {lease.unit?.unitNumber} - {lease.unit?.property?.name} (${lease.monthlyRent}/month)
              </option>
            ))}
          </select>
          {errors.leaseId && <p className="mt-1 text-sm text-red-600">{errors.leaseId}</p>}
          {formData.tenantId > 0 && filteredLeases.length === 0 && (
            <p className="mt-1 text-sm text-orange-600">No active leases found for this tenant</p>
          )}
        </div>

        {/* Payment Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Payment Amount *
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.amount ? 'border-red-500' : ''
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
        </div>

        {/* Payment Date */}
        <div>
          <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700">
            Payment Date *
          </label>
          <input
            type="date"
            id="paymentDate"
            name="paymentDate"
            value={formData.paymentDate}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.paymentDate ? 'border-red-500' : ''
            }`}
          />
          {errors.paymentDate && <p className="mt-1 text-sm text-red-600">{errors.paymentDate}</p>}
        </div>

        {/* Payment Method */}
        <div>
          <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700">
            Payment Method *
          </label>
          <select
            id="paymentMethod"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.paymentMethod ? 'border-red-500' : ''
            }`}
          >
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="credit_card">Credit Card</option>
            <option value="debit_card">Debit Card</option>
            <option value="online">Online Payment</option>
            <option value="money_order">Money Order</option>
            <option value="other">Other</option>
          </select>
          {errors.paymentMethod && <p className="mt-1 text-sm text-red-600">{errors.paymentMethod}</p>}
        </div>

        {/* Payment Type */}
        <div>
          <label htmlFor="paymentType" className="block text-sm font-medium text-gray-700">
            Payment Type *
          </label>
          <select
            id="paymentType"
            name="paymentType"
            value={formData.paymentType}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.paymentType ? 'border-red-500' : ''
            }`}
          >
            <option value="rent">Rent</option>
            <option value="security_deposit">Security Deposit</option>
            <option value="late_fee">Late Fee</option>
            <option value="pet_deposit">Pet Deposit</option>
            <option value="utility">Utility Payment</option>
            <option value="maintenance">Maintenance Fee</option>
            <option value="other">Other</option>
          </select>
          {errors.paymentType && <p className="mt-1 text-sm text-red-600">{errors.paymentType}</p>}
        </div>

        {/* Payment Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Payment Status *
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.status ? 'border-red-500' : ''
            }`}
          >
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {errors.status && <p className="mt-1 text-sm text-red-600">{errors.status}</p>}
        </div>

        {/* Reference Number */}
        <div>
          <label htmlFor="referenceNumber" className="block text-sm font-medium text-gray-700">
            Reference Number
          </label>
          <input
            type="text"
            id="referenceNumber"
            name="referenceNumber"
            value={formData.referenceNumber}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Check number, transaction ID, etc."
          />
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
          placeholder="Enter any additional notes about the payment"
        />
      </div>

      {/* Payment Summary */}
      {selectedTenant && selectedLease && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Payment Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
            <div>
              <span className="font-medium">Tenant:</span>{' '}
              {selectedTenant.firstName} {selectedTenant.lastName}
            </div>
            <div>
              <span className="font-medium">Unit:</span>{' '}
              Unit {selectedLease.unit?.unitNumber} - {selectedLease.unit?.property?.name}
            </div>
            <div>
              <span className="font-medium">Monthly Rent:</span> ${selectedLease.monthlyRent || 0}
            </div>
            <div>
              <span className="font-medium">Payment Amount:</span> ${formData.amount || 0}
            </div>
            {formData.amount > 0 && selectedLease.monthlyRent > 0 && (
              <div className="md:col-span-2">
                <span className="font-medium">Coverage:</span>{' '}
                {formData.amount >= selectedLease.monthlyRent ? 'Full month' : 'Partial month'} 
                {formData.amount > selectedLease.monthlyRent && ` (+$${(formData.amount - selectedLease.monthlyRent).toFixed(2)} overpayment)`}
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  );
};

export default PaymentForm;







