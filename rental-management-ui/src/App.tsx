import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PermissionProvider } from './contexts/PermissionContext.js';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Tenants from './pages/Tenants';
import Payments from './pages/Payments';
import Maintenance from './pages/Maintenance';
import Documents from './pages/Documents';
import Units from './pages/Units';
import Leases from './pages/Leases';
import Calendar from './pages/Calendar';
import Reports from './pages/Reports';
import Messages from './pages/Messages';
import Users from './pages/Users';
import Notifications from './pages/Notifications';
import NotificationManagement from './pages/NotificationManagement';
import Settings from './pages/Settings';
import ApiTest from './pages/ApiTest';
import MpesaTest from './pages/MpesaTest';
import LandingPage from './pages/LandingPage';
import NotificationContainer from './components/NotificationContainer';
import { CurrencyProvider } from './contexts/CurrencyContext';

// Token cleanup function to prevent infinite loops
const cleanupInvalidTokens = () => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  
  // If we have tokens but they might be invalid, clear them to prevent infinite loops
  if (accessToken && refreshToken) {
    try {
      // Check if access token is expired (basic check)
      const tokenPayload = JSON.parse(atob(accessToken.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      if (tokenPayload.exp < currentTime) {
        // Token is expired, clear all tokens
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    } catch (error) {
      // If we can't parse the token, it's invalid - clear it
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }
};

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Debug logging
  console.log('ProtectedRoute: isAuthenticated =', isAuthenticated, 'isLoading =', isLoading);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Role-based Protected Route Component
const RoleProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles: string[];
}> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to access this page. This feature is only available to {allowedRoles.join(' and ')}.
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Current user role: {user?.role || 'No role found'}
            </p>
            <p className="text-sm text-gray-500">
              Please contact your administrator if you believe this is an error.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// App Routes Component
const AppRoutes: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      
      <Route path="/app/*" element={
        <ProtectedRoute>
          <div className="flex h-screen bg-gradient-to-br from-gray-100 to-blue-50">
            <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
            <main className="flex-1 overflow-y-auto p-2">
              <Routes>
                <Route path="/" element={<Navigate to="/app/properties" replace />} />
                <Route path="/dashboard" element={
                  <RoleProtectedRoute allowedRoles={['Admin', 'PropertyManager']}>
                    <Dashboard />
                  </RoleProtectedRoute>
                } />
                <Route path="/properties" element={<Properties />} />
                <Route path="/properties/:id" element={<PropertyDetail />} />
                <Route path="/units" element={<Units />} />
                <Route path="/tenants" element={<Tenants />} />
                <Route path="/leases" element={<Leases />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/users" element={<Users />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/notification-management" element={
                  <RoleProtectedRoute allowedRoles={['Admin', 'PropertyManager']}>
                    <NotificationManagement />
                  </RoleProtectedRoute>
                } />
                <Route path="/settings" element={<Settings />} />
                <Route path="/api-test" element={<ApiTest />} />
                <Route path="/mpesa-test" element={<MpesaTest />} />
              </Routes>
            </main>
          </div>
        </ProtectedRoute>
      } />
    </Routes>
  );
};

// Main App Component
const App: React.FC = () => {
  // Clean up invalid tokens on app startup to prevent infinite loops
  useEffect(() => {
    cleanupInvalidTokens();
  }, []);

  return (
    <AuthProvider>
      <PermissionProvider>
        <CurrencyProvider>
          <Router>
            <AppRoutes />
            <NotificationContainer />
          </Router>
        </CurrencyProvider>
      </PermissionProvider>
    </AuthProvider>
  );
};

export default App;
