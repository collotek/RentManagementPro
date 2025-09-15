import React, { useState } from 'react';
import {
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { paymentsAPI, tenantsAPI, leasesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import CRUDModal from '../components/CRUDModal';
import PaymentForm from '../components/PaymentForm';
import MpesaPaymentModal from '../components/MpesaPaymentModal';
import formatCurrency from '../utils/formatCurrency';

const Payments: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete'>('create');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);
  const [mpesaPayment, setMpesaPayment] = useState<any>(null);

  // API calls
  const [paymentsState, refreshPayments] = useApi(paymentsAPI.getAll);
  const [summaryState, refreshSummary] = useApi(paymentsAPI.getSummary);
  const [tenantsState] = useApi(tenantsAPI.getAll);
  const [leasesState] = useApi(leasesAPI.getAll);

  const { data: payments, loading: paymentsLoading, error: paymentsError } = paymentsState;
  const { data: summary, loading: summaryLoading, error: summaryError } = summaryState;
  const { data: tenants, loading: tenantsLoading } = tenantsState;
  const { data: leases, loading: leasesLoading } = leasesState;

  // Filter payments based on search and status
  const filteredPayments = payments?.filter((payment: any) => {
    if (!payment || !payment.tenant || !payment.lease) {
      return false;
    }

    const tenantName = `${payment.tenant.firstName} ${payment.tenant.lastName}`.toLowerCase();
    const unitInfo = `Unit ${payment.lease.unit?.unitNumber}`.toLowerCase();
    const propertyName = payment.lease.unit?.property?.name?.toLowerCase() || '';

    const matchesSearch = tenantName.includes(searchTerm.toLowerCase()) ||
      unitInfo.includes(searchTerm.toLowerCase()) ||
      propertyName.includes(searchTerm.toLowerCase()) ||
      (payment.referenceNumber && payment.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPayments = filteredPayments.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get payment method icon
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'check':
        return '🏦';
      case 'cash':
        return '💵';
      case 'bank_transfer':
        return '🏛️';
      case 'credit_card':
      case 'debit_card':
        return '💳';
      case 'online':
        return '🌐';
      case 'money_order':
        return '📄';
      default:
        return '💰';
    }
  };

  // Dynamic key metrics based on API data
  const keyMetrics = [
    {
      title: 'Collected This Month',
      value: summary ? formatAmount(summary.monthlyTotal || 0) : formatAmount(0),
      icon: CheckCircleIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Outstanding',
      value: summary ? formatAmount(summary.pendingPayments * (summary.monthlyTotal / summary.pendingPayments) || 0) : formatAmount(0),
      icon: ExclamationTriangleIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      title: 'Collection Rate',
      value: summary ? `${Math.round((summary.completedPayments / summary.totalPayments) * 100)}%` : '0%',
      icon: CurrencyDollarIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Late Payments',
      value: summary ? summary.overduePayments?.toString() || '0' : '0',
      icon: ClockIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  // Modal handlers
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedPayment(null);
    setIsModalOpen(true);
  };

  const openEditModal = (payment: any) => {
    setModalMode('edit');
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const openDeleteModal = (payment: any) => {
    setModalMode('delete');
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPayment(null);
    setIsSubmitting(false);
  };

  const openMpesaModal = (payment: any) => {
    setMpesaPayment(payment);
    setIsMpesaModalOpen(true);
  };

  const closeMpesaModal = () => {
    setIsMpesaModalOpen(false);
    setMpesaPayment(null);
  };

  const handleMpesaPaymentSuccess = async () => {
    await refreshPayments();
    await refreshSummary();
    closeMpesaModal();
  };

  // CRUD operations
  const handleCreatePayment = async (formData: any) => {
    setIsSubmitting(true);
    try {
      await paymentsAPI.create(formData);
      await refreshPayments();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error creating payment:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePayment = async (formData: any) => {
    if (!selectedPayment) return;
    
    setIsSubmitting(true);
    try {
      await paymentsAPI.update(selectedPayment.id, formData);
      await refreshPayments();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error updating payment:', error);
      // You could add toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePayment = async () => {
    if (!selectedPayment) return;
    
    setIsSubmitting(true);
    try {
      await paymentsAPI.delete(selectedPayment.id);
      await refreshPayments();
      await refreshSummary();
      closeModal();
    } catch (error) {
      console.error('Error deleting payment:', error);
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
      handleDeletePayment();
    }
  };

  // Show loading state
  if (paymentsLoading && !payments) {
    return (
      <div className="p-6">
        <LoadingSpinner size="lg" text="Loading payments..." className="min-h-[400px]" />
      </div>
    );
  }

  // Show error state
  if (paymentsError) {
    return (
      <div className="p-6">
        <ErrorMessage 
          message={paymentsError} 
          onRetry={refreshPayments}
          className="mb-6"
        />
      </div>
    );
  }

  // Show empty state
  if (!payments || payments.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No payments found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {paymentsLoading ? 'Loading payments...' : 'Get started by creating a new payment.'}
          </p>
          <div className="mt-6">
            <button 
              onClick={openCreateModal}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5" />
              Record Payment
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
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-600">Track rent payments and financial transactions</p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <button className="btn-secondary flex items-center gap-2">
          <ArrowDownTrayIcon className="w-4 h-4" />
          Export
        </button>
        <button 
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-4 h-4" />
          Record Payment
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {keyMetrics.map((metric) => (
          <div key={metric.title} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
              </div>
              <div className={`p-3 rounded-full ${metric.bgColor}`}>
                <metric.icon className={`w-8 h-8 ${metric.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search payments..."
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
          <option value="all">All Payments</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button 
          onClick={openCreateModal}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Record Payment
        </button>
      </div>

      {/* Payment History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Payment History</h2>
          <p className="text-sm text-gray-600">Complete record of all rental payments</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Tenant</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Unit</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Amount</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Payment Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Method</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentPayments.length > 0 ? (
                currentPayments.map((payment: any) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">
                        {payment.tenant ? `${payment.tenant.firstName} ${payment.tenant.lastName}` : 'N/A'}
                      </div>
                      {payment.tenant?.email && (
                        <div className="text-sm text-gray-600">{payment.tenant.email}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-600">
                        {payment.lease?.unit ? `Unit ${payment.lease.unit.unitNumber}` : 'N/A'}
                      </div>
                      {payment.lease?.unit?.property?.name && (
                        <div className="text-xs text-gray-500">{payment.lease.unit.property.name}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">
                        {formatAmount(payment.amount)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-600">
                        {payment.paymentDate ? formatDate(payment.paymentDate) : '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span>{getPaymentMethodIcon(payment.paymentMethod)}</span>
                        <span className="capitalize">{payment.paymentMethod?.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-600 capitalize">
                        {payment.paymentType?.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => openEditModal(payment)}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          title="View Details"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => openEditModal(payment)}
                          className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                          title="Edit Payment"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        {payment.status === 'pending' && (
                          <button 
                            onClick={() => openMpesaModal(payment)}
                            className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-1"
                            title={`Pay ${formatAmount(payment.amount)} with M-Pesa`}
                          >
                            <span>M-Pesa</span>
                            <span className="font-bold">({formatAmount(payment.amount)})</span>
                          </button>
                        )}
                        <button 
                          onClick={() => openDeleteModal(payment)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete Payment"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No payments match your search criteria'
                      : 'No payments found'
                    }
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredPayments.length)} of {filteredPayments.length} payments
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

      {/* Payment Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Payment Summary</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">
              {summary?.totalPayments?.toString() || '0'}
            </p>
            <p className="text-sm text-gray-600">Total Payments</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">
              {summary ? formatAmount(summary.totalAmount || 0) : formatAmount(0)}
            </p>
            <p className="text-sm text-gray-600">Total Amount</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-orange-600">
              {summary?.pendingPayments?.toString() || '0'}
            </p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-600">
              {summary?.overduePayments?.toString() || '0'}
            </p>
            <p className="text-sm text-gray-600">Overdue</p>
          </div>
        </div>
      </div>

      {/* CRUD Modal */}
      <CRUDModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        title={
          modalMode === 'create' ? 'Record New Payment' :
          modalMode === 'edit' ? 'Edit Payment' :
          'Delete Payment'
        }
        onSubmit={handleSubmit}
        onDelete={handleDeletePayment}
        isLoading={isSubmitting}
        showDeleteConfirmation={modalMode === 'delete'}
      >
        {modalMode === 'delete' ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Are you sure you want to delete the payment for <strong>
                {selectedPayment?.tenant?.firstName} {selectedPayment?.tenant?.lastName}
              </strong>? 
              This action cannot be undone.
            </p>
          </div>
        ) : (
          <PaymentForm
            payment={selectedPayment}
            tenants={tenants || []}
            leases={leases || []}
            onSubmit={modalMode === 'create' ? handleCreatePayment : handleUpdatePayment}
            isLoading={isSubmitting}
          />
        )}
      </CRUDModal>

      {/* M-Pesa Payment Modal */}
      {mpesaPayment && (
        <MpesaPaymentModal
          isOpen={isMpesaModalOpen}
          onClose={closeMpesaModal}
          payment={{
            id: mpesaPayment.id,
            amount: mpesaPayment.amount,
            tenantId: mpesaPayment.tenantId,
            accountReference: mpesaPayment.paymentNumber || `PAY-${mpesaPayment.id}`,
            description: `Rent payment for ${mpesaPayment.lease?.unit?.unitNumber || 'Unit'} - ${mpesaPayment.lease?.unit?.property?.name || 'Property'}`,
          }}
          onPaymentSuccess={handleMpesaPaymentSuccess}
        />
      )}
    </div>
  );
};

export default Payments;
