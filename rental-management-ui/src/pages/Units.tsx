import React, { useState } from 'react';
import {
  HomeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { unitsAPI, propertiesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import UnitForm from '../components/UnitForm';
import formatCurrency from '../utils/formatCurrency';

const Units: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12); // Show 12 units per page (3x4 grid)
  const [jumpToPage, setJumpToPage] = useState('');

  // API calls
  const [unitsState, refreshUnits] = useApi(unitsAPI.getAll);
  const [summaryState, refreshSummary] = useApi(unitsAPI.getSummary);
  const [propertiesState] = useApi(propertiesAPI.getAll);

  const { data: units, loading: unitsLoading, error: unitsError } = unitsState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;
  const { data: properties, loading: propertiesLoading } = propertiesState;

  // Fallback data for when API is not available
  const fallbackUnits = [
    {
      id: 1,
      unitNumber: '001',
      description: '1 Bedroom Apartment',
      status: 'occupied',
      rentAmount: 1200,
      propertyId: 1,
      property: { name: 'Garden View Complex' }
    },
    {
      id: 2,
      unitNumber: '002',
      description: '2 Bedroom Apartment',
      status: 'occupied',
      rentAmount: 1500,
      propertyId: 1,
      property: { name: 'Garden View Complex' }
    },
    {
      id: 3,
      unitNumber: '003',
      description: '1 Bedroom Apartment',
      status: 'vacant',
      rentAmount: 1200,
      propertyId: 1,
      property: { name: 'Garden View Complex' }
    },
    {
      id: 4,
      unitNumber: '101',
      description: '2 Bedroom Apartment',
      status: 'occupied',
      rentAmount: 1600,
      propertyId: 2,
      property: { name: 'Sunset Apartments' }
    },
    {
      id: 5,
      unitNumber: '102',
      description: '1 Bedroom Apartment',
      status: 'occupied',
      rentAmount: 1300,
      propertyId: 2,
      property: { name: 'Sunset Apartments' }
    },
    {
      id: 6,
      unitNumber: '201',
      description: '3 Bedroom Apartment',
      status: 'maintenance',
      rentAmount: 2000,
      propertyId: 3,
      property: { name: 'Mountain View' }
    }
  ];

  // Use API data if available and has meaningful values, otherwise use fallback data
  const hasValidUnitsData = units && units.length > 0;
  const displayUnits = hasValidUnitsData ? units : fallbackUnits;

  // Filter units based on search and status (type property removed from Unit model)
  const filteredUnits = displayUnits?.filter((unit: any) => {
    if (!unit || !unit.unitNumber) {
      return false;
    }

    const matchesSearch = unit.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (unit.description && unit.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (unit.property?.name && unit.property.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || unit.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vacant':
        return 'bg-green-100 text-green-800';
      case 'occupied':
        return 'bg-blue-100 text-blue-800';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800';
      case 'reserved':
        return 'bg-purple-100 text-purple-800';
      case 'renovation':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Pagination logic
  const totalPages = Math.ceil((filteredUnits.length || 0) / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUnits = filteredUnits.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  // Handle jump to page
  const handleJumpToPage = () => {
    const page = parseInt(jumpToPage);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setJumpToPage('');
    }
  };

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 7;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (currentPage > 4) {
        pages.push('...');
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) {
          pages.push(i);
        }
      }
      
      if (currentPage < totalPages - 3) {
        pages.push('...');
      }
      
      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  // Compute summary statistics from actual units data
  const totalUnits = displayUnits?.length || 0;
  const occupiedUnits = displayUnits?.filter((unit: any) => unit.status === 'occupied').length || 0;
  const vacantUnits = displayUnits?.filter((unit: any) => unit.status === 'vacant').length || 0;
  const maintenanceUnits = displayUnits?.filter((unit: any) => unit.status === 'maintenance').length || 0;
  const reservedUnits = displayUnits?.filter((unit: any) => unit.status === 'reserved').length || 0;
  const renovationUnits = displayUnits?.filter((unit: any) => unit.status === 'renovation').length || 0;

  // Calculate occupancy rate
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  const summaryStats = [
    { 
      label: 'Total Units', 
      value: totalUnits.toString(), 
      color: 'text-gray-900' 
    },
    { 
      label: 'Occupied Units', 
      value: occupiedUnits.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Vacant Units', 
      value: vacantUnits.toString(), 
      color: 'text-green-600' 
    },
    { 
      label: 'Occupancy Rate', 
      value: `${occupancyRate}%`, 
      color: 'text-indigo-600' 
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedUnit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (unit: any) => {
    setModalMode('edit');
    setSelectedUnit(unit);
    setIsModalOpen(true);
  };

  const openDeleteModal = (unit: any) => {
    setModalMode('delete');
    setSelectedUnit(unit);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUnit(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateUnit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await unitsAPI.create(formData);
      await refreshUnits();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error creating unit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUnit = async (formData: any) => {
    if (!selectedUnit) return;
    
    setIsSubmitting(true);
    try {
      await unitsAPI.update(selectedUnit.id, formData);
      await refreshUnits();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error updating unit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUnit = async () => {
    if (!selectedUnit) return;
    
    setIsSubmitting(true);
    try {
      await unitsAPI.delete(selectedUnit.id);
      await refreshUnits();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error deleting unit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (modalMode === 'create') {
      return;
    } else if (modalMode === 'edit') {
      return;
    } else if (modalMode === 'delete') {
      handleDeleteUnit();
    }
  };

  // Show loading state
  if (unitsLoading && !units) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading units..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (unitsError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={unitsError} 
          onRetry={refreshUnits}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state if no units
  if (!units || units.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <HomeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No units found</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding your first unit.</p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Add Unit
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-blue-100 rounded-xl">
            <HomeIcon className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Units Management</h1>
            <p className="text-lg text-gray-600">Manage rental units across all properties with ease</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-blue-700">
          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
          <span>Real-time data • Advanced filtering • Professional dashboard</span>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryStats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="text-center">
              <p className={`text-4xl font-bold ${stat.color} mb-2`}>{stat.value}</p>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
      
      {/* Additional Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-200 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">🏠</span>
            </div>
            <p className="text-3xl font-bold text-purple-700 mb-1">{reservedUnits}</p>
            <p className="text-sm font-medium text-purple-600 uppercase tracking-wide">Reserved Units</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div className="text-center">
            <div className="w-12 h-12 bg-yellow-200 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">🔨</span>
            </div>
            <p className="text-3xl font-bold text-yellow-700 mb-1">{renovationUnits}</p>
            <p className="text-sm font-medium text-yellow-600 uppercase tracking-wide">Renovation Units</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-200 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">🔧</span>
            </div>
            <p className="text-3xl font-bold text-orange-700 mb-1">{maintenanceUnits}</p>
            <p className="text-sm font-medium text-orange-600 uppercase tracking-wide">Maintenance Units</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-200 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">📊</span>
            </div>
            <p className="text-3xl font-bold text-blue-700 mb-1">{filteredUnits.length}</p>
            <p className="text-sm font-medium text-blue-600 uppercase tracking-wide">Filtered Results</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search units by number, description, or property..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
          </div>
          
          {/* Filters Row */}
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            {/* Status Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 min-w-[140px]"
              >
                <option value="all">All Statuses</option>
                <option value="vacant">Vacant</option>
                <option value="occupied">Occupied</option>
                <option value="maintenance">Maintenance</option>
                <option value="reserved">Reserved</option>
                <option value="renovation">Renovation</option>
              </select>
            </div>
            
            {/* Items per page selector */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">Items per page</label>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 min-w-[140px]"
              >
                <option value={6}>6 per page</option>
                <option value={12}>12 per page</option>
                <option value={24}>24 per page</option>
                <option value={48}>48 per page</option>
              </select>
            </div>
          </div>
          
          {/* Add Unit Button */}
          <button 
            onClick={openCreateModal}
            className="w-full lg:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Add Unit
          </button>
        </div>
      </div>
      
      {/* Results Info */}
      {filteredUnits.length > 0 ? (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MagnifyingGlassIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-sm text-blue-900">
                Showing <span className="font-semibold">{startIndex + 1}</span> to{' '}
                <span className="font-semibold">{Math.min(endIndex, filteredUnits.length)}</span> of{' '}
                <span className="font-semibold">{filteredUnits.length}</span> units
                <span className="ml-2 text-blue-700">
                  (Page {currentPage} of {totalPages})
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg border border-blue-200">
              <span className="text-xs font-medium text-blue-700">{itemsPerPage}</span>
              <span className="text-xs text-blue-600">per page</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <MagnifyingGlassIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="text-sm text-yellow-800">
              No units match your current filters. Try adjusting your search criteria.
            </div>
          </div>
        </div>
      )}

      {/* Units Grid */}
      {currentUnits.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentUnits.map((unit: any) => (
              <div key={unit.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
                <div className="p-6">
                  {/* Header with Unit Number and Status */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-300">
                        <HomeIcon className="w-7 h-7 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-900 transition-colors">
                          Unit {unit.unitNumber}
                        </h3>
                        <div className="flex gap-2 mt-2">
                          <span className={`px-3 py-1.5 text-sm font-medium rounded-full ${getStatusColor(unit.status)} shadow-sm`}>
                            {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button 
                        onClick={() => openEditModal(unit)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                        title="View Details"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => openEditModal(unit)}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
                        title="Edit Unit"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => openDeleteModal(unit)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                        title="Delete Unit"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Property Information */}
                  <div className="space-y-4 mb-6">
                    {unit.property && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <BuildingOfficeIcon className="w-5 h-5 text-gray-500" />
                        <div>
                          <span className="text-sm font-medium text-gray-700">{unit.property.name}</span>
                        </div>
                      </div>
                    )}
                    {unit.property?.address && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <MapPinIcon className="w-5 h-5 text-gray-500" />
                        <span className="text-sm text-gray-600">{unit.property.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Unit Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
                      <div className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1">Monthly Rent</div>
                      <div className="text-lg font-bold text-green-800">{formatAmount(unit.monthlyRent || 0)}</div>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                      <div className="text-xs font-medium text-purple-700 uppercase tracking-wide mb-1">Security Deposit</div>
                      <div className="text-lg font-bold text-purple-800">{formatAmount(unit.securityDeposit || 0)}</div>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                      <div className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-1">Bedrooms</div>
                      <div className="text-lg font-bold text-blue-800">{unit.bedrooms || 0}</div>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
                      <div className="text-xs font-medium text-orange-700 uppercase tracking-wide mb-1">Bathrooms</div>
                      <div className="text-lg font-bold text-orange-800">{unit.bathrooms || 0}</div>
                    </div>
                    {unit.squareFootage && (
                      <div className="col-span-2 p-3 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl border border-indigo-200">
                        <div className="text-xs font-medium text-indigo-700 uppercase tracking-wide mb-1">Square Footage</div>
                        <div className="text-lg font-bold text-indigo-800">{unit.squareFootage} sq ft</div>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {unit.description && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Description</div>
                      <p className="text-sm text-gray-700 leading-relaxed">{unit.description}</p>
                    </div>
                  )}

                  {/* Footer with Status and Action */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 uppercase tracking-wide">Status:</span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(unit.status)}`}>
                          {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
                        </span>
                      </div>
                      <button 
                        onClick={() => openEditModal(unit)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:bg-blue-50 px-3 py-1 rounded-lg transition-all duration-200"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Pagination Controls - Always Visible */}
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
                  <span className="font-medium">{Math.min(endIndex, filteredUnits.length)}</span> of{' '}
                  <span className="font-medium">{filteredUnits.length}</span> results
                </p>
                
                {/* Jump to page - only show if multiple pages */}
                {totalPages > 1 && (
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
                )}
              </div>
              
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                  {/* First page button */}
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="First page"
                  >
                    <span className="sr-only">First page</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M15.707 15.707a1 1 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                    </svg>
                  </button>
                  
                  {/* Previous page button */}
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                    </svg>
                  </button>
                  
                  {/* Page numbers with ellipsis */}
                  {getPageNumbers().map((page, index) => (
                    <button
                      key={index}
                      onClick={() => typeof page === 'number' && setCurrentPage(page)}
                      disabled={page === '...'}
                      className={`relative inline-flex items-center px-3 py-2 text-sm font-semibold ${
                        page === currentPage
                          ? 'z-10 bg-blue-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                          : page === '...'
                          ? 'text-gray-400 cursor-default'
                          : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  
                  {/* Next page button */}
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                    </svg>
                  </button>
                  
                  {/* Last page button */}
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Last page"
                  >
                    <span className="sr-only">Last page</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
        </>
      ) : (
        <div className="text-center py-12">
          <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No units found</h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all'       
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by adding your first unit'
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
          modalMode === 'create' ? 'Add New Unit' :
          modalMode === 'edit' ? 'Edit Unit' :
          'Delete Unit'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteUnit}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete <strong>Unit {selectedUnit?.unitNumber}</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <UnitForm
            unit={selectedUnit}
            properties={properties || []}
            onSubmit={modalMode === 'create' ? handleCreateUnit : handleUpdateUnit}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default Units;
