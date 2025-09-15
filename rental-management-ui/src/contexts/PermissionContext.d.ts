export interface PermissionContextType {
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

export declare function usePermissions(): PermissionContextType;
export declare const PermissionProvider: React.FC<{ children: React.ReactNode }>;



