import React, { useState } from 'react';
import { 
  ServerIcon, 
  ComputerDesktopIcon, 
  WifiIcon, 
  NoSymbolIcon,
  ArrowPathIcon,
  CogIcon
} from '@heroicons/react/24/outline';
import { dataConfig, setUseMockData, setOfflineMode, isDevelopment } from '../config/dataConfig';
import { dataService } from '../services/dataService';

interface DataManagementPanelProps {
  onDataRefresh?: () => void;
}

const DataManagementPanel: React.FC<DataManagementPanelProps> = ({ onDataRefresh }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [useMockData, setUseMockDataState] = useState(dataConfig.useMockData);
  const [offlineMode, setOfflineModeState] = useState(dataConfig.offlineMode);

  const handleToggleMockData = () => {
    const newValue = !useMockData;
    setUseMockDataState(newValue);
    setUseMockData(newValue);
  };

  const handleToggleOfflineMode = () => {
    const newValue = !offlineMode;
    setOfflineModeState(newValue);
    setOfflineMode(newValue);
  };

  const handleClearCache = () => {
    dataService.clearCache();
    localStorage.removeItem('mockDocuments');
    if (onDataRefresh) {
      onDataRefresh();
    }
    alert('Cache cleared successfully!');
  };

  const handleRefreshData = () => {
    dataService.clearCache();
    if (onDataRefresh) {
      onDataRefresh();
    }
  };

  if (!isDevelopment) {
    return null; // Only show in development
  }

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition-colors z-50"
        title="Data Management"
      >
        <CogIcon className="h-6 w-6" />
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 bg-white border border-gray-200 rounded-lg shadow-xl p-4 w-80 z-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Management</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <NoSymbolIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Data Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Source
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleToggleMockData}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    useMockData
                      ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                      : 'bg-green-100 text-green-800 border border-green-300'
                  }`}
                >
                  {useMockData ? (
                    <>
                      <ComputerDesktopIcon className="h-4 w-4 mr-2" />
                      Mock Data
                    </>
                  ) : (
                    <>
                      <ServerIcon className="h-4 w-4 mr-2" />
                      API Data
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {useMockData 
                  ? 'Using local mock data for development'
                  : 'Using real API data from server'
                }
              </p>
            </div>

            {/* Offline Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offline Mode
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleToggleOfflineMode}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    offlineMode
                      ? 'bg-red-100 text-red-800 border border-red-300'
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}
                >
                  {offlineMode ? (
                    <>
                      <NoSymbolIcon className="h-4 w-4 mr-2" />
                      Offline
                    </>
                  ) : (
                    <>
                      <WifiIcon className="h-4 w-4 mr-2" />
                      Online
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {offlineMode 
                  ? 'Simulating offline conditions'
                  : 'Normal online operation'
                }
              </p>
            </div>

            {/* Actions */}
            <div className="border-t pt-4">
              <div className="space-y-2">
                <button
                  onClick={handleRefreshData}
                  className="w-full flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <ArrowPathIcon className="h-4 w-4 mr-2" />
                  Refresh Data
                </button>
                <button
                  onClick={handleClearCache}
                  className="w-full flex items-center justify-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                >
                  Clear Cache
                </button>
              </div>
            </div>

            {/* Status */}
            <div className="border-t pt-4">
              <div className="text-xs text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>Environment:</span>
                  <span className="font-medium">{process.env.NODE_ENV}</span>
                </div>
                <div className="flex justify-between">
                  <span>Online Status:</span>
                  <span className={`font-medium ${navigator.onLine ? 'text-green-600' : 'text-red-600'}`}>
                    {navigator.onLine ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Cache Status:</span>
                  <span className="font-medium text-blue-600">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DataManagementPanel;
