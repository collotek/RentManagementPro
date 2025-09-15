import React, { useState, useEffect, useRef } from 'react';
import { DocumentIcon } from '@heroicons/react/24/outline';
import FileUpload from './FileUpload';
import { fileUploadAPI } from '../services/api';

interface DocumentFormProps {
  document?: any;
  properties?: any[];
  units?: any[];
  tenants?: any[];
  maintenanceRequests?: any[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  onRef?: (ref: { submit: () => void }) => void;
  currentUser?: any;
}

const DocumentForm: React.FC<DocumentFormProps> = ({ 
  document, 
  properties = [], 
  units = [], 
  tenants = [], 
  maintenanceRequests = [], 
  onSubmit, 
  isLoading = false,
  onRef,
  currentUser
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    documentType: '',
    documentCategory: '',
    status: 'active',
    propertyId: 0,
    unitId: 0,
    tenantId: 0,
    maintenanceRequestId: 0,
    fileUrl: '',
    fileSize: 0,
    fileType: '',
    tags: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filteredUnits, setFilteredUnits] = useState<any[]>([]);
  const [filteredTenants, setFilteredTenants] = useState<any[]>([]);
  const [filteredMaintenanceRequests, setFilteredMaintenanceRequests] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Expose submit function to parent
  useEffect(() => {
    if (onRef) {
      onRef({
        submit: () => {
          // Use the form ref to submit
          if (formRef.current) {
            formRef.current.requestSubmit();
          }
        }
      });
    }
  }, [onRef]);

  useEffect(() => {
    if (document) {
      // Map document category from various possible formats
      let mappedCategory = document.documentCategory || document.category || '';
      
      // Handle different category formats
      if (mappedCategory === 'Lease Documents') mappedCategory = 'legal';
      else if (mappedCategory === 'Financial Documents') mappedCategory = 'financial';
      else if (mappedCategory === 'Maintenance Documents') mappedCategory = 'maintenance';
      else if (mappedCategory === 'Legal Documents') mappedCategory = 'legal';
      else if (mappedCategory === 'Insurance Documents') mappedCategory = 'insurance';
      
      setFormData({
        title: document.title || '',
        description: document.description || '',
        documentType: document.documentType || document.type || '',
        documentCategory: mappedCategory,
        status: document.status || 'active',
        propertyId: document.property?.id || document.propertyId || 0,
        unitId: document.unit?.id || document.unitId || 0,
        tenantId: document.tenant?.id || document.tenantId || 0,
        maintenanceRequestId: document.maintenanceRequest?.id || document.maintenanceRequestId || 0,
        fileUrl: document.fileUrl || document.filePath || '',
        fileSize: document.fileSize || 0,
        fileType: document.fileType || '',
        tags: document.tags || '',
        notes: document.notes || ''
      });
      
      console.log('Form data populated for editing:', {
        original: document,
        mapped: {
          documentType: document.documentType || document.type || '',
          documentCategory: mappedCategory,
          originalCategory: document.documentCategory || document.category || '',
          propertyId: document.property?.id || document.propertyId || 0,
          unitId: document.unit?.id || document.unitId || 0,
          tenantId: document.tenant?.id || document.tenantId || 0
        },
        tenantData: {
          tenant: document.tenant,
          tenantId: document.tenantId,
          tenantFromNested: document.tenant?.id,
          tenantFromFlat: document.tenantId
        },
        availableTenants: tenants.map(t => ({ id: t.id, name: `${t.firstName} ${t.lastName}` }))
      });
    } else if (currentUser && currentUser.role === 'tenant') {
      // Auto-populate for new documents when user is a tenant
      setFormData(prev => ({
        ...prev,
        propertyId: currentUser.propertyId || 0,
        unitId: currentUser.unitId || 0,
        tenantId: currentUser.tenantId || currentUser.id || 0
      }));
      
      console.log('Form auto-populated for tenant:', {
        currentUser,
        autoPopulated: {
          propertyId: currentUser.propertyId || 0,
          unitId: currentUser.unitId || 0,
          tenantId: currentUser.tenantId || currentUser.id || 0
        }
      });
    }
  }, [document, currentUser]);

  // Debug form data changes
  useEffect(() => {
    console.log('Form data changed:', {
      formData,
      selectedTenant: tenants.find(t => t.id === formData.tenantId),
      availableTenants: tenants.length
    });
  }, [formData.tenantId, tenants]);

  // Filter units - show all units if no property selected, or filter by property if selected
  useEffect(() => {
    if (formData.propertyId > 0) {
      const propertyUnits = units.filter((unit: any) => unit.propertyId === formData.propertyId);
      setFilteredUnits(propertyUnits);
    } else {
      // Show all units when no property is selected
      setFilteredUnits(units);
    }
  }, [formData.propertyId, units]);

  // Filter tenants - show all tenants if no unit selected, or filter by unit if selected
  useEffect(() => {
    if (formData.unitId > 0) {
      const unitTenants = tenants.filter((tenant: any) => {
        // Find active leases for this unit
        return tenant.leases?.some((lease: any) => 
          lease.unitId === formData.unitId && lease.status === 'active'
        );
      });
      
      // Always include the currently selected tenant if they exist
      const currentTenant = tenants.find(t => t.id === formData.tenantId);
      if (currentTenant && !unitTenants.find(t => t.id === currentTenant.id)) {
        unitTenants.push(currentTenant);
        console.log('Added current tenant to filtered list:', currentTenant);
      }
      
      // If no tenants found for the unit, show all tenants (fallback)
      if (unitTenants.length === 0) {
        console.log('No tenants found for unit, showing all tenants');
        setFilteredTenants(tenants);
      } else {
        setFilteredTenants(unitTenants);
      }
    } else {
      // Show all tenants when no unit is selected
      setFilteredTenants(tenants);
    }
  }, [formData.unitId, formData.tenantId, tenants]);

  // Filter maintenance requests when property/unit changes
  useEffect(() => {
    if (formData.propertyId > 0) {
      const propertyMaintenanceRequests = maintenanceRequests.filter((request: any) => 
        request.propertyId === formData.propertyId
      );
      setFilteredMaintenanceRequests(propertyMaintenanceRequests);
      
      // If current maintenance request is not in filtered requests, reset selection
      if (formData.maintenanceRequestId > 0 && !propertyMaintenanceRequests.find((r: any) => r.id === formData.maintenanceRequestId)) {
        setFormData(prev => ({ ...prev, maintenanceRequestId: 0 }));
      }
    } else {
      // Show all maintenance requests when no property is selected
      setFilteredMaintenanceRequests(maintenanceRequests);
    }
  }, [formData.propertyId, maintenanceRequests]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.documentType.trim()) {
      newErrors.documentType = 'Document type is required';
    }

    if (!formData.documentCategory.trim()) {
      newErrors.documentCategory = 'Document category is required';
    }

    // Only require file for new documents, not when editing existing ones
    if (!document && !formData.fileUrl.trim() && !selectedFile) {
      newErrors.file = 'Please upload a file or provide a file URL';
    }

    if (formData.fileSize < 0) {
      newErrors.fileSize = 'File size cannot be negative';
    }
    
    if (formData.fileSize > 5 * 1024 * 1024) {
      newErrors.fileSize = 'File size must be less than 5MB';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setFormData(prev => ({
      ...prev,
      fileSize: file.size,
      fileType: file.type,
      fileUrl: file.name // Temporary, will be replaced with actual URL after upload
    }));
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setFormData(prev => ({
      ...prev,
      fileSize: 0,
      fileType: '',
      fileUrl: ''
    }));
  };

  const uploadFile = async (file: File): Promise<string> => {
    try {
      console.log('Uploading file to API:', file.name);
      const result = await fileUploadAPI.upload(file);
      console.log('File uploaded successfully:', result);
      return result.fileUrl;
    } catch (error: any) {
      console.error('API upload failed:', error);
      
      // Check if it's a network/connection error or 404 (API not available)
      if (error.code === 'ERR_NETWORK' || 
          error.message?.includes('Network Error') || 
          error.message?.includes('fetch') ||
          error.response?.status === 404 ||
          error.response?.status === 500) {
        console.log('API server not available, using mock upload for demonstration');
        
        // Create a mock file URL for demonstration
        const mockFileUrl = `/uploads/documents/mock-${Date.now()}-${file.name}`;
        
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log('Mock upload successful:', mockFileUrl);
        return mockFileUrl;
      }
      
      // For other errors, still try mock fallback as a last resort
      console.log('Upload failed, using mock fallback as last resort');
      const mockFileUrl = `/uploads/documents/mock-${Date.now()}-${file.name}`;
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockFileUrl;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted with data:', formData);
    console.log('Selected file:', selectedFile);
    
    if (!validateForm()) {
      console.log('Form validation failed:', errors);
      return;
    }

    console.log('Form validation passed, proceeding with submission...');
    setUploading(true);
    try {
      let submitData = { ...formData };
      
      // If we have a file, use the integrated upload and create document
      if (selectedFile) {
        console.log('Uploading file and creating document:', selectedFile.name);
        const result = await fileUploadAPI.uploadAndCreateDocument(selectedFile, formData);
        console.log('Document created successfully:', result);
        
        // The document is already created in the database, so we can close the modal
        onSubmit(result);
        return;
      }
      
      // If no file, just submit the form data (for manual document creation)
      console.log('Submitting data to parent:', submitData);
      onSubmit(submitData);
    } catch (error) {
      console.error('Error in form submission:', error);
      setErrors({ general: 'An error occurred. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'fileSize' || name === 'propertyId' || name === 'unitId' || name === 'tenantId' || name === 'maintenanceRequestId'
        ? parseFloat(value) || 0
        : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Get selected property, unit, tenant, and maintenance request for display
  const selectedProperty = properties.find((p: any) => p.id === formData.propertyId);
  const selectedUnit = filteredUnits.find((u: any) => u.id === formData.unitId);
  const selectedTenant = filteredTenants.find((t: any) => t.id === formData.tenantId);
  const selectedMaintenanceRequest = filteredMaintenanceRequests.find((r: any) => r.id === formData.maintenanceRequestId);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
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
            placeholder="Document title or filename"
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
        </div>

        {/* Document Type */}
        <div>
          <label htmlFor="documentType" className="block text-sm font-medium text-gray-700">
            Document Type *
          </label>
          <select
            id="documentType"
            name="documentType"
            value={formData.documentType}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.documentType ? 'border-red-500' : ''
            }`}
          >
            <option value="">Select document type</option>
            <option value="lease_agreement">Lease Agreement</option>
            <option value="rental_application">Rental Application</option>
            <option value="maintenance_request">Maintenance Request</option>
            <option value="inspection_report">Inspection Report</option>
            <option value="financial_statement">Financial Statement</option>
            <option value="insurance_document">Insurance Document</option>
            <option value="utility_bill">Utility Bill</option>
            <option value="receipt">Receipt</option>
            <option value="contract">Contract</option>
            <option value="invoice">Invoice</option>
            <option value="photo">Photo</option>
            <option value="other">Other</option>
          </select>
          {errors.documentType && <p className="mt-1 text-sm text-red-600">{errors.documentType}</p>}
        </div>

        {/* Document Category */}
        <div>
          <label htmlFor="documentCategory" className="block text-sm font-medium text-gray-700">
            Document Category *
          </label>
          <select
            id="documentCategory"
            name="documentCategory"
            value={formData.documentCategory}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.documentCategory ? 'border-red-500' : ''
            }`}
          >
            <option value="">Select category</option>
            <option value="legal">Legal</option>
            <option value="financial">Financial</option>
            <option value="maintenance">Maintenance</option>
            <option value="inspection">Inspection</option>
            <option value="tenant">Tenant</option>
            <option value="property">Property</option>
            <option value="utility">Utility</option>
            <option value="insurance">Insurance</option>
            <option value="general">General</option>
          </select>
          {errors.documentCategory && <p className="mt-1 text-sm text-red-600">{errors.documentCategory}</p>}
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
            <option value="archived">Archived</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Property */}
        <div>
          <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700">
            Property
          </label>
          <select
            id="propertyId"
            name="propertyId"
            value={formData.propertyId}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value={0}>Select a property (optional)</option>
            {properties.map((property: any) => (
              <option key={property.id} value={property.id}>
                {property.name} - {property.address}
              </option>
            ))}
          </select>
        </div>

        {/* Unit */}
        <div>
          <label htmlFor="unitId" className="block text-sm font-medium text-gray-700">
            Unit
          </label>
          <select
            id="unitId"
            name="unitId"
            value={formData.unitId}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value={0}>Select a unit (optional)</option>
            {filteredUnits.map((unit: any) => (
              <option key={unit.id} value={unit.id}>
                Unit {unit.unitNumber} - {unit.type} {unit.property ? `(${unit.property.name})` : ''}
              </option>
            ))}
          </select>
          {formData.propertyId > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              Showing units from selected property
            </p>
          )}
          {currentUser && currentUser.role === 'tenant' && !document && formData.unitId > 0 && (
            <p className="mt-1 text-xs text-blue-600">
              ✓ Auto-selected: Unit {currentUser.unitNumber} ({currentUser.propertyName})
            </p>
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
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value={0}>Select a tenant (optional)</option>
            {filteredTenants.map((tenant: any) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.firstName} {tenant.lastName} - {tenant.email}
                {tenant.leases && tenant.leases.length > 0 && ` (Unit ${tenant.leases[0].unitId})`}
              </option>
            ))}
          </select>
          {formData.unitId > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              Showing tenants from selected unit
            </p>
          )}
          {currentUser && currentUser.role === 'tenant' && !document && (
            <p className="mt-1 text-xs text-blue-600">
              ✓ Auto-populated with your unit and tenant information
            </p>
          )}
        </div>

        {/* Maintenance Request */}
        <div>
          <label htmlFor="maintenanceRequestId" className="block text-sm font-medium text-gray-700">
            Maintenance Request
          </label>
          <select
            id="maintenanceRequestId"
            name="maintenanceRequestId"
            value={formData.maintenanceRequestId}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value={0}>Select maintenance request (optional)</option>
            {filteredMaintenanceRequests.map((request: any) => (
              <option key={request.id} value={request.id}>
                #{request.id} - {request.title} - {request.status}
                {request.property ? ` (${request.property.name})` : ''}
              </option>
            ))}
          </select>
          {formData.propertyId > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              Showing maintenance requests from selected property
            </p>
          )}
        </div>

        {/* File Upload */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            File Upload *
          </label>
          <div className="mb-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-blue-800">
                <p className="font-medium">File Upload Requirements:</p>
                <ul className="mt-1 space-y-1 text-xs">
                  <li>• Maximum file size: <strong>5MB</strong></li>
                  <li>• Allowed formats: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, GIF, TXT, RTF</li>
                  <li>• Security: Executable files (.exe, .bat, .js, etc.) are not allowed</li>
                </ul>
              </div>
            </div>
          </div>
          <FileUpload
            onFileSelect={handleFileSelect}
            onFileRemove={handleFileRemove}
            selectedFile={selectedFile}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt,.rtf"
            maxSize={5}
            disabled={isLoading || uploading}
          />
          {errors.file && <p className="mt-1 text-sm text-red-600">{errors.file}</p>}
          {formData.fileUrl && !selectedFile && (
            <div className="mt-2 p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DocumentIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Current file: {formData.fileUrl.split('/').pop() || formData.fileUrl}
                    </p>
                    {formData.fileSize > 0 && (
                      <p className="text-xs text-gray-500">
                        Size: {formatFileSize(formData.fileSize)} | Type: {formData.fileType || 'Unknown'}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFileRemove}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* File Type */}
        <div>
          <label htmlFor="fileType" className="block text-sm font-medium text-gray-700">
            File Type
          </label>
          <input
            type="text"
            id="fileType"
            name="fileType"
            value={formData.fileType}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="PDF, DOC, JPG, etc."
          />
        </div>

        {/* File Size */}
        <div>
          <label htmlFor="fileSize" className="block text-sm font-medium text-gray-700">
            File Size (bytes)
          </label>
          <input
            type="number"
            id="fileSize"
            name="fileSize"
            value={formData.fileSize}
            onChange={handleChange}
            min="0"
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
              errors.fileSize ? 'border-red-500' : ''
            }`}
            placeholder="0"
          />
          {formData.fileSize > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              {formatFileSize(formData.fileSize)}
            </p>
          )}
          {errors.fileSize && <p className="mt-1 text-sm text-red-600">{errors.fileSize}</p>}
        </div>

        {/* Tags */}
        <div className="md:col-span-2">
          <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
            Tags
          </label>
          <input
            type="text"
            id="tags"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="Enter tags separated by commas (e.g., urgent, legal, 2024)"
          />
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
          placeholder="Brief description of the document"
        />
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
          placeholder="Additional notes about the document"
        />
      </div>

      {/* Document Summary */}
      {(selectedProperty || selectedUnit || selectedTenant || selectedMaintenanceRequest) && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Document Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
            {selectedProperty && (
              <div>
                <span className="font-medium">Property:</span>{' '}
                {selectedProperty.name}
              </div>
            )}
            {selectedUnit && (
              <div>
                <span className="font-medium">Unit:</span>{' '}
                Unit {selectedUnit.unitNumber} - {selectedUnit.type}
              </div>
            )}
            {selectedTenant && (
              <div>
                <span className="font-medium">Tenant:</span>{' '}
                {selectedTenant.firstName} {selectedTenant.lastName}
              </div>
            )}
            {selectedMaintenanceRequest && (
              <div>
                <span className="font-medium">Maintenance Request:</span>{' '}
                {selectedMaintenanceRequest.title}
              </div>
            )}
            <div>
              <span className="font-medium">Type:</span>{' '}
              <span className="capitalize">{formData.documentType?.replace('_', ' ')}</span>
            </div>
            <div>
              <span className="font-medium">Category:</span>{' '}
              <span className="capitalize">{formData.documentCategory}</span>
            </div>
            {formData.fileSize > 0 && (
              <div>
                <span className="font-medium">File Size:</span> {formatFileSize(formData.fileSize)}
              </div>
            )}
            {formData.fileType && (
              <div>
                <span className="font-medium">File Type:</span> {formData.fileType.toUpperCase()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form submission is handled by the parent modal */}
    </form>
  );
};

export default DocumentForm;







