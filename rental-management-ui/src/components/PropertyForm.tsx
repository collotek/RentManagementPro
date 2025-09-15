import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { useCurrency } from '../contexts/CurrencyContext';

interface PropertyFormProps {
  property?: any;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export interface PropertyFormRef {
  submit: () => void;
}

const PropertyForm = forwardRef<PropertyFormRef, PropertyFormProps>(({ property, onSubmit, isLoading = false }, ref) => {
  const { settings } = useCurrency();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    status: 'active',
    propertyType: 'apartment',
    totalUnits: 1,
    occupiedUnits: 0,
    minRent: 0,
    maxRent: 0,
    propertyValue: 0,
    description: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (property) {
      setFormData({
        name: property.name || '',
        address: property.address || '',
        city: property.city || '',
        state: property.state || '',
        zipCode: property.zipCode || '',
        status: property.status || 'active',
        propertyType: property.propertyType || 'apartment',
        totalUnits: property.totalUnits || 1,
        occupiedUnits: property.occupiedUnits || 0,
        minRent: property.minRent || 0,
        maxRent: property.maxRent || 0,
        propertyValue: property.propertyValue || 0,
        description: property.description || ''
      });
    }
  }, [property]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Property name is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }

    if (formData.totalUnits < 1) {
      newErrors.totalUnits = 'Total units must be at least 1';
    }

    if (formData.occupiedUnits > formData.totalUnits) {
      newErrors.occupiedUnits = 'Occupied units cannot exceed total units';
    }

    if (formData.minRent < 0) {
      newErrors.minRent = 'Minimum rent cannot be negative';
    }

    if (formData.maxRent < formData.minRent) {
      newErrors.maxRent = 'Maximum rent must be greater than or equal to minimum rent';
    }

    if (formData.propertyValue < 0) {
      newErrors.propertyValue = 'Property value cannot be negative';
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

  const submit = () => {
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  useImperativeHandle(ref, () => ({
    submit
  }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalUnits' || name === 'occupiedUnits' || name === 'minRent' || name === 'maxRent' || name === 'propertyValue'
        ? parseFloat(value) || 0
        : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Property Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Property Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.name ? 'border-red-500' : ''
            }`}
            placeholder="Enter property name"
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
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
            <option value="inactive">Inactive</option>
            <option value="maintenance">Maintenance</option>
            <option value="development">Development</option>
          </select>
        </div>

        {/* Property Type */}
        <div>
          <label htmlFor="propertyType" className="block text-sm font-medium text-gray-700">
            Property Type
          </label>
          <select
            id="propertyType"
            name="propertyType"
            value={formData.propertyType}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="commercial">Commercial</option>
            <option value="townhouse">Townhouse</option>
          </select>
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">
            Address *
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.address ? 'border-red-500' : ''
            }`}
            placeholder="Enter street address"
          />
          {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
        </div>

        {/* City */}
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700">
            City *
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.city ? 'border-red-500' : ''
            }`}
            placeholder="Enter city"
          />
          {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
        </div>

        {/* State */}
        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700">
            State *
          </label>
          <input
            type="text"
            id="state"
            name="state"
            value={formData.state}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.state ? 'border-red-500' : ''
            }`}
            placeholder="Enter state"
          />
          {errors.state && <p className="mt-1 text-sm text-red-600">{errors.state}</p>}
        </div>

        {/* ZIP Code */}
        <div>
          <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700">
            ZIP Code *
          </label>
          <input
            type="text"
            id="zipCode"
            name="zipCode"
            value={formData.zipCode}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.zipCode ? 'border-red-500' : ''
            }`}
            placeholder="Enter ZIP code"
          />
          {errors.zipCode && <p className="mt-1 text-sm text-red-600">{errors.zipCode}</p>}
        </div>

        {/* Total Units */}
        <div>
          <label htmlFor="totalUnits" className="block text-sm font-medium text-gray-700">
            Total Units *
          </label>
          <input
            type="number"
            id="totalUnits"
            name="totalUnits"
            value={formData.totalUnits}
            onChange={handleChange}
            min="1"
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.totalUnits ? 'border-red-500' : ''
            }`}
          />
          {errors.totalUnits && <p className="mt-1 text-sm text-red-600">{errors.totalUnits}</p>}
        </div>

        {/* Occupied Units */}
        <div>
          <label htmlFor="occupiedUnits" className="block text-sm font-medium text-gray-700">
            Occupied Units
          </label>
          <input
            type="number"
            id="occupiedUnits"
            name="occupiedUnits"
            value={formData.occupiedUnits}
            onChange={handleChange}
            min="0"
            max={formData.totalUnits}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.occupiedUnits ? 'border-red-500' : ''
            }`}
          />
          {errors.occupiedUnits && <p className="mt-1 text-sm text-red-600">{errors.occupiedUnits}</p>}
        </div>

        {/* Min Rent */}
        <div>
          <label htmlFor="minRent" className="block text-sm font-medium text-gray-700">
            Minimum Rent
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">{settings.code === 'KES' ? 'KSh' : '$'}</span>
            </div>
            <input
              type="number"
              id="minRent"
              name="minRent"
              value={formData.minRent}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.minRent ? 'border-red-500' : ''
              }`}
            />
          </div>
          {errors.minRent && <p className="mt-1 text-sm text-red-600">{errors.minRent}</p>}
        </div>

        {/* Max Rent */}
        <div>
          <label htmlFor="maxRent" className="block text-sm font-medium text-gray-700">
            Maximum Rent
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">{settings.code === 'KES' ? 'KSh' : '$'}</span>
            </div>
            <input
              type="number"
              id="maxRent"
              name="maxRent"
              value={formData.maxRent}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.maxRent ? 'border-red-500' : ''
              }`}
            />
          </div>
          {errors.maxRent && <p className="mt-1 text-sm text-red-600">{errors.maxRent}</p>}
        </div>

        {/* Property Value */}
        <div>
          <label htmlFor="propertyValue" className="block text-sm font-medium text-gray-700">
            Property Value
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-500 sm:text-sm">{settings.code === 'KES' ? 'KSh' : '$'}</span>
            </div>
            <input
              type="number"
              id="propertyValue"
              name="propertyValue"
              value={formData.propertyValue}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`block w-full rounded-md border-gray-300 pl-7 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.propertyValue ? 'border-red-500' : ''
              }`}
            />
          </div>
          {errors.propertyValue && <p className="mt-1 text-sm text-red-600">{errors.propertyValue}</p>}
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          placeholder="Enter property description"
        />
      </div>
    </form>
  );
});

export default PropertyForm;







