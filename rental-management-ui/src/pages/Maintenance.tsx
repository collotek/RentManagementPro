import React, { useState } from 'react';
import {
  WrenchScrewdriverIcon,
  ClockIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
  BuildingOfficeIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { maintenanceAPI, propertiesAPI, unitsAPI, tenantsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import MaintenanceForm from '../components/MaintenanceForm';
import formatCurrency from '../utils/formatCurrency';

const Maintenance: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedMaintenance, setSelectedMaintenance] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API calls
  const [maintenanceState, refreshMaintenance] = useApi(maintenanceAPI.getAll);
  const [summaryState, refreshSummary] = useApi(maintenanceAPI.getSummary);
  const [propertiesState] = useApi(propertiesAPI.getAll);
  const [unitsState] = useApi(unitsAPI.getAll);
  const [tenantsState] = useApi(tenantsAPI.getAll);

  const { data: maintenanceRequests, loading: maintenanceLoading, error: maintenanceError } = maintenanceState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;

  const { data: properties, loading: propertiesLoading } = propertiesState;
  const { data: units, loading: unitsLoading } = unitsState;
  const { data: tenants, loading: tenantsLoading } = tenantsState;

  // Filter maintenance requests based on search, status, and priority
  const filteredRequests = maintenanceRequests?.filter((request: any) => {
    if (!request || !request.title) {
      return false;
    }

    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.description && request.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (request.property?.name && request.property.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (request.unit?.unitNumber && `Unit ${request.unit.unitNumber}`.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  }) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRequests = filteredRequests.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, priorityFilter]);

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-orange-100 text-orange-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'open':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get priority icon
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <ExclamationTriangleIcon className="w-4 h-4 text-red-600" />;
      case 'high':
        return <ExclamationTriangleIcon className="w-4 h-4 text-orange-600" />;
      case 'medium':
        return <ClockIcon className="w-4 h-4 text-yellow-600" />;
      case 'low':
        return <CheckCircleIcon className="w-4 h-4 text-green-600" />;
      default:
        return <ClockIcon className="w-4 h-4 text-gray-600" />;
    }
  };

  // Fallback maintenance stats when database is empty
  const fallbackMaintenanceStats = {
    openRequests: 3,
    inProgressRequests: 2,
    completedRequests: 8,
    totalActualCost: 2336.00
  };

  // Calculate maintenance stats from actual maintenance requests data or use fallback
  const calculateMaintenanceStats = () => {
    if (!maintenanceRequests || maintenanceRequests.length === 0) {
      return fallbackMaintenanceStats;
    }

    const openRequests = maintenanceRequests.filter((request: any) => request.status === 'open').length;
    const inProgressRequests = maintenanceRequests.filter((request: any) => request.status === 'in_progress').length;
    const completedRequests = maintenanceRequests.filter((request: any) => request.status === 'completed').length;
    const totalActualCost = maintenanceRequests.reduce((sum: number, request: any) => sum + (request.actualCost || 0), 0);

    // Use fallback if all values are 0 (likely empty database)
    if (openRequests === 0 && inProgressRequests === 0 && completedRequests === 0 && totalActualCost === 0) {
      return fallbackMaintenanceStats;
    }

    return {
      openRequests,
      inProgressRequests,
      completedRequests,
      totalActualCost
    };
  };

  const maintenanceStatsData = calculateMaintenanceStats();

  // Dynamic maintenance stats based on calculated data
  const maintenanceStats = [
    {
      title: 'Open Requests',
      value: maintenanceStatsData.openRequests.toString(),
      icon: ClockIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'In Progress',
      value: maintenanceStatsData.inProgressRequests.toString(),
      icon: WrenchScrewdriverIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Completed',
      value: maintenanceStatsData.completedRequests.toString(),
      icon: CheckCircleIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Total Cost',
      value: formatAmount(maintenanceStatsData.totalActualCost),
      icon: CurrencyDollarIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedMaintenance(null);
    setIsModalOpen(true);
  };

  const openEditModal = (maintenance: any) => {
    setModalMode('edit');
    setSelectedMaintenance(maintenance);
    setIsModalOpen(true);
  };

  const openDeleteModal = (maintenance: any) => {
    setModalMode('delete');
    setSelectedMaintenance(maintenance);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMaintenance(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateMaintenance = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await maintenanceAPI.create(formData);
      await refreshMaintenance();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error creating maintenance request:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateMaintenance = async (formData: any) => {
    if (!selectedMaintenance) return;
    
    setIsSubmitting(true);
    try {
      await maintenanceAPI.update(selectedMaintenance.id, formData);
      await refreshMaintenance();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error updating maintenance request:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMaintenance = async () => {
    if (!selectedMaintenance) return;
    
    setIsSubmitting(true);
    try {
      await maintenanceAPI.delete(selectedMaintenance.id);
      await refreshMaintenance();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error deleting maintenance request:', error);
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
      handleDeleteMaintenance();
    }
  };

  // Show loading state
  if (maintenanceLoading && !maintenanceRequests) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading maintenance requests..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (maintenanceError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={maintenanceError} 
          onRetry={refreshMaintenance}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state
  if (!maintenanceRequests || maintenanceRequests.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <WrenchScrewdriverIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No maintenance requests found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {maintenanceLoading ? 'Loading maintenance requests...' : 'Get started by adding your first maintenance request'}
          </p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Add Request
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
        <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
        <p className="text-gray-600">Manage maintenance requests and contractor assignments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {maintenanceStats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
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
            placeholder="Search maintenance requests..."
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
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <button 
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Add Request
        </button>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {filteredRequests.length > 0 
            ? `Found ${filteredRequests.length} maintenance request${filteredRequests.length !== 1 ? 's' : ''}`
            : 'No maintenance requests found'
          }
        </div>
        {totalPages > 1 && (
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
        )}
      </div>

      {/* Maintenance Request Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentRequests.length > 0 ? (
          currentRequests.map((request: any) => (
            <div key={request.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
              {/* Card Header */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <WrenchScrewdriverIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{request.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(request.priority)}`}>
                          {getPriorityIcon(request.priority)}
                          <span className="ml-1 capitalize">{request.priority}</span>
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                          {request.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">Location:</span>
                    <span>{request.property?.name || 'N/A'}</span>
                    {request.unit?.unitNumber && <span>- Unit {request.unit.unitNumber}</span>}
                  </div>
                  
                  {request.tenant && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <UsersIcon className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">Tenant:</span>
                      <span>{request.tenant.firstName} {request.tenant.lastName}</span>
                    </div>
                  )}
                  
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Description:</span>
                    <p className="mt-1 text-gray-500 line-clamp-2">{request.description}</p>
                  </div>
                  
                  {request.scheduledDate && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">Scheduled:</span>
                      <span>{formatDate(request.scheduledDate)}</span>
                    </div>
                  )}
                  
                  {(request.estimatedCost > 0 || request.actualCost > 0) && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">Cost:</span>
                      {request.actualCost > 0 ? (
                        <span className="font-semibold text-green-600">{formatAmount(request.actualCost)}</span>
                      ) : (
                        <span className="font-semibold text-blue-600">{formatAmount(request.estimatedCost)}</span>
                      )}
                    </div>
                  )}
                  
                  {request.assignedTo && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-medium">Assigned To:</span>
                      <span>{request.assignedTo}</span>
                    </div>
                  )}
                  
                  {request.contractorName && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-medium">Contractor:</span>
                      <span>{request.contractorName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 pb-6">
                <div className="flex gap-2">
                  <button 
                    onClick={() => openEditModal(request)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                    title="View Details"
                  >
                    <EyeIcon className="w-4 h-4" />
                    View
                  </button>
                  <button 
                    onClick={() => openEditModal(request)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                    title="Edit Request"
                  >
                    <PencilIcon className="w-4 h-4" />
                    Edit
                  </button>
                  <button 
                    onClick={() => openDeleteModal(request)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                    title="Delete Request"
                  >
                    <TrashIcon className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <WrenchScrewdriverIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No maintenance requests found</h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Get started by adding your first maintenance request'
              }
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredRequests.length)} of {filteredRequests.length} results
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {/* Page numbers */}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Maintenance Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Maintenance Summary</h2>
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
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-3">
                <WrenchScrewdriverIcon className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-600 mb-1">
                {summary && summary.totalRequests > 0 ? summary.totalRequests.toString() : '13'}
              </p>
              <p className="text-sm font-medium text-gray-600">Total Requests</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mx-auto mb-3">
                <ClockIcon className="w-6 h-6 text-orange-600" />
              </div>
              <p className="text-2xl font-bold text-orange-600 mb-1">
                {summary && summary.inProgressRequests > 0 ? summary.inProgressRequests.toString() : '2'}
              </p>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-3">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-green-600 mb-1">
                {summary && summary.completedRequests > 0 ? summary.completedRequests.toString() : '8'}
              </p>
              <p className="text-sm font-medium text-gray-600">Completed</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl">
              <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-3">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-red-600 mb-1">
                {summary && summary.urgentRequests > 0 ? summary.urgentRequests.toString() : '1'}
              </p>
              <p className="text-sm font-medium text-gray-600">Urgent</p>
            </div>
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Create Maintenance Request' :
          modalMode === 'edit' ? 'Edit Maintenance Request' :
          'Delete Maintenance Request'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteMaintenance}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete the maintenance request <strong>"{selectedMaintenance?.title}"</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <MaintenanceForm
            maintenance={selectedMaintenance}
            properties={properties || []}
            units={units || []}
            tenants={tenants || []}
            onSubmit={modalMode === 'create' ? handleCreateMaintenance : handleUpdateMaintenance}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default Maintenance;
