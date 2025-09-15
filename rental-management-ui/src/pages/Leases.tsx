import React, { useState } from 'react';
import {
  DocumentDuplicateIcon,
  UserIcon,
  HomeIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { leasesAPI, tenantsAPI, unitsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import LeaseForm from '../components/LeaseForm';
import formatCurrency from '../utils/formatCurrency';

const Leases: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedLease, setSelectedLease] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API calls
  const [leasesState, refreshLeases] = useApi(leasesAPI.getAll);
  const [summaryState, refreshSummary] = useApi(leasesAPI.getSummary);
  const [tenantsState] = useApi(tenantsAPI.getAll);
  const [unitsState] = useApi(unitsAPI.getAll);

  const { data: leases, loading: leasesLoading, error: leasesError } = leasesState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;
  const { data: tenants, loading: tenantsLoading } = tenantsState;
  const { data: units, loading: unitsLoading } = unitsState;

  // Fallback data for when API is not available
  const fallbackLeases = [
    {
      id: 1,
      status: 'active',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      monthlyRent: 1200,
      tenant: {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@email.com'
      },
      unit: {
        unitNumber: '001',
        property: { name: 'Garden View Complex' }
      }
    },
    {
      id: 2,
      status: 'active',
      startDate: '2024-02-01',
      endDate: '2024-12-31',
      monthlyRent: 1500,
      tenant: {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@email.com'
      },
      unit: {
        unitNumber: '002',
        property: { name: 'Garden View Complex' }
      }
    },
    {
      id: 3,
      status: 'active',
      startDate: '2024-03-01',
      endDate: '2024-12-31',
      monthlyRent: 1600,
      tenant: {
        firstName: 'Mike',
        lastName: 'Davis',
        email: 'mike.davis@email.com'
      },
      unit: {
        unitNumber: '101',
        property: { name: 'Sunset Apartments' }
      }
    },
    {
      id: 4,
      status: 'active',
      startDate: '2024-04-01',
      endDate: '2024-12-31',
      monthlyRent: 1300,
      tenant: {
        firstName: 'Emily',
        lastName: 'Wilson',
        email: 'emily.wilson@email.com'
      },
      unit: {
        unitNumber: '102',
        property: { name: 'Sunset Apartments' }
      }
    },
    {
      id: 5,
      status: 'expired',
      startDate: '2023-12-01',
      endDate: '2024-11-30',
      monthlyRent: 2000,
      tenant: {
        firstName: 'David',
        lastName: 'Brown',
        email: 'david.brown@email.com'
      },
      unit: {
        unitNumber: '201',
        property: { name: 'Mountain View' }
      }
    }
  ];

  // Use API data if available and has meaningful values, otherwise use fallback data
  const hasValidLeasesData = leases && leases.length > 0;
  const displayLeases = hasValidLeasesData ? leases : fallbackLeases;

  // Filter leases based on search and status
  const filteredLeases = displayLeases?.filter((lease: any) => {
    if (!lease || !lease.tenant || !lease.unit) {
      return false;
    }

    const tenantName = `${lease.tenant.firstName} ${lease.tenant.lastName}`.toLowerCase();
    const unitInfo = `Unit ${lease.unit.unitNumber}`.toLowerCase();
    const propertyName = lease.unit.property?.name?.toLowerCase() || '';

    const matchesSearch = tenantName.includes(searchTerm.toLowerCase()) ||
      unitInfo.includes(searchTerm.toLowerCase()) ||
      propertyName.includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || lease.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'terminated':
        return 'bg-gray-100 text-gray-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate days remaining
  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Get lease status indicator
  const getLeaseStatusIndicator = (lease: any) => {
    if (lease.status === 'active') {
      const daysRemaining = getDaysRemaining(lease.endDate);
      if (daysRemaining <= 30) {
        return (
          <div className="flex items-center gap-1">
            <ExclamationTriangleIcon className="w-4 h-4 text-orange-500" />
            <span className="text-xs text-orange-600">Expires in {daysRemaining} days</span>
          </div>
        );
      }
    }
    return null;
  };

  // Calculate summary statistics from actual lease data
  const calculateSummaryStats = () => {
    const totalLeases = displayLeases.length;
    const activeLeases = displayLeases.filter((lease: any) => lease.status === 'active').length;
    const expiredLeases = displayLeases.filter((lease: any) => lease.status === 'expired').length;
    const terminatedLeases = displayLeases.filter((lease: any) => lease.status === 'terminated').length;

    return {
      totalLeases,
      activeLeases,
      expiredLeases,
      terminatedLeases
    };
  };

  const stats = calculateSummaryStats();

  // Summary statistics data
  const summaryStats = [
    { 
      label: 'Total Leases', 
      value: stats.totalLeases.toString(), 
      color: 'text-gray-900' 
    },
    { 
      label: 'Active Leases', 
      value: stats.activeLeases.toString(), 
      color: 'text-green-600' 
    },
    { 
      label: 'Expired Leases', 
      value: stats.expiredLeases.toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'Terminated Leases', 
      value: stats.terminatedLeases.toString(), 
      color: 'text-gray-600' 
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedLease(null);
    setIsModalOpen(true);
  };

  const openEditModal = (lease: any) => {
    setModalMode('edit');
    setSelectedLease(lease);
    setIsModalOpen(true);
  };

  const openDeleteModal = (lease: any) => {
    setModalMode('delete');
    setSelectedLease(lease);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedLease(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateLease = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await leasesAPI.create(formData);
      await refreshLeases();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error creating lease:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateLease = async (formData: any) => {
    if (!selectedLease) return;
    
    setIsSubmitting(true);
    try {
      await leasesAPI.update(selectedLease.id, formData);
      await refreshLeases();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error updating lease:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLease = async () => {
    if (!selectedLease) return;
    
    setIsSubmitting(true);
    try {
      await leasesAPI.delete(selectedLease.id);
      await refreshLeases();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error deleting lease:', error);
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
      handleDeleteLease();
    }
  };

  // Show loading state
  if (leasesLoading && !leases) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading leases..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (leasesError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={leasesError} 
          onRetry={refreshLeases}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state if no leases
  if (!leases || leases.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <DocumentDuplicateIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No leases found</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating your first lease.</p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Create Lease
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
        <h1 className="text-2xl font-bold text-gray-900">Leases</h1>
        <p className="text-gray-600">Manage rental agreements and tenant contracts</p>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryStats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="text-center">
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search leases..."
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
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="terminated">Terminated</option>
          <option value="pending">Pending</option>
        </select>
        <button 
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Create Lease
        </button>
      </div>

      {/* Leases Grid */}
      {filteredLeases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeases.map((lease: any) => (
            <div key={lease.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <DocumentDuplicateIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {lease.tenant.firstName} {lease.tenant.lastName}
                      </h3>
                      <div className="flex gap-2 mt-1">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(lease.status)}`}>
                          {lease.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button 
                      onClick={() => openEditModal(lease)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      title="View Details"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => openEditModal(lease)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
                      title="Edit Lease"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => openDeleteModal(lease)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                      title="Delete Lease"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Tenant Info */}
                  <div className="flex items-center gap-2 text-gray-600">
                    <UserIcon className="w-4 h-4" />
                    <span className="text-sm">{lease.tenant.email}</span>
                  </div>

                  {/* Unit Info */}
                  <div className="flex items-center gap-2 text-gray-600">
                    <HomeIcon className="w-4 h-4" />
                    <span className="text-sm">
                      Unit {lease.unit.unitNumber} - {lease.unit.property?.name}
                    </span>
                  </div>

                  {/* Lease Dates */}
                  <div className="flex items-center gap-2 text-gray-600">
                    <CalendarIcon className="w-4 h-4" />
                    <span className="text-sm">
                      {formatDate(lease.startDate)} - {formatDate(lease.endDate)}
                    </span>
                  </div>

                  {/* Financial Info */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Monthly Rent:</span>
                      <span className="ml-2 text-gray-600">{formatAmount(lease.monthlyRent || 0)}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Security Deposit:</span>
                      <span className="ml-2 text-gray-600">{formatAmount(lease.securityDeposit || 0)}</span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  {getLeaseStatusIndicator(lease)}
                </div>

                {lease.notes && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 line-clamp-2">{lease.notes}</p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Status: <span className={`font-medium ${getStatusColor(lease.status).split(' ')[1]}`}>
                        {lease.status}
                      </span>
                    </span>
                    <button 
                      onClick={() => openEditModal(lease)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <DocumentDuplicateIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No leases found</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by creating your first lease'
            }
          </p>
        </div>
      )}

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Create New Lease' :
          modalMode === 'edit' ? 'Edit Lease' :
          'Delete Lease'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteLease}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete the lease for <strong>{selectedLease?.tenant?.firstName} {selectedLease?.tenant?.lastName}</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <LeaseForm
            lease={selectedLease}
            tenants={tenants || []}
            units={units || []}
            onSubmit={modalMode === 'create' ? handleCreateLease : handleUpdateLease}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default Leases;






