// Configuration for the application
export const config = {
  // API Configuration
  api: {
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5006',
    timeout: 10000,
  },
  
  // App Configuration
  app: {
    name: 'RentManager Pro',
    version: '1.0.0',
    environment: process.env.REACT_APP_ENV || 'development',
  },
  
  // Feature Flags
  features: {
    enableSearch: true,
    enableFiltering: true,
    enablePagination: true,
    enableRealTimeUpdates: false, // Can be enabled later with SignalR
  },
};

export default config;
