// Data configuration for controlling API vs Mock data usage
export interface DataConfig {
  useMockData: boolean;
  apiTimeout: number;
  cacheEnabled: boolean;
  offlineMode: boolean;
  fallbackToLocal: boolean;
}

// Environment-based configuration
const getDataConfig = (): DataConfig => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Check for environment variables or localStorage overrides
  const useMockData = 
    process.env.REACT_APP_USE_MOCK_DATA === 'true' ||
    localStorage.getItem('useMockData') === 'true' ||
    (isDevelopment && process.env.REACT_APP_USE_MOCK_DATA !== 'false');
  
  const offlineMode = 
    process.env.REACT_APP_OFFLINE_MODE === 'true' ||
    localStorage.getItem('offlineMode') === 'true' ||
    !navigator.onLine;
  
  return {
    useMockData,
    apiTimeout: 10000, // 10 seconds
    cacheEnabled: true,
    offlineMode,
    fallbackToLocal: true
  };
};

export const dataConfig = getDataConfig();

// Helper functions for configuration
export const setUseMockData = (useMock: boolean): void => {
  localStorage.setItem('useMockData', useMock.toString());
  window.location.reload(); // Reload to apply changes
};

export const setOfflineMode = (offline: boolean): void => {
  localStorage.setItem('offlineMode', offline.toString());
  window.location.reload(); // Reload to apply changes
};

// Environment detection
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';
export const isTest = process.env.NODE_ENV === 'test';

// Feature flags
export const features = {
  enableOfflineMode: true,
  enableCaching: true,
  enableMockData: isDevelopment,
  enableDebugMode: isDevelopment,
  enablePerformanceMonitoring: isProduction
};
