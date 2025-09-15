using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class CalendarEvent
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // Meeting, Inspection, Maintenance, Lease, Payment, Administrative
    
    [Required]
    public DateTime Date { get; set; }
    
    [StringLength(20)]
    public string Time { get; set; } = "09:00";
    
    [StringLength(50)]
    public string Duration { get; set; } = "1 hour";
    
    [StringLength(200)]
    public string? Location { get; set; }
    
    [StringLength(100)]
    public string? AssignedTo { get; set; }
    
    [StringLength(50)]
    public string Status { get; set; } = "scheduled"; // scheduled, confirmed, pending, completed, cancelled
    
    [StringLength(50)]
    public string Priority { get; set; } = "medium"; // low, medium, high, urgent
    
    [StringLength(1000)]
    public string? Description { get; set; }
    
    [StringLength(7)]
    public string Color { get; set; } = "#6B7280";
    
    [StringLength(50)]
    public string Icon { get; set; } = "CalendarIcon";
    
    // Optional foreign keys for related entities
    public int? PropertyId { get; set; }
    public int? UnitId { get; set; }
    public int? TenantId { get; set; }
    public int? MaintenanceRequestId { get; set; }
    public int? LeaseId { get; set; }
    public int? PaymentId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual Property? Property { get; set; }
    public virtual Unit? Unit { get; set; }
    public virtual Tenant? Tenant { get; set; }
    public virtual MaintenanceRequest? MaintenanceRequest { get; set; }
    public virtual Lease? Lease { get; set; }
    public virtual Payment? Payment { get; set; }
}

