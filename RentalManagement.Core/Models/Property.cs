using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Property
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [StringLength(200)]
    public string Address { get; set; } = string.Empty;
    
    [StringLength(100)]
    public string? City { get; set; }
    
    [StringLength(50)]
    public string? State { get; set; }
    
    [StringLength(20)]
    public string? ZipCode { get; set; }
    
    [StringLength(50)]
    public string Status { get; set; } = "active"; // active, maintenance, inactive
    
    public int TotalUnits { get; set; }
    
    public int OccupiedUnits { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MinRent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MaxRent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal PropertyValue { get; set; }
    
    [StringLength(200)]
    public string? ImageUrl { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual ICollection<Unit> Units { get; set; } = new List<Unit>();
    public virtual ICollection<MaintenanceRequest> MaintenanceRequests { get; set; } = new List<MaintenanceRequest>();
}
