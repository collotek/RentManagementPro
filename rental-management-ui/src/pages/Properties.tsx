import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BuildingOfficeIcon,
  MapPinIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  HomeIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  FunnelIcon,
  AdjustmentsHorizontalIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  XMarkIcon,
  CalendarIcon,
  BuildingOffice2Icon,
  HomeModernIcon,
  BuildingStorefrontIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { propertiesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import PropertyForm, { PropertyFormRef } from '../components/PropertyForm';
import { usePermissions } from '../contexts/PermissionContext.js';
import formatCurrency from '../utils/formatCurrency';

const Properties: React.FC = () => {
  const navigate = useNavigate();
  const { canCreate, canEdit, canDelete } = usePermissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all');
  const [rentRangeFilter, setRentRangeFilter] = useState({ min: '', max: '' });
  const [occupancyFilter, setOccupancyFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState({ start: '', end: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProperties, setSelectedProperties] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const propertyFormRef = useRef<PropertyFormRef>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6); // Show 6 properties per page (2x3 grid)
  const [jumpToPage, setJumpToPage] = useState('');

  // API calls
  const [propertiesState, refreshProperties] = useApi(propertiesAPI.getAll);
  const [summaryState, refreshSummary] = useApi(propertiesAPI.getSummary);

  const { data: properties, loading: propertiesLoading, error: propertiesError } = propertiesState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;

  // Enhanced filtering and sorting logic
  const filteredAndSortedProperties = useMemo(() => {
    if (!properties) return [];

    let filtered = properties.filter((property: any) => {
      if (!property || !property.name || !property.address) {
        return false;
      }

      // Search filter
      const matchesSearch = property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (property.city && property.city.toLowerCase().includes(searchTerm.toLowerCase()));

      // Status filter
      const matchesStatus = statusFilter === 'all' || property.status === statusFilter;

      // Property type filter
      const matchesType = propertyTypeFilter === 'all' || property.propertyType === propertyTypeFilter;

      // Rent range filter
      const minRent = parseFloat(rentRangeFilter.min) || 0;
      const maxRent = parseFloat(rentRangeFilter.max) || Infinity;
      const propertyMinRent = property.minRent || 0;
      const propertyMaxRent = property.maxRent || 0;
      const matchesRentRange = (propertyMinRent >= minRent && propertyMinRent <= maxRent) ||
        (propertyMaxRent >= minRent && propertyMaxRent <= maxRent) ||
        (propertyMinRent <= minRent && propertyMaxRent >= maxRent);

      // Occupancy filter
      const occupancyRate = property.totalUnits > 0 ? Math.round((property.occupiedUnits / property.totalUnits) * 100) : 0;
      const matchesOccupancy = occupancyFilter === 'all' ||
        (occupancyFilter === 'high' && occupancyRate >= 90) ||
        (occupancyFilter === 'medium' && occupancyRate >= 70 && occupancyRate < 90) ||
        (occupancyFilter === 'low' && occupancyRate < 70);

      // Date range filter (if property has created date)
      const matchesDateRange = !dateRangeFilter.start || !dateRangeFilter.end ||
        (property.createdAt && new Date(property.createdAt) >= new Date(dateRangeFilter.start) &&
         new Date(property.createdAt) <= new Date(dateRangeFilter.end));

      return matchesSearch && matchesStatus && matchesType && matchesRentRange && matchesOccupancy && matchesDateRange;
    });

    // Sorting
    filtered.sort((a: any, b: any) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name?.toLowerCase() || '';
          bValue = b.name?.toLowerCase() || '';
          break;
        case 'value':
          aValue = a.propertyValue || 0;
          bValue = b.propertyValue || 0;
          break;
        case 'occupancy':
          aValue = a.totalUnits > 0 ? (a.occupiedUnits / a.totalUnits) * 100 : 0;
          bValue = b.totalUnits > 0 ? (b.occupiedUnits / b.totalUnits) * 100 : 0;
          break;
        case 'units':
          aValue = a.totalUnits || 0;
          bValue = b.totalUnits || 0;
          break;
        case 'rent':
          aValue = a.minRent || 0;
          bValue = b.minRent || 0;
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        default:
          aValue = a.name?.toLowerCase() || '';
          bValue = b.name?.toLowerCase() || '';
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [properties, searchTerm, statusFilter, propertyTypeFilter, rentRangeFilter, occupancyFilter, dateRangeFilter, sortBy, sortOrder]);

  // Currency formatting helper
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Calculate portfolio summary from actual properties data
  const calculatePortfolioSummary = () => {
    if (!properties || properties.length === 0) {
      return {
        totalProperties: 0,
        totalUnits: 0,
        occupiedUnits: 0,
        totalValue: 0
      };
    }

    const totalProperties = properties.length;
    const totalUnits = properties.reduce((sum: number, property: any) => sum + (property.totalUnits || 0), 0);
    const occupiedUnits = properties.reduce((sum: number, property: any) => sum + (property.occupiedUnits || 0), 0);
    const totalValue = properties.reduce((sum: number, property: any) => sum + (property.propertyValue || 0), 0);

    return {
      totalProperties,
      totalUnits,
      occupiedUnits,
      totalValue
    };
  };

  const portfolioStats = calculatePortfolioSummary();

  // Helper functions
  const getPropertyTypeIcon = (type: string) => {
    switch (type) {
      case 'apartment':
        return <BuildingOfficeIcon className="w-6 h-6" />;
      case 'house':
        return <HomeModernIcon className="w-6 h-6" />;
      case 'commercial':
        return <BuildingStorefrontIcon className="w-6 h-6" />;
      case 'townhouse':
        return <BuildingOffice2Icon className="w-6 h-6" />;
      default:
        return <BuildingOfficeIcon className="w-6 h-6" />;
    }
  };

  const getPropertyTypeColor = (type: string) => {
    switch (type) {
      case 'apartment':
        return 'bg-blue-100 text-blue-600';
      case 'house':
        return 'bg-green-100 text-green-600';
      case 'commercial':
        return 'bg-purple-100 text-purple-600';
      case 'townhouse':
        return 'bg-orange-100 text-orange-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleSelectProperty = (propertyId: number) => {
    setSelectedProperties(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProperties.length === filteredAndSortedProperties.length) {
      setSelectedProperties([]);
    } else {
      setSelectedProperties(filteredAndSortedProperties.map((p: any) => p.id));
    }
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPropertyTypeFilter('all');
    setRentRangeFilter({ min: '', max: '' });
    setOccupancyFilter('all');
    setDateRangeFilter({ start: '', end: '' });
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Portfolio summary data
  const portfolioSummary = [
    { 
      label: 'Total Properties', 
      value: portfolioStats.totalProperties.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Total Units', 
      value: portfolioStats.totalUnits.toString(), 
      color: 'text-gray-900' 
    },
    { 
      label: 'Occupied Units', 
      value: portfolioStats.occupiedUnits.toString(), 
      color: 'text-orange-600' 
    },
    { 
      label: 'Total Value', 
      value: formatAmount(portfolioStats.totalValue), 
      color: 'text-blue-600' 
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedProperty(null);
    setIsModalOpen(true);
  };

  const openEditModal = (property: any) => {
    setModalMode('edit');
    setSelectedProperty(property);
    setIsModalOpen(true);
  };

  const openDeleteModal = (property: any) => {
    setModalMode('delete');
    setSelectedProperty(property);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProperty(null);
    setIsSubmitting(false);
  };

  // CRUD operations
  const handleCreateProperty = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await propertiesAPI.create(formData);
      await refreshProperties();
      await refreshSummary();
      closeModal();
      // Show success message
      alert('Property created successfully!');
    } catch (error) {
      console.error('Error creating property:', error);
      // Show error message
      alert('Error creating property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProperty = async (formData: any) => {
    if (!selectedProperty) return;
    
    setIsSubmitting(true);
    try {
      await propertiesAPI.update(selectedProperty.id, formData);
      await refreshProperties();
      await refreshSummary();
      closeModal();
      // Show success message
      alert('Property updated successfully!');
    } catch (error) {
      console.error('Error updating property:', error);
      // Show error message
      alert('Error updating property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProperty = async () => {
    if (!selectedProperty) return;
    
    setIsSubmitting(true);
    try {
      await propertiesAPI.delete(selectedProperty.id);
      await refreshProperties();
      await refreshSummary();
      closeModal();
      // Show success message
      alert('Property deleted successfully!');
    } catch (error) {
      console.error('Error deleting property:', error);
      // Show error message
      alert('Error deleting property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (modalMode === 'create' || modalMode === 'edit') {
      // Trigger form submission using ref
      if (propertyFormRef.current) {
        propertyFormRef.current.submit();
      }
    } else if (modalMode === 'delete') {
      handleDeleteProperty();
    }
  };

  // Show loading state
  if (propertiesLoading && !properties) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading properties..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (propertiesError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={propertiesError} 
          onRetry={refreshProperties}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state
  if (!properties || properties.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No properties found</h3>
          <p className="mt-1 text-sm text-gray-600">
            {propertiesLoading ? 'Loading properties...' : 'Get started by adding your first property.'}
          </p>
        {canCreate('properties') && (
          <button
            onClick={openCreateModal}
            className="mt-4 btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Property
          </button>
        )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
        <p className="text-gray-600">Manage your real estate portfolio</p>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {portfolioSummary.map((item, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="text-center">
              <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-sm text-gray-600">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Enhanced Search and Filter Bar */}
      <div className="space-y-4">
        {/* Main Search and Action Bar */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search properties by name, address, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                showFilters 
                  ? 'bg-blue-50 border-blue-300 text-blue-700' 
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FunnelIcon className="w-4 h-4" />
              Filters
            </button>
            
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                <Squares2X2Icon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                <ListBulletIcon className="w-4 h-4" />
              </button>
            </div>
            
            {canCreate('properties') && (
              <button
                onClick={openCreateModal}
                className="btn-primary flex items-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                Add Property
              </button>
            )}
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">Advanced Filters</h3>
              <button
                onClick={clearAllFilters}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <XMarkIcon className="w-4 h-4" />
                Clear All
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="development">Development</option>
                </select>
              </div>

              {/* Property Type Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Property Type</label>
                <select
                  value={propertyTypeFilter}
                  onChange={(e) => setPropertyTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="commercial">Commercial</option>
                  <option value="townhouse">Townhouse</option>
                </select>
              </div>

              {/* Occupancy Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Occupancy Rate</label>
                <select
                  value={occupancyFilter}
                  onChange={(e) => setOccupancyFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Rates</option>
                  <option value="high">High (90%+)</option>
                  <option value="medium">Medium (70-89%)</option>
                  <option value="low">Low (&lt;70%)</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sort By</label>
                <div className="flex">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="name">Name</option>
                    <option value="value">Property Value</option>
                    <option value="occupancy">Occupancy Rate</option>
                    <option value="units">Total Units</option>
                    <option value="rent">Min Rent</option>
                    <option value="status">Status</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md hover:bg-gray-50"
                  >
                    {sortOrder === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Rent Range Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Min Rent</label>
                <input
                  type="number"
                  placeholder="0"
                  value={rentRangeFilter.min}
                  onChange={(e) => setRentRangeFilter(prev => ({ ...prev, min: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Max Rent</label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={rentRangeFilter.max}
                  onChange={(e) => setRentRangeFilter(prev => ({ ...prev, max: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {/* Bulk Actions Bar */}
        {selectedProperties.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                {selectedProperties.length} property{selectedProperties.length !== 1 ? 'ies' : ''} selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    // TODO: Implement bulk edit functionality
                    console.log('Bulk edit selected properties:', selectedProperties);
                  }}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Bulk Edit
                </button>
                <button
                  onClick={() => setSelectedProperties([])}
                  className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Properties Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedProperties.map((property: any) => {
          const occupancyRate = property.totalUnits > 0 ? Math.round((property.occupiedUnits / property.totalUnits) * 100) : 0;
          
          return (
            <div key={property.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getPropertyTypeColor(property.propertyType || 'apartment')}`}>
                      {getPropertyTypeIcon(property.propertyType || 'apartment')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-900 transition-colors">{property.name}</h3>
                        {selectedProperties.includes(property.id) && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          property.status === 'active' ? 'bg-green-100 text-green-800' :
                          property.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                          property.status === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {property.status}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          occupancyRate >= 90 ? 'bg-green-100 text-green-800' :
                          occupancyRate >= 70 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {occupancyRate}% Occupied
                        </span>
                        {property.propertyType && (
                          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 capitalize">
                            {property.propertyType}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      checked={selectedProperties.includes(property.id)}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleSelectProperty(property.id);
                      }}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('View Details (icon) clicked for property:', property.id);
                          navigate(`/app/properties/${property.id}`);
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                        title="View Details"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      {canEdit('properties') && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(property);
                          }}
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
                          title="Edit Property"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      )}
                      {canDelete('properties') && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteModal(property);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          title="Delete Property"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPinIcon className="w-4 h-4" />
                    <span className="truncate">{property.address}</span>
                  </div>
                  {property.city && (
                    <div className="text-sm text-gray-600">
                      {property.city}, {property.state} {property.zipCode}
                    </div>
                  )}
                  
                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <HomeIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Units</span>
                      </div>
                      <div className="text-lg font-bold text-gray-900">{property.totalUnits}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <UsersIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Occupied</span>
                      </div>
                      <div className="text-lg font-bold text-blue-600">{property.occupiedUnits}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <CurrencyDollarIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Min Rent</span>
                      </div>
                      <div className="text-sm font-bold text-green-600">{formatAmount(property.minRent)}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <CurrencyDollarIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Max Rent</span>
                      </div>
                      <div className="text-sm font-bold text-green-600">{formatAmount(property.maxRent)}</div>
                    </div>
                  </div>

                  {/* Occupancy Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Occupancy Rate</span>
                      <span>{occupancyRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          occupancyRate >= 90 ? 'bg-green-500' :
                          occupancyRate >= 70 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${occupancyRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Value: <span className="font-semibold">{formatAmount(property.propertyValue)}</span>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('View Details clicked for property:', property.id);
                        navigate(`/app/properties/${property.id}`);
                      }}
                      className="flex items-center gap-1 text-blue-600 text-sm font-medium group-hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded-md transition-all duration-200"
                    >
                      <span>View Details</span>
                      <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedProperties.length === filteredAndSortedProperties.length && filteredAndSortedProperties.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Units
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Occupancy
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rent Range
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAndSortedProperties.map((property: any) => {
                  const occupancyRate = property.totalUnits > 0 ? Math.round((property.occupiedUnits / property.totalUnits) * 100) : 0;
                  
                  return (
                    <tr key={property.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedProperties.includes(property.id)}
                          onChange={() => handleSelectProperty(property.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`p-2 rounded-lg ${getPropertyTypeColor(property.propertyType || 'apartment')}`}>
                            {getPropertyTypeIcon(property.propertyType || 'apartment')}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{property.name}</div>
                            <div className="text-sm text-gray-500">{property.address}</div>
                            <div className="text-sm text-gray-500">{property.city}, {property.state}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 capitalize">
                          {property.propertyType || 'Apartment'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          property.status === 'active' ? 'bg-green-100 text-green-800' :
                          property.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                          property.status === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {property.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {property.occupiedUnits || 0} / {property.totalUnits || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className={`h-2 rounded-full ${
                                occupancyRate >= 90 ? 'bg-green-500' :
                                occupancyRate >= 70 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${occupancyRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-900">{occupancyRate}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatAmount(property.minRent || 0)} - {formatAmount(property.maxRent || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatAmount(property.propertyValue || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              console.log('View Details (list) clicked for property:', property.id);
                              navigate(`/app/properties/${property.id}`);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          {canEdit('properties') && (
                            <button
                              onClick={() => openEditModal(property)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete('properties') && (
                            <button
                              onClick={() => openDeleteModal(property)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredAndSortedProperties.length === 0 && (
        <div className="text-center py-12">
          <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No properties found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Add New Property' :
          modalMode === 'edit' ? 'Edit Property' :
          'Delete Property'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeleteProperty}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete <strong>{selectedProperty?.name}</strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <PropertyForm
            ref={propertyFormRef}
            property={selectedProperty}
            onSubmit={modalMode === 'create' ? handleCreateProperty : handleUpdateProperty}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default Properties;
