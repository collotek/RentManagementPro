import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { settingsAPI } from '../services/api';

const PermissionContext = createContext(undefined);

export const usePermissions = () => {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
};

export const PermissionProvider = ({ children }) => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);

  const refreshPermissions = async () => {
    console.log('🔄 PermissionContext: refreshPermissions called', { user: user?.email, role: user?.role });
    
    if (!user) {
      console.log('❌ PermissionContext: No user, clearing permissions');
      setPermissions(new Set());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    try {
      // Admin gets all permissions
      if (user.role === 'Admin') {
        console.log('👑 PermissionContext: Admin user - granting all permissions');
        const adminPerms = new Set();
        ['dashboard', 'properties', 'tenants', 'units', 'leases', 'payments', 
         'maintenance', 'documents', 'reports', 'settings', 'users', 'calendar', 
         'messages', 'notifications'].forEach(module => {
          ['view', 'create', 'edit', 'delete'].forEach(action => {
            adminPerms.add(`${module}:${action}`);
          });
        });
        console.log('🎯 PermissionContext: Admin permissions set:', Array.from(adminPerms));
        setPermissions(adminPerms);
      } else {
        console.log('📡 PermissionContext: Loading permissions from backend...');
        // Load permissions from backend
        const response = await settingsAPI.getCurrentUserPermissions();
        console.log('📡 PermissionContext: Raw API response:', response);
        
        const permList = Array.isArray(response) ? response : response.data || [];
        console.log('📡 PermissionContext: Permission list:', permList);
        
        const userPerms = new Set();
        permList.forEach(perm => {
          // Handle format: "module:action:resource"
          const parts = perm.split(':');
          if (parts.length >= 2) {
            const module = parts[0];
            const action = parts[1];
            const permKey = `${module}:${action}`;
            userPerms.add(permKey);
            console.log(`✅ PermissionContext: Added permission: ${permKey}`);
          } else {
            console.log(`❌ PermissionContext: Invalid permission format: ${perm}`);
          }
        });
        
        console.log('🎯 PermissionContext: Final permissions set:', Array.from(userPerms));
        setPermissions(userPerms);
      }
    } catch (error) {
      console.error('❌ PermissionContext: Error loading permissions:', error);
      // Minimal fallback - only dashboard view
      console.log('⚠️ PermissionContext: Using minimal fallback permissions');
      setPermissions(new Set(['dashboard:view']));
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    refreshPermissions();
  }, [user]);

  const hasPermission = (module, action) => {
    const permKey = `${module}:${action}`;
    const result = !user ? false : 
                  user.role === 'Admin' ? true : 
                  permissions.has('*:*') ? true : 
                  permissions.has(permKey);
    
    console.log(`🔍 PermissionContext: hasPermission(${module}, ${action}) = ${result}`, {
      user: user?.email,
      role: user?.role,
      permKey,
      permissions: Array.from(permissions)
    });
    
    return result;
  };

  const canAccess = (module) => hasPermission(module, 'view');
  const canView = (module) => hasPermission(module, 'view');
  const canCreate = (module) => hasPermission(module, 'create');
  const canEdit = (module) => hasPermission(module, 'edit');
  const canDelete = (module) => hasPermission(module, 'delete');

  return React.createElement(PermissionContext.Provider, {
    value: {
      permissions,
      hasPermission,
      canAccess,
      canView,
      canCreate,
      canEdit,
      canDelete,
      refreshPermissions,
      isLoading
    }
  }, children);
};
