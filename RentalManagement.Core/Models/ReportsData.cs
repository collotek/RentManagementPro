using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

[Table("ReportsData")]
public class ReportsData
{
    [Key]
    public int Id { get; set; }
    
    // Time Dimensions
    [Required]
    public DateTime ReportDate { get; set; }
    
    [Required]
    public int ReportYear { get; set; }
    
    [Required]
    public int ReportMonth { get; set; }
    
    [Required]
    public int ReportQuarter { get; set; }
    
    // Property Dimensions
    public int? PropertyId { get; set; }
    
    [MaxLength(255)]
    public string? PropertyName { get; set; }
    
    [MaxLength(50)]
    public string? PropertyType { get; set; }
    
    [MaxLength(100)]
    public string? PropertyCity { get; set; }
    
    [MaxLength(50)]
    public string? PropertyState { get; set; }
    
    // Financial Metrics
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalRevenue { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MonthlyRevenue { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal OutstandingPayments { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal MaintenanceCosts { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal NetIncome { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal RevenueGrowth { get; set; } = 0;
    
    // Occupancy Metrics
    public int TotalUnits { get; set; } = 0;
    
    public int OccupiedUnits { get; set; } = 0;
    
    public int VacantUnits { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal OccupancyRate { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal VacancyRate { get; set; } = 0;
    
    // Tenant Metrics
    public int TotalTenants { get; set; } = 0;
    
    public int ActiveTenants { get; set; } = 0;
    
    public int InactiveTenants { get; set; } = 0;
    
    public int NewTenants { get; set; } = 0;
    
    public int DepartedTenants { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal AverageTenancyDuration { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal PaymentComplianceRate { get; set; } = 0;
    
    // Maintenance Metrics
    public int TotalMaintenanceRequests { get; set; } = 0;
    
    public int CompletedRequests { get; set; } = 0;
    
    public int PendingRequests { get; set; } = 0;
    
    public int InProgressRequests { get; set; } = 0;
    
    public int UrgentRequests { get; set; } = 0;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal AverageCompletionTime { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalEstimatedCost { get; set; } = 0;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalActualCost { get; set; } = 0;
    
    // Performance Metrics
    [Column(TypeName = "decimal(10,2)")]
    public decimal RevenuePerUnit { get; set; } = 0;
    
    [Column(TypeName = "decimal(10,2)")]
    public decimal RevenuePerSquareFoot { get; set; } = 0;
    
    [Column(TypeName = "decimal(10,2)")]
    public decimal MaintenanceCostPerUnit { get; set; } = 0;
    
    // Timestamps
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
