import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  KeyIcon,
  DocumentTextIcon,
  CreditCardIcon,
  WrenchScrewdriverIcon,
  FolderIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  XMarkIcon,
  UsersIcon,
  DevicePhoneMobileIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../contexts/PermissionContext.js';
import CurrencySelector from './CurrencySelector';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { canAccess, isLoading, permissions } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sidebarCollapsed');
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem('sidebarCollapsed', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const allMenuItems = [
    { name: 'Dashboard', icon: HomeIcon, path: '/app/dashboard', module: 'dashboard' },
    { name: 'Properties', icon: BuildingOfficeIcon, path: '/app/properties', module: 'properties' },
    { name: 'Tenants', icon: UserGroupIcon, path: '/app/tenants', module: 'tenants' },
    { name: 'Units', icon: KeyIcon, path: '/app/units', module: 'units' },
    { name: 'Leases', icon: DocumentTextIcon, path: '/app/leases', module: 'leases' },
    { name: 'Payments', icon: CreditCardIcon, path: '/app/payments', module: 'payments' },
    { name: 'Maintenance', icon: WrenchScrewdriverIcon, path: '/app/maintenance', module: 'maintenance' },
    { name: 'Documents', icon: FolderIcon, path: '/app/documents', module: 'documents' },
    { name: 'Calendar', icon: CalendarIcon, path: '/app/calendar', module: 'calendar' },
    { name: 'Messages', icon: ChatBubbleLeftRightIcon, path: '/app/messages', module: 'messages' },
    { name: 'Users', icon: UsersIcon, path: '/app/users', module: 'users' },
    { name: 'Notifications', icon: BellIcon, path: '/app/notifications', module: 'notifications' },
    { name: 'Reports', icon: ChartBarIcon, path: '/app/reports', module: 'reports' },
    { name: 'Settings', icon: Cog6ToothIcon, path: '/app/settings', module: 'settings' },
    { name: 'M-Pesa Test', icon: DevicePhoneMobileIcon, path: '/app/mpesa-test', module: 'payments' },
  ];

  // Wait for permissions to load
  if (isLoading) {
    return (
      <div className={`fixed inset-y-0 left-0 z-50 ${collapsed ? 'w-20' : 'w-64'} bg-white/80 backdrop-blur border border-gray-200 shadow-lg rounded-r-2xl transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:mx-4 lg:my-4`}>
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-500">Loading permissions...</div>
        </div>
      </div>
    );
  }

  // Filter menu items based on actual permissions
  const menuItems = allMenuItems.filter(item => {
    const hasAccess = canAccess(item.module);
    console.log(`🔍 Sidebar: Checking access for ${item.module}: ${hasAccess}`);
    return hasAccess;
  });
  
  console.log('🔍 Sidebar: Filtered menu items:', menuItems.map(item => item.name));

  return (
    <div className={`fixed inset-y-0 left-0 z-50 ${collapsed ? 'w-20' : 'w-64'} bg-white/80 backdrop-blur border border-gray-200 shadow-lg hover:shadow-xl rounded-r-2xl transform ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:mx-4 lg:my-4`}>
      {/* Sidebar Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
        <div className="flex items-center">
          <BuildingOfficeIcon className="h-8 w-8 text-blue-600" />
          <span className={`ml-2 text-xl font-semibold text-gray-800 transition-opacity duration-200 ${collapsed ? 'opacity-0 pointer-events-none select-none w-0' : 'opacity-100'} overflow-hidden`}>RentManagerPro</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Desktop collapse toggle */}
          <button
            onClick={toggleCollapsed}
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronDoubleRightIcon className="w-5 h-5" />
            ) : (
              <ChevronDoubleLeftIcon className="w-5 h-5" />
            )}
          </button>
          {/* Mobile close */}
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* User Profile Section */}
      <div className={`p-4 border-b border-gray-200 ${collapsed ? 'px-3' : ''}`}>
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className={`ml-3 transition-all duration-200 ${collapsed ? 'opacity-0 pointer-events-none select-none w-0' : 'opacity-100'}`}>
            <p className="text-sm font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{user?.role || 'User'}</p>
          </div>
        </div>
        
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              MAIN
            </p>
          )}
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                onClick={() => {
                  if (isOpen) {
                    toggleSidebar();
                  }
                }}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className={`h-5 w-5 flex-shrink-0 ${collapsed ? 'mr-0' : 'mr-3'}`} />
                <span className={`font-medium transition-opacity duration-200 ${collapsed ? 'opacity-0 pointer-events-none select-none w-0' : 'opacity-100'}`}>{item.name}</span>
              </Link>
            );
          })}
        </div>

      </nav>

      {/* Logout */}
      <div className="mt-auto p-4 border-t border-gray-200">
        {!collapsed && (
          <CurrencySelector className="mb-3" />
        )}
        <button
          onClick={handleLogout}
          className={`sidebar-item w-full text-left ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Logout' : undefined}
        >
          <ArrowLeftOnRectangleIcon className={`h-5 w-5 ${collapsed ? 'mr-0' : 'mr-3'}`} />
          <span className={`font-medium ${collapsed ? 'hidden' : ''}`}>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;