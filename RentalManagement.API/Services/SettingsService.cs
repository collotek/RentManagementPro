using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.DTOs;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using System.Security.Claims;
using System.Text.Json;
using System.Text;
using BC = BCrypt.Net.BCrypt;

namespace RentalManagement.API.Services;

public class SettingsService : ISettingsService
{
    private readonly RentalManagementContext _context;
    private readonly ILogger<SettingsService> _logger;

    public SettingsService(RentalManagementContext context, ILogger<SettingsService> logger)
    {
        _context = context;
        _logger = logger;
    }

    // System Settings Methods
    public async Task<List<SystemSettingDto>> GetAllSettingsAsync()
    {
        var settings = await _context.SystemSettings
            .Include(s => s.UpdatedByUser)
            .OrderBy(s => s.Category)
            .ThenBy(s => s.Key)
            .ToListAsync();

        return settings.Select(MapToDto).ToList();
    }

    public async Task<SystemSettingDto?> GetSettingByKeyAsync(string key)
    {
        var setting = await _context.SystemSettings
            .Include(s => s.UpdatedByUser)
            .FirstOrDefaultAsync(s => s.Key == key);

        return setting == null ? null : MapToDto(setting);
    }

    public async Task<SystemConfigurationDto> GetSystemConfigurationAsync()
    {
        var settings = await _context.SystemSettings.ToListAsync();
        var config = new SystemConfigurationDto();

        foreach (var setting in settings)
        {
            var value = setting.IsEncrypted ? DecryptValue(setting.Value) : setting.Value;
            ApplySettingToConfiguration(config, setting.Category, setting.Key, value);
        }

        return config;
    }

    public async Task<SystemSettingDto> CreateSettingAsync(CreateSystemSettingDto dto, int userId)
    {
        // Check if key already exists
        if (await _context.SystemSettings.AnyAsync(s => s.Key == dto.Key))
            throw new InvalidOperationException($"Setting with key '{dto.Key}' already exists");

        var setting = new SystemSettings
        {
            Key = dto.Key,
            Value = dto.IsEncrypted ? EncryptValue(dto.Value) : dto.Value,
            Description = dto.Description,
            Category = dto.Category,
            DataType = dto.DataType,
            IsEncrypted = dto.IsEncrypted,
            IsReadOnly = dto.IsReadOnly,
            MinValue = dto.MinValue,
            MaxValue = dto.MaxValue,
            AllowedValues = dto.AllowedValues,
            UpdatedBy = userId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.SystemSettings.Add(setting);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("SystemSettings", setting.Id, "CREATE", 
            null, JsonSerializer.Serialize(dto), $"Created setting: {setting.Key}", userId);

        return MapToDto(setting);
    }

    public async Task<SystemSettingDto> UpdateSettingAsync(int id, UpdateSystemSettingDto dto, int userId)
    {
        var setting = await _context.SystemSettings.FindAsync(id);
        if (setting == null)
            throw new ArgumentException("Setting not found");

        if (setting.IsReadOnly)
            throw new InvalidOperationException("Cannot update read-only setting");

        var oldValues = JsonSerializer.Serialize(new { setting.Value, setting.Description });

        setting.Value = setting.IsEncrypted ? EncryptValue(dto.Value) : dto.Value;
        setting.Description = dto.Description;
        setting.UpdatedBy = userId;
        setting.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("SystemSettings", setting.Id, "UPDATE", 
            oldValues, JsonSerializer.Serialize(dto), $"Updated setting: {setting.Key}", userId);

        return MapToDto(setting);
    }

    public async Task<bool> DeleteSettingAsync(int id)
    {
        var setting = await _context.SystemSettings.FindAsync(id);
        if (setting == null) return false;

        if (setting.IsReadOnly)
            throw new InvalidOperationException("Cannot delete read-only setting");

        _context.SystemSettings.Remove(setting);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("SystemSettings", id, "DELETE", 
            JsonSerializer.Serialize(setting), null, $"Deleted setting: {setting.Key}");

        return true;
    }

    // Helper methods for configuration mapping
    private void SetGeneralSetting(GeneralSettingsDto general, string key, string value)
    {
        switch (key.ToLower())
        {
            case "company_name": general.CompanyName = value; break;
            case "company_address": general.CompanyAddress = value; break;
            case "company_phone": general.CompanyPhone = value; break;
            case "company_email": general.CompanyEmail = value; break;
            case "timezone": general.TimeZone = value; break;
            case "currency": general.Currency = value; break;
            case "date_format": general.DateFormat = value; break;
            case "time_format": general.TimeFormat = value; break;
            case "language": general.Language = value; break;
        }
    }

    private void SetSecuritySetting(SecuritySettingsDto security, string key, string value)
    {
        switch (key.ToLower())
        {
            case "password_min_length": 
                if (int.TryParse(value, out int minLength)) security.PasswordMinLength = minLength; break;
            case "require_uppercase": 
                if (bool.TryParse(value, out bool requireUpper)) security.RequireUppercase = requireUpper; break;
            case "require_lowercase": 
                if (bool.TryParse(value, out bool requireLower)) security.RequireLowercase = requireLower; break;
            case "require_numbers": 
                if (bool.TryParse(value, out bool requireNumbers)) security.RequireNumbers = requireNumbers; break;
            case "require_special_chars": 
                if (bool.TryParse(value, out bool requireSpecial)) security.RequireSpecialChars = requireSpecial; break;
            case "password_expiry_days": 
                if (int.TryParse(value, out int expiryDays)) security.PasswordExpiryDays = expiryDays; break;
            case "max_login_attempts": 
                if (int.TryParse(value, out int maxAttempts)) security.MaxLoginAttempts = maxAttempts; break;
            case "lockout_duration_minutes": 
                if (int.TryParse(value, out int lockoutDuration)) security.LockoutDurationMinutes = lockoutDuration; break;
            case "session_timeout_minutes": 
                if (int.TryParse(value, out int sessionTimeout)) security.SessionTimeoutMinutes = sessionTimeout; break;
            case "require_two_factor": 
                if (bool.TryParse(value, out bool require2FA)) security.RequireTwoFactor = require2FA; break;
            case "enable_audit_logging": 
                if (bool.TryParse(value, out bool enableAudit)) security.EnableAuditLogging = enableAudit; break;
        }
    }

    private void SetNotificationSetting(NotificationSettingsDto notifications, string key, string value)
    {
        switch (key.ToLower())
        {
            case "email_enabled": 
                if (bool.TryParse(value, out bool emailEnabled)) notifications.EmailEnabled = emailEnabled; break;
            case "sms_enabled": 
                if (bool.TryParse(value, out bool smsEnabled)) notifications.SmsEnabled = smsEnabled; break;
            case "push_enabled": 
                if (bool.TryParse(value, out bool pushEnabled)) notifications.PushEnabled = pushEnabled; break;
            case "in_app_enabled": 
                if (bool.TryParse(value, out bool inAppEnabled)) notifications.InAppEnabled = inAppEnabled; break;
            case "notify_payment_received": 
                if (bool.TryParse(value, out bool notifyPayment)) notifications.NotifyOnPaymentReceived = notifyPayment; break;
            case "notify_payment_overdue": 
                if (bool.TryParse(value, out bool notifyOverdue)) notifications.NotifyOnPaymentOverdue = notifyOverdue; break;
            case "notify_maintenance_request": 
                if (bool.TryParse(value, out bool notifyMaintenance)) notifications.NotifyOnMaintenanceRequest = notifyMaintenance; break;
            case "notify_lease_expiry": 
                if (bool.TryParse(value, out bool notifyLease)) notifications.NotifyOnLeaseExpiry = notifyLease; break;
            case "lease_expiry_warning_days": 
                if (int.TryParse(value, out int leaseDays)) notifications.LeaseExpiryWarningDays = leaseDays; break;
            case "payment_overdue_warning_days": 
                if (int.TryParse(value, out int paymentDays)) notifications.PaymentOverdueWarningDays = paymentDays; break;
        }
    }

    private void SetUISetting(UISettingsDto ui, string key, string value)
    {
        switch (key.ToLower())
        {
            case "theme": ui.Theme = value; break;
            case "primary_color": ui.PrimaryColor = value; break;
            case "secondary_color": ui.SecondaryColor = value; break;
            case "items_per_page": 
                if (int.TryParse(value, out int itemsPerPage)) ui.ItemsPerPage = itemsPerPage; break;
            case "show_welcome_message": 
                if (bool.TryParse(value, out bool showWelcome)) ui.ShowWelcomeMessage = showWelcome; break;
            case "enable_animations": 
                if (bool.TryParse(value, out bool enableAnimations)) ui.EnableAnimations = enableAnimations; break;
            case "compact_mode": 
                if (bool.TryParse(value, out bool compactMode)) ui.CompactMode = compactMode; break;
        }
    }

    private void SetEmailSetting(EmailSettingsDto email, string key, string value)
    {
        switch (key.ToLower())
        {
            case "smtp_server": email.SmtpServer = value; break;
            case "smtp_port": 
                if (int.TryParse(value, out int port)) email.SmtpPort = port; break;
            case "smtp_use_ssl": 
                if (bool.TryParse(value, out bool useSsl)) email.SmtpUseSsl = useSsl; break;
            case "smtp_username": email.SmtpUsername = value; break;
            case "smtp_password": email.SmtpPassword = value; break;
            case "from_email": email.FromEmail = value; break;
            case "from_name": email.FromName = value; break;
            case "enable_email_notifications": 
                if (bool.TryParse(value, out bool enableEmail)) email.EnableEmailNotifications = enableEmail; break;
        }
    }

    private void SetBackupSetting(BackupSettingsDto backup, string key, string value)
    {
        switch (key.ToLower())
        {
            case "enable_auto_backup": 
                if (bool.TryParse(value, out bool enableBackup)) backup.EnableAutoBackup = enableBackup; break;
            case "backup_frequency_days": 
                if (int.TryParse(value, out int frequency)) backup.BackupFrequencyDays = frequency; break;
            case "retention_days": 
                if (int.TryParse(value, out int retention)) backup.RetentionDays = retention; break;
            case "backup_location": backup.BackupLocation = value; break;
            case "compress_backups": 
                if (bool.TryParse(value, out bool compress)) backup.CompressBackups = compress; break;
            case "encrypt_backups": 
                if (bool.TryParse(value, out bool encrypt)) backup.EncryptBackups = encrypt; break;
        }
    }

    private string EncryptValue(string value)
    {
        // Simple encryption - in production, use proper encryption
        var bytes = Encoding.UTF8.GetBytes(value);
        return Convert.ToBase64String(bytes);
    }

    private string DecryptValue(string encryptedValue)
    {
        // Simple decryption - in production, use proper decryption
        var bytes = Convert.FromBase64String(encryptedValue);
        return Encoding.UTF8.GetString(bytes);
    }

    private void ApplySettingToConfiguration(SystemConfigurationDto config, string category, string key, string value)
    {
        switch (category.ToLower())
        {
            case "general":
                SetGeneralSetting(config.General, key, value);
                break;
            case "security":
                SetSecuritySetting(config.Security, key, value);
                break;
            case "notifications":
                SetNotificationSetting(config.Notifications, key, value);
                break;
            case "ui":
                SetUISetting(config.UI, key, value);
                break;
            case "email":
                SetEmailSetting(config.Email, key, value);
                break;
            case "backup":
                SetBackupSetting(config.Backup, key, value);
                break;
        }
    }

    private async Task UpdateConfigurationSection<T>(string category, T section, int userId)
    {
        var properties = typeof(T).GetProperties();
        foreach (var prop in properties)
        {
            var key = $"{category}_{ConvertToSnakeCase(prop.Name)}";
            var value = prop.GetValue(section)?.ToString() ?? "";
            
            var setting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == key);
            if (setting != null)
            {
                setting.Value = setting.IsEncrypted ? EncryptValue(value) : value;
                setting.UpdatedBy = userId;
                setting.UpdatedAt = DateTime.UtcNow;
            }
            else
            {
                _context.SystemSettings.Add(new SystemSettings
                {
                    Key = key,
                    Value = value,
                    Category = category,
                    DataType = GetDataType(prop.PropertyType),
                    UpdatedBy = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                });
            }
        }
        await _context.SaveChangesAsync();
    }

    private string ConvertToSnakeCase(string input)
    {
        return string.Concat(input.Select((x, i) => i > 0 && char.IsUpper(x) ? "_" + x.ToString() : x.ToString())).ToLower();
    }

    private string GetDataType(Type type)
    {
        if (type == typeof(bool) || type == typeof(bool?)) return "boolean";
        if (type == typeof(int) || type == typeof(int?) || 
            type == typeof(long) || type == typeof(long?) ||
            type == typeof(decimal) || type == typeof(decimal?) ||
            type == typeof(double) || type == typeof(double?)) return "number";
        return "string";
    }

    private SystemSettingDto MapToDto(SystemSettings setting)
    {
        return new SystemSettingDto
        {
            Id = setting.Id,
            Key = setting.Key,
            Value = setting.IsEncrypted ? "***ENCRYPTED***" : setting.Value,
            Description = setting.Description,
            Category = setting.Category,
            DataType = setting.DataType,
            IsEncrypted = setting.IsEncrypted,
            IsReadOnly = setting.IsReadOnly,
            MinValue = setting.MinValue,
            MaxValue = setting.MaxValue,
            AllowedValues = setting.AllowedValues,
            CreatedAt = setting.CreatedAt,
            UpdatedAt = setting.UpdatedAt,
            UpdatedBy = setting.UpdatedBy,
            UpdatedByName = setting.UpdatedByUser?.FullName
        };
    }

    public async Task<bool> UpdateSystemConfigurationAsync(SystemConfigurationDto config, int userId)
    {
        var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // Update General Settings
            await UpdateConfigurationSection("general", config.General, userId);
            await UpdateConfigurationSection("security", config.Security, userId);
            await UpdateConfigurationSection("notifications", config.Notifications, userId);
            await UpdateConfigurationSection("ui", config.UI, userId);
            await UpdateConfigurationSection("email", config.Email, userId);
            await UpdateConfigurationSection("backup", config.Backup, userId);

            await transaction.CommitAsync();
        return true;
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            _logger.LogError(ex, "Error updating system configuration");
            throw;
        }
    }

    #region User Roles

    public async Task<List<UserRoleDto>> GetAllRolesAsync()
    {
        var roles = await _context.UserRoles
            .Include(r => r.Permissions)
                .ThenInclude(rp => rp.Permission)
            .Include(r => r.Users)
            .OrderByDescending(r => r.Priority)
            .ToListAsync();

        return roles.Select(r => new UserRoleDto
        {
            Id = r.Id,
            Name = r.Name,
            Description = r.Description,
            IsActive = r.IsActive,
            IsSystemRole = r.IsSystemRole,
            Priority = r.Priority,
            CreatedAt = r.CreatedAt,
            UpdatedAt = r.UpdatedAt,
            UserCount = r.Users.Count,
            Permissions = r.Permissions.Select(rp => new PermissionDto
            {
                Id = rp.Permission.Id,
                Name = rp.Permission.Name,
                Description = rp.Permission.Description,
                Module = rp.Permission.Module,
                Action = rp.Permission.Action,
                Resource = rp.Permission.Resource,
                IsActive = rp.Permission.IsActive,
                CreatedAt = rp.Permission.CreatedAt
            }).ToList()
        }).ToList();
    }
    public async Task<UserRoleDto?> GetRoleByIdAsync(int id)
    {
        var role = await _context.UserRoles
            .Include(r => r.Permissions)
                .ThenInclude(rp => rp.Permission)
            .Include(r => r.Users)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (role == null) return null;

        return new UserRoleDto
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description,
            IsActive = role.IsActive,
            IsSystemRole = role.IsSystemRole,
            Priority = role.Priority,
            CreatedAt = role.CreatedAt,
            UpdatedAt = role.UpdatedAt,
            UserCount = role.Users.Count,
            Permissions = role.Permissions.Select(rp => new PermissionDto
            {
                Id = rp.Permission.Id,
                Name = rp.Permission.Name,
                Description = rp.Permission.Description,
                Module = rp.Permission.Module,
                Action = rp.Permission.Action,
                Resource = rp.Permission.Resource,
                IsActive = rp.Permission.IsActive,
                CreatedAt = rp.Permission.CreatedAt
            }).ToList()
        };
    }
    public async Task<UserRoleDto> CreateRoleAsync(CreateUserRoleDto dto)
    {
        var role = new UserRole
        {
            Name = dto.Name,
            Description = dto.Description,
            IsActive = true,
            IsSystemRole = false,
            Priority = dto.Priority,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.UserRoles.Add(role);
        await _context.SaveChangesAsync();

        // Add permissions if provided
        if (dto.PermissionIds?.Any() == true)
        {
            foreach (var permissionId in dto.PermissionIds)
            {
                _context.RolePermissions.Add(new RolePermission
                {
                    RoleId = role.Id,
                    PermissionId = permissionId,
                    CreatedAt = DateTime.UtcNow
                });
            }
            await _context.SaveChangesAsync();
        }

        await LogAuditEventAsync("UserRole", role.Id, "CREATE", 
            null, JsonSerializer.Serialize(dto), $"Created role: {role.Name}");

        return await GetRoleByIdAsync(role.Id) ?? 
            throw new InvalidOperationException("Failed to retrieve created role");
    }

    public async Task<UserRoleDto> UpdateRoleAsync(int id, UpdateUserRoleDto dto)
    {
        var role = await _context.UserRoles
            .Include(r => r.Permissions)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (role == null)
            throw new ArgumentException("Role not found");

        // Update basic properties
        role.Description = dto.Description;
        role.IsActive = dto.IsActive;
        role.Priority = dto.Priority;
        role.UpdatedAt = DateTime.UtcNow;

        // Clear existing permissions
        _context.RolePermissions.RemoveRange(role.Permissions);
        await _context.SaveChangesAsync();
        
        // Add new permissions
        if (dto.PermissionIds?.Any() == true)
        {
            foreach (var permissionId in dto.PermissionIds)
            {
                _context.RolePermissions.Add(new RolePermission
                {
                    RoleId = role.Id,
                    PermissionId = permissionId,
                    CreatedAt = DateTime.UtcNow
                });
            }
        }
        
        await _context.SaveChangesAsync();
        
        // Log the change
        _logger.LogInformation($"Updated role {role.Name} with {dto.PermissionIds?.Count ?? 0} permissions");
        
        return await GetRoleByIdAsync(role.Id) ?? throw new InvalidOperationException("Failed to retrieve updated role");
    }

    public async Task<bool> DeleteRoleAsync(int id)
    {
        var role = await _context.UserRoles.FindAsync(id);
        if (role == null) return false;

        if (role.IsSystemRole)
            throw new InvalidOperationException("Cannot delete system role");

        // Check if role has users
        var userCount = await _context.Users.CountAsync(u => u.Role.ToString() == role.Name);
        if (userCount > 0)
            throw new InvalidOperationException($"Cannot delete role with {userCount} assigned users");

        _context.UserRoles.Remove(role);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("UserRole", id, "DELETE", 
            JsonSerializer.Serialize(role), null, $"Deleted role: {role.Name}");

        return true;
    }

    public async Task<bool> AssignRoleToUserAsync(int userId, int roleId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        // Update user's custom role
        user.CustomRoleId = roleId;
        user.UpdatedAt = DateTime.UtcNow;
        
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("User", user.Id, "ROLE_ASSIGN", 
            null, JsonSerializer.Serialize(new { RoleId = roleId }), $"Assigned role to user: {user.Email}");

        return true;
    }

    #endregion

    #region Permissions

    public async Task<List<PermissionDto>> GetAllPermissionsAsync()
    {
        var permissions = await _context.Permissions
            .OrderBy(p => p.Module)
            .ThenBy(p => p.Action)
            .ToListAsync();

        return permissions.Select(p => new PermissionDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Module = p.Module,
            Action = p.Action,
            Resource = p.Resource,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt
        }).ToList();
    }

    public async Task<List<PermissionDto>> GetPermissionsByModuleAsync(string module)
    {
        var permissions = await _context.Permissions
            .Where(p => p.Module.ToLower() == module.ToLower())
            .OrderBy(p => p.Action)
            .ToListAsync();

        return permissions.Select(p => new PermissionDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Module = p.Module,
            Action = p.Action,
            Resource = p.Resource,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt
        }).ToList();
    }

    public async Task<PermissionDto> CreatePermissionAsync(CreatePermissionDto dto)
    {
        // Check if permission already exists
        var existingPermission = await _context.Permissions
            .FirstOrDefaultAsync(p => p.Module.ToLower() == dto.Module.ToLower() && 
                                     p.Action.ToLower() == dto.Action.ToLower());
        
        if (existingPermission != null)
            return new PermissionDto
            {
                Id = existingPermission.Id,
                Name = existingPermission.Name,
                Description = existingPermission.Description,
                Module = existingPermission.Module,
                Action = existingPermission.Action,
                Resource = existingPermission.Resource,
                IsActive = existingPermission.IsActive,
                CreatedAt = existingPermission.CreatedAt
            };

        var permission = new Permission
        {
            Name = dto.Name,
            Description = dto.Description,
            Module = dto.Module,
            Action = dto.Action,
            Resource = dto.Resource ?? "*",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Permissions.Add(permission);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("Permission", permission.Id, "CREATE", 
            null, JsonSerializer.Serialize(dto), $"Created permission: {permission.Name}");

        return new PermissionDto
        {
            Id = permission.Id,
            Name = permission.Name,
            Description = permission.Description,
            Module = permission.Module,
            Action = permission.Action,
            Resource = permission.Resource,
            IsActive = permission.IsActive,
            CreatedAt = permission.CreatedAt
        };
    }

    public async Task<PermissionDto> UpdatePermissionAsync(int id, CreatePermissionDto dto)
    {
        var permission = await _context.Permissions.FindAsync(id);
        if (permission == null)
            throw new ArgumentException("Permission not found");

        var oldValues = JsonSerializer.Serialize(permission);

        permission.Name = dto.Name;
        permission.Description = dto.Description;
        permission.Module = dto.Module;
        permission.Action = dto.Action;
        permission.Resource = dto.Resource ?? "*";

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("Permission", permission.Id, "UPDATE", 
            oldValues, JsonSerializer.Serialize(dto), $"Updated permission: {permission.Name}");

        return new PermissionDto
        {
            Id = permission.Id,
            Name = permission.Name,
            Description = permission.Description,
            Module = permission.Module,
            Action = permission.Action,
            Resource = permission.Resource,
            IsActive = permission.IsActive,
            CreatedAt = permission.CreatedAt
        };
    }

    public async Task<bool> DeletePermissionAsync(int id)
    {
        var permission = await _context.Permissions.FindAsync(id);
        if (permission == null) return false;

        // Check if permission is used by any roles
        var roleCount = await _context.RolePermissions.CountAsync(rp => rp.PermissionId == id);
        if (roleCount > 0)
            throw new InvalidOperationException($"Cannot delete permission used by {roleCount} roles");

        _context.Permissions.Remove(permission);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("Permission", id, "DELETE", 
            JsonSerializer.Serialize(permission), null, $"Deleted permission: {permission.Name}");

        return true;
    }

    #endregion

    #region User Management

    public async Task<List<UserManagementDto>> GetAllUsersAsync()
    {
        var users = await _context.Users
            .OrderBy(u => u.LastName)
            .ThenBy(u => u.FirstName)
            .ToListAsync();

        return users.Select(u => new UserManagementDto
        {
            Id = u.Id,
            FirstName = u.FirstName,
            LastName = u.LastName,
            Email = u.Email,
            Role = u.Role.ToString(),
            PhoneNumber = u.PhoneNumber,
            ProfilePictureUrl = u.ProfilePictureUrl,
            IsActive = u.IsActive,
            EmailVerified = u.EmailVerified,
            LastLoginAt = u.LastLoginAt,
            CreatedAt = u.CreatedAt,
            FailedLoginAttempts = u.FailedLoginAttempts,
            IsLockedOut = u.LockoutEnd.HasValue && u.LockoutEnd > DateTime.UtcNow,
            LockoutEnd = u.LockoutEnd
        }).ToList();
    }

    public async Task<UserManagementDto?> GetUserByIdAsync(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return null;

        return new UserManagementDto
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Role = user.Role.ToString(),
            PhoneNumber = user.PhoneNumber,
            ProfilePictureUrl = user.ProfilePictureUrl,
            IsActive = user.IsActive,
            EmailVerified = user.EmailVerified,
            LastLoginAt = user.LastLoginAt,
            CreatedAt = user.CreatedAt,
            FailedLoginAttempts = user.FailedLoginAttempts,
            IsLockedOut = user.LockoutEnd.HasValue && user.LockoutEnd > DateTime.UtcNow,
            LockoutEnd = user.LockoutEnd
        };
    }

    public async Task<bool> UpdateUserStatusAsync(UpdateUserStatusDto dto)
    {
        var user = await _context.Users.FindAsync(dto.UserId);
        if (user == null) return false;

        user.IsActive = dto.IsActive;
        user.EmailVerified = dto.EmailVerified;

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("User", user.Id, "UPDATE_STATUS", 
            null, JsonSerializer.Serialize(dto), $"Updated user status: {user.Email}");

        return true;
    }

    public async Task<bool> UpdateUserRoleAsync(UpdateUserRoleDto dto)
    {
        // This needs to be implemented based on your actual User-Role relationship
        // For now, returning true as placeholder
        return await Task.FromResult(true);
    }

    public async Task<bool> ResetUserPasswordAsync(int userId, string newPassword)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.PasswordHash = BC.HashPassword(newPassword);

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("User", user.Id, "PASSWORD_RESET", 
            null, null, $"Password reset for user: {user.Email}");

        return true;
    }

    public async Task<bool> LockUserAsync(int userId, DateTime? lockoutEnd = null)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.LockoutEnd = lockoutEnd ?? DateTime.UtcNow.AddMinutes(30);
        user.FailedLoginAttempts = 0;

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("User", user.Id, "LOCK", 
            null, lockoutEnd?.ToString(), $"Locked user: {user.Email}");

        return true;
    }

    public async Task<bool> UnlockUserAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.LockoutEnd = null;
        user.FailedLoginAttempts = 0;

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("User", user.Id, "UNLOCK", 
            null, null, $"Unlocked user: {user.Email}");

        return true;
    }

    #endregion

    #region Audit Logs

    public async Task<List<AuditLogDto>> GetAuditLogsAsync(AuditLogFilterDto filter) => new List<AuditLogDto>();
    public async Task<AuditLogDto?> GetAuditLogByIdAsync(int id) => null;
    public async Task<bool> LogAuditEventAsync(string entityType, int entityId, string action, string? oldValues = null, string? newValues = null, string? description = null, int? userId = null, string? ipAddress = null, string? userAgent = null)
    {
        var auditLog = new AuditLog
        {
            EntityType = entityType,
            EntityId = entityId,
            Action = action,
            OldValues = oldValues,
            NewValues = newValues,
            Description = description,
            UserId = userId,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            CreatedAt = DateTime.UtcNow
        };

        _context.AuditLogs.Add(auditLog);
        await _context.SaveChangesAsync();

        return true;
    }

    #endregion

    #region Notification Templates

    public async Task<List<NotificationTemplateDto>> GetAllTemplatesAsync()
    {
        var templates = await _context.NotificationTemplates
            .Include(t => t.UpdatedByUser)
            .OrderBy(t => t.Category)
            .ThenBy(t => t.Name)
            .ToListAsync();

        return templates.Select(t => new NotificationTemplateDto
        {
            Id = t.Id,
            Name = t.Name,
            Description = t.Description,
            Type = t.Type,
            Subject = t.Subject,
            Body = t.Body,
            Category = t.Category,
            IsActive = t.IsActive,
            IsSystemTemplate = t.IsSystemTemplate,
            CreatedAt = t.CreatedAt,
            UpdatedAt = t.UpdatedAt,
            UpdatedBy = t.UpdatedBy,
            UpdatedByName = t.UpdatedByUser != null ? $"{t.UpdatedByUser.FirstName} {t.UpdatedByUser.LastName}" : null
        }).ToList();
    }

    public async Task<NotificationTemplateDto?> GetTemplateByIdAsync(int id)
    {
        var template = await _context.NotificationTemplates
            .Include(t => t.UpdatedByUser)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (template == null) return null;

        return new NotificationTemplateDto
        {
            Id = template.Id,
            Name = template.Name,
            Description = template.Description,
            Type = template.Type,
            Subject = template.Subject,
            Body = template.Body,
            Category = template.Category,
            IsActive = template.IsActive,
            IsSystemTemplate = template.IsSystemTemplate,
            CreatedAt = template.CreatedAt,
            UpdatedAt = template.UpdatedAt,
            UpdatedBy = template.UpdatedBy,
            UpdatedByName = template.UpdatedByUser != null ? 
                $"{template.UpdatedByUser.FirstName} {template.UpdatedByUser.LastName}" : null
        };
    }

    public async Task<NotificationTemplateDto> CreateTemplateAsync(CreateNotificationTemplateDto dto, int userId)
    {
        var template = new NotificationTemplate
        {
            Name = dto.Name,
            Description = dto.Description,
            Type = dto.Type,
            Subject = dto.Subject,
            Body = dto.Body,
            Category = dto.Category,
            IsActive = true,
            IsSystemTemplate = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            UpdatedBy = userId
        };

        _context.NotificationTemplates.Add(template);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("NotificationTemplate", template.Id, "CREATE", 
            null, JsonSerializer.Serialize(dto), $"Created template: {template.Name}", userId);

        return await GetTemplateByIdAsync(template.Id) ?? 
            throw new InvalidOperationException("Failed to retrieve created template");
    }

    public async Task<NotificationTemplateDto> UpdateTemplateAsync(int id, UpdateNotificationTemplateDto dto, int userId)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null)
            throw new ArgumentException("Template not found");

        if (template.IsSystemTemplate)
            throw new InvalidOperationException("Cannot modify system template");

        var oldValues = JsonSerializer.Serialize(template);

        template.Description = dto.Description;
        template.Subject = dto.Subject;
        template.Body = dto.Body;
        template.Category = dto.Category;
        template.IsActive = dto.IsActive;
        template.UpdatedAt = DateTime.UtcNow;
        template.UpdatedBy = userId;

        await _context.SaveChangesAsync();

        await LogAuditEventAsync("NotificationTemplate", template.Id, "UPDATE", 
            oldValues, JsonSerializer.Serialize(dto), $"Updated template: {template.Name}", userId);

        return await GetTemplateByIdAsync(template.Id) ?? 
            throw new InvalidOperationException("Failed to retrieve updated template");
    }

    public async Task<bool> DeleteTemplateAsync(int id)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null) return false;

        if (template.IsSystemTemplate)
            throw new InvalidOperationException("Cannot delete system template");

        _context.NotificationTemplates.Remove(template);
        await _context.SaveChangesAsync();

        await LogAuditEventAsync("NotificationTemplate", id, "DELETE", 
            JsonSerializer.Serialize(template), null, $"Deleted template: {template.Name}");

        return true;
    }

    public async Task<List<NotificationTemplateDto>> GetTemplatesByCategoryAsync(string category)
    {
        var templates = await _context.NotificationTemplates
            .Include(t => t.UpdatedByUser)
            .Where(t => t.Category == category && t.IsActive)
            .OrderBy(t => t.Name)
            .ToListAsync();

        return templates.Select(t => new NotificationTemplateDto
        {
            Id = t.Id,
            Name = t.Name,
            Description = t.Description,
            Type = t.Type,
            Subject = t.Subject,
            Body = t.Body,
            Category = t.Category,
            IsActive = t.IsActive,
            IsSystemTemplate = t.IsSystemTemplate,
            CreatedAt = t.CreatedAt,
            UpdatedAt = t.UpdatedAt,
            UpdatedBy = t.UpdatedBy,
            UpdatedByName = t.UpdatedByUser != null ? 
                $"{t.UpdatedByUser.FirstName} {t.UpdatedByUser.LastName}" : null
        }).ToList();
    }

    #endregion

    #region Permission Checking

    public async Task<bool> HasPermissionAsync(int userId, string module, string action, string? resource = null)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null || !user.IsActive) return false;

        // Admin has all permissions
        if (user.Role == UserRoleEnum.Admin) return true;

        // Get user's role with permissions
        var userRole = await _context.UserRoles
            .Include(r => r.Permissions)
                .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(r => r.Name == user.Role.ToString());

        if (userRole == null || !userRole.IsActive) return false;

        // Check if role has the required permission
        var hasPermission = userRole.Permissions.Any(rp => 
            rp.Permission.IsActive &&
            rp.Permission.Module.ToLower() == module.ToLower() &&
            rp.Permission.Action.ToLower() == action.ToLower() &&
            (string.IsNullOrEmpty(resource) || rp.Permission.Resource == resource || rp.Permission.Resource == "*"));

        _logger.LogInformation($"Permission check for user {userId} ({user.Role}): {module}:{action} = {hasPermission}");
        
        return hasPermission;
    }

    public async Task<List<string>> GetUserPermissionsAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return new List<string>();

        // Admin has all permissions
        if (user.Role == UserRoleEnum.Admin)
        {
            var allPermissions = await _context.Permissions
                .Where(p => p.IsActive)
                .Select(p => $"{p.Module}:{p.Action}:{p.Resource ?? "*"}")
                .ToListAsync();
            return allPermissions;
        }

        // Get the user's role and its permissions
        var userRole = await _context.UserRoles
            .Include(r => r.Permissions)
                .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(r => r.Name == user.Role.ToString());

        if (userRole == null || !userRole.IsActive) 
            return new List<string>();

        return userRole.Permissions
            .Where(rp => rp.Permission.IsActive)
            .Select(rp => $"{rp.Permission.Module}:{rp.Permission.Action}:{rp.Permission.Resource ?? "*"}")
            .ToList();
    }

    public async Task<bool> CanGrantPermissionAsync(int userId, string module, string action, string? resource = null)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null || !user.IsActive) return false;

        // Only Admin can grant permissions
        return user.Role.ToString() == "Admin";
    }

    #endregion
}
