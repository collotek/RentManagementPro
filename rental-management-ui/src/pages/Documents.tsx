import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  DocumentTextIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CalendarIcon,
  UserIcon,
  BuildingOfficeIcon,
  ArrowDownTrayIcon,
  SparklesIcon,
  DocumentCheckIcon,
  PencilSquareIcon,
  ShareIcon,
  CogIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { documentsAPI, enhancedDocumentsAPI, fileUploadAPI, propertiesAPI, unitsAPI, tenantsAPI, maintenanceAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import DocumentForm from '../components/DocumentForm';
import SignatureModal from '../components/SignatureModal';
import ShareModal from '../components/ShareModal';
import WorkflowModal from '../components/WorkflowModal';
import SignatureVerification from '../components/SignatureVerification';
import { mockCategories, mockTemplates, enhanceDocuments, getEnhancedSummary } from '../utils/mockEnhancedData';

const Documents: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  
  // Mock user data for demonstration (in real app, this would come from the API)
  const mockUser = {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    role: 'tenant',
    tenantId: 1,
    unitId: 1,
    propertyId: 1,
    unitNumber: '101',
    propertyName: 'Sunset Apartments',
    leaseId: 1,
    leaseStatus: 'active'
  };
  
  // Use mock user if no real user is authenticated
  const currentUser = user || mockUser;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedWorkflowStatus, setSelectedWorkflowStatus] = useState('');
  const [showTenantDocuments, setShowTenantDocuments] = useState(false);
  const [sortBy, setSortBy] = useState('createdDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEnhancedFeatures, setShowEnhancedFeatures] = useState(false);
  const [mockDocuments, setMockDocuments] = useState<any[]>([]);
  const [documentFormRef, setDocumentFormRef] = useState<{ submit: () => void } | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [documentToSign, setDocumentToSign] = useState<any>(null);
  const [documentToShare, setDocumentToShare] = useState<any>(null);
  const [documentToWorkflow, setDocumentToWorkflow] = useState<any>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);

  // Fetch documents data
  const [documentsState, fetchDocuments] = useApi(documentsAPI.getAll);
  const { data: apiDocuments, loading: documentsLoading, error: documentsError } = documentsState;
  
  // Combine API documents with mock documents
  // Prioritize API documents, then add mock documents that aren't already in API
  const allDocuments = apiDocuments || [];
  const mockOnlyDocuments = mockDocuments.filter((mock: any) => 
    !allDocuments.some((api: any) => api.id === mock.id)
  );
  
  // Only include mock documents if enhanced features are enabled
  const documents = showEnhancedFeatures ? [...allDocuments, ...mockOnlyDocuments] : allDocuments;
  
  // Helper function to check if a document is from API or mock
  const isApiDocument = (doc: any) => allDocuments.some((api: any) => api.id === doc.id);
  const isMockDocument = (doc: any) => !isApiDocument(doc);

  // Fetch documents summary
  const [summaryState, fetchSummary] = useApi(documentsAPI.getSummary);
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;

  // Fetch enhanced document data - use mock data when enhanced features are enabled
  const [categoriesState, fetchCategories] = useApi(enhancedDocumentsAPI.getCategories);
  const { data: apiCategories, loading: categoriesLoading, error: categoriesError } = categoriesState;

  const [templatesState, fetchTemplates] = useApi(enhancedDocumentsAPI.getTemplates);
  const { data: apiTemplates, loading: templatesLoading, error: templatesError } = templatesState;

  // Use mock data when enhanced features are enabled and API data is not available
  const categories = showEnhancedFeatures ? (apiCategories || mockCategories) : [];
  const templates = showEnhancedFeatures ? (mockTemplates || []) : [];
  
  // Debug template loading
  console.log('Template loading debug:', {
    showEnhancedFeatures,
    apiTemplates: apiTemplates?.length || 0,
    mockTemplates: mockTemplates?.length || 0,
    finalTemplates: templates?.length || 0,
    apiTemplatesData: apiTemplates,
    mockTemplatesData: mockTemplates
  });

  // Load mock documents from localStorage on component mount
  useEffect(() => {
    const savedDocs = localStorage.getItem('mockDocuments');
    if (savedDocs) {
      try {
        const parsedDocs = JSON.parse(savedDocs);
        setMockDocuments(parsedDocs);
        console.log('Loaded mock documents from localStorage:', parsedDocs.length);
      } catch (error) {
        console.error('Error parsing saved mock documents:', error);
        // Initialize with sample documents if parsing fails
        initializeMockDocuments();
      }
    } else {
      initializeMockDocuments();
    }
  }, []);

  const initializeMockDocuments = () => {
      // Initialize with sample documents if none exist
      const initialMockDocuments = [
        {
          id: 1,
          title: 'Sample Lease Agreement',
          description: 'Standard residential lease agreement',
          documentType: 'lease_agreement',
          documentCategory: 'Lease Documents',
          status: 'active',
          filePath: '/uploads/documents/sample-lease-agreement.pdf',
          fileSize: 245760,
          fileType: 'application/pdf',
          createdDate: new Date().toISOString(),
          requiresSignature: true,
          isSigned: false,
          workflowStatus: 'pending_signature',
          targetTenantId: 1,
          targetTenantName: 'John Doe',
          targetTenantEmail: 'john.doe@example.com',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 2,
          title: 'Rent Receipt - January 2024',
          description: 'Monthly rent payment receipt',
          documentType: 'rent_receipt',
          documentCategory: 'Financial Documents',
          status: 'active',
          filePath: '/uploads/documents/rent-receipt-january.pdf',
          fileSize: 128000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 86400000).toISOString(),
          requiresSignature: false,
          isSigned: false,
          workflowStatus: 'approved',
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 3,
          title: 'Maintenance Request #001',
          description: 'Kitchen faucet repair request',
          documentType: 'maintenance_request',
          documentCategory: 'Maintenance Documents',
          status: 'active',
          filePath: '/uploads/documents/maintenance-request-001.pdf',
          fileSize: 89000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 172800000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 4,
          title: 'Insurance Policy 2024',
          description: 'Property insurance policy document',
          documentType: 'insurance_policy',
          documentCategory: 'Insurance Documents',
          status: 'active',
          filePath: '/uploads/documents/insurance-policy-2024.pdf',
          fileSize: 512000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 259200000).toISOString(),
          requiresSignature: true,
          isSigned: false,
          workflowStatus: 'pending_signature',
          targetTenantId: 1,
          targetTenantName: 'John Doe',
          targetTenantEmail: 'john.doe@example.com',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 5,
          title: 'Property Inspection Report',
          description: 'Quarterly property inspection requiring tenant signature',
          documentType: 'inspection_report',
          documentCategory: 'Maintenance Documents',
          status: 'active',
          filePath: '/uploads/documents/inspection-report-q1.pdf',
          fileSize: 320000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 432000000).toISOString(),
          requiresSignature: true,
          isSigned: false,
          workflowStatus: 'pending_signature',
          targetTenantId: 1,
          targetTenantName: 'John Doe',
          targetTenantEmail: 'john.doe@example.com',
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 6,
          title: 'Lease Renewal Agreement',
          description: 'Annual lease renewal requiring tenant signature',
          documentType: 'lease_renewal',
          documentCategory: 'Lease Documents',
          status: 'active',
          filePath: '/uploads/documents/lease-renewal-2024.pdf',
          fileSize: 280000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 86400000).toISOString(),
          requiresSignature: true,
          isSigned: false,
          workflowStatus: 'pending_signature',
          targetTenantId: 1,
          targetTenantName: 'John Doe',
          targetTenantEmail: 'john.doe@example.com',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 5,
          title: 'Legal Notice - Late Payment',
          description: 'Legal notice for late rent payment',
          documentType: 'legal_notice',
          documentCategory: 'Legal Documents',
          status: 'archived',
          filePath: '/uploads/documents/legal-notice-late-payment.pdf',
          fileSize: 156000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 345600000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        },
        {
          id: 6,
          title: 'Expired Lease Agreement',
          description: 'Previous year lease agreement',
          documentType: 'lease_agreement',
          documentCategory: 'Lease Documents',
          status: 'expired',
          filePath: '/uploads/documents/expired-lease-agreement.pdf',
          fileSize: 234000,
          fileType: 'application/pdf',
          createdDate: new Date(Date.now() - 432000000).toISOString(),
          property: { id: 1, name: 'Sunset Apartments' },
          unit: { id: 1, unitNumber: '101' },
          tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
        }
      ];
      setMockDocuments(initialMockDocuments);
      localStorage.setItem('mockDocuments', JSON.stringify(initialMockDocuments));
      console.log('Initialized mock documents:', initialMockDocuments.length);
    };

  // Fetch related data for forms
  const [propertiesState] = useApi(propertiesAPI.getAll);
  const [unitsState] = useApi(unitsAPI.getAll);
  const [tenantsState] = useApi(tenantsAPI.getAll);
  const [maintenanceState] = useApi(maintenanceAPI.getAll);

  const { data: properties, loading: propertiesLoading } = propertiesState;
  const { data: units, loading: unitsLoading } = unitsState;
  const { data: tenants, loading: tenantsLoading } = tenantsState;
  const { data: maintenanceRequests, loading: maintenanceLoading } = maintenanceState;

  // Mock tenants data for fallback
  const mockTenants = [
    { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', leases: [{ unitId: 1, status: 'active' }] },
    { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@example.com', leases: [{ unitId: 2, status: 'active' }] },
    { id: 3, firstName: 'Bob', lastName: 'Johnson', email: 'bob.johnson@example.com', leases: [{ unitId: 1, status: 'active' }] }
  ];

  // Use mock tenants if API data is not available
  const finalTenants = tenants && tenants.length > 0 ? tenants : mockTenants;

  // Fetch enhanced data when enhanced features are enabled
  useEffect(() => {
    if (showEnhancedFeatures) {
      fetchCategories();
      fetchTemplates();
    }
  }, [showEnhancedFeatures, fetchCategories, fetchTemplates]);

  // Process documents with enhanced data when enhanced features are enabled
  const processedDocuments = showEnhancedFeatures && documents ? enhanceDocuments(documents) : documents;

  // Use all available documents for filtering (API + mock)
  const allAvailableDocuments = [...(apiDocuments || []), ...mockDocuments];
  const documentsToFilter = processedDocuments && processedDocuments.length > 0 ? processedDocuments : allAvailableDocuments;

  // Filter documents based on search and filters
  const filteredDocuments = documentsToFilter?.filter((document: any) => {
    const matchesSearch = document.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         document.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         document.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         document.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         document.documentType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         document.documentCategory?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (document.property?.name && document.property.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (document.tenant && `${document.tenant.firstName} ${document.tenant.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (document.unit && `Unit ${document.unit.unitNumber}`.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = !selectedType || selectedType === '' || document.type === selectedType || document.documentType === selectedType;
    const matchesCategory = !selectedCategory || selectedCategory === '' || 
      document.documentCategory === selectedCategory || 
      document.category === selectedCategory ||
      (document.category && document.category.name === selectedCategory);
    const matchesStatus = !selectedStatus || selectedStatus === '' || document.status === selectedStatus;
    const matchesWorkflowStatus = !selectedWorkflowStatus || selectedWorkflowStatus === '' || document.workflowStatus === selectedWorkflowStatus;
    
    // Tenant-specific filtering
    const currentTenantId = 1; // In real app, this would come from auth context
    const matchesTenant = !showTenantDocuments || document.targetTenantId === currentTenantId || document.tenant?.id === currentTenantId;

    return matchesSearch && matchesType && matchesCategory && matchesStatus && matchesWorkflowStatus && matchesTenant;
  }) || [];

  // Sort documents
  const sortedDocuments = [...filteredDocuments].sort((a: any, b: any) => {
    let aValue = a[sortBy as keyof typeof a];
    let bValue = b[sortBy as keyof typeof b];

    if (sortBy === 'createdDate' || sortBy === 'lastUpdated') {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Get unique values for filter dropdowns
  const documentTypes = showEnhancedFeatures && templates 
    ? templates.map((t: any) => t.type).filter(Boolean)
    : Array.from(new Set(processedDocuments?.map((d: any) => d.type || d.documentType).filter(Boolean) || [])) as string[];
  
  // Extract categories from all documents (both API and mock)
  const allDocumentsForCategory = [...(apiDocuments || []), ...mockDocuments];
  const documentCategories = showEnhancedFeatures && categories 
    ? categories.map((c: any) => c.name).filter(Boolean)
    : Array.from(new Set(allDocumentsForCategory?.map((d: any) => d.documentCategory).filter(Boolean) || [])) as string[];
  
  // Extract statuses from all documents (both API and mock)
  const allDocumentsForStatus = [...(apiDocuments || []), ...mockDocuments];
  const documentStatuses = Array.from(new Set(allDocumentsForStatus?.map((d: any) => d.status).filter(Boolean) || [])) as string[];

  // Add fallback categories and statuses if none exist
  const fallbackCategories = ['Lease Documents', 'Financial Documents', 'Maintenance Documents', 'Legal Documents', 'Insurance Documents'];
  const fallbackStatuses = ['active', 'archived', 'expired', 'pending'];
  
  const availableCategories = documentCategories.length > 0 ? documentCategories : fallbackCategories;
  // Always ensure we have at least the fallback statuses, merge with found statuses
  const allStatuses = Array.from(new Set([...documentStatuses, ...fallbackStatuses]));
  const availableStatuses = allStatuses;

  // Debug logging for dropdown data
  console.log('Documents filtering debug:', {
    documentCategories,
    documentStatuses,
    availableCategories,
    availableStatuses,
    processedDocuments: processedDocuments?.length || 0,
    allAvailableDocuments: allAvailableDocuments?.length || 0,
    documentsToFilter: documentsToFilter?.length || 0,
    filteredDocuments: filteredDocuments?.length || 0,
    mockDocuments: mockDocuments?.length || 0,
    apiDocuments: apiDocuments?.length || 0,
    selectedCategory,
    selectedType,
    selectedStatus,
    searchTerm,
    filterResults: {
      totalDocuments: documentsToFilter?.length || 0,
      filteredCount: filteredDocuments?.length || 0,
      searchTerm,
      selectedCategory,
      selectedType,
      selectedStatus
    }
  });

  // Calculate accurate summary based on actual documents
  const calculateSummary = (docs: any[]) => {
    const totalDocuments = docs.length;
    const activeDocuments = docs.filter(d => d.status === 'active').length;
    const archivedDocuments = docs.filter(d => d.status === 'archived').length;
    const totalSize = docs.reduce((sum, d) => sum + (d.fileSize || 0), 0);
    const signedDocuments = docs.filter(d => d.isSigned).length;
    const autoGeneratedDocuments = docs.filter(d => d.isAutoGenerated).length;
    
    return {
      totalDocuments,
      activeDocuments,
      archivedDocuments,
      totalSize,
      signedDocuments,
      autoGeneratedDocuments
    };
  };

  // Use calculated summary instead of API summary for accuracy
  const enhancedSummary = calculateSummary(documentsToFilter || []);

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedDocument(null);
    setIsModalOpen(true);
  };

  const openEditModal = (document: any) => {
    setModalMode('edit');
    setSelectedDocument(document);
    setIsModalOpen(true);
  };

  const openDeleteModal = (document: any) => {
    setModalMode('delete');
    setSelectedDocument(document);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedDocument(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateDocument = async (formData: any) => {
    console.log('Creating document with data:', formData);
    setIsSubmitting(true);
    try {
      // If formData is already a created document (from integrated upload), just refresh
      if (formData.id) {
        console.log('Document already created via integrated upload:', formData);
        await fetchDocuments();
        await fetchSummary();
        closeModal();
        alert('✅ Document created successfully and saved to database.');
        return;
      }
      
      // Otherwise, create via API
      const result = await documentsAPI.create(formData);
      console.log('Document created successfully:', result);
      await fetchDocuments();
      await fetchSummary();
      closeModal();
      alert('✅ Document created successfully and saved to database.');
    } catch (error) {
      console.error('API create failed, using enhanced mock creation:', error);
      
      // Enhanced mock document with realistic data
      const mockDocument = {
        id: Date.now(),
        ...formData,
        createdDate: new Date().toISOString(),
        status: 'active',
        filePath: formData.fileUrl || `/uploads/documents/mock-${Date.now()}-${formData.title?.replace(/\s+/g, '_') || 'document'}.pdf`,
        property: properties?.find((p: any) => p.id === formData.propertyId),
        unit: units?.find((u: any) => u.id === formData.unitId),
        tenant: tenants?.find((t: any) => t.id === formData.tenantId)
      };
      
      console.log('Enhanced mock document created:', mockDocument);
      
      // Save to localStorage for persistence
      const existingDocs = JSON.parse(localStorage.getItem('mockDocuments') || '[]');
      existingDocs.unshift(mockDocument);
      localStorage.setItem('mockDocuments', JSON.stringify(existingDocs));
      
      // Add to local mock documents state
      setMockDocuments(prev => [mockDocument, ...prev]);
      
      closeModal();
      alert('✅ Document created successfully and saved locally. Changes will persist between sessions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateDocument = async (formData: any) => {
    if (!selectedDocument) return;
    
    console.log('Updating document with data:', formData);
    console.log('Selected document:', selectedDocument);
    
    // Clean and validate form data for API
    const cleanedFormData = {
      title: formData.title || '',
      description: formData.description || '',
      documentType: formData.documentType || '',
      documentCategory: formData.documentCategory || '',
      status: formData.status || 'active',
      propertyId: formData.propertyId || null,
      unitId: formData.unitId || null,
      tenantId: formData.tenantId || null,
      maintenanceRequestId: formData.maintenanceRequestId || null,
      fileUrl: formData.fileUrl || '',
      fileSize: formData.fileSize || 0,
      fileType: formData.fileType || '',
      tags: formData.tags || '',
      notes: formData.notes || ''
    };
    
    console.log('Cleaned form data for API:', cleanedFormData);
    
    setIsSubmitting(true);
    try {
      // Try API update first
      const result = await documentsAPI.update(selectedDocument.id, cleanedFormData);
      console.log('Document updated successfully via API:', result);
      await fetchDocuments();
      await fetchSummary();
      closeModal();
      alert('✅ Document updated successfully and saved to database.');
    } catch (error) {
      console.error('API update failed, using local storage fallback:', error);
      console.error('API Error details:', {
        status: (error as any).response?.status,
        statusText: (error as any).response?.statusText,
        data: (error as any).response?.data,
        message: (error as any).message
      });
      
      // Fallback to local storage update
      try {
        // Update the document in mock documents
        const updatedMockDocuments = mockDocuments.map((doc: any) => 
          doc.id === selectedDocument.id 
            ? { 
                ...doc, 
                ...formData,
                lastUpdated: new Date().toISOString(),
                // Preserve existing relationships if not provided
                property: formData.propertyId ? properties?.find((p: any) => p.id === formData.propertyId) : doc.property,
                unit: formData.unitId ? units?.find((u: any) => u.id === formData.unitId) : doc.unit,
                tenant: formData.tenantId ? tenants?.find((t: any) => t.id === formData.tenantId) : doc.tenant
              }
            : doc
        );
        
        setMockDocuments(updatedMockDocuments);
        localStorage.setItem('mockDocuments', JSON.stringify(updatedMockDocuments));
        
        closeModal();
        alert('✅ Document updated successfully and saved locally. Changes will persist between sessions.');
      } catch (localError) {
        console.error('Local storage update also failed:', localError);
        alert('❌ Failed to update document. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDocument = async () => {
    if (!selectedDocument) return;
    
    setIsSubmitting(true);
    try {
      // Try API first for real documents
      let apiSuccess = false;
      try {
        await documentsAPI.delete(selectedDocument.id);
        apiSuccess = true;
        console.log('Document deleted from API successfully');
      } catch (apiError) {
        console.log('API delete failed:', apiError);
        // Only proceed with local deletion if this is a mock document
        if (isApiDocument(selectedDocument)) {
          throw new Error('Failed to delete document from server. Please try again.');
        }
      }
      
      // Update local state only after successful API call or for mock documents
      const updatedMockDocuments = mockDocuments.filter((d: any) => d.id !== selectedDocument.id);
      setMockDocuments(updatedMockDocuments);
      
      // Update localStorage
      localStorage.setItem('mockDocuments', JSON.stringify(updatedMockDocuments));
      
      closeModal();
      alert('✅ Document deleted successfully.');
    } catch (error) {
      console.error('Error deleting document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete document. Please try again.';
      alert(`❌ ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadDocument = async (doc: any) => {
    try {
      console.log('Downloading document:', doc);
      
      // Try to download from API first - use document ID for DocumentsController
      try {
        console.log('Attempting API download for document ID:', doc.id);
        const response = await documentsAPI.download(doc.id);
        const blob = new Blob([response], { type: doc.fileType || 'application/octet-stream' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.title || doc.name || 'document';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        console.log('Document downloaded from API successfully');
        return;
      } catch (apiError) {
        console.log('DocumentsController download failed:', apiError);
        
        // Try direct file download if we have a file path
        if (doc.filePath) {
          try {
            console.log('Attempting direct file download for path:', doc.filePath);
            const fileName = doc.filePath.split('/').pop(); // Get filename from path
            const response = await fetch(`http://localhost:5006/api/FileUpload/download/${fileName}`);
            if (response.ok) {
              const blob = await response.blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = doc.title || doc.name || 'document';
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              document.body.removeChild(a);
              console.log('Document downloaded directly successfully');
              return;
            }
          } catch (directError) {
            console.log('Direct file download also failed:', directError);
          }
        }
      }
      
      // Fallback: create enhanced sample document content for demonstration
      const sampleContent = `RENTMANAGER PRO - DOCUMENT DOWNLOAD
=====================================

Document Details:
-----------------
Title: ${doc.title}
Type: ${doc.documentType || 'Unknown'}
Category: ${doc.documentCategory || 'Unknown'}
Status: ${doc.status || 'Active'}
Created: ${new Date(doc.createdDate).toLocaleDateString()}
Description: ${doc.description || 'No description available'}

File Information:
----------------
File Size: ${doc.fileSize ? Math.round(doc.fileSize / 1024) + ' KB' : 'Unknown'}
File Type: ${doc.fileType || 'Unknown'}
File Path: ${doc.filePath || 'Not specified'}

Property Information:
-------------------
Property: ${doc.property?.name || 'Not specified'}
Unit: ${doc.unit?.unitNumber || 'Not specified'}
Tenant: ${doc.tenant ? `${doc.tenant.firstName} ${doc.tenant.lastName}` : 'Not specified'}

Document Content:
---------------
This is a sample document generated by RentManagerPro for demonstration purposes.
In a production environment, this would contain the actual document content.

The document has been successfully processed and is ready for use.
All metadata has been properly captured and stored.

System Information:
-----------------
Generated by: RentManagerPro Document Management System
Version: 1.0.0
Timestamp: ${new Date().toISOString()}
Session ID: ${Math.random().toString(36).substr(2, 9)}

Thank you for using RentManagerPro!
=====================================`;
      
      const blob = new Blob([sampleContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.title || 'document'}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log('Sample document downloaded successfully:', doc.title);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Failed to download document. Please try again.');
    }
  };

  const handleSubmit = () => {
    if (modalMode === 'create' || modalMode === 'edit') {
      // Trigger form submission
      if (documentFormRef) {
        documentFormRef.submit();
      }
    } else if (modalMode === 'delete') {
      handleDeleteDocument();
    }
  };

  const handlePreviewTemplate = (template: any) => {
    setPreviewTemplate(template);
    setShowTemplatePreview(true);
  };

  const handleGenerateFromPreview = async () => {
    if (!previewTemplate) return;
    await handleGenerateDocument(previewTemplate);
    setShowTemplatePreview(false);
    setPreviewTemplate(null);
  };

  const handleGenerateDocument = async (template: any) => {
    setIsGenerating(true);
    try {
      // Use current user context from auth or mock data

      // Generate a new document based on the template with tenant targeting
      const generatedDocument = {
        id: Date.now(),
        title: template.title,
        description: `Auto-generated ${template.name} for ${currentUser.firstName} ${currentUser.lastName} - created on ${new Date().toLocaleDateString()}`,
        documentType: template.type.toLowerCase().replace(' ', '_'),
        documentCategory: template.category,
        status: 'active',
        filePath: `/uploads/documents/generated-${template.name.toLowerCase().replace(' ', '-')}-${currentUser.id}-${Date.now()}.pdf`,
        fileSize: Math.floor(Math.random() * 200000) + 50000, // Random size between 50KB-250KB
        fileType: 'application/pdf',
        createdDate: new Date().toISOString(),
        isAutoGenerated: true,
        requiresSignature: template.requiresSignature || template.type === 'Lease Agreement',
        isSigned: false,
        workflowStatus: (template.requiresSignature || template.type === 'Lease Agreement') ? 'pending_signature' : 'draft',
        templateId: template.id,
        // Tenant-specific targeting
        targetTenantId: currentUser.id,
        targetTenantName: `${currentUser.firstName} ${currentUser.lastName}`,
        targetTenantEmail: currentUser.email,
        // Property and unit assignment
        property: properties?.[0] || { id: 1, name: 'Garden View Complex' },
        unit: units?.[0] || { id: 1, unitNumber: '101' },
        tenant: { 
          id: currentUser.id, 
          firstName: currentUser.firstName, 
          lastName: currentUser.lastName,
          email: currentUser.email
        },
        // Workflow tracking
        assignedTo: currentUser.id,
        assignedBy: 'system',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        priority: template.requiresSignature ? 'high' : 'normal'
      };

      // Add to mock documents (which are used for display)
      setMockDocuments((prev: any) => [generatedDocument, ...prev]);
      
      // Update localStorage
      localStorage.setItem('mockDocuments', JSON.stringify([generatedDocument, ...mockDocuments]));

      setShowTemplateModal(false);
      setSelectedTemplate(null);
      alert('✅ Document generated successfully!');
    } catch (error) {
      console.error('Error generating document:', error);
      alert('❌ Failed to generate document. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSignDocument = (document: any) => {
    setDocumentToSign(document);
    setShowSignatureModal(true);
  };

  const handleDocumentSigned = async (signatureData: string) => {
    if (!documentToSign) return;

    setIsSigning(true);
    try {
      // Try to sign via API first
      let apiSuccess = false;
      try {
        await enhancedDocumentsAPI.signDocument(documentToSign.id, {
          signature: signatureData,
          method: 'digital_signature'
        });
        apiSuccess = true;
        console.log('Document signed via API successfully');
      } catch (apiError) {
        console.log('API signing failed:', apiError);
        // Only proceed with local signing if this is a mock document
        if (isApiDocument(documentToSign)) {
          throw new Error('Failed to sign document on server. Please try again.');
        }
      }

      // Create signature record for local state update
      const signatureRecord = {
        id: Date.now(),
        documentId: documentToSign.id,
        signerId: currentUser.id,
        signerName: `${currentUser.firstName} ${currentUser.lastName}`,
        signerEmail: currentUser.email,
        signatureData: signatureData,
        signedAt: new Date().toISOString(),
        ipAddress: '127.0.0.1', // In real app, get actual IP
        userAgent: navigator.userAgent,
        isVerified: true,
        verificationHash: `SIG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };

      // Update document with signature
      const updatedDocuments = mockDocuments.map((doc: any) => 
        doc.id === documentToSign.id 
          ? { 
              ...doc, 
              isSigned: true,
              signatureData: signatureData,
              signatureRecord: signatureRecord,
              signedDate: new Date().toISOString(),
              workflowStatus: 'signed',
              lastUpdated: new Date().toISOString(),
              // Add signature verification data
              signatureVerification: {
                verified: true,
                verifiedAt: new Date().toISOString(),
                verificationMethod: 'digital_signature',
                certificateId: signatureRecord.verificationHash
              }
            }
          : doc
      );
      
      setMockDocuments(updatedDocuments);
      localStorage.setItem('mockDocuments', JSON.stringify(updatedDocuments));
      
      // Store signature record separately for audit trail
      const existingSignatures = JSON.parse(localStorage.getItem('documentSignatures') || '[]');
      existingSignatures.push(signatureRecord);
      localStorage.setItem('documentSignatures', JSON.stringify(existingSignatures));
      
      setShowSignatureModal(false);
      setDocumentToSign(null);
      alert(`✅ Document signed successfully!\n\nSignature Details:\n• Signer: ${signatureRecord.signerName}\n• Signed: ${new Date(signatureRecord.signedAt).toLocaleString()}\n• Verification ID: ${signatureRecord.verificationHash}`);
    } catch (error) {
      console.error('Error signing document:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign document. Please try again.';
      alert(`❌ ${errorMessage}`);
    } finally {
      setIsSigning(false);
    }
  };

  const handleShareDocument = (document: any) => {
    setDocumentToShare(document);
    setShowShareModal(true);
  };

  const handleWorkflowUpdate = (document: any) => {
    setDocumentToWorkflow(document);
    setShowWorkflowModal(true);
  };

  const handleWorkflowStatusChange = async (newStatus: string, comments?: string) => {
    if (!documentToWorkflow) return;

    try {
      // Update document workflow status
      const updatedDocuments = mockDocuments.map((doc: any) => 
        doc.id === documentToWorkflow.id 
          ? { 
              ...doc, 
              workflowStatus: newStatus,
              workflowComments: comments,
              lastUpdated: new Date().toISOString()
            }
          : doc
      );
      
      setMockDocuments(updatedDocuments);
      localStorage.setItem('mockDocuments', JSON.stringify(updatedDocuments));
      
      setShowWorkflowModal(false);
      setDocumentToWorkflow(null);
    } catch (error) {
      console.error('Error updating workflow:', error);
      alert('❌ Failed to update workflow. Please try again.');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Show loading state
  if (documentsLoading || summaryLoading) {
    return <LoadingSpinner />;
  }

  // Show error state
  if (documentsError || summaryError) {
    return <ErrorMessage message="Failed to load documents data" />;
  }

  // Show empty state
  if (!documents || documents.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {documentsLoading ? 'Loading documents...' : 'Get started by adding your first document'}
          </p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Add Document
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Documents</h1>
            <p className="text-gray-600">Manage and organize your property documents</p>
          </div>
            <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                console.log('Current document state:', {
                  apiDocuments: apiDocuments?.length || 0,
                  mockDocuments: mockDocuments?.length || 0,
                  documentsToFilter: documentsToFilter?.length || 0,
                  filteredDocuments: filteredDocuments?.length || 0,
                  allDocuments: documentsToFilter?.map((d: any) => ({ 
                    id: d.id, 
                    title: d.title, 
                    category: d.documentCategory, 
                    status: d.status,
                    requiresSignature: d.requiresSignature,
                    isSigned: d.isSigned,
                    workflowStatus: d.workflowStatus,
                    tenant: d.tenant,
                    unit: d.unit,
                    property: d.property
                  })) || []
                });
                const signatureDocs = documentsToFilter?.filter((d: any) => d.requiresSignature && !d.isSigned) || [];
                console.log('Documents requiring signatures:', signatureDocs);
                console.log('All documents signature status:', documentsToFilter?.map((d: any) => ({
                  title: d.title,
                  requiresSignature: d.requiresSignature,
                  isSigned: d.isSigned,
                  shouldShowPencil: d.requiresSignature && !d.isSigned
                })));
                alert(`Documents requiring signatures: ${signatureDocs.length}\n\nDocuments: ${signatureDocs.map((d: any) => d.title).join(', ')}\n\nCheck console for detailed signature status.`);
              }}
              className="px-3 py-2 rounded-lg flex items-center transition-colors bg-purple-100 text-purple-700 hover:bg-purple-200 text-sm"
              title="Debug document state"
            >
              Debug
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('mockDocuments');
                setMockDocuments([]);
                initializeMockDocuments();
                alert('✅ Mock documents reset successfully! New documents with signature requirements have been loaded.');
              }}
              className="px-3 py-2 rounded-lg flex items-center transition-colors bg-yellow-100 text-yellow-700 hover:bg-yellow-200 text-sm"
              title="Reset mock data"
            >
              Reset Data
            </button>
            <button
              onClick={() => setShowTenantDocuments(!showTenantDocuments)}
              className={`px-4 py-2 rounded-lg flex items-center transition-colors ${
                showTenantDocuments
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <UserIcon className="h-5 w-5 mr-2" />
              {showTenantDocuments ? 'My Documents' : 'All Documents'}
            </button>
            <button
              onClick={() => setShowEnhancedFeatures(!showEnhancedFeatures)}
              className={`px-4 py-2 rounded-lg flex items-center transition-colors ${
                showEnhancedFeatures
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CogIcon className="h-5 w-5 mr-2" />
              {showEnhancedFeatures ? 'Enhanced View' : 'Basic View'}
            </button>
            {showEnhancedFeatures && (
              <div className="text-sm text-gray-500">
                <div className="flex items-center">
                  <SparklesIcon className="h-4 w-4 mr-1" />
                  Enhanced features enabled
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className={`grid gap-4 mb-6 ${showEnhancedFeatures ? 'grid-cols-1 md:grid-cols-6' : 'grid-cols-1 md:grid-cols-4'}`}>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Documents</p>
              <p className="text-2xl font-bold text-gray-900">{enhancedSummary?.totalDocuments || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <DocumentDuplicateIcon className="h-8 w-8 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Active Documents</p>
              <p className="text-2xl font-bold text-gray-900">{enhancedSummary?.activeDocuments || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <EyeIcon className="h-8 w-8 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Archived</p>
              <p className="text-2xl font-bold text-gray-900">{enhancedSummary?.archivedDocuments || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <ArrowDownTrayIcon className="h-8 w-8 text-purple-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Size</p>
              <p className="text-2xl font-bold text-gray-900">{formatFileSize(enhancedSummary?.totalSize || 0)}</p>
            </div>
          </div>
        </div>

        {showEnhancedFeatures && (
          <>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center">
                <DocumentCheckIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600">Signed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {enhancedSummary?.signedDocuments || 0}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center">
                <SparklesIcon className="h-8 w-8 text-yellow-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600">Auto-Generated</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {enhancedSummary?.autoGeneratedDocuments || 0}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
        </div>


        {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="w-full sm:w-auto">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer ${
                    selectedType ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                  aria-label="Filter by document type"
                >
                  <option value="">All Types</option>
                  {documentTypes.map((type: string) => (
                    <option key={type} value={type}>{type.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>

              <div className="w-full sm:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer ${
                    selectedCategory ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                  aria-label="Filter by document category"
                >
                  <option value="">All Categories</option>
                  {availableCategories.map((category: string) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="w-full sm:w-auto">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer ${
                    selectedStatus ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                  aria-label="Filter by document status"
                >
                  <option value="">All Statuses</option>
                  {availableStatuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              {showEnhancedFeatures && (
                <div className="w-full sm:w-auto">
                  <select
                    value={selectedWorkflowStatus}
                    onChange={(e) => setSelectedWorkflowStatus(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer ${
                      selectedWorkflowStatus ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                    aria-label="Filter by workflow status"
                  >
                    <option value="">All Workflow Status</option>
                    <option value="draft">Draft</option>
                    <option value="pending_signature">Pending Signature</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="approved">Approved</option>
                    <option value="signed">Signed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {(selectedType || selectedCategory || selectedStatus) && (
                <button 
                  onClick={() => {
                    setSelectedType('');
                    setSelectedCategory('');
                    setSelectedStatus('');
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 flex items-center"
                >
                  Clear Filters
                </button>
              )}
              {showEnhancedFeatures && (
                <button 
                  onClick={() => setShowTemplateModal(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center"
                >
                  <SparklesIcon className="h-5 w-5 mr-2" />
                  Generate
                </button>
              )}
              <button 
                onClick={openCreateModal}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Document
              </button>
            </div>
          </div>
        </div>

        {/* Sort Options */}
        <div className="p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                aria-label="Sort documents by"
              >
                <option value="createdDate">Created Date</option>
                <option value="lastUpdated">Last Updated</option>
                <option value="title">Title</option>
                <option value="documentType">Type</option>
                <option value="fileSize">File Size</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1 hover:bg-gray-200 rounded"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
            <span className="text-sm text-gray-600">
              {filteredDocuments.length} of {documentsToFilter?.length || 0} documents
            </span>
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                {showEnhancedFeatures && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Workflow
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  File Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedDocuments.length > 0 ? (
                sortedDocuments.map((document: any) => (
                  <tr key={document.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <DocumentTextIcon className="h-8 w-8 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900 flex items-center">
                            {document.title}
                            {showEnhancedFeatures && document.isAutoGenerated && (
                              <SparklesIcon className="h-4 w-4 ml-2 text-yellow-500" title="Auto-generated" />
                            )}
                            {showEnhancedFeatures && document.requiresSignature && !document.isSigned && (
                              <PencilSquareIcon className="h-4 w-4 ml-2 text-red-500" title="Needs signature" />
                            )}
                            {showEnhancedFeatures && document.isSigned && (
                              <DocumentCheckIcon className="h-4 w-4 ml-2 text-green-500" title="Signed" />
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{document.description}</div>
                          <div className="text-xs text-gray-400">
                            {document.property?.name && (
                              <span className="inline-flex items-center mr-2">
                                <BuildingOfficeIcon className="h-3 w-3 mr-1" />
                                {document.property.name}
                              </span>
                            )}
                            {document.tenant && (
                              <span className="inline-flex items-center mr-2">
                                <UserIcon className="h-3 w-3 mr-1" />
                                {document.tenant.firstName} {document.tenant.lastName}
                              </span>
                            )}
                            {document.unit && (
                              <span className="inline-flex items-center">
                                <CalendarIcon className="h-3 w-3 mr-1" />
                                Unit {document.unit.unitNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {(document.documentType || document.type)?.replace('_', ' ') || 
                         (showEnhancedFeatures && document.template?.type) || 
                         '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900">
                        {document.documentCategory || document.category || 
                         (showEnhancedFeatures && document.category?.name) || 
                         '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        document.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : document.status === 'archived'
                          ? 'bg-gray-100 text-gray-800'
                          : document.status === 'expired'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {document.status}
                      </span>
                    </td>
                    {showEnhancedFeatures && (
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            document.workflowStatus === 'draft' 
                              ? 'bg-gray-100 text-gray-800'
                              : document.workflowStatus === 'pending_signature'
                              ? 'bg-purple-100 text-purple-800'
                              : document.workflowStatus === 'pending_review'
                              ? 'bg-yellow-100 text-yellow-800'
                              : document.workflowStatus === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : document.workflowStatus === 'signed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {document.workflowStatus?.replace('_', ' ') || 'draft'}
                          </span>
                          {document.targetTenantName && (
                            <span className="text-xs text-gray-500">
                              For: {document.targetTenantName}
                            </span>
                          )}
                          {document.dueDate && (
                            <span className="text-xs text-gray-500">
                              Due: {new Date(document.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatFileSize(document.fileSize)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDate(document.createdDate)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleDownloadDocument(document)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Download Document"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => openEditModal(document)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Edit Document"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        {showEnhancedFeatures && document.requiresSignature && !document.isSigned && (
                          <button 
                            onClick={() => handleSignDocument(document)}
                            className="text-purple-600 hover:text-purple-900"
                            title="Sign Document"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                        )}
                        {/* Debug info - remove this later */}
                        {showEnhancedFeatures && (
                          <span className="text-xs text-gray-400 ml-1" title={`requiresSignature: ${document.requiresSignature}, isSigned: ${document.isSigned}`}>
                            {document.requiresSignature && !document.isSigned ? '🔴' : document.isSigned ? '✅' : '⚪'}
                          </span>
                        )}
                        {showEnhancedFeatures && (
                          <button 
                            onClick={() => handleShareDocument(document)}
                            className="text-green-600 hover:text-green-900"
                            title="Share Document"
                          >
                            <ShareIcon className="h-4 w-4" />
                          </button>
                        )}
                        {showEnhancedFeatures && (
                          <button 
                            onClick={() => handleWorkflowUpdate(document)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Manage Workflow"
                          >
                            <ClockIcon className="h-4 w-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => openDeleteModal(document)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Document"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
                  ) : (
                    <tr>
                      <td colSpan={showEnhancedFeatures ? 8 : 7} className="px-6 py-4 text-center text-gray-500">
                        No documents found
                      </td>
                    </tr>
                  )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Add New Document' :
          modalMode === 'edit' ? 'Edit Document' :
          'Delete Document'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteDocument}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete the document <strong>"{selectedDocument?.title}"</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <DocumentForm
            document={selectedDocument}
            properties={properties || []}
            units={units || []}
            tenants={finalTenants}
            maintenanceRequests={maintenanceRequests || []}
            onSubmit={modalMode === 'create' ? handleCreateDocument : handleUpdateDocument}
            isLoading={isSubmitting}
            onRef={setDocumentFormRef}
            currentUser={currentUser}
          />
        )}
      </CRUDModal>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <SparklesIcon className="h-6 w-6 mr-2 text-green-600" />
                  Generate Document from Template
                </h3>
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Select a template to generate a new document automatically. The document will be created with default values and can be customized later.
                </p>
              </div>

              <div className="grid gap-4 max-h-96 overflow-y-auto">
                {templates.map((template: any) => (
                  <div
                    key={template.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{template.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                          <span>Category: {template.category}</span>
                          <span>Type: {template.type}</span>
                          <span>Format: {template.fileFormat}</span>
                          {template.requiresSignature && (
                            <span className="text-red-600 font-medium">Requires Signature</span>
                          )}
                        </div>
                      </div>
                      <div className="ml-4 flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewTemplate(template);
                          }}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Preview
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGenerateDocument(template);
                          }}
                          disabled={isGenerating}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGenerating ? 'Generating...' : 'Generate'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {templates.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <SparklesIcon className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                  <p>No templates available</p>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 mr-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Signature Modal */}
      <SignatureModal
        isOpen={showSignatureModal}
        onClose={() => {
          setShowSignatureModal(false);
          setDocumentToSign(null);
        }}
        onSign={handleDocumentSigned}
        documentTitle={documentToSign?.title || ''}
        isLoading={isSigning}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => {
          setShowShareModal(false);
          setDocumentToShare(null);
        }}
        documentTitle={documentToShare?.title || ''}
        documentId={documentToShare?.id || ''}
        isLoading={false}
      />

      {/* Workflow Modal */}
      <WorkflowModal
        isOpen={showWorkflowModal}
        onClose={() => {
          setShowWorkflowModal(false);
          setDocumentToWorkflow(null);
        }}
        documentTitle={documentToWorkflow?.title || ''}
        currentStatus={documentToWorkflow?.workflowStatus || 'draft'}
        onStatusChange={handleWorkflowStatusChange}
        isLoading={false}
      />

      {/* Template Preview Modal */}
      {showTemplatePreview && previewTemplate && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <SparklesIcon className="h-6 w-6 mr-2 text-blue-600" />
                  Template Preview
                </h3>
                <button
                  onClick={() => {
                    setShowTemplatePreview(false);
                    setPreviewTemplate(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{previewTemplate.name}</h4>
                  <p className="text-gray-600 mt-1">{previewTemplate.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <p className="text-sm text-gray-900">{previewTemplate.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Type</label>
                    <p className="text-sm text-gray-900">{previewTemplate.type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Format</label>
                    <p className="text-sm text-gray-900">{previewTemplate.fileFormat}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Signature Required</label>
                    <p className="text-sm text-gray-900">
                      {previewTemplate.requiresSignature ? (
                        <span className="text-red-600 font-medium">Yes</span>
                      ) : (
                        <span className="text-green-600">No</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Generated Document Preview</h5>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Title:</strong> {previewTemplate.title}</p>
                    <p><strong>Description:</strong> Auto-generated {previewTemplate.name} created on {new Date().toLocaleDateString()}</p>
                    <p><strong>File:</strong> generated-{previewTemplate.name.toLowerCase().replace(' ', '-')}-{Date.now()}.pdf</p>
                    <p><strong>Size:</strong> ~150KB (estimated)</p>
                    <p><strong>Status:</strong> Draft (ready for review)</p>
                    {previewTemplate.requiresSignature && (
                      <p><strong>Signature:</strong> <span className="text-red-600">Required - will need to be signed</span></p>
                    )}
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="text-sm font-medium text-blue-900 mb-2">What happens when you generate?</h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• A new document will be created with the template data</li>
                    <li>• The document will be added to your documents list</li>
                    <li>• You can edit, sign, or share the document as needed</li>
                    <li>• The document will be saved locally and persist between sessions</li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowTemplatePreview(false);
                    setPreviewTemplate(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateFromPreview}
                  disabled={isGenerating}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="h-4 w-4 mr-2" />
                      Generate Document
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
