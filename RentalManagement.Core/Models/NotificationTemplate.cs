using System.ComponentModel.DataAnnotations;

namespace RentalManagement.Core.Models;

public class NotificationTemplate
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
    public string Type { get; set; } = "email"; // email, sms, push, in-app
    
    [Required]
    [StringLength(200)]
    public string Subject { get; set; } = string.Empty;
    
    [Required]
    public string Body { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Category { get; set; } = "general"; // payment, maintenance, lease, system
    
    public bool IsActive { get; set; } = true;
    
    public bool IsSystemTemplate { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    public int? UpdatedBy { get; set; }
    
    // Navigation properties
    public virtual User? UpdatedByUser { get; set; }
}

public class CustomNotification
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    public string Message { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string Priority { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string TargetType { get; set; } = string.Empty; // 'all', 'specific', 'property', 'role'
    
    [MaxLength(4000)]
    public string? TargetConfig { get; set; } // JSON targeting configuration
    
    [MaxLength(500)]
    public string? ActionUrl { get; set; }
    
    [MaxLength(100)]
    public string? ActionText { get; set; }
    
    public DateTime? ScheduledFor { get; set; }
    
    public bool IsSent { get; set; } = false;
    
    public int CreatedBy { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? SentAt { get; set; }
}

public class NotificationTemplateOverride
{
    public int Id { get; set; }
    
    public int TemplateId { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string OverrideType { get; set; } = string.Empty; // 'pause', 'modify', 'disable'
    
    [MaxLength(4000)]
    public string? OverrideConfig { get; set; } // JSON configuration for override
    
    public DateTime StartDate { get; set; }
    
    public DateTime? EndDate { get; set; }
    
    public int CreatedBy { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public NotificationTemplate? Template { get; set; }
}

// DTOs for API requests
public class CreateCustomNotificationRequest
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string TargetType { get; set; } = string.Empty;
    public string? TargetConfig { get; set; }
    public string? ActionUrl { get; set; }
    public string? ActionText { get; set; }
    public DateTime? ScheduledFor { get; set; }
}

public class UpdateTemplateRequest
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? Description { get; set; }
    public bool? Enabled { get; set; }
    public string? TimingConfig { get; set; }
    public string? MessageConfig { get; set; }
    public string? TargetConfig { get; set; }
    public string? Subject { get; set; }
    public string? Body { get; set; }
    public string? Category { get; set; }
}

public class TemplateOverrideRequest
{
    public int TemplateId { get; set; }
    public string OverrideType { get; set; } = string.Empty;
    public string? OverrideConfig { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}
