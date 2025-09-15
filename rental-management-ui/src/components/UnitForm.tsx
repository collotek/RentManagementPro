import React, { useState, useEffect } from 'react';

interface UnitFormProps {
  unit?: any;
  properties?: any[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

const UnitForm: React.FC<UnitFormProps> = ({ unit, properties = [], onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState({
    unitNumber: '',
    status: 'vacant',
    monthlyRent: 0,
    securityDeposit: 0,
    squareFootage: 0,
    bedrooms: 1,
    bathrooms: 1,
    description: '',
    propertyId: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (unit) {
      setFormData({
        unitNumber: unit.unitNumber || '',
        status: unit.status || 'vacant',
        monthlyRent: unit.monthlyRent || 0,
        securityDeposit: unit.securityDeposit || 0,
        squareFootage: unit.squareFootage || 0,
        bedrooms: unit.bedrooms || 1,
        bathrooms: unit.bathrooms || 1,
        description: unit.description || '',
        propertyId: unit.propertyId || 0
      });
    }
  }, [unit]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.unitNumber.trim()) {
      newErrors.unitNumber = 'Unit number is required';
    }

    if (!formData.status.trim()) {
      newErrors.status = 'Unit status is required';
    }

    if (formData.propertyId === 0) {
      newErrors.propertyId = 'Property is required';
    }

    if (formData.monthlyRent < 0) {
      newErrors.monthlyRent = 'Monthly rent cannot be negative';
    }

    if (formData.securityDeposit < 0) {
      newErrors.securityDeposit = 'Security deposit cannot be negative';
    }

    if (formData.squareFootage < 0) {
      newErrors.squareFootage = 'Square footage cannot be negative';
    }

    if (formData.bedrooms < 0) {
      newErrors.bedrooms = 'Number of bedrooms cannot be negative';
    }

    if (formData.bathrooms < 0) {
      newErrors.bathrooms = 'Number of bathrooms cannot be negative';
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
      [name]: name === 'monthlyRent' || name === 'securityDeposit' || name === 'squareFootage' || name === 'bedrooms' || name === 'bathrooms' || name === 'propertyId'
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
        {/* Unit Number */}
        <div>
          <label htmlFor="unitNumber" className="block text-sm font-medium text-gray-700">
            Unit Number *
          </label>
          <input
            type="text"
            id="unitNumber"
            name="unitNumber"
            value={formData.unitNumber}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.unitNumber ? 'border-red-500' : ''
            }`}
            placeholder="Enter unit number"
          />
          {errors.unitNumber && <p className="mt-1 text-sm text-red-600">{errors.unitNumber}</p>}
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

        {/* Unit Type removed - Unit model doesn't have type property */}

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status *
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
            <option value="vacant">Vacant</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
            <option value="reserved">Reserved</option>
            <option value="renovation">Renovation</option>
          </select>
          {errors.status && <p className="mt-1 text-sm text-red-600">{errors.status}</p>}
        </div>

        {/* Monthly Rent */}
        <div>
          <label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700">
            Monthly Rent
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

        {/* Square Footage */}
        <div>
          <label htmlFor="squareFootage" className="block text-sm font-medium text-gray-700">
            Square Footage
          </label>
          <div className="relative mt-1 rounded-md shadow-sm">
            <input
              type="number"
              id="squareFootage"
              name="squareFootage"
              value={formData.squareFootage}
              onChange={handleChange}
              min="0"
              className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                errors.squareFootage ? 'border-red-500' : ''
              }`}
              placeholder="0"
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <span className="text-gray-500 sm:text-sm">sq ft</span>
            </div>
          </div>
          {errors.squareFootage && <p className="mt-1 text-sm text-red-600">{errors.squareFootage}</p>}
        </div>

        {/* Bedrooms */}
        <div>
          <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700">
            Bedrooms
          </label>
          <input
            type="number"
            id="bedrooms"
            name="bedrooms"
            value={formData.bedrooms}
            onChange={handleChange}
            min="0"
            max="10"
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.bedrooms ? 'border-red-500' : ''
            }`}
          />
          {errors.bedrooms && <p className="mt-1 text-sm text-red-600">{errors.bedrooms}</p>}
        </div>

        {/* Bathrooms */}
        <div>
          <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700">
            Bathrooms
          </label>
          <input
            type="number"
            id="bathrooms"
            name="bathrooms"
            value={formData.bathrooms}
            onChange={handleChange}
            min="0"
            max="10"
            step="0.5"
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.bathrooms ? 'border-red-500' : ''
            }`}
          />
          {errors.bathrooms && <p className="mt-1 text-sm text-red-600">{errors.bathrooms}</p>}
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
          placeholder="Enter unit description, features, or special notes"
        />
      </div>
    </form>
  );
};

export default UnitForm;
