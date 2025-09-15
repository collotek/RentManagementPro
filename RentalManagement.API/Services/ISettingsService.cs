using RentalManagement.Core.DTOs;

namespace RentalManagement.API.Services;

public interface ISettingsService
{
    // System Settings
    Task<List<SystemSettingDto>> GetAllSettingsAsync();
    Task<SystemSettingDto?> GetSettingByKeyAsync(string key);
    Task<SystemConfigurationDto> GetSystemConfigurationAsync();
    Task<SystemSettingDto> CreateSettingAsync(CreateSystemSettingDto dto, int userId);
    Task<SystemSettingDto> UpdateSettingAsync(int id, UpdateSystemSettingDto dto, int userId);
    Task<bool> DeleteSettingAsync(int id);
    Task<bool> UpdateSystemConfigurationAsync(SystemConfigurationDto config, int userId);

    // User Roles
    Task<List<UserRoleDto>> GetAllRolesAsync();
    Task<UserRoleDto?> GetRoleByIdAsync(int id);
    Task<UserRoleDto> CreateRoleAsync(CreateUserRoleDto dto);
    Task<UserRoleDto> UpdateRoleAsync(int id, UpdateUserRoleDto dto);
    Task<bool> DeleteRoleAsync(int id);
    Task<bool> AssignRoleToUserAsync(int userId, int roleId);

    // Permissions
    Task<List<PermissionDto>> GetAllPermissionsAsync();
    Task<List<PermissionDto>> GetPermissionsByModuleAsync(string module);
    Task<PermissionDto> CreatePermissionAsync(CreatePermissionDto dto);
    Task<PermissionDto> UpdatePermissionAsync(int id, CreatePermissionDto dto);
    Task<bool> DeletePermissionAsync(int id);

    // User Management
    Task<List<UserManagementDto>> GetAllUsersAsync();
    Task<UserManagementDto?> GetUserByIdAsync(int id);
    Task<bool> UpdateUserStatusAsync(UpdateUserStatusDto dto);
    Task<bool> UpdateUserRoleAsync(UpdateUserRoleDto dto);
    Task<bool> ResetUserPasswordAsync(int userId, string newPassword);
    Task<bool> LockUserAsync(int userId, DateTime? lockoutEnd = null);
    Task<bool> UnlockUserAsync(int userId);

    // Audit Logs
    Task<List<AuditLogDto>> GetAuditLogsAsync(AuditLogFilterDto filter);
    Task<AuditLogDto?> GetAuditLogByIdAsync(int id);
    Task<bool> LogAuditEventAsync(string entityType, int entityId, string action, 
        string? oldValues = null, string? newValues = null, string? description = null, 
        int? userId = null, string? ipAddress = null, string? userAgent = null);

    // Notification Templates
    Task<List<NotificationTemplateDto>> GetAllTemplatesAsync();
    Task<NotificationTemplateDto?> GetTemplateByIdAsync(int id);
    Task<NotificationTemplateDto> CreateTemplateAsync(CreateNotificationTemplateDto dto, int userId);
    Task<NotificationTemplateDto> UpdateTemplateAsync(int id, UpdateNotificationTemplateDto dto, int userId);
    Task<bool> DeleteTemplateAsync(int id);
    Task<List<NotificationTemplateDto>> GetTemplatesByCategoryAsync(string category);

    // Permission Checking
    Task<bool> HasPermissionAsync(int userId, string module, string action, string? resource = null);
    Task<List<string>> GetUserPermissionsAsync(int userId);
    Task<bool> CanGrantPermissionAsync(int userId, string module, string action, string? resource = null);
}
