import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UsersIcon,
  MapPinIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  EyeIcon,
  PencilIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  BuildingOfficeIcon,
  HomeIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { tenantsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import TenantForm from '../components/TenantForm';

const Tenants: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8); // Show 8 tenants per page (2x4 grid)
  const [jumpToPage, setJumpToPage] = useState('');

  // API calls
  const [tenantsState, refreshTenants] = useApi(tenantsAPI.getAll);
  const [summaryState, refreshSummary] = useApi(tenantsAPI.getSummary);

  const { data: tenants, loading: tenantsLoading, error: tenantsError } = tenantsState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;

  // Fallback data for when API is not available
  const fallbackSummary = {
    TotalTenants: 5,
    ActiveTenants: 4,
    InactiveTenants: 1,
    StatusBreakdown: [
      { status: 'Active', count: 4 },
      { status: 'Inactive', count: 1 }
    ]
  };

  const fallbackTenants = [
    {
      id: 1,
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '(555) 123-4567',
      status: 'Active',
      propertyId: 1,
      propertyName: 'Garden View Complex',
      unitNumber: '001',
      leaseStartDate: '2024-01-01',
      leaseEndDate: '2024-12-31'
    },
    {
      id: 2,
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@email.com',
      phone: '(555) 234-5678',
      status: 'Active',
      propertyId: 1,
      propertyName: 'Garden View Complex',
      unitNumber: '002',
      leaseStartDate: '2024-02-01',
      leaseEndDate: '2024-12-31'
    },
    {
      id: 3,
      firstName: 'Mike',
      lastName: 'Davis',
      email: 'mike.davis@email.com',
      phone: '(555) 345-6789',
      status: 'Active',
      propertyId: 2,
      propertyName: 'Sunset Apartments',
      unitNumber: '101',
      leaseStartDate: '2024-03-01',
      leaseEndDate: '2024-12-31'
    },
    {
      id: 4,
      firstName: 'Emily',
      lastName: 'Wilson',
      email: 'emily.wilson@email.com',
      phone: '(555) 456-7890',
      status: 'Active',
      propertyId: 2,
      propertyName: 'Sunset Apartments',
      unitNumber: '102',
      leaseStartDate: '2024-04-01',
      leaseEndDate: '2024-12-31'
    },
    {
      id: 5,
      firstName: 'David',
      lastName: 'Brown',
      email: 'david.brown@email.com',
      phone: '(555) 567-8901',
      status: 'Inactive',
      propertyId: 3,
      propertyName: 'Mountain View',
      unitNumber: '201',
      leaseStartDate: '2023-12-01',
      leaseEndDate: '2024-11-30'
    }
  ];


  // Debug logging - removed to prevent infinite loops
  // React.useEffect(() => {
  //   console.log('Tenants - Tenants State:', tenantsState);
  //   console.log('Tenants - Summary State:', summaryState);
  // }, [tenantsState, summaryState]);

  // Use API data if available and has meaningful values, otherwise use fallback data
  const hasValidSummaryData = summary && (
    summary.TotalTenants > 0 || 
    summary.ActiveTenants > 0 || 
    summary.InactiveTenants > 0
  );
  
  const displaySummary = hasValidSummaryData ? summary : fallbackSummary;
  // Use fallback data if API data doesn't have property information
  const hasPropertyInfo = tenants && tenants.length > 0 && tenants.some((tenant: any) => tenant.propertyName || tenant.propertyId);
  const displayTenants = (tenants && tenants.length > 0 && hasPropertyInfo) ? tenants : fallbackTenants;

  // Filter tenants based on search, status, and property
  const filteredTenants = displayTenants?.filter((tenant: any) => {
    // Add null checks for tenant properties
    if (!tenant || !tenant.firstName || !tenant.lastName || !tenant.email) {
      return false;
    }

    const fullName = `${tenant.firstName} ${tenant.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tenant.city && tenant.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tenant.propertyName && tenant.propertyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tenant.unitNumber && tenant.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || tenant.status === statusFilter;
    
    const matchesProperty = propertyFilter === 'all' || 
      (tenant.propertyId && tenant.propertyId.toString() === propertyFilter);
    
    return matchesSearch && matchesStatus && matchesProperty;
  }) || [];

  // Get tenant initials
  const getInitials = (firstName: string, lastName: string) => {
    if (!firstName || !lastName) return '?';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-orange-100 text-orange-800';
    }
  };

  // Pagination logic
  const totalPages = Math.ceil((filteredTenants.length || 0) / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTenants = filteredTenants.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, propertyFilter, itemsPerPage]);

  // Handle jump to page
  const handleJumpToPage = () => {
    const page = parseInt(jumpToPage);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setJumpToPage('');
    }
  };

  // Summary statistics data

  const summaryStats = [
    { 
      label: 'Total Tenants', 
      value: displaySummary.TotalTenants?.toString() || '0', 
      color: 'text-gray-900' 
    },
    { 
      label: 'Active Tenants', 
      value: displaySummary.ActiveTenants?.toString() || '0', 
      color: 'text-green-600' 
    },
    { 
      label: 'Inactive Tenants', 
      value: displaySummary.InactiveTenants?.toString() || '0', 
      color: 'text-orange-600' 
    },
    { 
      label: 'Total Properties', 
      value: displaySummary.StatusBreakdown?.length?.toString() || '0', 
      color: 'text-blue-600' 
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedTenant(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tenant: any) => {
    setModalMode('edit');
    setSelectedTenant(tenant);
    setIsModalOpen(true);
  };

  const openDeleteModal = (tenant: any) => {
    setModalMode('delete');
    setSelectedTenant(tenant);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTenant(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateTenant = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await tenantsAPI.create(formData);
      await refreshTenants();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error creating tenant:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTenant = async (formData: any) => {
    if (!selectedTenant) return;
    
    setIsSubmitting(true);
    try {
      await tenantsAPI.update(selectedTenant.id, formData);
      await refreshTenants();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error updating tenant:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTenant = async () => {
    if (!selectedTenant) return;
    
    setIsSubmitting(true);
    try {
      await tenantsAPI.delete(selectedTenant.id);
      await refreshTenants();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error deleting tenant:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (modalMode === 'create') {
      // The form will handle validation and submission
      return;
    } else if (modalMode === 'edit') {
      // The form will handle validation and submission
      return;
    } else if (modalMode === 'delete') {
      handleDeleteTenant();
    }
  };

  // Show loading state
  if (tenantsLoading && !tenants) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading tenants..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (tenantsError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={tenantsError} 
          onRetry={refreshTenants}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state if no tenants
  if (!tenants || tenants.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No tenants found</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding your first tenant.</p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Add Tenant
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tenants</h1>
        <p className="text-gray-600">Manage tenant information and relationships</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search tenants, properties, or units..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Properties</option>
          {displayTenants && Array.from(new Set(displayTenants.map((tenant: any) => tenant.propertyId).filter(Boolean))).map((propertyId: any) => {
            const tenant = displayTenants.find((t: any) => t.propertyId === propertyId);
            return (
              <option key={propertyId} value={propertyId.toString()}>
                {tenant?.propertyName || `Property ${propertyId}`}
              </option>
            );
          })}
        </select>
        <button 
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Add Tenant
        </button>
      </div>

      {/* Tenant Cards Grid */}
      {currentTenants.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {currentTenants.map((tenant: any) => (
            <div key={tenant.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-lg">
                      {getInitials(tenant.firstName, tenant.lastName)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {tenant.firstName} {tenant.lastName}
                    </h3>
                    <div className="flex items-center gap-1 text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span className="text-sm">
                        {tenant.city && tenant.city}
                        {tenant.state && `, ${tenant.state}`}
                      </span>
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(tenant.status)}`}>
                  {tenant.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <EnvelopeIcon className="w-4 h-4" />
                  <span className="text-sm">{tenant.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <PhoneIcon className="w-4 h-4" />
                  <span className="text-sm">{tenant.phone}</span>
                </div>
                {tenant.dateOfBirth && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <CalendarIcon className="w-4 h-4" />
                    <span className="text-sm">
                      DOB: {new Date(tenant.dateOfBirth).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                {/* Property and Unit Information - Integrated into main details */}
                {tenant.propertyName && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <BuildingOfficeIcon className="w-4 h-4" />
                    <span className="text-sm">
                      Property: 
                      <button
                        onClick={() => navigate(`/app/properties/${tenant.propertyId}`)}
                        className="ml-1 text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {tenant.propertyName}
                      </button>
                    </span>
                  </div>
                )}
                {tenant.unitNumber && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <HomeIcon className="w-4 h-4" />
                    <span className="text-sm">Unit: {tenant.unitNumber}</span>
                  </div>
                )}
                {(tenant.leaseStartDate || tenant.leaseEndDate) && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <DocumentTextIcon className="w-4 h-4" />
                    <span className="text-sm">
                      Lease: {tenant.leaseStartDate && new Date(tenant.leaseStartDate).toLocaleDateString()}
                      {tenant.leaseEndDate && ` - ${new Date(tenant.leaseEndDate).toLocaleDateString()}`}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Emergency Contact</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {tenant.emergencyContactName || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className={`font-semibold ${
                    tenant.status === 'active' ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {tenant.status}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button 
                  onClick={() => openEditModal(tenant)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all duration-200"
                  title="View Details"
                >
                  <EyeIcon className="w-4 h-4" />
                  View
                </button>
                <button 
                  onClick={() => openEditModal(tenant)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-all duration-200"
                  title="Edit Tenant"
                >
                  <PencilIcon className="w-4 h-4" />
                  Edit
                </button>
                <button 
                  onClick={() => openDeleteModal(tenant)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all duration-200"
                  title="Delete Tenant"
                >
                  <DocumentTextIcon className="w-4 h-4" />
                  Delete
                </button>
              </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tenants found</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by adding your first tenant'
            }
          </p>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Mobile pagination */}
              <div className="flex flex-1 justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              
              {/* Desktop pagination */}
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(endIndex, filteredTenants.length)}</span> of{' '}
                    <span className="font-medium">{filteredTenants.length}</span> results
                  </p>
                  
                  {/* Jump to page */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">Go to:</span>
                    <input
                      type="number"
                      min="1"
                      max={totalPages}
                      value={jumpToPage}
                      onChange={(e) => setJumpToPage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleJumpToPage()}
                      className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Page"
                    />
                    <button
                      onClick={handleJumpToPage}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      Go
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                      if (pageNum > totalPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                            pageNum === currentPage
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Summary Statistics */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Summary Statistics</h2>
          {summaryLoading && <LoadingSpinner size="sm" />}
        </div>
        
        {summaryError ? (
          <ErrorMessage 
            message={summaryError} 
            onRetry={refreshSummary}
            className="mb-4"
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {summaryStats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Add New Tenant' :
          modalMode === 'edit' ? 'Edit Tenant' :
          'Delete Tenant'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteTenant}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete <strong>{selectedTenant?.firstName} {selectedTenant?.lastName}</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <TenantForm
            tenant={selectedTenant}
            onSubmit={modalMode === 'create' ? handleCreateTenant : handleUpdateTenant}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default Tenants;
