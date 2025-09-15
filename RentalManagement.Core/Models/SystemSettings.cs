using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class SystemSettings
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Key { get; set; } = string.Empty;
    
    [Required]
    public string Value { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Description { get; set; }
    
    [StringLength(50)]
    public string Category { get; set; } = "general"; // general, security, notifications, system, ui
    
    [StringLength(50)]
    public string DataType { get; set; } = "string"; // string, number, boolean, json, email, url
    
    public bool IsEncrypted { get; set; } = false;
    
    public bool IsReadOnly { get; set; } = false;
    
    public int? MinValue { get; set; }
    
    public int? MaxValue { get; set; }
    
    [StringLength(1000)]
    public string? AllowedValues { get; set; } // JSON array of allowed values
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    public int? UpdatedBy { get; set; }
    
    // Navigation properties
    public virtual User? UpdatedByUser { get; set; }
}

public class UserRole
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public bool IsSystemRole { get; set; } = false; // Cannot be deleted
    
    public int Priority { get; set; } = 0; // Higher number = higher priority
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public virtual ICollection<RolePermission> Permissions { get; set; } = new List<RolePermission>();
    public virtual ICollection<User> Users { get; set; } = new List<User>();
}

public class Permission
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Module { get; set; } = string.Empty; // dashboard, properties, tenants, etc.
    
    [Required]
    [StringLength(50)]
    public string Action { get; set; } = string.Empty; // create, read, update, delete, manage
    
    [StringLength(100)]
    public string? Resource { get; set; } // Optional: specific resource within module
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public virtual ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
}

public class RolePermission
{
    [Key]
    public int Id { get; set; }
    
    public int RoleId { get; set; }
    
    public int PermissionId { get; set; }
    
    public bool CanGrant { get; set; } = false; // Can this role grant this permission to others
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public virtual UserRole Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}

public class AuditLog
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [StringLength(50)]
    public string EntityType { get; set; } = string.Empty; // User, Property, Settings, etc.
    
    public int EntityId { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Action { get; set; } = string.Empty; // CREATE, UPDATE, DELETE, LOGIN, etc.
    
    [StringLength(1000)]
    public string? OldValues { get; set; } // JSON
    
    [StringLength(1000)]
    public string? NewValues { get; set; } // JSON
    
    [StringLength(200)]
    public string? Description { get; set; }
    
    public int? UserId { get; set; }
    
    [StringLength(45)]
    public string? IpAddress { get; set; }
    
    [StringLength(500)]
    public string? UserAgent { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public virtual User? User { get; set; }
}

