import React, { useState, useEffect } from 'react';
import {
  XMarkIcon,
  DevicePhoneMobileIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { mpesaAPI } from '../services/api';
import formatCurrency from '../utils/formatCurrency';

interface MpesaPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: {
    id: number;
    amount: number;
    tenantId: number;
    accountReference: string;
    description: string;
  };
  onPaymentSuccess: () => void;
}

interface StkPushRequest {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
  paymentId: number;
  tenantId: number;
}

interface StkPushResponse {
  merchantRequestID: string;
  checkoutRequestID: string;
  responseCode: string;
  responseDescription: string;
  customerMessage: string;
}

interface PaymentStatusResponse {
  paymentId: number;
  status: string;
  mpesaStatus: string;
  transactionId: string;
  phoneNumber: string;
  amount: number;
  completedAt: string | null;
  resultDescription: string;
}

const MpesaPaymentModal: React.FC<MpesaPaymentModalProps> = ({
  isOpen,
  onClose,
  payment,
  onPaymentSuccess,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusResponse | null>(null);
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusCheckInterval, setStatusCheckInterval] = useState<NodeJS.Timeout | null>(null);

  // API functions
  const initiateStkPush = async (data: StkPushRequest): Promise<StkPushResponse> => {
    return mpesaAPI.initiateStkPush(data);
  };

  const checkPaymentStatus = async (checkoutId: string): Promise<PaymentStatusResponse> => {
    return mpesaAPI.getTransactionStatus(checkoutId);
  };

  // Format currency
  const formatAmount = (amount: number) => formatCurrency(amount);

  // Format phone number
  const formatPhoneNumber = (phone: string) => {
    // Remove any non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If starts with 0, replace with 254
    if (cleaned.startsWith('0')) {
      return '254' + cleaned.substring(1);
    }
    
    // If doesn't start with 254, add it
    if (!cleaned.startsWith('254')) {
      return '254' + cleaned;
    }
    
    return cleaned;
  };

  // Handle STK Push initiation
  const handleInitiatePayment = async () => {
    if (!phoneNumber.trim()) {
      setError('Please enter your phone number');
      return;
    }

    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    if (formattedPhone.length < 12) {
      setError('Please enter a valid phone number');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const requestData: StkPushRequest = {
        phoneNumber: formattedPhone,
        amount: payment.amount,
        accountReference: payment.accountReference,
        transactionDesc: payment.description,
        paymentId: payment.id,
        tenantId: payment.tenantId,
      };

      const response: StkPushResponse = await initiateStkPush(requestData);
      
      if (response.responseCode === '0') {
        setCheckoutRequestId(response.checkoutRequestID);
        setError(null);
        
        // Start checking payment status
        startStatusCheck(response.checkoutRequestID);
      } else {
        setError(response.responseDescription || 'Failed to initiate payment');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  // Start periodic status check
  const startStatusCheck = (checkoutId: string) => {
    const interval = setInterval(async () => {
      try {
        const status = await checkPaymentStatus(checkoutId);
        setPaymentStatus(status);
        
        if (status.status === 'Success' || status.status === 'Failed') {
          clearInterval(interval);
          setStatusCheckInterval(null);
          
          if (status.status === 'Success') {
            onPaymentSuccess();
          }
        }
      } catch (err) {
        console.error('Status check failed:', err);
      }
    }, 3000); // Check every 3 seconds
    
    setStatusCheckInterval(interval);
  };

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [statusCheckInterval]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setPhoneNumber('');
      setPaymentStatus(null);
      setCheckoutRequestId(null);
      setError(null);
      setIsProcessing(false);
    } else {
      // Clear interval when modal closes
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
        setStatusCheckInterval(null);
      }
    }
  }, [isOpen, statusCheckInterval]);

  // Get status display
  const getStatusDisplay = () => {
    if (!paymentStatus) return null;

    const status = paymentStatus.mpesaStatus || paymentStatus.status;
    
    switch (status) {
      case 'Success':
        return {
          icon: CheckCircleIcon,
          text: 'Payment Successful!',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
        };
      case 'Failed':
        return {
          icon: ExclamationTriangleIcon,
          text: 'Payment Failed',
          color: 'text-red-600',
          bgColor: 'bg-red-100',
        };
      case 'Pending':
        return {
          icon: ClockIcon,
          text: 'Payment Pending...',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
        };
      default:
        return {
          icon: ClockIcon,
          text: 'Processing...',
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
        };
    }
  };

  if (!isOpen) return null;

  const statusDisplay = getStatusDisplay();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DevicePhoneMobileIcon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">M-Pesa Payment</h2>
              <p className="text-sm text-gray-600">Pay with your mobile phone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Payment Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Payment Details</h3>
            
            {/* Amount - Prominently displayed */}
            <div className="bg-white rounded-lg p-4 mb-3 border-2 border-green-200">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                <p className="text-2xl font-bold text-green-600">{formatAmount(payment.amount)}</p>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Reference:</span>
                <span className="font-medium">{payment.accountReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Description:</span>
                <span className="font-medium text-xs">{payment.description}</span>
              </div>
            </div>
          </div>

          {/* Phone Number Input */}
          {!checkoutRequestId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="07XXXXXXXX or 2547XXXXXXXX"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isProcessing}
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter your M-Pesa registered phone number
              </p>
            </div>
          )}

          {/* Status Display */}
          {statusDisplay && (
            <div className={`p-4 rounded-lg ${statusDisplay.bgColor}`}>
              <div className="flex items-center gap-3">
                <statusDisplay.icon className={`w-6 h-6 ${statusDisplay.color}`} />
                <div>
                  <p className={`font-medium ${statusDisplay.color}`}>
                    {statusDisplay.text}
                  </p>
                  {paymentStatus?.transactionId && (
                    <p className="text-sm text-gray-600 mt-1">
                      Transaction ID: {paymentStatus.transactionId}
                    </p>
                  )}
                  {paymentStatus?.resultDescription && (
                    <p className="text-sm text-gray-600 mt-1">
                      {paymentStatus.resultDescription}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-100 rounded-lg">
              <div className="flex items-center gap-3">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Instructions */}
          {checkoutRequestId && !paymentStatus && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Payment Instructions</h4>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Check your phone for an M-Pesa prompt</li>
                <li>2. Enter your M-Pesa PIN when prompted</li>
                <li>3. Confirm the payment details</li>
                <li>4. Wait for confirmation</li>
              </ol>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {!checkoutRequestId && (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  onClick={handleInitiatePayment}
                  disabled={isProcessing || !phoneNumber.trim()}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Pay Now'
                  )}
                </button>
              </>
            )}
            
            {checkoutRequestId && paymentStatus?.status === 'Success' && (
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Close
              </button>
            )}
            
            {checkoutRequestId && paymentStatus?.status === 'Failed' && (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setCheckoutRequestId(null);
                    setPaymentStatus(null);
                    setError(null);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Try Again
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MpesaPaymentModal;
