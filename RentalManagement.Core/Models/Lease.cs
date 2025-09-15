using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Lease
{
    public int Id { get; set; }
    
    public int UnitId { get; set; }
    
    public int TenantId { get; set; }
    
    [Required]
    [StringLength(50)]
    public string LeaseNumber { get; set; } = string.Empty;
    
    public DateTime StartDate { get; set; }
    
    public DateTime EndDate { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MonthlyRent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal SecurityDeposit { get; set; }
    
    [StringLength(50)]
    public string Status { get; set; } = "active"; // active, expired, terminated, renewed
    
    public DateTime? RenewalDate { get; set; }
    
    public DateTime? TerminationDate { get; set; }
    
    [StringLength(500)]
    public string? TerminationReason { get; set; }
    
    public bool IsMonthToMonth { get; set; }
    
    public int? NoticeDays { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual Unit Unit { get; set; } = null!;
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    
    // Computed properties
    public bool IsExpired => DateTime.UtcNow > EndDate;
    public bool IsExpiringSoon => DateTime.UtcNow.AddDays(30) > EndDate && !IsExpired;
    public int DaysUntilExpiry => (EndDate - DateTime.UtcNow).Days;
}
