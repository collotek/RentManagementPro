import React, { useState, useEffect, useCallback } from 'react';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  ShareIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { reportsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { 
  SimpleLineChart as LineChart, 
  SimpleBarChart as BarChart, 
  SimpleDoughnutChart as DoughnutChart,
  generateMonthlyRevenueData,
  generatePropertyPerformanceData,
  generateExpenseBreakdownData,
  generateMaintenanceStatusData
} from '../components/Charts/SimpleCharts';
import formatCurrency from '../utils/formatCurrency';

const Reports: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedProperty, setSelectedProperty] = useState('all');
  const [dateRange, setDateRange] = useState('12months');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Memoized API calls to prevent infinite loops
  const getFinancialSummary = useCallback(() => reportsAPI.getFinancialSummary(), []);
  const getMonthlyRevenue = useCallback(() => reportsAPI.getMonthlyRevenue(selectedYear), [selectedYear]);
  const getPropertyPerformance = useCallback(() => reportsAPI.getPropertyPerformance(), []);
  const getTenantAnalytics = useCallback(() => reportsAPI.getTenantAnalytics(), []);
  const getMaintenanceAnalytics = useCallback(() => reportsAPI.getMaintenanceAnalytics(), []);
  const getOccupancyTrends = useCallback(() => reportsAPI.getOccupancyTrends(12), []);
  const getExpenseBreakdown = useCallback(() => reportsAPI.getExpenseBreakdown(selectedYear), [selectedYear]);

  // API calls
  const [financialSummaryState, refreshFinancialSummary] = useApi(getFinancialSummary);
  const [monthlyRevenueState, refreshMonthlyRevenue] = useApi(getMonthlyRevenue);
  const [propertyPerformanceState, refreshPropertyPerformance] = useApi(getPropertyPerformance);
  const [tenantAnalyticsState, refreshTenantAnalytics] = useApi(getTenantAnalytics);
  const [maintenanceAnalyticsState, refreshMaintenanceAnalytics] = useApi(getMaintenanceAnalytics);
  const [occupancyTrendsState, refreshOccupancyTrends] = useApi(getOccupancyTrends);
  const [expenseBreakdownState, refreshExpenseBreakdown] = useApi(getExpenseBreakdown);

  const { data: financialSummary, loading: financialLoading, error: financialError } = financialSummaryState;
  const { data: monthlyRevenue, loading: revenueLoading, error: revenueError } = monthlyRevenueState;
  const { data: propertyPerformance, loading: propertyLoading, error: propertyError } = propertyPerformanceState;
  const { data: tenantAnalytics, loading: tenantLoading, error: tenantError } = tenantAnalyticsState;
  const { data: maintenanceAnalytics, loading: maintenanceLoading, error: maintenanceError } = maintenanceAnalyticsState;
  const { data: occupancyTrends, loading: occupancyLoading, error: occupancyError } = occupancyTrendsState;
  const { data: expenseBreakdown, loading: expenseLoading, error: expenseError } = expenseBreakdownState;



  // Refresh all data
  const refreshAllData = async () => {
    await Promise.all([
      refreshFinancialSummary(),
      refreshMonthlyRevenue(),
      refreshPropertyPerformance(),
      refreshTenantAnalytics(),
      refreshMaintenanceAnalytics(),
      refreshOccupancyTrends(),
      refreshExpenseBreakdown()
    ]);
  };

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Generate key metrics from API data
  const keyMetrics = financialSummary ? [
    {
      title: 'Current Month Revenue',
      value: formatAmount(financialSummary.currentMonthRevenue || 0),
      change: `${financialSummary.revenueGrowth >= 0 ? '+' : ''}${financialSummary.revenueGrowth || 0}%`,
      changeType: (financialSummary.revenueGrowth || 0) >= 0 ? 'increase' : 'decrease',
      period: 'vs last month',
      icon: CurrencyDollarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Year to Date Revenue',
      value: formatAmount(financialSummary.yearToDateRevenue || 0),
      change: formatAmount(financialSummary.outstandingPayments || 0),
      changeType: 'pending',
      period: 'outstanding',
      icon: BuildingOfficeIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Net Income',
      value: formatAmount(financialSummary.netIncome || 0),
      change: formatAmount(financialSummary.maintenanceCosts || 0),
      changeType: 'cost',
      period: 'maintenance costs',
      icon: WrenchScrewdriverIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Occupancy Rate',
      value: propertyPerformance ? formatPercentage(propertyPerformance.averageOccupancyRate || 0) : '0%',
      change: propertyPerformance ? `${propertyPerformance.totalProperties || 0}` : '0',
      changeType: 'properties',
      period: 'total properties',
      icon: UsersIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ] : [];

  // Export functionality
  const handleExport = async (reportType: string, format: string = 'json') => {
    try {
      const response = await reportsAPI.exportReport(reportType, format);
      // Create download link
      const blob = new Blob([JSON.stringify(response, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${reportType}_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">
            Comprehensive insights into your property management performance
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <FunnelIcon className="w-4 h-4 mr-2" />
            Filters
          </button>
          <button
            onClick={refreshAllData}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <ArrowPathIcon className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Property</label>
              <select
                value={selectedProperty}
                onChange={(e) => setSelectedProperty(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="all">All Properties</option>
                {propertyPerformance?.Properties?.map((prop: any) => (
                  <option key={prop.PropertyId} value={prop.PropertyId}>
                    {prop.PropertyName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="3months">Last 3 Months</option>
                <option value="6months">Last 6 Months</option>
                <option value="12months">Last 12 Months</option>
                <option value="24months">Last 24 Months</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search reports..."
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {keyMetrics.map((metric, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                <metric.icon className={`w-6 h-6 ${metric.color}`} />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                <div className="flex items-center mt-1">
                  <span className={`text-sm font-medium ${
                    metric.changeType === 'increase' ? 'text-green-600' : 
                    metric.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {metric.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">{metric.period}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Monthly Revenue Trends</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('monthly-revenue', 'json')}
                className="p-2 text-gray-400 hover:text-gray-600"
                title="Export as JSON"
              >
                <DocumentArrowDownIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {revenueLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : revenueError ? (
            <ErrorMessage 
              message="Failed to load revenue data" 
              onRetry={refreshMonthlyRevenue}
            />
          ) : monthlyRevenue?.monthlyData ? (
            <LineChart 
              data={generateMonthlyRevenueData(monthlyRevenue.monthlyData)} 
              className="h-64"
            />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No revenue data available
            </div>
          )}
        </div>

        {/* Property Performance Chart */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Property Performance</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('property-performance', 'json')}
                className="p-2 text-gray-400 hover:text-gray-600"
                title="Export as JSON"
              >
                <DocumentArrowDownIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {propertyLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : propertyError ? (
            <ErrorMessage 
              message="Failed to load property data" 
              onRetry={refreshPropertyPerformance}
            />
          ) : propertyPerformance?.properties ? (
            <BarChart 
              data={generatePropertyPerformanceData(propertyPerformance.properties)} 
              className="h-64"
            />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No property data available
            </div>
          )}
        </div>

        {/* Maintenance Status Chart */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Maintenance Status</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('maintenance-analytics', 'json')}
                className="p-2 text-gray-400 hover:text-gray-600"
                title="Export as JSON"
              >
                <DocumentArrowDownIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {maintenanceLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : maintenanceError ? (
            <ErrorMessage 
              message="Failed to load maintenance data" 
              onRetry={refreshMaintenanceAnalytics}
            />
          ) : maintenanceAnalytics ? (
            <DoughnutChart 
              data={generateMaintenanceStatusData(maintenanceAnalytics)} 
              className="h-64"
            />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No maintenance data available
            </div>
          )}
        </div>

        {/* Expense Breakdown Chart */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Expense Breakdown</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('expense-breakdown', 'json')}
                className="p-2 text-gray-400 hover:text-gray-600"
                title="Export as JSON"
              >
                <DocumentArrowDownIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {expenseLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : expenseError ? (
            <ErrorMessage 
              message="Failed to load expense data" 
              onRetry={refreshExpenseBreakdown}
            />
          ) : expenseBreakdown?.expenseCategories ? (
            <DoughnutChart 
              data={generateExpenseBreakdownData(expenseBreakdown.expenseCategories)} 
              className="h-64"
            />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No expense data available
            </div>
          )}
        </div>
      </div>

      {/* Detailed Analytics Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tenant Analytics */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Tenant Analytics</h2>
          
          {tenantLoading ? (
            <div className="flex items-center justify-center h-32">
              <LoadingSpinner />
            </div>
          ) : tenantError ? (
            <ErrorMessage 
              message="Failed to load tenant data" 
              onRetry={refreshTenantAnalytics}
            />
          ) : tenantAnalytics ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Total Tenants</span>
                <span className="text-sm font-bold text-gray-900">{tenantAnalytics.totalTenants || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Active Tenants</span>
                <span className="text-sm font-bold text-green-600">{tenantAnalytics.activeTenants || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Inactive Tenants</span>
                <span className="text-sm font-bold text-red-600">{tenantAnalytics.inactiveTenants || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Avg. Tenancy Duration</span>
                <span className="text-sm font-bold text-gray-900">
                  {tenantAnalytics.averageTenancyDuration ? 
                    `${Math.round(tenantAnalytics.averageTenancyDuration)} days` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm font-medium text-gray-600">Payment Compliance</span>
                <span className="text-sm font-bold text-blue-600">
                  {formatPercentage(tenantAnalytics.paymentCompliance || 0)}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-500">
              No tenant data available
            </div>
          )}
        </div>

        {/* Maintenance Analytics */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Maintenance Analytics</h2>
          
          {maintenanceLoading ? (
            <div className="flex items-center justify-center h-32">
              <LoadingSpinner />
            </div>
          ) : maintenanceError ? (
            <ErrorMessage 
              message="Failed to load maintenance data" 
              onRetry={refreshMaintenanceAnalytics}
            />
          ) : maintenanceAnalytics ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Total Requests</span>
                <span className="text-sm font-bold text-gray-900">{maintenanceAnalytics.totalRequests || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Completed</span>
                <span className="text-sm font-bold text-green-600">{maintenanceAnalytics.completedRequests || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Pending</span>
                <span className="text-sm font-bold text-yellow-600">{maintenanceAnalytics.pendingRequests || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">In Progress</span>
                <span className="text-sm font-bold text-blue-600">{maintenanceAnalytics.inProgressRequests || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm font-medium text-gray-600">Avg. Completion Time</span>
                <span className="text-sm font-bold text-gray-900">
                  {maintenanceAnalytics.averageCompletionTime ? 
                    `${Math.round(maintenanceAnalytics.averageCompletionTime)} days` : 'N/A'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-500">
              No maintenance data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;