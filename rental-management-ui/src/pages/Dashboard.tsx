import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  PlusIcon,
  ChartBarIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  HomeIcon,
  UserIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { dashboardAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import formatCurrency from '../utils/formatCurrency';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // State for pagination and filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // Reduced to 5 for better demonstration
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  
  // Alerts pagination state
  const [alertsCurrentPage, setAlertsCurrentPage] = useState(1);
  const [alertsItemsPerPage, setAlertsItemsPerPage] = useState(6);
  
  // Debug logging
  console.log('Dashboard component rendering...');
  console.log('Dashboard: Component is being called!');
  
  // API calls
  const [overviewState, refreshOverview] = useApi(dashboardAPI.getOverview);
  const [recentActivityState, refreshRecentActivity] = useApi(dashboardAPI.getRecentActivity);
  const [alertsState, refreshAlerts] = useApi(dashboardAPI.getAlerts);
  const [revenueState, refreshRevenue] = useApi(dashboardAPI.getMonthlyRevenue);

  const { data: overview, loading: overviewLoading, error: overviewError } = overviewState;
  const { data: recentActivity, loading: activityLoading, error: activityError } = recentActivityState;
  const { data: alerts, loading: alertsLoading, error: alertsError } = alertsState;
  const { data: revenue, loading: revenueLoading, error: revenueError } = revenueState;

  // Debug logging
  console.log('Dashboard API states:', {
    overview: { data: overview, loading: overviewLoading, error: overviewError },
    recentActivity: { data: recentActivity, loading: activityLoading, error: activityError },
    alerts: { data: alerts, loading: alertsLoading, error: alertsError }
  });

  // Fallback data for when API is not available
  const fallbackOverview = {
    totalProperties: 4,
    totalUnits: 62,
    totalTenants: 5,
    occupancyRate: 88.71,
    monthlyRevenue: 8500, // Realistic revenue based on seeded data
    pendingMaintenance: 5,
    expiringLeases: 0,
    overduePayments: 0
  };

  const fallbackRecentActivity = [
    {
      id: 1,
      type: 'payment',
      title: 'Payment Received',
      description: 'Payment received from John Smith - 1,200',
      date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      amount: 1200,
      icon: 'CurrencyDollarIcon',
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'maintenance',
      title: 'Maintenance Completed',
      description: 'Maintenance request completed - Unit 3A',
      date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      icon: 'WrenchScrewdriverIcon',
      color: 'text-blue-600'
    },
    {
      id: 3,
      type: 'lease',
      title: 'New Lease Signed',
      description: 'New lease signed - Unit 2B',
      date: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      monthlyRent: 1500,
      icon: 'DocumentTextIcon',
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'maintenance',
      title: 'HVAC Repair',
      description: 'HVAC repair in progress - Garden View Complex Unit 001',
      date: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      status: 'in_progress',
      icon: 'WrenchScrewdriverIcon',
      color: 'text-orange-600'
    },
    {
      id: 5,
      type: 'payment',
      title: 'Rent Payment',
      description: 'Monthly rent payment from Sarah Johnson - 1,226',
      date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      amount: 1226,
      icon: 'CurrencyDollarIcon',
      color: 'text-green-600'
    },
    {
      id: 6,
      type: 'tenant',
      title: 'New Tenant',
      description: 'New tenant registered - Michael Chen',
      date: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      icon: 'UsersIcon',
      color: 'text-blue-600'
    },
    {
      id: 7,
      type: 'maintenance',
      title: 'Plumbing Issue',
      description: 'Plumbing repair completed - Sunset Apartments Unit 004',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      icon: 'WrenchScrewdriverIcon',
      color: 'text-green-600'
    },
    {
      id: 8,
      type: 'lease',
      title: 'Lease Renewal',
      description: 'Lease renewal signed - Emily Rodriguez',
      date: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      monthlyRent: 1278,
      icon: 'DocumentTextIcon',
      color: 'text-purple-600'
    },
    {
      id: 9,
      type: 'payment',
      title: 'Late Payment',
      description: 'Late payment received from David Wilson - 1,304',
      date: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      amount: 1304,
      icon: 'CurrencyDollarIcon',
      color: 'text-green-600'
    },
    {
      id: 10,
      type: 'maintenance',
      title: 'Electrical Work',
      description: 'Electrical outlet repair - Garden View Complex Unit 002',
      date: new Date(Date.now() - 42 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
      icon: 'WrenchScrewdriverIcon',
      color: 'text-yellow-600'
    },
    {
      id: 11,
      type: 'tenant',
      title: 'Tenant Update',
      description: 'Tenant information updated - Alice Smith',
      date: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      icon: 'UsersIcon',
      color: 'text-blue-600'
    },
    {
      id: 12,
      type: 'payment',
      title: 'Security Deposit',
      description: 'Security deposit refunded - Bob Johnson',
      date: new Date(Date.now() - 54 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      amount: 1000,
      icon: 'CurrencyDollarIcon',
      color: 'text-green-600'
    }
  ];

  const fallbackAlerts = [
    {
      id: 1,
      type: 'warning',
      title: 'Lease Expiring Soon',
      message: 'Unit 1A lease expires in 15 days',
      priority: 'high',
      timestamp: new Date().toISOString()
    },
    {
      id: 2,
      type: 'info',
      title: 'Maintenance Scheduled',
      message: 'HVAC maintenance scheduled for tomorrow',
      priority: 'medium',
      timestamp: new Date().toISOString()
    }
  ];

  // Transform API data to match expected structure
  const transformedOverview = overview ? {
    totalProperties: overview.properties?.total || 0,
    totalUnits: overview.properties?.totalUnits || 0,
    totalTenants: overview.tenants?.total || 0,
    occupancyRate: overview.properties?.occupancyRate || 0,
    monthlyRevenue: overview.payments?.monthlyRevenue || 0,
    pendingMaintenance: overview.maintenance?.pendingRequests || 0,
    expiringLeases: overview.leases?.expiringSoon || 0,
    overduePayments: overview.payments?.overdueCount || 0
  } : null;

  // Use API data if available and has meaningful values, otherwise use fallback data
  const hasValidApiData = transformedOverview && (
    transformedOverview.monthlyRevenue > 0 || 
    transformedOverview.totalProperties > 0 || 
    transformedOverview.totalTenants > 0
  );
  
  const displayOverview = hasValidApiData ? transformedOverview : fallbackOverview;
  const displayRecentActivity = recentActivity || fallbackRecentActivity;
  const displayAlerts = alerts || fallbackAlerts;
  const isUsingFallbackData = overviewError || activityError || alertsError || !hasValidApiData;

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      refreshAllData();
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  // Refresh all data
  const refreshAllData = useCallback(async () => {
    await Promise.all([
      refreshOverview(),
      refreshRecentActivity(),
      refreshAlerts(),
      refreshRevenue()
    ]);
  }, [refreshOverview, refreshRecentActivity, refreshAlerts, refreshRevenue]);

  // Filter and paginate recent activity
  const filteredActivity = React.useMemo(() => {
    if (!displayRecentActivity) return [];
    
    let filtered = displayRecentActivity;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((activity: any) =>
        activity.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter((activity: any) => 
        activity.type?.toLowerCase() === filterType.toLowerCase()
      );
    }
    
    return filtered;
  }, [displayRecentActivity, searchTerm, filterType]);

  // Paginate filtered activity
  const paginatedActivity = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredActivity.slice(startIndex, endIndex);
  }, [filteredActivity, currentPage, itemsPerPage]);

  // Calculate pagination info
  const totalPages = Math.ceil(filteredActivity.length / itemsPerPage);
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType]);

  // Simple chart components
  const SimpleBarChart = ({ data, title, color = 'blue' }: { data: any[], title: string, color?: string }) => {
    if (!data || data.length === 0) {
      return (
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
          <div className="h-48 flex items-center justify-center text-gray-400">
            No data available
          </div>
        </div>
      );
    }

    const normalized = data.map(d => ({ label: d.label, value: Number(d.value) || 0 }));
    const maxValueRaw = Math.max(...normalized.map(d => d.value));
    const maxValue = maxValueRaw > 0 ? maxValueRaw : 1; // prevent division by zero
    const colorClasses = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      orange: 'bg-orange-500',
      red: 'bg-red-500'
    };

    return (
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
        <div className="flex items-end space-x-1 h-48">
          {normalized.map((item, index) => {
            const heightPercentage = Math.max(5, (item.value / maxValue) * 100);
            return (
              <div key={index} className="flex-1 flex flex-col justify-end items-center group h-full">
                <div 
                  className={`w-full ${colorClasses[color as keyof typeof colorClasses]} rounded-t transition-all duration-500 hover:opacity-80 cursor-pointer relative`}
                  style={{ height: `${heightPercentage}%` }}
                  title={`${item.label}: ${formatAmount(item.value)}`}
                >
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {formatAmount(item.value)}
                  </div>
                </div>
                <span className="text-xs text-gray-500 mt-2 truncate w-full text-center">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const SimplePieChart = ({ data, title }: { data: any[], title: string }) => {
    // Add safety checks to prevent NaN values
    if (!data || data.length === 0) {
      return (
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
          <div className="h-48 flex items-center justify-center text-gray-400">
            No data available
          </div>
        </div>
      );
    }

    const total = data.reduce((sum, item) => sum + (item.value || 0), 0);
    
    // If total is 0, show empty state
    if (total === 0) {
      return (
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
          <div className="h-48 flex items-center justify-center text-gray-400">
            No data available
          </div>
        </div>
      );
    }

    let cumulativePercentage = 0;

    return (
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
        <div className="flex items-center space-x-4">
          <div className="w-32 h-32 relative">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              {data.map((item, index) => {
                const percentage = ((item.value || 0) / total) * 100;
                const strokeDasharray = `${percentage} ${100 - percentage}`;
                const strokeDashoffset = -cumulativePercentage;
                cumulativePercentage += percentage;

                return (
                  <circle
                    key={index}
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke={item.color || '#6B7280'}
                    strokeWidth="8"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={isNaN(strokeDashoffset) ? 0 : strokeDashoffset}
                    className="transition-all duration-500 hover:opacity-80"
                  />
                );
              })}
            </svg>
          </div>
          <div className="flex-1 space-y-3">
            {data.map((item, index) => {
              const percentage = ((item.value || 0) / total) * 100;
              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-4 h-4 rounded-full`} style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-gray-600">{item.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-gray-900">{item.value}</span>
                    <span className="text-xs text-gray-500 ml-1">({percentage.toFixed(1)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Replace any hardcoded $ amounts inside text with selected currency formatting
  const renderWithFormattedAmounts = (text: string) => {
    if (!text) return null;
    const regex = /(\$\s?[0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)/g; // matches $1,234.56
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, idx) => {
          const match = part.match(/^\$\s?([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)$/);
          if (match) {
            const raw = match[1].replace(/,/g, '');
            const num = Number(raw);
            return <span key={idx}>{formatAmount(num)}</span>;
          }
          // Strip any stray dollar symbols that might remain from backend strings
          return <span key={idx}>{part.replace(/\$/g, '')}</span>;
        })}
      </>
    );
  };

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format time ago
  const formatTimeAgo = (dateString: string | undefined | null) => {
    if (!dateString) return 'Unknown time';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
      
      const diffInWeeks = Math.floor(diffInDays / 7);
      return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
    } catch (error) {
      return 'Unknown time';
    }
  };

  // Stats cards data - using fallback data structure with safe defaults
  const stats = [
    {
      title: 'Total Revenue',
      value: formatAmount(displayOverview?.monthlyRevenue || 0),
      change: `${formatAmount(displayOverview?.monthlyRevenue || 0)} this month`,
      description: 'Monthly rental income',
      icon: CurrencyDollarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Properties',
      value: (displayOverview?.totalProperties || 0).toString(),
      change: `${displayOverview?.totalUnits || 0} total units`,
      description: 'Active rental units',
      icon: BuildingOfficeIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Tenants',
      value: (displayOverview?.totalTenants || 0).toString(),
      change: `${displayOverview?.occupancyRate || 0}% occupancy rate`,
      description: 'Current residents',
      icon: UsersIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Maintenance',
      value: (displayOverview?.pendingMaintenance || 0).toString(),
      change: `${displayOverview?.pendingMaintenance || 0} urgent requests`,
      description: 'Active requests',
      icon: WrenchScrewdriverIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  const quickActions = [
    { 
      name: 'Record Payment', 
      icon: CurrencyDollarIcon, 
      action: () => navigate('/app/payments'),
      description: 'Record tenant payments'
    },
    { 
      name: 'Add New Tenant', 
      icon: UsersIcon, 
      action: () => navigate('/app/tenants'),
      description: 'Register new tenant'
    },
    { 
      name: 'Add Property', 
      icon: BuildingOfficeIcon, 
      action: () => navigate('/app/properties'),
      description: 'Add new property'
    },
    { 
      name: 'Maintenance Request', 
      icon: WrenchScrewdriverIcon, 
      action: () => navigate('/app/maintenance'),
      description: 'Create maintenance request'
    },
    { 
      name: 'View Reports', 
      icon: ChartBarIcon, 
      action: () => navigate('/app/reports'),
      description: 'Generate reports'
    },
  ];

  // Sample chart data (in a real app, this would come from API)
  const fallbackMonthlyRevenueData = [
    { label: 'Jan', value: 45000 },
    { label: 'Feb', value: 52000 },
    { label: 'Mar', value: 48000 },
    { label: 'Apr', value: 61000 },
    { label: 'May', value: 55000 },
    { label: 'Jun', value: 58000 },
    { label: 'Jul', value: 62000 },
    { label: 'Aug', value: 59000 },
    { label: 'Sep', value: 65000 },
    { label: 'Oct', value: 68000 },
    { label: 'Nov', value: 70000 },
    { label: 'Dec', value: 75000 },
  ];

  // Use API revenue if available; expect array of { month: string | number, total: number }
  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const apiMonthlyRevenueData = Array.isArray(revenue)
    ? revenue.map((r: any) => ({
        label: typeof r.month === 'number'
          ? monthLabels[Math.max(1, Math.min(12, r.month)) - 1]
          : (r.monthName || r.MonthName || r.month || ''),
        value: Number(
          r.revenue ?? r.Revenue ?? r.total ?? r.amount ?? r.value
        ) || 0,
      }))
    : null;

  const monthlyRevenueData = apiMonthlyRevenueData && apiMonthlyRevenueData.length > 0
    ? apiMonthlyRevenueData
    : fallbackMonthlyRevenueData;

  const occupancyData = [
    { 
      label: 'Occupied', 
      value: Math.max(1, Math.floor((displayOverview?.totalUnits || 62) * (displayOverview?.occupancyRate || 88.71) / 100)), 
      color: '#10B981' 
    },
    { 
      label: 'Vacant', 
      value: Math.max(1, (displayOverview?.totalUnits || 62) - Math.floor((displayOverview?.totalUnits || 62) * (displayOverview?.occupancyRate || 88.71) / 100)), 
      color: '#EF4444' 
    },
  ];

  const maintenanceStatusData = [
    { 
      label: 'Completed', 
      value: Math.max(1, Math.floor((displayOverview?.pendingMaintenance || 5) * 0.6)), 
      color: '#10B981' 
    },
    { 
      label: 'In Progress', 
      value: Math.max(1, Math.floor((displayOverview?.pendingMaintenance || 5) * 0.3)), 
      color: '#F59E0B' 
    },
    { 
      label: 'Pending', 
      value: Math.max(1, Math.floor((displayOverview?.pendingMaintenance || 5) * 0.1)), 
      color: '#6B7280' 
    },
  ];

  // Show loading state
  if (overviewLoading && !overview) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading dashboard..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (overviewError) {
    // Check if it's an access denied error
    const isAccessDenied = overviewError.includes('permission') || overviewError.includes('Access Denied') || overviewError.includes('403');
    
    if (isAccessDenied) {
      return (
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-800 mb-2">Access Denied</h2>
            <p className="text-red-600 mb-4">
              You don't have permission to access the dashboard. This feature is only available to administrators and property managers.
            </p>
            <p className="text-sm text-red-500">
              Please contact your administrator if you believe this is an error.
            </p>
          </div>
        </div>
      );
    }
    
    return (
      <div className="p-6">
        <ErrorMessage 
          message={overviewError} 
          onRetry={refreshOverview}
          className="mb-6"
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4 md:p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard Overview</h1>
              <p className="text-blue-100 text-base md:text-lg">
                Welcome back! Here's what's happening with your properties today.
              </p>
            </div>
            <div className="flex items-center justify-between md:justify-end space-x-4">
              <div className="text-left md:text-right">
                <p className="text-blue-200 text-sm">Last updated</p>
                <p className="text-white font-medium">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {autoRefresh && (
                  <p className="text-blue-200 text-xs">
                    Auto-refresh every {refreshInterval / 1000}s
                  </p>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Auto-refresh toggle */}
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    autoRefresh
                      ? 'bg-green-500 bg-opacity-20 text-green-200 hover:bg-opacity-30'
                      : 'bg-white bg-opacity-20 text-white hover:bg-opacity-30'
                  }`}
                  title={autoRefresh ? 'Disable auto-refresh' : 'Enable auto-refresh'}
                >
                  {autoRefresh ? 'Auto ON' : 'Auto OFF'}
                </button>
                
                {/* Manual refresh */}
                <button
                  onClick={refreshAllData}
                  disabled={overviewLoading || activityLoading || alertsLoading}
                  className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh data"
                >
                  <ArrowPathIcon className={`w-5 h-5 text-white ${(overviewLoading || activityLoading || alertsLoading) ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 bg-blue-500 opacity-20 transform rotate-12 translate-x-8"></div>
      </div>

      {/* Fallback Data Notification */}
      {isUsingFallbackData && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">API Connection Issue</h3>
              <p className="text-sm text-yellow-700">
                Unable to connect to the server. Showing sample data for demonstration purposes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className={`p-2 md:p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`w-5 h-5 md:w-6 md:h-6 ${stat.color}`} />
              </div>
            </div>
            <div>
              <p className="text-xl md:text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm font-medium text-gray-600 mb-1 md:mb-2">{stat.title}</p>
              <p className="text-xs md:text-sm text-green-600 mb-1">{stat.change}</p>
              <p className="text-xs text-gray-500 hidden md:block">{stat.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-4 md:space-y-0">
              <div>
                <h2 className="text-lg md:text-xl font-semibold text-gray-900">Recent Activity</h2>
                <p className="text-sm text-gray-600">
                  Latest updates across your properties
                  {filteredActivity.length !== displayRecentActivity?.length && (
                    <span className="ml-2 text-blue-600">
                      ({filteredActivity.length} of {displayRecentActivity?.length || 0} shown)
                    </span>
                  )}
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Search Input */}
                <div className="relative">
                  <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                {/* Filter Button */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    showFilters || filterType !== 'all'
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <FunnelIcon className="w-4 h-4" />
                  <span>Filter</span>
                </button>
                
                {activityLoading && <LoadingSpinner size="sm" />}
              </div>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Activity Type</label>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Types</option>
                      <option value="payment">Payments</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="lease">Leases</option>
                      <option value="tenant">Tenants</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setFilterType('all');
                        setShowFilters(false);
                      }}
                      className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activityLoading && !recentActivity ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                  </div>
                ))}
              </div>
            ) : activityError ? (
              <ErrorMessage 
                message={activityError} 
                onRetry={refreshRecentActivity}
                className="mb-4"
              />
            ) : paginatedActivity && paginatedActivity.length > 0 ? (
              <div className="space-y-3">
                {paginatedActivity.map((activity: any, index: number) => {
                  const getActivityIcon = (type: string) => {
                    switch (type) {
                      case 'Payment':
                        return <CurrencyDollarIcon className="w-5 h-5 text-green-600" />;
                      case 'Maintenance':
                        return <WrenchScrewdriverIcon className="w-5 h-5 text-orange-600" />;
                      case 'Lease':
                        return <DocumentTextIcon className="w-5 h-5 text-blue-600" />;
                      default:
                        return <ClockIcon className="w-5 h-5 text-gray-600" />;
                    }
                  };

                  const getActivityColor = (type: string) => {
                    switch (type) {
                      case 'Payment':
                        return 'bg-green-50 border-green-200';
                      case 'Maintenance':
                        return 'bg-orange-50 border-orange-200';
                      case 'Lease':
                        return 'bg-blue-50 border-blue-200';
                      default:
                        return 'bg-gray-50 border-gray-200';
                    }
                  };

                  return (
                    <div key={index} className={`flex items-start space-x-3 md:space-x-4 p-3 md:p-4 rounded-lg border hover:shadow-sm transition-all cursor-pointer ${getActivityColor(activity.type)}`}>
                      <div className="flex-shrink-0 p-1.5 md:p-2 bg-white rounded-lg shadow-sm">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-2 md:space-y-0">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-1">{activity.title}</p>
                            {activity.description && (
                              <p className="text-xs text-gray-600 mb-2 line-clamp-2">{renderWithFormattedAmounts(activity.description)}</p>
                            )}
                            <div className="flex items-center space-x-2">
                              <ClockIcon className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">{formatTimeAgo(activity.date)}</span>
                            </div>
                          </div>
                          <div className="flex flex-col md:items-end space-y-1">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full self-start md:self-auto ${
                              activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                              activity.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              activity.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              activity.status === 'overdue' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {activity.status?.replace('_', ' ')}
                            </span>
                            {activity.amount && (
                              <span className="text-xs font-semibold text-green-600">
                                {formatAmount(activity.amount)}
                              </span>
                            )}
                            {activity.monthlyRent && (
                              <span className="text-xs font-semibold text-blue-600">
                                {formatAmount(activity.monthlyRent)}/mo
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                {searchTerm || filterType !== 'all' 
                  ? 'No activities match your filters' 
                  : 'No recent activity'
                }
              </p>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
                <div className="flex items-center text-sm text-gray-700">
                  <span>
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredActivity.length)} of {filteredActivity.length} results
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={!hasPrevPage}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      hasPrevPage
                        ? 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                        : 'text-gray-400 bg-gray-100 border border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeftIcon className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1;
                      const isCurrentPage = pageNum === currentPage;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            isCurrentPage
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    {totalPages > 5 && (
                      <>
                        <span className="px-2 text-gray-500">...</span>
                        <button
                          onClick={() => setCurrentPage(totalPages)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            currentPage === totalPages
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={!hasNextPage}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      hasNextPage
                        ? 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                        : 'text-gray-400 bg-gray-100 border border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    Next
                    <ChevronRightIcon className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">Quick Actions</h2>
            <p className="text-sm text-gray-600 mb-4 md:mb-6">Common tasks and shortcuts</p>
            <div className="space-y-2 md:space-y-3">
              {quickActions.map((action) => (
                <button
                  key={action.name}
                  onClick={action.action}
                  className="w-full flex items-center space-x-3 p-2.5 md:p-3 text-left rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className="p-1.5 md:p-2 bg-gray-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                    <action.icon className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 block">{action.name}</span>
                    <span className="text-xs text-gray-500 group-hover:text-gray-600 hidden md:block">{action.description}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-2 md:space-y-0">
            <div>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Revenue Trend</h2>
              <p className="text-sm text-gray-600">Monthly rental income</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xl md:text-2xl font-bold text-green-600">
                {formatAmount(displayOverview?.monthlyRevenue || 0)}
              </p>
              <p className="text-xs text-gray-500">This month</p>
            </div>
          </div>
          {revenueLoading && <LoadingSpinner size="sm" />}
          {revenueError && (
            <div className="text-xs text-red-600 mb-2">{revenueError}</div>
          )}
          <SimpleBarChart data={monthlyRevenueData} title="Monthly Revenue" color="green" />
        </div>

        {/* Occupancy Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-2 md:space-y-0">
            <div>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Occupancy Rate</h2>
              <p className="text-sm text-gray-600">Property utilization</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xl md:text-2xl font-bold text-blue-600">
                {displayOverview?.occupancyRate || 0}%
              </p>
              <p className="text-xs text-gray-500">Current rate</p>
            </div>
          </div>
          <SimplePieChart data={occupancyData} title="Unit Occupancy" />
        </div>
      </div>

      {/* Maintenance Status Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-all duration-300">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 space-y-2 md:space-y-0">
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-gray-900">Maintenance Status</h2>
            <p className="text-sm text-gray-600">Request distribution</p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xl md:text-2xl font-bold text-orange-600">
              {displayOverview?.pendingMaintenance || 0}
            </p>
            <p className="text-xs text-gray-500">Total requests</p>
          </div>
        </div>
        <SimplePieChart data={maintenanceStatusData} title="Maintenance Requests" />
      </div>

      {/* Alerts */}
      <div>
        <div className="flex items-center space-x-2 mb-4 md:mb-6">
          <ExclamationTriangleIcon className="w-5 h-5 md:w-6 md:h-6 text-orange-500" />
          <h2 className="text-lg md:text-xl font-semibold text-gray-900">Attention Required</h2>
          {alertsLoading && <LoadingSpinner size="sm" />}
        </div>
        
        {alertsLoading && !alerts ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="p-4 rounded-lg border bg-gray-50 animate-pulse">
                <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : alertsError ? (
          <ErrorMessage 
            message={alertsError} 
            onRetry={refreshAlerts}
            className="mb-4"
          />
        ) : displayAlerts && displayAlerts.length > 0 ? (
          <>
            {/* Alerts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {displayAlerts
                .slice((alertsCurrentPage - 1) * alertsItemsPerPage, alertsCurrentPage * alertsItemsPerPage)
                .map((alert: any, index: number) => {
              const getAlertIcon = (type: string) => {
                switch (type) {
                  case 'Payment':
                    return <CurrencyDollarIcon className="w-5 h-5" />;
                  case 'Maintenance':
                    return <WrenchScrewdriverIcon className="w-5 h-5" />;
                  case 'Lease':
                    return <DocumentTextIcon className="w-5 h-5" />;
                  default:
                    return <ExclamationTriangleIcon className="w-5 h-5" />;
                }
              };

              const getAlertAction = (type: string) => {
                switch (type) {
                  case 'Payment':
                    return () => navigate('/app/payments');
                  case 'Maintenance':
                    return () => navigate('/app/maintenance');
                  case 'Lease':
                    return () => navigate('/app/leases');
                  default:
                    return () => {};
                }
              };

              return (
                <div key={index} className={`p-3 md:p-4 rounded-lg border hover:shadow-md transition-all cursor-pointer ${
                  alert.severity === 'High' ? 'bg-red-50 border-red-200 hover:bg-red-100' :
                  alert.severity === 'Medium' ? 'bg-orange-50 border-orange-200 hover:bg-orange-100' :
                  'bg-blue-50 border-blue-200 hover:bg-blue-100'
                }`}>
                  <div className="flex items-start justify-between mb-2 md:mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`p-1 md:p-1.5 rounded-lg ${
                        alert.severity === 'High' ? 'bg-red-100' :
                        alert.severity === 'Medium' ? 'bg-orange-100' :
                        'bg-blue-100'
                      }`}>
                        {getAlertIcon(alert.type)}
                      </div>
                      <h3 className={`font-semibold text-sm ${
                        alert.severity === 'High' ? 'text-red-800' :
                        alert.severity === 'Medium' ? 'text-orange-800' :
                        'text-blue-800'
                      }`}>{alert.type}</h3>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      alert.severity === 'High' ? 'bg-red-200 text-red-800' :
                      alert.severity === 'Medium' ? 'bg-orange-200 text-orange-800' :
                      'bg-blue-200 text-blue-800'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  
                  <p className={`text-sm ${
                    alert.severity === 'High' ? 'text-red-700' :
                    alert.severity === 'Medium' ? 'text-orange-700' :
                    'text-gray-700'
                  } mb-2 md:mb-3 line-clamp-2`}>{renderWithFormattedAmounts(alert.message)}</p>
                  
                  {alert.details && (
                    <p className={`text-xs ${
                      alert.severity === 'High' ? 'text-red-600' :
                      alert.severity === 'Medium' ? 'text-orange-600' :
                      'text-gray-600'
                    } opacity-80 mb-2 md:mb-3 line-clamp-2`}>{renderWithFormattedAmounts(alert.details)}</p>
                  )}

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
                    <span className={`text-xs ${
                      alert.severity === 'High' ? 'text-red-500' :
                      alert.severity === 'Medium' ? 'text-orange-500' :
                      'text-blue-500'
                    }`}>
                      {alert.date && formatTimeAgo(alert.date)}
                    </span>
                    <button
                      onClick={getAlertAction(alert.type)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors self-start md:self-auto ${
                        alert.severity === 'High' ? 'bg-red-200 text-red-800 hover:bg-red-300' :
                        alert.severity === 'Medium' ? 'bg-orange-200 text-orange-800 hover:bg-orange-300' :
                        'bg-blue-200 text-blue-800 hover:bg-blue-300'
                      }`}
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
            
            {/* Alerts Pagination */}
            {displayAlerts.length > alertsItemsPerPage && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">Show</span>
                  <select
                    value={alertsItemsPerPage}
                    onChange={(e) => {
                      setAlertsItemsPerPage(Number(e.target.value));
                      setAlertsCurrentPage(1);
                    }}
                    className="px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={3}>3</option>
                    <option value={6}>6</option>
                    <option value={9}>9</option>
                    <option value={12}>12</option>
                  </select>
                  <span className="text-sm text-gray-700">per page</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">
                    Showing {((alertsCurrentPage - 1) * alertsItemsPerPage) + 1} to {Math.min(alertsCurrentPage * alertsItemsPerPage, displayAlerts.length)} of {displayAlerts.length} alerts
                  </span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setAlertsCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={alertsCurrentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.ceil(displayAlerts.length / alertsItemsPerPage) }, (_, i) => i + 1)
                      .filter(page => {
                        const totalPages = Math.ceil(displayAlerts.length / alertsItemsPerPage);
                        return page === 1 || page === totalPages || Math.abs(page - alertsCurrentPage) <= 1;
                      })
                      .map((page, index, array) => (
                        <React.Fragment key={page}>
                          {index > 0 && array[index - 1] !== page - 1 && (
                            <span className="px-2 py-1 text-sm text-gray-500">...</span>
                          )}
                          <button
                            onClick={() => setAlertsCurrentPage(page)}
                            className={`px-3 py-1 text-sm border rounded-md ${
                              page === alertsCurrentPage
                                ? 'bg-blue-500 text-white border-blue-500'
                                : 'border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      ))}
                  </div>
                  
                  <button
                    onClick={() => setAlertsCurrentPage(prev => Math.min(prev + 1, Math.ceil(displayAlerts.length / alertsItemsPerPage)))}
                    disabled={alertsCurrentPage === Math.ceil(displayAlerts.length / alertsItemsPerPage)}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All Clear!</h3>
            <p className="text-gray-500">No alerts at this time</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
