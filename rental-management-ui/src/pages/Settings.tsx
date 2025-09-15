import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Cog6ToothIcon,
  UserIcon,
  BuildingOfficeIcon,
  BellIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  XMarkIcon,
  CheckCircleIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  AdjustmentsHorizontalIcon,
  ComputerDesktopIcon,
  EnvelopeIcon,
  ServerIcon,
  LockClosedIcon,
  UserGroupIcon,
  DocumentCheckIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { authAPI, settingsAPI } from '../services/api';
import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useCurrency } from '../contexts/CurrencyContext';
import formatCurrency from '../utils/formatCurrency';
import CurrencyRatesPanel from '../components/CurrencyRatesPanel';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState<{ [key: string]: string }>({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // CRUD state management
  const [showUserForm, setShowUserForm] = useState(false);
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'PropertyManager',
    phoneNumber: '',
    isActive: true
  });
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    isSystemRole: false,
    priority: 50
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Memoized API calls to prevent infinite loops
  const getSystemConfig = useCallback(() => settingsAPI.getSystemConfiguration(), []);
  const getAllUsers = useCallback(() => settingsAPI.getAllUsers(), []);
  const getAllRoles = useCallback(() => settingsAPI.getAllRoles(), []);
  const getAllPermissions = useCallback(() => settingsAPI.getAllPermissions(), []);
  const getAuditLogs = useCallback(() => settingsAPI.getAuditLogs({ page: 1, pageSize: 20 }), []);
  const getAllTemplates = useCallback(() => settingsAPI.getAllTemplates(), []);

  // API calls with fallback handling
  const [systemConfigState, refreshSystemConfig] = useApi(getSystemConfig, { immediate: false });
  const [usersState, refreshUsers] = useApi(getAllUsers, { immediate: false });
  const [rolesState, refreshRoles] = useApi(getAllRoles, { immediate: false });
  const [permissionsState, refreshPermissions] = useApi(getAllPermissions, { immediate: true });
  const [auditLogsState, refreshAuditLogs] = useApi(getAuditLogs, { immediate: false });
  const [templatesState, refreshTemplates] = useApi(getAllTemplates, { immediate: false });

  // Permissions editor state
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);

  // Add these state variables for permissions management
  const [selectedRole, setSelectedRole] = useState<string>('Admin');
  const [rolePermissions, setRolePermissions] = useState<{ [key: string]: string[] }>({});
  const [originalPermissions, setOriginalPermissions] = useState<{ [key: string]: string[] }>({});
  const [availablePermissions, setAvailablePermissions] = useState<any[]>([]);
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);
  const [permissionsModified, setPermissionsModified] = useState(false);
  const [rolesPermissions, setRolesPermissions] = useState<{ [key: string]: { [key: string]: string[] } }>({});

  // Trigger initial loads on mount
  useEffect(() => {
    refreshSystemConfig();
    refreshUsers();
    refreshRoles();
    refreshPermissions();
    refreshTemplates();
    refreshAuditLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: systemConfig, loading: configLoading, error: configError } = systemConfigState;
  const { data: users, loading: usersLoading, error: usersError } = usersState;
  const { data: roles, loading: rolesLoading, error: rolesError } = rolesState;
  const { data: permissions, loading: permissionsLoading, error: permissionsError } = permissionsState;
  const { data: auditLogs, loading: auditLogsLoading, error: auditLogsError } = auditLogsState;
  const { data: templates, loading: templatesLoading, error: templatesError } = templatesState;

  // Extract data from API responses (memoized to prevent infinite loops)
  const systemConfigData = useMemo(() => systemConfig?.data || systemConfig, [systemConfig]);
  const usersData = useMemo(() => Array.isArray(users) ? users : (users?.data || []), [users]);
  const rolesData = useMemo(() => Array.isArray(roles) ? roles : (roles?.data || []), [roles]);
  const permissionsData = useMemo(() => Array.isArray(permissions) ? permissions : (permissions?.data || []), [permissions]);
  const auditLogsData = useMemo(() => Array.isArray(auditLogs) ? auditLogs : (auditLogs?.data || []), [auditLogs]);
  const templatesData = useMemo(() => Array.isArray(templates) ? templates : (templates?.data || []), [templates]);

  // Auto-select Admin (or first) role when roles load and none selected
  useEffect(() => {
    if (!selectedRoleId && rolesData.length > 0) {
      const admin = rolesData.find((r: any) => (r.name || '').toLowerCase() === 'admin');
      const first = admin || rolesData[0];
      setSelectedRoleId(first.id);
      (async () => {
        try {
          const role = await settingsAPI.getRoleById(first.id);
          const permIds = (role?.permissions || []).map((p: any) => p.id);
          setSelectedPermissionIds(permIds);
        } catch {
          setSelectedPermissionIds([]);
        }
      })();
    }
  }, [selectedRoleId, rolesData]);

  // Ensure permissions load when tab is opened but data is empty
  useEffect(() => {
    const hasPerms = permissionsData.length > 0;
    if (activeTab === 'permissions' && !hasPerms && !permissionsLoading && !permissionsError) {
      refreshPermissions();
    }
  }, [activeTab, permissionsData, permissionsLoading, permissionsError, refreshPermissions]);

  // Initialize rolesPermissions with default data on component mount
  useEffect(() => {
    // Set initial permissions for all roles
    const initialPermissions: { [key: string]: { [key: string]: string[] } } = {};
    const rolesList = ['Admin', 'PropertyManager', 'MaintenanceStaff', 'Tenant'];
    
    rolesList.forEach(roleName => {
      initialPermissions[roleName] = getDefaultPermissionsForRole(roleName);
    });
    
    setRolesPermissions(initialPermissions);
  }, []);

  // Load permissions when role changes or tab is selected
  useEffect(() => {
    if (activeTab === 'permissions' && isAdmin) {
      loadPermissionsForRole(selectedRole);
      loadAvailablePermissions();
      loadAllRolesPermissions();
    }
  }, [activeTab, selectedRole]);

  // Function to load available permissions
  const loadAvailablePermissions = async () => {
    try {
      const response = await settingsAPI.getAllPermissions();
      const perms = Array.isArray(response) ? response : response.data || [];
      setAvailablePermissions(perms);
    } catch (error) {
      console.error('Error loading permissions:', error);
      // Use fallback permissions structure
      const fallbackModules = ['dashboard', 'properties', 'tenants', 'units', 'leases', 'payments', 'maintenance', 'documents', 'reports', 'settings', 'users'];
      const fallbackActions = ['view', 'create', 'edit', 'delete'];
      const fallbackPerms = fallbackModules.flatMap(module => 
        fallbackActions.map(action => ({
          module,
          action,
          name: `${module}.${action}`
        }))
      );
      setAvailablePermissions(fallbackPerms);
    }
  };

  // Function to load all roles' permissions for the matrix
  const loadAllRolesPermissions = async () => {
    try {
      const rolesResponse = await settingsAPI.getAllRoles();
      const roles = Array.isArray(rolesResponse) ? rolesResponse : rolesResponse.data || [];
      
      const allPerms: { [key: string]: { [key: string]: string[] } } = {};
      
      for (const role of roles) {
        const permMap: { [key: string]: string[] } = {};
        if (role.permissions) {
          role.permissions.forEach((perm: any) => {
            if (!permMap[perm.module]) {
              permMap[perm.module] = [];
            }
            permMap[perm.module].push(perm.action);
          });
        }
        allPerms[role.name] = permMap;
      }
      
      setRolesPermissions(allPerms);
    } catch (error) {
      console.error('Error loading all roles permissions:', error);
    }
  };

  // Function to load permissions for a specific role
  const loadPermissionsForRole = async (roleName: string) => {
    try {
      // Get role details with permissions
      const rolesResponse = await settingsAPI.getAllRoles();
      const roles = Array.isArray(rolesResponse) ? rolesResponse : rolesResponse.data || [];
      const role = roles.find((r: any) => r.name === roleName);
      
      if (role && role.permissions) {
        // Convert permissions array to module-action mapping
        const permMap: { [key: string]: string[] } = {};
        role.permissions.forEach((perm: any) => {
          if (!permMap[perm.module]) {
            permMap[perm.module] = [];
          }
          permMap[perm.module].push(perm.action);
        });
        setRolePermissions(permMap);
        setOriginalPermissions(JSON.parse(JSON.stringify(permMap)));
        setPermissionsModified(false);
      } else {
        // Load default permissions based on role
        const defaultPerms = getDefaultPermissionsForRole(roleName);
        setRolePermissions(defaultPerms);
        setOriginalPermissions(JSON.parse(JSON.stringify(defaultPerms)));
        setPermissionsModified(false);
      }
    } catch (error) {
      console.error('Error loading role permissions:', error);
      // Use default permissions
      const defaultPerms = getDefaultPermissionsForRole(roleName);
      setRolePermissions(defaultPerms);
      setOriginalPermissions(JSON.parse(JSON.stringify(defaultPerms)));
      setPermissionsModified(false);
    }
  };

  // Get default permissions for a role
  const getDefaultPermissionsForRole = (roleName: string): { [key: string]: string[] } => {
    switch (roleName) {
      case 'Admin':
        return {
          dashboard: ['view', 'create', 'edit', 'delete'],
          properties: ['view', 'create', 'edit', 'delete'],
          tenants: ['view', 'create', 'edit', 'delete'],
          units: ['view', 'create', 'edit', 'delete'],
          leases: ['view', 'create', 'edit', 'delete'],
          payments: ['view', 'create', 'edit', 'delete'],
          maintenance: ['view', 'create', 'edit', 'delete'],
          documents: ['view', 'create', 'edit', 'delete'],
          reports: ['view', 'create', 'edit', 'delete'],
          settings: ['view', 'create', 'edit', 'delete'],
          users: ['view', 'create', 'edit', 'delete']
        };
      case 'PropertyManager':
        return {
          dashboard: ['view'],
          properties: ['view', 'create', 'edit'],
          tenants: ['view', 'create', 'edit'],
          units: ['view', 'create', 'edit'],
          leases: ['view', 'create', 'edit'],
          payments: ['view', 'create'],
          maintenance: ['view', 'create', 'edit'],
          documents: ['view', 'create', 'edit'],
          reports: ['view'],
          settings: ['view'],
          users: []
        };
      case 'MaintenanceStaff':
        return {
          dashboard: ['view'],
          properties: ['view'],
          tenants: ['view'],
          units: ['view'],
          leases: [],
          payments: [],
          maintenance: ['view', 'create', 'edit'],
          documents: ['view'],
          reports: [],
          settings: [],
          users: []
        };
      case 'Tenant':
        return {
          dashboard: ['view'],
          properties: [],
          tenants: [],
          units: [],
          leases: ['view'],
          payments: ['view'],
          maintenance: ['view', 'create'],
          documents: ['view'],
          reports: [],
          settings: [],
          users: []
        };
      default:
        return {};
    }
  };

  // Handle permission checkbox change
  const handlePermissionChange = (module: string, action: string, checked: boolean) => {
    setRolePermissions(prev => {
      const newPerms = { ...prev };
      if (!newPerms[module]) {
        newPerms[module] = [];
      }
      
      if (checked) {
        if (!newPerms[module].includes(action)) {
          newPerms[module] = [...newPerms[module], action];
        }
      } else {
        newPerms[module] = newPerms[module].filter(a => a !== action);
      }
      
      return newPerms;
    });
    setPermissionsModified(true);
  };

  // Save permissions
  const handleSavePermissions = async () => {
    setIsSavingPermissions(true);
    
    try {
      // Step 1: Ensure all permissions exist in database
      console.log('Step 1: Creating permissions in database...');
      const permissionMap: { [key: string]: number } = {};
      
      for (const [module, actions] of Object.entries(rolePermissions)) {
        for (const action of actions) {
          const permKey = `${module}:${action}`;
          try {
            // Try to create the permission
            const response = await settingsAPI.createPermission({
              name: `${module}.${action}`,
              description: `${action} permission for ${module}`,
              module: module,
              action: action
            });
            if (response?.id || response?.data?.id) {
              permissionMap[permKey] = response?.id || response?.data?.id;
            }
          } catch (err) {
            // Permission might already exist, fetch it
            console.log(`Permission ${permKey} might exist, fetching...`);
          }
        }
      }
      
      // Step 2: Get all permissions to map names to IDs
      console.log('Step 2: Fetching all permissions...');
      const allPermsResponse = await settingsAPI.getAllPermissions();
      const allPerms = Array.isArray(allPermsResponse) ? allPermsResponse : allPermsResponse.data || [];
      
      // Build permission ID list
      const permissionIds: number[] = [];
      for (const [module, actions] of Object.entries(rolePermissions)) {
        for (const action of actions) {
          const perm = allPerms.find((p: any) => 
            p.module === module && p.action === action
          );
          if (perm?.id) {
            permissionIds.push(perm.id);
            console.log(`Found permission: ${module}:${action} with ID ${perm.id}`);
          }
        }
      }
      
      console.log('Permission IDs to save:', permissionIds);
      
      // Step 3: Get or create the role
      console.log('Step 3: Getting role...');
      const rolesResponse = await settingsAPI.getAllRoles();
      const roles = Array.isArray(rolesResponse) ? rolesResponse : rolesResponse.data || [];
      let role = roles.find((r: any) => r.name === selectedRole);
      
      if (!role) {
        console.log(`Creating role ${selectedRole}...`);
        role = await settingsAPI.createRole({
          name: selectedRole,
          description: `${selectedRole} role`,
          priority: 50,
          permissionIds: []
        });
      }
      
      // Step 4: Update the role with permissions
      console.log(`Step 4: Updating role ${selectedRole} with ${permissionIds.length} permissions...`);
      const updateResponse = await settingsAPI.updateRole(role.id, {
        description: role.description || `${selectedRole} role`,
        isActive: true,
        priority: role.priority || 50,
        permissionIds: permissionIds
      });
      
      console.log('Update response:', updateResponse);
      
      // Step 5: Update local state
      setOriginalPermissions(JSON.parse(JSON.stringify(rolePermissions)));
      setPermissionsModified(false);
      
      // Update matrix
      setRolesPermissions(prev => ({
        ...prev,
        [selectedRole]: rolePermissions
      }));
      
      // Reload permissions
      await loadAllRolesPermissions();
      
      alert(`Permissions saved successfully for ${selectedRole}! Users with this role will see changes on next login.`);
    } catch (error: any) {
      console.error('Error saving permissions:', error);
      console.error('Error details:', error.response?.data);
      alert(`Failed to save permissions: ${error.message || 'Unknown error'}`);
    } finally {
      setIsSavingPermissions(false);
    }
  };

  // Reset permissions
  const handleResetPermissions = () => {
    setRolePermissions(JSON.parse(JSON.stringify(originalPermissions)));
    setPermissionsModified(false);
  };

  // Debug logging removed to prevent infinite loops

  // Fallback data for when API is not available
  const fallbackUsers = [] as any[];

  const fallbackRoles = [] as any[];

  // Load data when user management tab is accessed
  // Removed tab-based refresher to avoid repeated triggers that can cause loops
  // useEffect(() => {
  //   if (activeTab === 'users') {
  //     // Only trigger if we don't have data and we're not already loading
  //     if ((!usersData || (Array.isArray(usersData) && usersData.length === 0)) && !usersLoading && !usersError) {
  //       console.log('Triggering refreshUsers()');
  //       refreshUsers();
  //     }
  //     if ((!rolesData || (Array.isArray(rolesData) && rolesData.length === 0)) && !rolesLoading && !rolesError) {
  //       console.log('Triggering refreshRoles()');
  //       refreshRoles();
  //     }
  //   }
  // }, [activeTab, refreshUsers, refreshRoles]);

  const userProfile = {
    name: user ? `${user.firstName} ${user.lastName}` : 'User',
    email: user?.email || '',
    role: user?.roleDisplayName || user?.role || 'User',
    avatar: user ? `${user.firstName[0]}${user.lastName[0]}` : 'U',
    phone: user?.phoneNumber || 'Not provided',
    company: 'RentManager Pro',
    lastLogin: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Unknown',
  };

  // Debug logging for user data (removed to prevent infinite loops)

  const validatePasswordForm = () => {
    const errors: { [key: string]: string } = {};

    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    if (!passwordForm.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePasswordForm()) return;

    setIsChangingPassword(true);
    setPasswordErrors({});

    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmNewPassword: passwordForm.confirmPassword
      });

      setPasswordSuccess(true);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => {
        setPasswordSuccess(false);
        setShowChangePassword(false);
      }, 2000);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to change password';
      setPasswordErrors({ general: errorMessage });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (passwordErrors[name]) {
      setPasswordErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // CRUD Handler Functions
  const validateUserForm = () => {
    const errors: { [key: string]: string } = {};

    if (!userForm.firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!userForm.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }
    if (!userForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(userForm.email)) {
      errors.email = 'Email is invalid';
    }
    if (!userForm.role) {
      errors.role = 'Role is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRoleForm = () => {
    const errors: { [key: string]: string } = {};

    if (!roleForm.name.trim()) {
      errors.name = 'Role name is required';
    }
    if (!roleForm.description.trim()) {
      errors.description = 'Description is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateUserForm()) return;

    setIsSubmitting(true);
    setFormErrors({});

    try {
      if (editingUser) {
        // Update existing user
        await settingsAPI.updateUserStatus({
          id: editingUser.id,
          ...userForm
        });
        console.log('User updated successfully');
      } else {
        // Create new user
        await settingsAPI.updateUserStatus(userForm);
        console.log('User created successfully');
      }

      // Reset form and refresh data
      setUserForm({
        firstName: '',
        lastName: '',
        email: '',
        role: 'PropertyManager',
        phoneNumber: '',
        isActive: true
      });
      setEditingUser(null);
      setShowUserForm(false);
      refreshUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      setFormErrors({ general: 'Failed to save user. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateRoleForm()) return;

    setIsSubmitting(true);
    setFormErrors({});

    try {
      if (editingRole) {
        // Update existing role
        await settingsAPI.updateRole(editingRole.id, roleForm);
        console.log('Role updated successfully');
      } else {
        // Create new role
        await settingsAPI.createRole(roleForm);
        console.log('Role created successfully');
      }

      // Reset form and refresh data
      setRoleForm({
        name: '',
        description: '',
        isSystemRole: false,
        priority: 50
      });
      setEditingRole(null);
      setShowRoleForm(false);
      refreshRoles();
    } catch (error: any) {
      console.error('Error saving role:', error);
      setFormErrors({ general: 'Failed to save role. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setUserForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || 'PropertyManager',
      phoneNumber: user.phoneNumber || '',
      isActive: user.isActive !== undefined ? user.isActive : true
    });
    setShowUserForm(true);
  };

  const handleEditRole = (role: any) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name || '',
      description: role.description || '',
      isSystemRole: role.isSystemRole || false,
      priority: role.priority || 50
    });
    setShowRoleForm(true);
  };

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await settingsAPI.updateUserStatus({ id: userId, isActive: false });
      console.log('User deactivated successfully');
      refreshUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      await settingsAPI.deleteRole(roleId);
      console.log('Role deleted successfully');
      refreshRoles();
    } catch (error: any) {
      console.error('Error deleting role:', error);
      alert('Failed to delete role. Please try again.');
    }
  };

  const handleFormInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    let fieldName = '';
    if (name.startsWith('user')) {
      // Convert userFirstName -> firstName, userLastName -> lastName, etc.
      fieldName = name.replace('user', '').charAt(0).toLowerCase() + name.replace('user', '').slice(1);
      setUserForm(prev => ({
        ...prev,
        [fieldName]: type === 'checkbox' ? checked : value
      }));
    } else if (name.startsWith('role')) {
      // Convert roleName -> name, roleDescription -> description, etc.
      fieldName = name.replace('role', '').charAt(0).toLowerCase() + name.replace('role', '').slice(1);
      setRoleForm(prev => ({
        ...prev,
        [fieldName]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) || 0 : value)
      }));
    }

    // Clear error for this field
    if (fieldName && formErrors[fieldName]) {
      setFormErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const resetForms = () => {
    setUserForm({
      firstName: '',
      lastName: '',
      email: '',
      role: 'PropertyManager',
      phoneNumber: '',
      isActive: true
    });
    setRoleForm({
      name: '',
      description: '',
      isSystemRole: false,
      priority: 50
    });
    setEditingUser(null);
    setEditingRole(null);
    setShowUserForm(false);
    setShowRoleForm(false);
    setFormErrors({});
  };

  const settingsTabs = [
    { id: 'general', name: 'General', icon: Cog6ToothIcon, description: 'Basic system settings' },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon, description: 'Password and access control' },
    { id: 'notifications', name: 'Notifications', icon: BellIcon, description: 'Email and alert settings' },
    { id: 'users', name: 'User Management', icon: UsersIcon, description: 'Manage users and roles' },
    { id: 'permissions', name: 'Permissions', icon: LockClosedIcon, description: 'Role-based access control' },
    { id: 'templates', name: 'Templates', icon: DocumentTextIcon, description: 'Notification templates' },
    { id: 'audit', name: 'Audit Logs', icon: ClipboardDocumentListIcon, description: 'System activity logs' },
    { id: 'profile', name: 'Profile', icon: UserIcon, description: 'Personal account settings' },
  ];

  const isAdmin = user?.role === 'Admin' || user?.role === 'admin';

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Company Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
            <label className="block text-sm font-medium text-gray-700">Company Name</label>
            <input
              type="text"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.general?.companyName || 'RentManager Pro'}
            />
      </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Company Email</label>
            <input
              type="email"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.general?.companyEmail || 'admin@rentmanager.com'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Company Phone</label>
            <input
              type="tel"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.general?.companyPhone || '+1 (555) 123-4567'}
            />
            </div>
          <CurrencyRatesPanel />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Company Address</label>
          <textarea
            rows={3}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            defaultValue={systemConfigData?.general?.companyAddress || '123 Main Street, City, State 12345'}
          />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Preferences</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Time Zone</label>
            <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
                </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Date Format</label>
            <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="MM/dd/yyyy">MM/dd/yyyy</option>
              <option value="dd/MM/yyyy">dd/MM/yyyy</option>
              <option value="yyyy-MM-dd">yyyy-MM-dd</option>
            </select>
                </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Language</label>
            <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
            </select>
              </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Items Per Page</label>
            <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            </div>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Password Policy</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Minimum Password Length</label>
            <input
              type="number"
              min="6"
              max="32"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.security?.passwordMinLength || 8}
            />
                </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password Expiry (Days)</label>
            <input
              type="number"
              min="0"
              max="365"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.security?.passwordExpiryDays || 90}
            />
                </div>
              </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              defaultChecked={systemConfigData?.security?.requireUppercase || true}
            />
            <label className="ml-2 text-sm text-gray-700">Require uppercase letters</label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              defaultChecked={systemConfigData?.security?.requireLowercase || true}
            />
            <label className="ml-2 text-sm text-gray-700">Require lowercase letters</label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              defaultChecked={systemConfigData?.security?.requireNumbers || true}
            />
            <label className="ml-2 text-sm text-gray-700">Require numbers</label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              defaultChecked={systemConfigData?.security?.requireSpecialChars || true}
            />
            <label className="ml-2 text-sm text-gray-700">Require special characters</label>
            </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Account Lockout</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
            <label className="block text-sm font-medium text-gray-700">Max Login Attempts</label>
            <input
              type="number"
              min="3"
              max="10"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.security?.maxLoginAttempts || 5}
            />
          </div>
            <div>
            <label className="block text-sm font-medium text-gray-700">Lockout Duration (Minutes)</label>
            <input
              type="number"
              min="5"
              max="1440"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.security?.lockoutDurationMinutes || 30}
            />
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Session Management</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Session Timeout (Minutes)</label>
            <input
              type="number"
              min="15"
              max="1440"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              defaultValue={systemConfigData?.security?.sessionTimeoutMinutes || 480}
            />
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              defaultChecked={systemConfigData?.security?.requireTwoFactor || false}
            />
            <label className="ml-2 text-sm text-gray-700">Require Two-Factor Authentication</label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUserManagement = () => (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Access Restricted</h3>
              <p className="mt-1 text-sm text-yellow-700">
                You need administrator privileges to manage users and roles.
              </p>
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <>
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Users</h3>
              <div className="flex space-x-2">
                <button 
                  onClick={() => {
                    console.log('Manual refresh triggered');
                    refreshUsers();
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Test API Call
                </button>
                <button 
                  onClick={() => {
                    resetForms();
                    setShowUserForm(true);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4 inline mr-2" />
                  Add User
                </button>
              </div>
            </div>

            {/* User Form Modal */}
            {showUserForm && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {editingUser ? 'Edit User' : 'Add New User'}
                      </h3>
                      <button
                        onClick={resetForms}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-6 w-6" />
                      </button>
                    </div>

                    {formErrors.general && (
                      <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
                        <p className="text-sm text-red-600">{formErrors.general}</p>
                      </div>
                    )}

                    <form onSubmit={handleUserSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">First Name</label>
                        <input
                          type="text"
                          name="userFirstName"
                          value={userForm.firstName}
                          onChange={handleFormInputChange}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.firstName ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formErrors.firstName && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.firstName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Last Name</label>
                        <input
                          type="text"
                          name="userLastName"
                          value={userForm.lastName}
                          onChange={handleFormInputChange}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.lastName ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formErrors.lastName && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.lastName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                          type="email"
                          name="userEmail"
                          value={userForm.email}
                          onChange={handleFormInputChange}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.email ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formErrors.email && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Role</label>
                        <select
                          name="userRole"
                          value={userForm.role}
                          onChange={handleFormInputChange}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.role ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        >
                          <option value="Admin">Admin</option>
                          <option value="PropertyManager">Property Manager</option>
                          <option value="MaintenanceStaff">Maintenance Staff</option>
                          <option value="Tenant">Tenant</option>
                        </select>
                        {formErrors.role && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.role}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                        <input
                          type="tel"
                          name="userPhoneNumber"
                          value={userForm.phoneNumber}
                          onChange={handleFormInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          name="userIsActive"
                          checked={userForm.isActive}
                          onChange={handleFormInputChange}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 text-sm text-gray-700">Active</label>
                      </div>

                      <div className="flex space-x-3 pt-4">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {isSubmitting ? 'Saving...' : (editingUser ? 'Update User' : 'Create User')}
                        </button>
                        <button
                          type="button"
                          onClick={resetForms}
                          className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
            
            {usersLoading ? (
              <LoadingSpinner />
            ) : usersError ? (
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <div className="flex">
                    <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">API Not Available</h3>
                      <p className="mt-1 text-sm text-yellow-700">
                        Using demo data. The settings API endpoints are not yet implemented on the backend.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {fallbackUsers.map((user: any) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                  <span className="text-sm font-medium text-gray-700">
                                    {user.firstName?.[0]}{user.lastName?.[0]}
                                  </span>
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.firstName} {user.lastName}
                                </div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button 
                              onClick={() => handleEditUser(user)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                              title="Edit User"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete User"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                {usersData && usersData.length > 0 && (
                  <div className="mb-4 bg-green-50 border border-green-200 rounded-md p-3">
                    <div className="flex">
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">Real Data Loaded</h3>
                        <p className="mt-1 text-sm text-green-700">
                          Showing {usersData.length} users from the database.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(usersData || []).map((user: any) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-700">
                                  {user.firstName?.[0]}{user.lastName?.[0]}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button 
                            onClick={() => handleEditUser(user)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                            title="Edit User"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete User"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!usersLoading && !usersError && (!usersData || usersData.length === 0)) && (
                  <div className="mt-4 text-sm text-gray-500">No users found.</div>
                )}
                {usersError && (
                  <div className="mt-4 text-sm text-red-600">Failed to load users.</div>
                )}
              </div>
            )}
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Roles</h3>
              <button 
                onClick={() => {
                  resetForms();
                  setShowRoleForm(true);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 inline mr-2" />
                Add Role
              </button>
            </div>

            {/* Role Form Modal */}
            {showRoleForm && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {editingRole ? 'Edit Role' : 'Add New Role'}
                      </h3>
                      <button
                        onClick={resetForms}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-6 w-6" />
                      </button>
                    </div>

                    {formErrors.general && (
                      <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
                        <p className="text-sm text-red-600">{formErrors.general}</p>
                      </div>
                    )}

                    <form onSubmit={handleRoleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Role Name</label>
                        <input
                          type="text"
                          name="roleName"
                          value={roleForm.name}
                          onChange={handleFormInputChange}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.name ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formErrors.name && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                          name="roleDescription"
                          value={roleForm.description}
                          onChange={handleFormInputChange}
                          rows={3}
                          className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                            formErrors.description ? 'border-red-300' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formErrors.description && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Priority</label>
                        <input
                          type="number"
                          name="rolePriority"
                          value={roleForm.priority}
                          onChange={handleFormInputChange}
                          min="1"
                          max="100"
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          name="roleIsSystemRole"
                          checked={roleForm.isSystemRole}
                          onChange={handleFormInputChange}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 text-sm text-gray-700">System Role</label>
                      </div>

                      <div className="flex space-x-3 pt-4">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {isSubmitting ? 'Saving...' : (editingRole ? 'Update Role' : 'Create Role')}
                        </button>
                        <button
                          type="button"
                          onClick={resetForms}
                          className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
            
            {rolesLoading ? (
              <LoadingSpinner />
            ) : rolesError ? (
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <div className="flex">
                    <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">API Not Available</h3>
                      <p className="mt-1 text-sm text-yellow-700">
                        Using demo data. The settings API endpoints are not yet implemented on the backend.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {fallbackRoles.map((role: any) => (
                    <div key={role.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">{role.name}</h4>
                          <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                          <div className="mt-2">
                            <span className="text-xs text-gray-500">
                              {role.userCount || 0} users
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <button 
                            onClick={() => handleEditRole(role)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit Role"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteRole(role.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Role"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(rolesData || []).map((role: any) => (
                  <div key={role.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{role.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                        <div className="mt-2">
                          <span className="text-xs text-gray-500">
                            {role.userCount || 0} users
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button 
                          onClick={() => handleEditRole(role)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Role"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Role"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
        </div>
      </div>
                ))}
                {(!rolesLoading && !rolesError && (!rolesData || rolesData.length === 0)) && (
                  <div className="col-span-full text-sm text-gray-500">No roles found.</div>
                )}
                {rolesError && (
                  <div className="col-span-full text-sm text-red-600">Failed to load roles.</div>
                )}
              </div>
            )}
              </div>
        </>
      )}
            </div>
  );

  const renderPermissions = () => {
    const modules = ['dashboard', 'properties', 'tenants', 'units', 'leases', 'payments', 'maintenance', 'documents', 'reports', 'settings', 'users'];
    const actions = ['view', 'create', 'edit', 'delete'];
    const roles = ['Admin', 'PropertyManager', 'MaintenanceStaff', 'Accountant', 'Tenant', 'Viewer'];

    return (
      <div className="space-y-6">
        {!isAdmin && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Admin Access Required</h3>
                <p className="mt-1 text-sm text-yellow-700">
                  Only administrators can manage permissions.
                </p>
              </div>
            </div>
          </div>
        )}

        {isAdmin && (
          <>
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Role Permissions</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-700">Select Role</label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      {roles.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => loadPermissionsForRole(selectedRole)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Reload
                  </button>
                </div>
              </div>
              
              <div className="space-y-4">
                {modules.map((module) => (
                  <div key={module} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 capitalize mb-3">{module}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {actions.map((action) => (
                        <label key={`${module}-${action}`} className="flex items-center">
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            checked={rolePermissions[module]?.includes(action) || false}
                            onChange={(e) => handlePermissionChange(module, action, e.target.checked)}
                            disabled={selectedRole === 'Admin'} // Admin always has all permissions
                          />
                          <span className="ml-2 text-sm text-gray-700 capitalize">{action}</span>
                        </label>
                      ))}
                    </div>
                    {(!rolePermissions[module] || rolePermissions[module].length === 0) && (
                      <p className="text-sm text-gray-500 mt-2">No permissions defined for this module.</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={handleResetPermissions}
                  disabled={!permissionsModified}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reset
                </button>
                <button
                  onClick={handleSavePermissions}
                  disabled={!permissionsModified || isSavingPermissions}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSavingPermissions ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Role Permissions Matrix</h3>
                <button
                  onClick={loadAllRolesPermissions}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Refresh Matrix
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Module</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Admin</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Property Manager</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Maintenance</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Tenant</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {modules.map((module) => {
                      // Get permissions for each role, using current state for selected role
                      const pmPerms = selectedRole === 'PropertyManager' 
                        ? rolePermissions[module] || [] 
                        : rolesPermissions['PropertyManager']?.[module] || [];
                      const msPerms = selectedRole === 'MaintenanceStaff' 
                        ? rolePermissions[module] || [] 
                        : rolesPermissions['MaintenanceStaff']?.[module] || [];
                      const tenantPerms = selectedRole === 'Tenant' 
                        ? rolePermissions[module] || [] 
                        : rolesPermissions['Tenant']?.[module] || [];
                      
                      return (
                        <tr key={module}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                            {module}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <CheckCircleIcon className="h-5 w-5 text-green-500 mx-auto" />
                          </td>
                          <td className="px-6 py-4 text-center">
                            {pmPerms.length > 0 ? (
                              pmPerms.includes('edit') || pmPerms.includes('create') ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <EyeIcon className="h-5 w-5 text-blue-500 mx-auto" title="View Only" />
                              )
                            ) : (
                              <XMarkIcon className="h-5 w-5 text-red-500 mx-auto" />
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {msPerms.length > 0 ? (
                              msPerms.includes('edit') || msPerms.includes('create') ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <EyeIcon className="h-5 w-5 text-blue-500 mx-auto" title="View Only" />
                              )
                            ) : (
                              <XMarkIcon className="h-5 w-5 text-red-500 mx-auto" />
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {tenantPerms.length > 0 ? (
                              tenantPerms.includes('edit') || tenantPerms.includes('create') ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <EyeIcon className="h-5 w-5 text-blue-500 mx-auto" title="View Only" />
                              )
                            ) : (
                              <XMarkIcon className="h-5 w-5 text-red-500 mx-auto" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  const renderNotifications = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Channels</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>
              <p className="text-sm text-gray-500">Send notifications via email</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">SMS Notifications</h4>
              <p className="text-sm text-gray-500">Send text message alerts</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">In-App Notifications</h4>
              <p className="text-sm text-gray-500">Show notifications in the application</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900">Push Notifications</h4>
              <p className="text-sm text-gray-500">Browser push notifications</p>
            </div>
            <input type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Events</h3>
        <div className="space-y-4">
          {[
            { name: 'Payment Received', description: 'When a tenant makes a payment' },
            { name: 'Payment Overdue', description: 'When rent payment is late' },
            { name: 'Lease Expiring', description: '30 days before lease expiration' },
            { name: 'Maintenance Request', description: 'New maintenance request submitted' },
            { name: 'Maintenance Completed', description: 'When maintenance work is done' },
            { name: 'Document Uploaded', description: 'When new documents are added' },
            { name: 'New Message', description: 'When receiving a new message' },
          ].map((event) => (
            <div key={event.name} className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-sm font-medium text-gray-900">{event.name}</h4>
                <p className="text-sm text-gray-500">{event.description}</p>
              </div>
              <input type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" defaultChecked />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Timing</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Lease Expiry Warning (Days)</label>
            <input type="number" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" defaultValue={30} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Payment Overdue Warning (Days)</label>
            <input type="number" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" defaultValue={3} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderTemplates = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Notification Templates</h3>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            <PlusIcon className="h-4 w-4 inline mr-2" />
            Add Template
          </button>
        </div>
        <div className="space-y-4">
          {[
            { name: 'Payment Received', category: 'Payment', type: 'Email', status: 'Active' },
            { name: 'Lease Expiry Warning', category: 'Lease', type: 'Email', status: 'Active' },
            { name: 'Maintenance Request Received', category: 'Maintenance', type: 'Email', status: 'Active' },
            { name: 'Welcome New Tenant', category: 'Tenant', type: 'Email', status: 'Active' },
            { name: 'Payment Reminder', category: 'Payment', type: 'SMS', status: 'Draft' },
          ].map((template) => (
            <div key={template.name} className="border rounded-lg p-4 flex justify-between items-center">
              <div>
                <h4 className="text-sm font-medium text-gray-900">{template.name}</h4>
                <div className="mt-1 flex space-x-4 text-sm text-gray-500">
                  <span>Category: {template.category}</span>
                  <span>Type: {template.type}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${
                  template.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {template.status}
                </span>
                <button className="text-blue-600 hover:text-blue-900">
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button className="text-red-600 hover:text-red-900">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAuditLogs = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Audit Logs</h3>
        <div className="mb-4 flex space-x-4">
          <select className="border-gray-300 rounded-md shadow-sm">
            <option>All Actions</option>
            <option>Create</option>
            <option>Update</option>
            <option>Delete</option>
            <option>Login</option>
          </select>
          <select className="border-gray-300 rounded-md shadow-sm">
            <option>All Users</option>
            <option>Admin</option>
            <option>Property Manager</option>
          </select>
          <input type="date" className="border-gray-300 rounded-md shadow-sm" />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { time: '2 hours ago', user: 'John Doe', action: 'UPDATE', entity: 'Settings', details: 'Updated company email' },
                { time: '3 hours ago', user: 'Jane Smith', action: 'CREATE', entity: 'User', details: 'Created new user account' },
                { time: '5 hours ago', user: 'Admin', action: 'DELETE', entity: 'Role', details: 'Deleted custom role' },
                { time: '1 day ago', user: 'John Doe', action: 'LOGIN', entity: 'Auth', details: 'User login successful' },
                { time: '2 days ago', user: 'System', action: 'UPDATE', entity: 'Backup', details: 'Automatic backup completed' },
              ].map((log, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.user}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      log.action === 'CREATE' ? 'bg-green-100 text-green-800' :
                      log.action === 'UPDATE' ? 'bg-blue-100 text-blue-800' :
                      log.action === 'DELETE' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.entity}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderProfileSettings = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h3>
        <div className="flex items-center space-x-6">
          <div className="h-20 w-20 flex-shrink-0">
            <div className="h-20 w-20 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-2xl font-medium text-gray-700">{userProfile.avatar}</span>
            </div>
            </div>
          <div className="flex-1">
            <h4 className="text-lg font-medium text-gray-900">{userProfile.name}</h4>
            <p className="text-sm text-gray-500">{userProfile.email}</p>
            <p className="text-sm text-gray-500">Role: {userProfile.role}</p>
            <p className="text-sm text-gray-500">Last Login: {userProfile.lastLogin}</p>
            </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
        {showChangePassword ? (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {passwordErrors.general && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <p className="text-sm text-red-600">{passwordErrors.general}</p>
            </div>
            )}
            
            {passwordSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <div className="flex">
                  <CheckCircleIcon className="h-5 w-5 text-green-400" />
                  <p className="ml-2 text-sm text-green-600">Password changed successfully!</p>
                </div>
              </div>
            )}

                  <div>
              <label className="block text-sm font-medium text-gray-700">Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordInputChange}
                className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  passwordErrors.currentPassword ? 'border-red-300' : 'border-gray-300'
                }`}
                required
                    />
                    {passwordErrors.currentPassword && (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword}</p>
                    )}
                  </div>

                  <div>
              <label className="block text-sm font-medium text-gray-700">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordInputChange}
                className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  passwordErrors.newPassword ? 'border-red-300' : 'border-gray-300'
                }`}
                required
                    />
                    {passwordErrors.newPassword && (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword}</p>
                    )}
                  </div>

                  <div>
              <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordInputChange}
                className={`mt-1 block w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
                  passwordErrors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                }`}
                required
                    />
                    {passwordErrors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmPassword}</p>
                    )}
                  </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isChangingPassword ? 'Changing...' : 'Change Password'}
              </button>
                  <button
                    type="button"
                    onClick={() => setShowChangePassword(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowChangePassword(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Change Password
          </button>
        )}
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'security':
        return renderSecuritySettings();
      case 'notifications':
        return renderNotifications();
      case 'users':
        return renderUserManagement();
      case 'permissions':
        return renderPermissions();
      case 'templates':
        return renderTemplates();
      case 'audit':
        return renderAuditLogs();
      case 'profile':
        return renderProfileSettings();
      default:
        return (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {settingsTabs.find(tab => tab.id === activeTab)?.name} Settings
            </h3>
            <p className="text-gray-500">This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">
            Manage your system configuration, user permissions, and account settings.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="space-y-1">
              {settingsTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div>{tab.name}</div>
                      <div className="text-xs text-gray-500">{tab.description}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
                </div>

          {/* Main Content */}
          <div className="flex-1">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;