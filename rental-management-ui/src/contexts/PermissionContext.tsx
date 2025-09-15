import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface PermissionContextType {
  permissions: Set<string>;
  hasPermission: (module: string, action: string) => boolean;
  canAccess: (module: string) => boolean;
  canView: (module: string) => boolean;
  canCreate: (module: string) => boolean;
  canEdit: (module: string) => boolean;
  canDelete: (module: string) => boolean;
  refreshPermissions: () => Promise<void>;
  isLoading: boolean;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

export const usePermissions = () => {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};

export const PermissionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  const refreshPermissions = async () => {
    if (!user) {
      setPermissions(new Set());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    // Admin gets all permissions
    if (user.role === 'Admin') {
      const allModules = ['dashboard', 'properties', 'tenants', 'units', 'leases', 
                         'payments', 'maintenance', 'documents', 'reports', 'settings', 
                         'users', 'calendar', 'messages', 'notifications'];
      const allActions = ['view', 'create', 'edit', 'delete'];
      const adminPerms = new Set<string>();
      
      allModules.forEach(module => {
        allActions.forEach(action => {
          adminPerms.add(`${module}:${action}`);
        });
      });
      
      setPermissions(adminPerms);
    } else {
      // For other roles, use predefined permissions
      const rolePermissions: { [key: string]: string[] } = {
        PropertyManager: [
          'dashboard:view', 'properties:view', 'properties:create', 'properties:edit',
          'tenants:view', 'tenants:create', 'tenants:edit',
          'units:view', 'units:create', 'units:edit',
          'leases:view', 'leases:create', 'leases:edit',
          'payments:view', 'payments:create',
          'maintenance:view', 'maintenance:create', 'maintenance:edit',
          'documents:view', 'documents:create', 'documents:edit',
          'reports:view', 'settings:view'
        ],
        MaintenanceStaff: [
          'dashboard:view', 'properties:view', 'tenants:view', 'units:view',
          'maintenance:view', 'maintenance:create', 'maintenance:edit',
          'documents:view'
        ],
        Tenant: [
          'dashboard:view', 'leases:view', 'payments:view',
          'maintenance:view', 'maintenance:create', 'documents:view'
        ]
      };
      
      const userPerms = new Set<string>(rolePermissions[user.role] || ['dashboard:view']);
      setPermissions(userPerms);
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    refreshPermissions();
  }, [user]);

  const hasPermission = (module: string, action: string): boolean => {
    if (!user) return false;
    if (user.role === 'Admin') return true;
    return permissions.has(`${module}:${action}`);
  };

  const canAccess = (module: string): boolean => hasPermission(module, 'view');
  const canView = (module: string): boolean => hasPermission(module, 'view');
  const canCreate = (module: string): boolean => hasPermission(module, 'create');
  const canEdit = (module: string): boolean => hasPermission(module, 'edit');
  const canDelete = (module: string): boolean => hasPermission(module, 'delete');

  return (
    <PermissionContext.Provider value={{
      permissions,
      hasPermission,
      canAccess,
      canView,
      canCreate,
      canEdit,
      canDelete,
      refreshPermissions,
      isLoading
    }}>
      {children}
    </PermissionContext.Provider>
  );
};