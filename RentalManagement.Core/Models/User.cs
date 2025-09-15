using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models
{
    public enum UserRoleEnum
    {
        Admin = 1,
        PropertyManager = 2,
        Tenant = 3,
        MaintenanceStaff = 4
    }

    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(255)]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        public UserRoleEnum Role { get; set; }
        
        public int? CustomRoleId { get; set; }

        [StringLength(20)]
        public string? PhoneNumber { get; set; }

        [StringLength(500)]
        public string? ProfilePictureUrl { get; set; }

        public bool IsActive { get; set; } = true;

        public bool EmailVerified { get; set; } = false;

        [StringLength(500)]
        public string? RefreshToken { get; set; }

        public DateTime? RefreshTokenExpiry { get; set; }

        public DateTime? LastLoginAt { get; set; }

        // Password reset fields
        [StringLength(500)]
        public string? ResetToken { get; set; }

        public DateTime? ResetTokenExpiry { get; set; }

        // Email verification fields
        [StringLength(500)]
        public string? EmailVerificationToken { get; set; }

        public DateTime? EmailVerificationExpiry { get; set; }

        // Account lockout fields
        public int FailedLoginAttempts { get; set; } = 0;
        public DateTime? LockoutEnd { get; set; }
        public bool IsLockedOut => LockoutEnd.HasValue && LockoutEnd > DateTime.UtcNow;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual UserRole? CustomRole { get; set; }
        public virtual ICollection<Property> ManagedProperties { get; set; } = new List<Property>();
        public virtual ICollection<Lease> TenantLeases { get; set; } = new List<Lease>();
        public virtual ICollection<MaintenanceRequest> AssignedRequests { get; set; } = new List<MaintenanceRequest>();
        public virtual ICollection<SystemSettings> UpdatedSettings { get; set; } = new List<SystemSettings>();
        public virtual ICollection<NotificationTemplate> UpdatedTemplates { get; set; } = new List<NotificationTemplate>();
        public virtual ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();

        // Computed properties
        [NotMapped]
        public string FullName => $"{FirstName} {LastName}";

        [NotMapped]
        public string DisplayName => $"{FirstName} {LastName[0]}.";

        [NotMapped]
        public string RoleDisplayName => Role.ToString().Replace("_", " ");
    }
}
