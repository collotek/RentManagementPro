using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Payment
{
    public int Id { get; set; }
    
    public int LeaseId { get; set; }
    
    public int TenantId { get; set; }
    
    [Required]
    [StringLength(50)]
    public string PaymentNumber { get; set; } = string.Empty;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }
    
    public DateTime DueDate { get; set; }
    
    public DateTime? PaidDate { get; set; }
    
    [StringLength(50)]
    public string Status { get; set; } = "pending"; // pending, paid, overdue, partial, waived
    
    [StringLength(50)]
    public string PaymentMethod { get; set; } = string.Empty; // check, bank_transfer, credit_card, cash
    
    [StringLength(100)]
    public string? ReferenceNumber { get; set; }
    
    [StringLength(500)]
    public string? Notes { get; set; }
    
    [StringLength(50)]
    public string? LateFee { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation properties
    public virtual Lease Lease { get; set; } = null!;
    public virtual Tenant Tenant { get; set; } = null!;
    
    // Computed properties
    public bool IsOverdue => Status == "pending" && DateTime.UtcNow > DueDate;
    public int DaysOverdue => IsOverdue ? (DateTime.UtcNow - DueDate).Days : 0;
    public bool IsLate => Status == "paid" && PaidDate > DueDate;
    public int DaysLate => IsLate ? (PaidDate!.Value - DueDate).Days : 0;
}
