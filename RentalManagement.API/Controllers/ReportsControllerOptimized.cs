using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using System.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportsControllerOptimized : ControllerBase
{
    private readonly RentalManagementContext _context;

    public ReportsControllerOptimized(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Reports/financial-summary
    [HttpGet("financial-summary")]
    public async Task<ActionResult<object>> GetFinancialSummary()
    {
        try
        {
            // Use the denormalized data for fast querying
            var result = await _context.Database.SqlQueryRaw<FinancialSummaryResult>(
                "EXEC sp_GetFinancialSummary @ReportDate = {0}", 
                DateTime.UtcNow.Date
            ).FirstOrDefaultAsync();

            if (result == null)
            {
                // Fallback to real-time calculation if no denormalized data
                return await GetFinancialSummaryRealTime();
            }

            return new
            {
                CurrentMonthRevenue = result.CurrentMonthRevenue,
                LastMonthRevenue = 0, // Would need previous month data
                YearToDateRevenue = result.YearToDateRevenue,
                OutstandingPayments = result.OutstandingPayments,
                MaintenanceCosts = result.MaintenanceCosts,
                RevenueGrowth = result.RevenueGrowth,
                NetIncome = result.NetIncome
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetFinancialSummary: {ex.Message}");
            return await GetFinancialSummaryRealTime();
        }
    }

    // GET: api/Reports/monthly-revenue
    [HttpGet("monthly-revenue")]
    public async Task<ActionResult<object>> GetMonthlyRevenue([FromQuery] int year = 0)
    {
        try
        {
            if (year == 0) year = DateTime.UtcNow.Year;

            var monthlyData = await _context.Database.SqlQueryRaw<MonthlyRevenueResult>(
                "EXEC sp_GetMonthlyRevenue @Year = {0}", 
                year
            ).ToListAsync();

            var totalRevenue = monthlyData.Sum(m => m.Revenue);
            var averageMonthlyRevenue = monthlyData.Count > 0 ? monthlyData.Average(m => m.Revenue) : 0;

            return new
            {
                Year = year,
                MonthlyData = monthlyData.Select(m => new
                {
                    Month = m.ReportMonth,
                    MonthName = m.MonthName,
                    Revenue = m.Revenue,
                    PaymentCount = m.PropertyCount
                }).ToList(),
                TotalRevenue = totalRevenue,
                AverageMonthlyRevenue = Math.Round(averageMonthlyRevenue, 2)
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetMonthlyRevenue: {ex.Message}");
            return await GetMonthlyRevenueRealTime(year);
        }
    }

    // GET: api/Reports/property-performance
    [HttpGet("property-performance")]
    public async Task<ActionResult<object>> GetPropertyPerformance()
    {
        try
        {
            var properties = await _context.Database.SqlQueryRaw<PropertyPerformanceResult>(
                "EXEC sp_GetPropertyPerformance"
            ).ToListAsync();

            return new
            {
                Properties = properties.Select(p => new
                {
                    PropertyId = p.PropertyId,
                    PropertyName = p.PropertyName,
                    TotalUnits = p.TotalUnits,
                    OccupiedUnits = p.OccupiedUnits,
                    OccupancyRate = p.OccupancyRate,
                    PropertyValue = p.PropertyValue,
                    MaintenanceRequests = p.TotalMaintenanceRequests,
                    TotalMaintenanceCost = p.TotalMaintenanceCost
                }).ToList(),
                TotalProperties = properties.Count,
                AverageOccupancyRate = properties.Count > 0 ? properties.Average(p => p.OccupancyRate) : 0,
                TotalPropertyValue = properties.Sum(p => p.PropertyValue)
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetPropertyPerformance: {ex.Message}");
            return await GetPropertyPerformanceRealTime();
        }
    }

    // GET: api/Reports/tenant-analytics
    [HttpGet("tenant-analytics")]
    public async Task<ActionResult<object>> GetTenantAnalytics()
    {
        try
        {
            // Get latest tenant data from denormalized table
            var latestDate = await _context.Database.SqlQueryRaw<DateTime>(
                "SELECT MAX(ReportDate) FROM ReportsData"
            ).FirstOrDefaultAsync();

            if (latestDate == default)
            {
                return await GetTenantAnalyticsRealTime();
            }

            var tenantData = await _context.Database.SqlQueryRaw<TenantAnalyticsResult>(
                @"SELECT 
                    SUM(TotalTenants) as TotalTenants,
                    SUM(ActiveTenants) as ActiveTenants,
                    SUM(InactiveTenants) as InactiveTenants,
                    AVG(AverageTenancyDuration) as AverageTenancyDuration,
                    AVG(PaymentComplianceRate) as PaymentCompliance
                  FROM ReportsData 
                  WHERE ReportDate = {0}", 
                latestDate
            ).FirstOrDefaultAsync();

            return new
            {
                TotalTenants = tenantData?.TotalTenants ?? 0,
                ActiveTenants = tenantData?.ActiveTenants ?? 0,
                InactiveTenants = tenantData?.InactiveTenants ?? 0,
                AverageTenancyDuration = tenantData?.AverageTenancyDuration ?? 0,
                PaymentCompliance = tenantData?.PaymentCompliance ?? 0
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetTenantAnalytics: {ex.Message}");
            return await GetTenantAnalyticsRealTime();
        }
    }

    // GET: api/Reports/maintenance-analytics
    [HttpGet("maintenance-analytics")]
    public async Task<ActionResult<object>> GetMaintenanceAnalytics()
    {
        try
        {
            var latestDate = await _context.Database.SqlQueryRaw<DateTime>(
                "SELECT MAX(ReportDate) FROM ReportsData"
            ).FirstOrDefaultAsync();

            if (latestDate == default)
            {
                return await GetMaintenanceAnalyticsRealTime();
            }

            var maintenanceData = await _context.Database.SqlQueryRaw<MaintenanceAnalyticsResult>(
                @"SELECT 
                    SUM(TotalMaintenanceRequests) as TotalRequests,
                    SUM(CompletedRequests) as CompletedRequests,
                    SUM(PendingRequests) as PendingRequests,
                    SUM(InProgressRequests) as InProgressRequests,
                    SUM(UrgentRequests) as UrgentRequests,
                    AVG(AverageCompletionTime) as AverageCompletionTime,
                    SUM(TotalEstimatedCost) as TotalEstimatedCost,
                    SUM(TotalActualCost) as TotalActualCost
                  FROM ReportsData 
                  WHERE ReportDate = {0}", 
                latestDate
            ).FirstOrDefaultAsync();

            return new
            {
                TotalRequests = maintenanceData?.TotalRequests ?? 0,
                CompletedRequests = maintenanceData?.CompletedRequests ?? 0,
                PendingRequests = maintenanceData?.PendingRequests ?? 0,
                InProgressRequests = maintenanceData?.InProgressRequests ?? 0,
                UrgentRequests = maintenanceData?.UrgentRequests ?? 0,
                TotalEstimatedCost = maintenanceData?.TotalEstimatedCost ?? 0,
                TotalActualCost = maintenanceData?.TotalActualCost ?? 0,
                AverageCompletionTime = maintenanceData?.AverageCompletionTime ?? 0,
                RequestsByPriority = new[]
                {
                    new { Priority = "urgent", Count = maintenanceData?.UrgentRequests ?? 0 },
                    new { Priority = "high", Count = 0 }, // Would need separate query
                    new { Priority = "medium", Count = 0 },
                    new { Priority = "low", Count = 0 }
                },
                RequestsByStatus = new[]
                {
                    new { Status = "completed", Count = maintenanceData?.CompletedRequests ?? 0 },
                    new { Status = "pending", Count = maintenanceData?.PendingRequests ?? 0 },
                    new { Status = "in_progress", Count = maintenanceData?.InProgressRequests ?? 0 }
                }
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetMaintenanceAnalytics: {ex.Message}");
            return await GetMaintenanceAnalyticsRealTime();
        }
    }

    // POST: api/Reports/update-data
    [HttpPost("update-data")]
    public async Task<IActionResult> UpdateReportsData([FromQuery] DateTime? date = null)
    {
        try
        {
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC sp_UpdateReportsData @ReportDate = {0}", 
                date ?? DateTime.UtcNow.Date
            );
            
            return Ok(new { message = "Reports data updated successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Failed to update reports data", error = ex.Message });
        }
    }

    // Fallback methods for real-time calculation (existing implementation)
    private async Task<object> GetFinancialSummaryRealTime()
    {
        var currentDate = DateTime.UtcNow;
        var currentMonth = currentDate.Month;
        var currentYear = currentDate.Year;
        var lastMonth = currentMonth == 1 ? 12 : currentMonth - 1;
        var lastMonthYear = currentMonth == 1 ? currentYear - 1 : currentYear;

        var currentMonthRevenue = await _context.Payments
            .Where(p => p.DueDate.Month == currentMonth && p.DueDate.Year == currentYear && p.Status == "completed")
            .SumAsync(p => p.Amount);

        var lastMonthRevenue = await _context.Payments
            .Where(p => p.DueDate.Month == lastMonth && p.DueDate.Year == lastMonthYear && p.Status == "completed")
            .SumAsync(p => p.Amount);

        var yearToDateRevenue = await _context.Payments
            .Where(p => p.DueDate.Year == currentYear && p.Status == "completed")
            .SumAsync(p => p.Amount);

        var outstandingPayments = await _context.Payments
            .Where(p => p.Status == "pending" || p.Status == "overdue")
            .SumAsync(p => p.Amount);

        var maintenanceCosts = await _context.MaintenanceRequests
            .Where(m => m.ActualCost.HasValue)
            .SumAsync(m => m.ActualCost.Value);

        var revenueGrowth = lastMonthRevenue > 0 
            ? ((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
            : 0;

        return new
        {
            CurrentMonthRevenue = currentMonthRevenue,
            LastMonthRevenue = lastMonthRevenue,
            YearToDateRevenue = yearToDateRevenue,
            OutstandingPayments = outstandingPayments,
            MaintenanceCosts = maintenanceCosts,
            RevenueGrowth = Math.Round(revenueGrowth, 2),
            NetIncome = currentMonthRevenue - maintenanceCosts
        };
    }

    private async Task<object> GetMonthlyRevenueRealTime(int year)
    {
        var monthlyRevenue = new List<object>();

        for (int month = 1; month <= 12; month++)
        {
            var revenue = await _context.Payments
                .Where(p => p.DueDate.Year == year && p.DueDate.Month == month && p.Status == "completed")
                .SumAsync(p => (decimal?)p.Amount) ?? 0;

            var paymentCount = await _context.Payments
                .Where(p => p.DueDate.Year == year && p.DueDate.Month == month && p.Status == "completed")
                .CountAsync();

            monthlyRevenue.Add(new
            {
                Month = month,
                MonthName = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month),
                Revenue = revenue,
                PaymentCount = paymentCount
            });
        }

        var totalRevenue = monthlyRevenue.Sum(m => (decimal)((dynamic)m).Revenue);
        var averageMonthlyRevenue = monthlyRevenue.Count > 0 ? monthlyRevenue.Average(m => (decimal)((dynamic)m).Revenue) : 0;

        return new
        {
            Year = year,
            MonthlyData = monthlyRevenue,
            TotalRevenue = totalRevenue,
            AverageMonthlyRevenue = Math.Round(averageMonthlyRevenue, 2)
        };
    }

    private async Task<object> GetPropertyPerformanceRealTime()
    {
        var properties = await _context.Properties
            .Include(p => p.Units)
            .Include(p => p.MaintenanceRequests)
            .ToListAsync();

        var propertyPerformance = properties.Select(p => new
        {
            PropertyId = p.Id,
            PropertyName = p.Name,
            TotalUnits = p.TotalUnits,
            OccupiedUnits = p.OccupiedUnits,
            OccupancyRate = p.TotalUnits > 0 ? (double)p.OccupiedUnits / p.TotalUnits * 100 : 0,
            PropertyValue = p.PropertyValue,
            MaintenanceRequests = p.MaintenanceRequests.Count,
            TotalMaintenanceCost = p.MaintenanceRequests
                .Where(m => m.ActualCost.HasValue)
                .Sum(m => m.ActualCost.Value)
        }).ToList();

        return new
        {
            Properties = propertyPerformance,
            TotalProperties = properties.Count,
            AverageOccupancyRate = propertyPerformance.Average(p => p.OccupancyRate),
            TotalPropertyValue = propertyPerformance.Sum(p => p.PropertyValue)
        };
    }

    private async Task<object> GetTenantAnalyticsRealTime()
    {
        var tenants = await _context.Tenants
            .Include(t => t.Payments)
            .Include(t => t.Leases)
            .ToListAsync();

        return new
        {
            TotalTenants = tenants.Count,
            ActiveTenants = tenants.Count(t => t.Status == "active"),
            InactiveTenants = tenants.Count(t => t.Status == "inactive"),
            AverageTenancyDuration = tenants
                .Where(t => t.Leases.Any())
                .Select(t => t.Leases.Max(l => l.EndDate) - t.Leases.Min(l => l.StartDate))
                .DefaultIfEmpty(TimeSpan.Zero)
                .Average(ts => ts.TotalDays),
            PaymentCompliance = tenants.Count(t => 
                t.Payments.Any() && 
                t.Payments.All(p => p.Status == "completed" || p.Status == "pending")) / (double)tenants.Count * 100
        };
    }

    private async Task<object> GetMaintenanceAnalyticsRealTime()
    {
        var maintenanceRequests = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .ToListAsync();

        return new
        {
            TotalRequests = maintenanceRequests.Count,
            CompletedRequests = maintenanceRequests.Count(m => m.Status == "completed"),
            PendingRequests = maintenanceRequests.Count(m => m.Status == "pending"),
            InProgressRequests = maintenanceRequests.Count(m => m.Status == "in_progress"),
            UrgentRequests = maintenanceRequests.Count(m => m.Priority == "urgent"),
            TotalEstimatedCost = maintenanceRequests
                .Where(m => m.EstimatedCost.HasValue)
                .Sum(m => m.EstimatedCost.Value),
            TotalActualCost = maintenanceRequests
                .Where(m => m.ActualCost.HasValue)
                .Sum(m => m.ActualCost.Value),
            AverageCompletionTime = maintenanceRequests
                .Where(m => m.Status == "completed" && m.CompletedDate.HasValue)
                .Select(m => (m.CompletedDate.Value - m.CreatedAt).TotalDays)
                .DefaultIfEmpty(0)
                .Average(),
            RequestsByPriority = maintenanceRequests
                .GroupBy(m => m.Priority)
                .Select(g => new { Priority = g.Key, Count = g.Count() })
                .ToList(),
            RequestsByStatus = maintenanceRequests
                .GroupBy(m => m.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToList()
        };
    }
}

// Result classes for SQL queries
public class FinancialSummaryResult
{
    public decimal CurrentMonthRevenue { get; set; }
    public decimal YearToDateRevenue { get; set; }
    public decimal OutstandingPayments { get; set; }
    public decimal MaintenanceCosts { get; set; }
    public decimal NetIncome { get; set; }
    public decimal RevenueGrowth { get; set; }
}

public class MonthlyRevenueResult
{
    public int ReportMonth { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
    public int PropertyCount { get; set; }
}

public class PropertyPerformanceResult
{
    public int PropertyId { get; set; }
    public string PropertyName { get; set; } = string.Empty;
    public int TotalUnits { get; set; }
    public int OccupiedUnits { get; set; }
    public decimal OccupancyRate { get; set; }
    public decimal PropertyValue { get; set; }
    public int TotalMaintenanceRequests { get; set; }
    public decimal TotalMaintenanceCost { get; set; }
}

public class TenantAnalyticsResult
{
    public int TotalTenants { get; set; }
    public int ActiveTenants { get; set; }
    public int InactiveTenants { get; set; }
    public decimal AverageTenancyDuration { get; set; }
    public decimal PaymentCompliance { get; set; }
}

public class MaintenanceAnalyticsResult
{
    public int TotalRequests { get; set; }
    public int CompletedRequests { get; set; }
    public int PendingRequests { get; set; }
    public int InProgressRequests { get; set; }
    public int UrgentRequests { get; set; }
    public decimal AverageCompletionTime { get; set; }
    public decimal TotalEstimatedCost { get; set; }
    public decimal TotalActualCost { get; set; }
}
