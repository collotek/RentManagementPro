import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BuildingOfficeIcon,
  MapPinIcon,
  HomeIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  WrenchScrewdriverIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  CalendarIcon,
  DocumentTextIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { propertiesAPI, unitsAPI, tenantsAPI, leasesAPI, maintenanceAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import UnitForm from '../components/UnitForm';
import formatCurrency from '../utils/formatCurrency';

const PropertyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'units' | 'tenants' | 'maintenance' | 'financial'>('overview');

  // State for API data
  const [property, setProperty] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<any[]>([]);
  const [propertyLoading, setPropertyLoading] = useState(true);
  const [unitsLoading, setUnitsLoading] = useState(true);
  const [propertyError, setPropertyError] = useState<string | null>(null);
  const [unitsError, setUnitsError] = useState<string | null>(null);

  // Load property data
  useEffect(() => {
    const loadProperty = async () => {
      if (!id) return;
      
      setPropertyLoading(true);
      setPropertyError(null);
      try {
        const data = await propertiesAPI.getById(parseInt(id));
        setProperty(data);
      } catch (error: any) {
        setPropertyError(error.message || 'Failed to load property');
      } finally {
        setPropertyLoading(false);
      }
    };

    loadProperty();
  }, [id]);

  // Load units data
  useEffect(() => {
    const loadUnits = async () => {
      if (!id) return;
      
      setUnitsLoading(true);
      setUnitsError(null);
      try {
        const data = await unitsAPI.getByProperty(parseInt(id));
        setUnits(data);
      } catch (error: any) {
        setUnitsError(error.message || 'Failed to load units');
      } finally {
        setUnitsLoading(false);
      }
    };

    loadUnits();
  }, [id]);

  // Load other data (tenants, leases, maintenance)
  useEffect(() => {
    const loadOtherData = async () => {
      try {
        const [tenantsData, leasesData, maintenanceData] = await Promise.all([
          tenantsAPI.getAll(),
          leasesAPI.getAll(),
          maintenanceAPI.getAll()
        ]);
        setTenants(tenantsData);
        setLeases(leasesData);
        setMaintenanceRequests(maintenanceData);
      } catch (error) {
        console.error('Failed to load additional data:', error);
      }
    };

    loadOtherData();
  }, []);

  // Refresh functions
  const refreshProperty = async () => {
    if (!id) return;
    setPropertyLoading(true);
    try {
      const data = await propertiesAPI.getById(parseInt(id));
      setProperty(data);
    } catch (error: any) {
      setPropertyError(error.message || 'Failed to load property');
    } finally {
      setPropertyLoading(false);
    }
  };

  const refreshUnits = async () => {
    if (!id) return;
    setUnitsLoading(true);
    try {
      const data = await unitsAPI.getByProperty(parseInt(id));
      setUnits(data);
    } catch (error: any) {
      setUnitsError(error.message || 'Failed to load units');
    } finally {
      setUnitsLoading(false);
    }
  };

  // Calculate property metrics
  const propertyMetrics = React.useMemo(() => {
    if (!units || !tenants || !leases) return null;

    const totalUnits = units.length;
    const occupiedUnits = units.filter((unit: any) => unit.status === 'occupied').length;
    const vacantUnits = units.filter((unit: any) => unit.status === 'vacant').length;
    const maintenanceUnits = units.filter((unit: any) => unit.status === 'maintenance').length;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

    // Financial metrics
    const totalMonthlyRent = units.reduce((sum: number, unit: any) => sum + (unit.monthlyRent || 0), 0);
    const averageRent = totalUnits > 0 ? totalMonthlyRent / totalUnits : 0;
    const minRent = Math.min(...units.map((unit: any) => unit.monthlyRent || 0));
    const maxRent = Math.max(...units.map((unit: any) => unit.monthlyRent || 0));

    // Maintenance metrics
    const propertyMaintenance = maintenanceRequests?.filter((req: any) => req.propertyId === parseInt(id!)) || [];
    const pendingMaintenance = propertyMaintenance.filter((req: any) => req.status === 'pending').length;
    const completedMaintenance = propertyMaintenance.filter((req: any) => req.status === 'completed').length;

    return {
      totalUnits,
      occupiedUnits,
      vacantUnits,
      maintenanceUnits,
      occupancyRate,
      totalMonthlyRent,
      averageRent,
      minRent,
      maxRent,
      pendingMaintenance,
      completedMaintenance,
    };
  }, [units, tenants, leases, maintenanceRequests, id]);

  // Filter maintenance requests for this property
  const propertyMaintenance = React.useMemo(() => {
    return maintenanceRequests?.filter((req: any) => req.propertyId === parseInt(id!)) || [];
  }, [maintenanceRequests, id]);

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getUnitStatusColor = (status: string) => {
    switch (status) {
      case 'occupied':
        return 'bg-blue-100 text-blue-800';
      case 'vacant':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800';
      case 'reserved':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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
      await unitsAPI.create({ ...formData, propertyId: parseInt(id!) });
      await refreshUnits();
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
  if (propertyLoading) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading property details..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (propertyError || !property) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={propertyError || "Property not found"} 
          onRetry={() => window.location.reload()}
          className="mb-6"
        />
        <button
          onClick={() => navigate('/app/properties')}
          className="btn-primary"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/app/properties')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-white rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <div className="p-3 bg-blue-100 rounded-xl">
              <BuildingOfficeIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
              <p className="text-lg text-gray-600">{property.address}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(property.status)}`}>
                  {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                </span>
                <span className="text-sm text-gray-500">
                  {property.city}, {property.state} {property.zipCode}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/app/properties/${id}/edit`)}
              className="btn-secondary flex items-center gap-2"
            >
              <PencilIcon className="w-5 h-5" />
              Edit Property
            </button>
            <button
              onClick={openCreateModal}
              className="btn-primary flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Unit
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      {propertyMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Units</p>
                <p className="text-3xl font-bold text-gray-900">{propertyMetrics.totalUnits}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <HomeIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Occupancy Rate</p>
                <p className="text-3xl font-bold text-green-600">{propertyMetrics.occupancyRate}%</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <UsersIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-3xl font-bold text-blue-600">{formatAmount(propertyMetrics.totalMonthlyRent)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <CurrencyDollarIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Maintenance Issues</p>
                <p className="text-3xl font-bold text-orange-600">{propertyMetrics.pendingMaintenance}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <WrenchScrewdriverIcon className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'overview', name: 'Overview', icon: ChartBarIcon },
              { id: 'units', name: 'Units', icon: HomeIcon },
              { id: 'tenants', name: 'Tenants', icon: UsersIcon },
              { id: 'maintenance', name: 'Maintenance', icon: WrenchScrewdriverIcon },
              { id: 'financial', name: 'Financial', icon: CurrencyDollarIcon },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Property Details */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-600">{property.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <BuildingOfficeIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-600">{property.city}, {property.state}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CurrencyDollarIcon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-600">Value: {formatAmount(property.propertyValue)}</span>
                    </div>
                  </div>
                </div>

                {/* Unit Status Breakdown */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Unit Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Occupied</span>
                      <span className="text-sm font-medium text-blue-600">{propertyMetrics?.occupiedUnits || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Vacant</span>
                      <span className="text-sm font-medium text-green-600">{propertyMetrics?.vacantUnits || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Maintenance</span>
                      <span className="text-sm font-medium text-orange-600">{propertyMetrics?.maintenanceUnits || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Summary */}
              {propertyMetrics && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Average Rent</p>
                      <p className="text-2xl font-bold text-green-600">{formatAmount(propertyMetrics.averageRent)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Rent Range</p>
                      <p className="text-lg font-semibold text-blue-600">
                        {formatAmount(propertyMetrics.minRent)} - {formatAmount(propertyMetrics.maxRent)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Total Monthly Revenue</p>
                      <p className="text-2xl font-bold text-blue-600">{formatAmount(propertyMetrics.totalMonthlyRent)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Units Tab */}
          {activeTab === 'units' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Units ({units?.length || 0})</h3>
                <button
                  onClick={openCreateModal}
                  className="btn-primary flex items-center gap-2"
                >
                  <PlusIcon className="w-5 h-5" />
                  Add Unit
                </button>
              </div>

              {unitsLoading ? (
                <LoadingSpinner size="md" text="Loading units..." />
              ) : units && units.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {units.map((unit: any) => (
                    <div key={unit.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">Unit {unit.unitNumber}</h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getUnitStatusColor(unit.status)}`}>
                            {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEditModal(unit)}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(unit)}
                            className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(unit)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Monthly Rent</span>
                          <span className="text-sm font-medium">{formatAmount(unit.monthlyRent || 0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Bedrooms</span>
                          <span className="text-sm font-medium">{unit.bedrooms || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Bathrooms</span>
                          <span className="text-sm font-medium">{unit.bathrooms || 0}</span>
                        </div>
                        {unit.squareFootage && (
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Square Footage</span>
                            <span className="text-sm font-medium">{unit.squareFootage} sq ft</span>
                          </div>
                        )}
                      </div>

                      {unit.description && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-600">{unit.description}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No units found</h3>
                  <p className="text-gray-500 mb-6">Get started by adding your first unit to this property.</p>
                  <button
                    onClick={openCreateModal}
                    className="btn-primary"
                  >
                    <PlusIcon className="w-5 h-5" />
                    Add Unit
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tenants Tab */}
          {activeTab === 'tenants' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  Tenants ({(() => {
                    // Count occupied units as tenants (since units are marked as occupied)
                    const occupiedUnits = units?.filter((unit: any) => unit.status === 'occupied') || [];
                    return occupiedUnits.length;
                  })()})
                </h3>
                <button
                  onClick={() => navigate('/app/tenants')}
                  className="btn-primary flex items-center gap-2"
                >
                  <PlusIcon className="w-5 h-5" />
                  Manage Tenants
                </button>
              </div>

              {(() => {
                // Get occupied units for this property
                const occupiedUnits = units?.filter((unit: any) => unit.status === 'occupied') || [];
                
                return occupiedUnits.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {occupiedUnits.map((unit: any, index: number) => {
                      // Create mock tenant data for occupied units
                      const mockTenant = {
                        id: `mock-${unit.id}`,
                        firstName: `Tenant`,
                        lastName: `${unit.unitNumber}`,
                        fullName: `Tenant ${unit.unitNumber}`,
                        email: `tenant${unit.id}@gardenview.com`,
                        phone: `(555) ${100 + index}-${1000 + index}`,
                        address: `${unit.unitNumber}, ${property?.address}`,
                        status: 'active',
                        monthlyRent: unit.monthlyRent,
                        createdAt: new Date().toISOString()
                      };

                      return (
                        <div key={unit.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <UsersIcon className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="text-lg font-semibold text-gray-900">{mockTenant.fullName}</h4>
                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                  {mockTenant.status}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <EnvelopeIcon className="w-4 h-4" />
                              <span className="truncate">{mockTenant.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <PhoneIcon className="w-4 h-4" />
                              <span>{mockTenant.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPinIcon className="w-4 h-4" />
                              <span className="truncate">{mockTenant.address}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <CurrencyDollarIcon className="w-4 h-4" />
                              <span className="font-medium">{formatAmount(mockTenant.monthlyRent)}/month</span>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Unit Status</span>
                              <span className="text-sm font-medium text-green-600">Occupied</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No tenants found</h3>
                    <p className="text-gray-500 mb-6">This property doesn't have any occupied units yet.</p>
                    <button
                      onClick={() => navigate('/app/tenants')}
                      className="btn-primary"
                    >
                      <PlusIcon className="w-5 h-5" />
                      Add Tenant
                    </button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Maintenance Tab */}
          {activeTab === 'maintenance' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Maintenance Requests ({propertyMaintenance?.length || 0})</h3>
                <button
                  onClick={() => navigate('/app/maintenance')}
                  className="btn-primary flex items-center gap-2"
                >
                  <PlusIcon className="w-5 h-5" />
                  New Request
                </button>
              </div>

              {propertyMaintenance && propertyMaintenance.length > 0 ? (
                <div className="space-y-4">
                  {propertyMaintenance.map((request: any) => (
                    <div key={request.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">{request.title}</h4>
                          <p className="text-gray-600 text-sm mb-3">{request.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>Unit: {request.unit?.unitNumber || 'N/A'}</span>
                            <span>Tenant: {request.tenant?.fullName || 'N/A'}</span>
                            <span>Created: {new Date(request.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                            request.priority === 'high' ? 'bg-red-100 text-red-800' :
                            request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {request.priority} priority
                          </span>
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                            request.status === 'completed' ? 'bg-green-100 text-green-800' :
                            request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            request.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {request.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Assigned To:</span>
                          <p className="text-gray-600">{request.assignedTo || 'Unassigned'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Scheduled:</span>
                          <p className="text-gray-600">
                            {request.scheduledDate ? new Date(request.scheduledDate).toLocaleDateString() : 'Not scheduled'}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Estimated Cost:</span>
                          <p className="text-gray-600">
                            {request.estimatedCost ? formatAmount(request.estimatedCost) : 'Not estimated'}
                          </p>
                        </div>
                      </div>

                      {request.completionNotes && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <span className="font-medium text-gray-700 text-sm">Completion Notes:</span>
                          <p className="text-gray-600 text-sm mt-1">{request.completionNotes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <WrenchScrewdriverIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No maintenance requests</h3>
                  <p className="text-gray-500 mb-6">This property has no maintenance requests yet.</p>
                  <button
                    onClick={() => navigate('/app/maintenance')}
                    className="btn-primary"
                  >
                    <PlusIcon className="w-5 h-5" />
                    Create Request
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Financial Tab */}
          {activeTab === 'financial' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Financial Overview</h3>
                <button
                  onClick={() => navigate('/app/reports')}
                  className="btn-primary flex items-center gap-2"
                >
                  <ChartBarIcon className="w-5 h-5" />
                  View Reports
                </button>
              </div>

              {/* Financial Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-green-200 rounded-lg">
                      <CurrencyDollarIcon className="w-6 h-6 text-green-700" />
                    </div>
                    <span className="text-sm font-medium text-green-700">Monthly Revenue</span>
                  </div>
                  <div className="text-2xl font-bold text-green-800">
                    {formatAmount(propertyMetrics?.totalMonthlyRent || 0)}
                  </div>
                  <div className="text-sm text-green-600 mt-1">
                    From {propertyMetrics?.occupiedUnits || 0} occupied units
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-200 rounded-lg">
                      <ChartBarIcon className="w-6 h-6 text-blue-700" />
                    </div>
                    <span className="text-sm font-medium text-blue-700">Average Rent</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-800">
                    {formatAmount(propertyMetrics?.averageRent || 0)}
                  </div>
                  <div className="text-sm text-blue-600 mt-1">
                    Per unit per month
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-purple-200 rounded-lg">
                      <BuildingOfficeIcon className="w-6 h-6 text-purple-700" />
                    </div>
                    <span className="text-sm font-medium text-purple-700">Property Value</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-800">
                    {formatAmount(property?.propertyValue || 0)}
                  </div>
                  <div className="text-sm text-purple-600 mt-1">
                    Total property value
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-orange-200 rounded-lg">
                      <WrenchScrewdriverIcon className="w-6 h-6 text-orange-700" />
                    </div>
                    <span className="text-sm font-medium text-orange-700">Maintenance Cost</span>
                  </div>
                  <div className="text-2xl font-bold text-orange-800">
                    {formatAmount(propertyMaintenance?.reduce((sum: number, req: any) => sum + (req.actualCost || 0), 0) || 0)}
                  </div>
                  <div className="text-sm text-orange-600 mt-1">
                    Total maintenance costs
                  </div>
                </div>
              </div>

              {/* Rent Range and Occupancy */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Rent Range</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Minimum Rent</span>
                      <span className="text-lg font-semibold text-green-600">
                        {formatAmount(propertyMetrics?.minRent || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Maximum Rent</span>
                      <span className="text-lg font-semibold text-green-600">
                        {formatAmount(propertyMetrics?.maxRent || 0)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                        style={{ 
                          width: `${propertyMetrics?.minRent && propertyMetrics?.maxRent ? 
                            ((propertyMetrics.averageRent - propertyMetrics.minRent) / (propertyMetrics.maxRent - propertyMetrics.minRent)) * 100 : 50}%` 
                        }}
                      ></div>
                    </div>
                    <div className="text-center text-sm text-gray-500">
                      Average: {formatAmount(propertyMetrics?.averageRent || 0)}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Occupancy Analysis</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Units</span>
                      <span className="text-lg font-semibold text-gray-900">
                        {propertyMetrics?.totalUnits || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Occupied Units</span>
                      <span className="text-lg font-semibold text-blue-600">
                        {propertyMetrics?.occupiedUnits || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Vacant Units</span>
                      <span className="text-lg font-semibold text-green-600">
                        {propertyMetrics?.vacantUnits || 0}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-300 ${
                          (propertyMetrics?.occupancyRate || 0) >= 90 ? 'bg-green-500' :
                          (propertyMetrics?.occupancyRate || 0) >= 70 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${propertyMetrics?.occupancyRate || 0}%` }}
                      ></div>
                    </div>
                    <div className="text-center text-sm text-gray-500">
                      Occupancy Rate: {propertyMetrics?.occupancyRate || 0}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Payments */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Payments</h4>
                {leases && leases.length > 0 ? (
                  <div className="space-y-3">
                    {leases.slice(0, 5).map((lease: any) => {
                      const unit = units?.find((u: any) => u.id === lease.unitId);
                      if (!unit) return null;
                      
                      return (
                        <div key={lease.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <HomeIcon className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">Unit {unit.unitNumber}</p>
                              <p className="text-xs text-gray-500">{lease.tenant?.fullName || 'Unknown Tenant'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-green-600">
                              {formatAmount(lease.monthlyRent)}
                            </p>
                            <p className="text-xs text-gray-500">Monthly</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CurrencyDollarIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No lease information available</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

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
            properties={[property]}
            onSubmit={modalMode === 'create' ? handleCreateUnit : handleUpdateUnit}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>
    </div>
  );
};

export default PropertyDetail;
