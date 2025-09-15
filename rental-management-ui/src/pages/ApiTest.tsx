import React from 'react';
import { authAPI, propertiesAPI, tenantsAPI } from '../services/api';
import { useApi } from '../hooks/useApi';

const ApiTest: React.FC = () => {
  const [healthState, refreshHealth] = useApi(authAPI.health);
  const [propertiesState, refreshProperties] = useApi(propertiesAPI.getAll);
  const [tenantsState, refreshTenants] = useApi(tenantsAPI.getAll);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">API Test Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Check */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Health Check</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Status:</span>
              <span className={`px-2 py-1 rounded text-sm ${
                healthState.loading ? 'bg-yellow-100 text-yellow-800' :
                healthState.error ? 'bg-red-100 text-red-800' :
                'bg-green-100 text-green-800'
              }`}>
                {healthState.loading ? 'Loading...' : 
                 healthState.error ? 'Error' : 'Healthy'}
              </span>
            </div>
            {healthState.data && (
              <div className="text-sm text-gray-600">
                <div>Status: {healthState.data.status}</div>
                <div>Timestamp: {new Date(healthState.data.timestamp).toLocaleString()}</div>
              </div>
            )}
            {healthState.error && (
              <div className="text-sm text-red-600">
                Error: {healthState.error}
              </div>
            )}
            <button
              onClick={refreshHealth}
              disabled={healthState.loading}
              className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {healthState.loading ? 'Checking...' : 'Check Health'}
            </button>
          </div>
        </div>

        {/* Properties */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Properties</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Count:</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                {propertiesState.loading ? '...' : 
                 propertiesState.data ? propertiesState.data.length : '0'}
              </span>
            </div>
            {propertiesState.error && (
              <div className="text-sm text-red-600">
                Error: {propertiesState.error}
              </div>
            )}
            <button
              onClick={refreshProperties}
              disabled={propertiesState.loading}
              className="w-full mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {propertiesState.loading ? 'Loading...' : 'Load Properties'}
            </button>
          </div>
        </div>

        {/* Tenants */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Tenants</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Count:</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                {tenantsState.loading ? '...' : 
                 tenantsState.data ? tenantsState.data.length : '0'}
              </span>
            </div>
            {tenantsState.error && (
              <div className="text-sm text-red-600">
                Error: {tenantsState.error}
              </div>
            )}
            <button
              onClick={refreshTenants}
              disabled={tenantsState.loading}
              className="w-full mt-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {tenantsState.loading ? 'Loading...' : 'Load Tenants'}
            </button>
          </div>
        </div>
      </div>

      {/* Response Data Display */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Response Data</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-medium mb-2">Health Response</h3>
            <pre className="text-xs text-gray-700 overflow-auto">
              {JSON.stringify(healthState.data, null, 2)}
            </pre>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-medium mb-2">Properties Response</h3>
            <pre className="text-xs text-gray-700 overflow-auto">
              {JSON.stringify(propertiesState.data?.slice(0, 3), null, 2)}
            </pre>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-medium mb-2">Tenants Response</h3>
            <pre className="text-xs text-gray-700 overflow-auto">
              {JSON.stringify(tenantsState.data?.slice(0, 3), null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTest;
