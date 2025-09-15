import React, { useState } from 'react';
import { XMarkIcon, CheckCircleIcon, XCircleIcon, ClockIcon, UserIcon } from '@heroicons/react/24/outline';

interface WorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentTitle: string;
  currentStatus: string;
  onStatusChange: (newStatus: string, comments?: string) => void;
  isLoading?: boolean;
}

const WorkflowModal: React.FC<WorkflowModalProps> = ({
  isOpen,
  onClose,
  documentTitle,
  currentStatus,
  onStatusChange,
  isLoading = false
}) => {
  const [newStatus, setNewStatus] = useState(currentStatus);
  const [comments, setComments] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const workflowSteps = [
    { id: 'draft', name: 'Draft', description: 'Document is being prepared', color: 'gray' },
    { id: 'pending_review', name: 'Pending Review', description: 'Awaiting approval', color: 'yellow' },
    { id: 'approved', name: 'Approved', description: 'Document approved', color: 'green' },
    { id: 'rejected', name: 'Rejected', description: 'Document rejected', color: 'red' },
    { id: 'archived', name: 'Archived', description: 'Document archived', color: 'blue' }
  ];

  const getStatusColor = (status: string) => {
    const step = workflowSteps.find(s => s.id === status);
    return step?.color || 'gray';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'pending_review':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const handleStatusUpdate = async () => {
    if (newStatus === currentStatus) {
      onClose();
      return;
    }

    setIsUpdating(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onStatusChange(newStatus, comments);
      alert('✅ Workflow status updated successfully!');
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('❌ Failed to update status. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <ClockIcon className="h-6 w-6 mr-2 text-blue-600" />
              Workflow Management
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">
              <strong>Document:</strong> {documentTitle}
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Current Status:</span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(currentStatus)}-100 text-${getStatusColor(currentStatus)}-800`}>
                {getStatusIcon(currentStatus)}
                <span className="ml-1">{workflowSteps.find(s => s.id === currentStatus)?.name || currentStatus}</span>
              </span>
            </div>
          </div>

          {/* Workflow Steps */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Workflow Steps</h4>
            <div className="space-y-2">
              {workflowSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                    newStatus === step.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  onClick={() => setNewStatus(step.id)}
                >
                  <div className="flex-shrink-0 mr-3">
                    {getStatusIcon(step.id)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{step.name}</div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>
                  {newStatus === step.id && (
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comments (Optional)
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Add comments about this status change..."
            />
          </div>

          {/* Workflow History */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Activity</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                <UserIcon className="h-4 w-4 text-gray-400" />
                <div className="flex-1">
                  <div className="text-xs text-gray-600">Status changed to {workflowSteps.find(s => s.id === currentStatus)?.name}</div>
                  <div className="text-xs text-gray-400">2 hours ago by System Administrator</div>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                <UserIcon className="h-4 w-4 text-gray-400" />
                <div className="flex-1">
                  <div className="text-xs text-gray-600">Document created</div>
                  <div className="text-xs text-gray-400">1 day ago by System Administrator</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={isUpdating}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleStatusUpdate}
              disabled={isUpdating || newStatus === currentStatus}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isUpdating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                'Update Status'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowModal;
