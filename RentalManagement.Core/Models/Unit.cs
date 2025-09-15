using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Unit
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(50)]
    public string UnitNumber { get; set; } = string.Empty;
    
    public int PropertyId { get; set; }
    
    public int? CurrentTenantId { get; set; }
    
    [StringLength(100)]
    public string? Description { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MonthlyRent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? SecurityDeposit { get; set; }
    
    [StringLength(50)]
    public string Status { get; set; } = "available"; // available, occupied, maintenance, reserved
    
    public int? Bedrooms { get; set; }
    
    public int? Bathrooms { get; set; }
    
    [Column(TypeName = "decimal(10,2)")]
    public decimal? SquareFootage { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual Property Property { get; set; } = null!;
    public virtual Tenant? CurrentTenant { get; set; }
    public virtual ICollection<Lease> Leases { get; set; } = new List<Lease>();
    public virtual ICollection<MaintenanceRequest> MaintenanceRequests { get; set; } = new List<MaintenanceRequest>();
}
