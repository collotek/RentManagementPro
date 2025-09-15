using System.ComponentModel.DataAnnotations;

namespace RentalManagement.Core.DTOs;

// System Settings DTOs
public class SystemSettingDto
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = string.Empty;
    public string DataType { get; set; } = string.Empty;
    public bool IsEncrypted { get; set; }
    public bool IsReadOnly { get; set; }
    public int? MinValue { get; set; }
    public int? MaxValue { get; set; }
    public string? AllowedValues { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int? UpdatedBy { get; set; }
    public string? UpdatedByName { get; set; }
}

public class CreateSystemSettingDto
{
    [Required]
    [StringLength(100)]
    public string Key { get; set; } = string.Empty;
    
    [Required]
    public string Value { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Description { get; set; }
    
    [StringLength(50)]
    public string Category { get; set; } = "general";
    
    [StringLength(50)]
    public string DataType { get; set; } = "string";
    
    public bool IsEncrypted { get; set; } = false;
    
    public bool IsReadOnly { get; set; } = false;
    
    public int? MinValue { get; set; }
    
    public int? MaxValue { get; set; }
    
    [StringLength(1000)]
    public string? AllowedValues { get; set; }
}

public class UpdateSystemSettingDto
{
    [Required]
    public string Value { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Description { get; set; }
}

// User Role DTOs
public class UserRoleDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public bool IsSystemRole { get; set; }
    public int Priority { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<PermissionDto> Permissions { get; set; } = new List<PermissionDto>();
    public int UserCount { get; set; }
}

public class CreateUserRoleDto
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    public int Priority { get; set; } = 0;
    
    public List<int> PermissionIds { get; set; } = new List<int>();
}

public class UpdateUserRoleDto
{
    [StringLength(200)]
    public string? Description { get; set; }
    
    public bool IsActive { get; set; }
    
    public int Priority { get; set; }
    
    public List<int> PermissionIds { get; set; } = new List<int>();
}

// Permission DTOs
public class PermissionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Module { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? Resource { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreatePermissionDto
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Module { get; set; } = string.Empty;
    
    [Required]
    [StringLength(50)]
    public string Action { get; set; } = string.Empty;
    
    [StringLength(100)]
    public string? Resource { get; set; }
}

// User Management DTOs
public class UserManagementDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string? ProfilePictureUrl { get; set; }
    public bool IsActive { get; set; }
    public bool EmailVerified { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public int FailedLoginAttempts { get; set; }
    public bool IsLockedOut { get; set; }
    public DateTime? LockoutEnd { get; set; }
}

public class AssignUserRoleDto
{
    [Required]
    public int UserId { get; set; }
    
    [Required]
    public int RoleId { get; set; }
}

public class UpdateUserStatusDto
{
    [Required]
    public int UserId { get; set; }
    
    public bool IsActive { get; set; }
    
    public bool EmailVerified { get; set; }
}

// Audit Log DTOs
public class AuditLogDto
{
    public int Id { get; set; }
    public string EntityType { get; set; } = string.Empty;
    public int EntityId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public string? Description { get; set; }
    public int? UserId { get; set; }
    public string? UserName { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AuditLogFilterDto
{
    public string? EntityType { get; set; }
    public int? EntityId { get; set; }
    public string? Action { get; set; }
    public int? UserId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

// Notification Template DTOs
public class NotificationTemplateDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public bool IsSystemTemplate { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int? UpdatedBy { get; set; }
    public string? UpdatedByName { get; set; }
}

public class CreateNotificationTemplateDto
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100)]
    public string Subject { get; set; } = string.Empty;
    
    [Required]
    public string Body { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Category { get; set; } = "general";
}

public class UpdateNotificationTemplateDto
{
    [StringLength(200)]
    public string? Description { get; set; }
    
    [StringLength(100)]
    public string Subject { get; set; } = string.Empty;
    
    public string Body { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Category { get; set; } = string.Empty;
    
    public bool IsActive { get; set; }
}

// System Configuration DTOs
public class SystemConfigurationDto
{
    public GeneralSettingsDto General { get; set; } = new GeneralSettingsDto();
    public SecuritySettingsDto Security { get; set; } = new SecuritySettingsDto();
    public NotificationSettingsDto Notifications { get; set; } = new NotificationSettingsDto();
    public UISettingsDto UI { get; set; } = new UISettingsDto();
    public EmailSettingsDto Email { get; set; } = new EmailSettingsDto();
    public BackupSettingsDto Backup { get; set; } = new BackupSettingsDto();
}

public class GeneralSettingsDto
{
    public string CompanyName { get; set; } = string.Empty;
    public string CompanyAddress { get; set; } = string.Empty;
    public string CompanyPhone { get; set; } = string.Empty;
    public string CompanyEmail { get; set; } = string.Empty;
    public string TimeZone { get; set; } = "UTC";
    public string Currency { get; set; } = "USD";
    public string DateFormat { get; set; } = "MM/dd/yyyy";
    public string TimeFormat { get; set; } = "12h";
    public string Language { get; set; } = "en";
}

public class SecuritySettingsDto
{
    public int PasswordMinLength { get; set; } = 8;
    public bool RequireUppercase { get; set; } = true;
    public bool RequireLowercase { get; set; } = true;
    public bool RequireNumbers { get; set; } = true;
    public bool RequireSpecialChars { get; set; } = true;
    public int PasswordExpiryDays { get; set; } = 90;
    public int MaxLoginAttempts { get; set; } = 5;
    public int LockoutDurationMinutes { get; set; } = 30;
    public int SessionTimeoutMinutes { get; set; } = 480; // 8 hours
    public bool RequireTwoFactor { get; set; } = false;
    public bool EnableAuditLogging { get; set; } = true;
}

public class NotificationSettingsDto
{
    public bool EmailEnabled { get; set; } = true;
    public bool SmsEnabled { get; set; } = false;
    public bool PushEnabled { get; set; } = true;
    public bool InAppEnabled { get; set; } = true;
    public bool NotifyOnPaymentReceived { get; set; } = true;
    public bool NotifyOnPaymentOverdue { get; set; } = true;
    public bool NotifyOnMaintenanceRequest { get; set; } = true;
    public bool NotifyOnLeaseExpiry { get; set; } = true;
    public int LeaseExpiryWarningDays { get; set; } = 30;
    public int PaymentOverdueWarningDays { get; set; } = 3;
}

public class UISettingsDto
{
    public string Theme { get; set; } = "light"; // light, dark, auto
    public string PrimaryColor { get; set; } = "#3B82F6";
    public string SecondaryColor { get; set; } = "#6B7280";
    public int ItemsPerPage { get; set; } = 20;
    public bool ShowWelcomeMessage { get; set; } = true;
    public bool EnableAnimations { get; set; } = true;
    public bool CompactMode { get; set; } = false;
}

public class EmailSettingsDto
{
    public string SmtpServer { get; set; } = string.Empty;
    public int SmtpPort { get; set; } = 587;
    public bool SmtpUseSsl { get; set; } = true;
    public string SmtpUsername { get; set; } = string.Empty;
    public string SmtpPassword { get; set; } = string.Empty;
    public string FromEmail { get; set; } = string.Empty;
    public string FromName { get; set; } = string.Empty;
    public bool EnableEmailNotifications { get; set; } = true;
}

public class BackupSettingsDto
{
    public bool EnableAutoBackup { get; set; } = true;
    public int BackupFrequencyDays { get; set; } = 7;
    public int RetentionDays { get; set; } = 30;
    public string BackupLocation { get; set; } = string.Empty;
    public bool CompressBackups { get; set; } = true;
    public bool EncryptBackups { get; set; } = false;
}
