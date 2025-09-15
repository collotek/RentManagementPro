using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Notification
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Message { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = string.Empty; // Payment, Lease, Maintenance, System, etc.

    [MaxLength(20)]
    public string Priority { get; set; } = "normal"; // low, normal, high, urgent

    [Required]
    public int UserId { get; set; }

    public int? TenantId { get; set; }

    public int? PropertyId { get; set; }

    public int? UnitId { get; set; }

    public string? ActionUrl { get; set; }

    [MaxLength(100)]
    public string? ActionText { get; set; }

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? ReadAt { get; set; }

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual User? User { get; set; }

    [ForeignKey("TenantId")]
    public virtual Tenant? Tenant { get; set; }

    [ForeignKey("PropertyId")]
    public virtual Property? Property { get; set; }

    [ForeignKey("UnitId")]
    public virtual Unit? Unit { get; set; }
}
