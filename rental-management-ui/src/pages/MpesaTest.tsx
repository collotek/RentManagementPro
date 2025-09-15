import React, { useState } from 'react';
import {
  DevicePhoneMobileIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const MpesaTest: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTestPayment = async () => {
    if (!phoneNumber.trim()) {
      setError('Please enter your phone number');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Format phone number
      let formattedPhone = phoneNumber.replace(/\D/g, '');
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '254' + formattedPhone.substring(1);
      }
      if (!formattedPhone.startsWith('254')) {
        formattedPhone = '254' + formattedPhone;
      }

      const response = await fetch('/api/mpesa/test-stkpush', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          phoneNumber: formattedPhone,
          amount: amount,
          accountReference: 'TEST-PAYMENT',
          transactionDesc: 'Test M-Pesa Payment',
          paymentId: 1,
          tenantId: 1,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Payment initiation failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <DevicePhoneMobileIcon className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">M-Pesa Payment Test</h1>
            <p className="text-gray-600">Test the M-Pesa STK Push integration</p>
          </div>

          <div className="space-y-6">
            {/* Phone Number Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="07XXXXXXXX or 2547XXXXXXXX"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isProcessing}
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter your M-Pesa registered phone number (use test number: 254708374149 for sandbox)
              </p>
            </div>

            {/* Amount Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (KES)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isProcessing}
              />
            </div>

            {/* Test Button */}
            <button
              onClick={handleTestPayment}
              disabled={isProcessing || !phoneNumber.trim()}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Testing Payment...
                </>
              ) : (
                <>
                  <DevicePhoneMobileIcon className="w-5 h-5" />
                  Test M-Pesa Payment
                </>
              )}
            </button>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                  <p className="text-red-600">{error}</p>
                </div>
              </div>
            )}

            {/* Success Result */}
            {result && (
              <div className="p-6 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <CheckCircleIcon className="w-6 h-6 text-green-600" />
                  <h3 className="text-lg font-semibold text-green-900">Payment Initiated Successfully!</h3>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Checkout Request ID:</span>
                    <span className="font-mono text-gray-900">{result.checkoutRequestId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Merchant Request ID:</span>
                    <span className="font-mono text-gray-900">{result.merchantRequestId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customer Message:</span>
                    <span className="text-gray-900">{result.customerMessage}</span>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Next Steps:</h4>
                  <ol className="text-sm text-blue-800 space-y-1">
                    <li>1. Check your phone for an M-Pesa prompt</li>
                    <li>2. Enter your M-Pesa PIN when prompted</li>
                    <li>3. Confirm the payment details</li>
                    <li>4. Wait for confirmation</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Testing Instructions:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Use the sandbox test number: <code className="bg-gray-200 px-1 rounded">254708374149</code></li>
                <li>• The amount will be deducted from the test account</li>
                <li>• You'll receive a prompt on your phone to enter your PIN</li>
                <li>• The payment will be recorded in the database</li>
                <li>• Check the webhook.site URL for callback data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MpesaTest;
