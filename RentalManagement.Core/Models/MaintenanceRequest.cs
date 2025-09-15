using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class MaintenanceRequest
{
    public int Id { get; set; }
    
    public int PropertyId { get; set; }
    
    public int? UnitId { get; set; }
    
    public int? TenantId { get; set; }
    
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Priority { get; set; } = "medium"; // low, medium, high, emergency
    
    [StringLength(50)]
    public string Status { get; set; } = "pending"; // pending, assigned, in_progress, completed, cancelled
    
    [StringLength(100)]
    public string? AssignedTo { get; set; }
    
    [StringLength(100)]
    public string? ContractorName { get; set; }
    
    [StringLength(20)]
    public string? ContractorPhone { get; set; }
    
    public DateTime? ScheduledDate { get; set; }
    
    public DateTime? CompletedDate { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? EstimatedCost { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? ActualCost { get; set; }
    
    [StringLength(500)]
    public string? CompletionNotes { get; set; }
    
    [StringLength(1000)]
    public string? AdditionalNotes { get; set; }
    
    public DateTime? DueDate { get; set; }
    
    [StringLength(200)]
    public string? BeforePhotoUrl { get; set; }
    
    [StringLength(200)]
    public string? AfterPhotoUrl { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual Property Property { get; set; } = null!;
    public virtual Unit? Unit { get; set; }
    public virtual Tenant? Tenant { get; set; }
    
    // Computed properties
    public bool IsOverdue => Status == "assigned" && ScheduledDate.HasValue && DateTime.UtcNow > ScheduledDate.Value;
    public bool IsEmergency => Priority == "emergency";
    public bool IsCompleted => Status == "completed";
    public bool IsInProgress => Status == "in_progress";
}
