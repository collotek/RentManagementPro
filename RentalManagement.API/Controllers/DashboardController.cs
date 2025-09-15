using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public DashboardController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Dashboard/overview
    [HttpGet("overview")]
    public async Task<ActionResult<object>> GetDashboardOverview()
    {
        var currentDate = DateTime.UtcNow;
        var currentMonth = currentDate.Month;
        var currentYear = currentDate.Year;

        // Property statistics
        var totalProperties = await _context.Properties.CountAsync();
        var totalUnits = await _context.Properties.SumAsync(p => p.TotalUnits);
        var occupiedUnits = await _context.Properties.SumAsync(p => p.OccupiedUnits);
        var occupancyRate = totalUnits > 0 ? (double)occupiedUnits / totalUnits * 100 : 0;

        // Tenant statistics
        var totalTenants = await _context.Tenants.CountAsync();
        var activeTenants = await _context.Tenants.CountAsync(t => t.Status == "active");

        // Payment statistics for current month
        var monthlyPayments = await _context.Payments
            .Where(p => p.DueDate.Month == currentMonth && p.DueDate.Year == currentYear)
            .ToListAsync();

        var monthlyRevenue = monthlyPayments
            .Where(p => p.Status == "completed" || p.Status == "pending")
            .Sum(p => p.Amount);

        // If no payments for current month, calculate expected revenue from active leases
        if (monthlyRevenue == 0)
        {
            var activeLeasesList = await _context.Leases
                .Where(l => l.Status == "active")
                .ToListAsync();
            
            monthlyRevenue = activeLeasesList.Sum(l => l.MonthlyRent);
        }

        var pendingPayments = monthlyPayments
            .Where(p => p.Status == "pending")
            .Count();

        var overduePayments = monthlyPayments
            .Where(p => p.Status == "overdue")
            .Count();

        // Maintenance statistics
        var totalMaintenanceRequests = await _context.MaintenanceRequests.CountAsync();
        var pendingMaintenance = await _context.MaintenanceRequests.CountAsync(m => m.Status == "pending");
        var urgentMaintenance = await _context.MaintenanceRequests.CountAsync(m => m.Priority == "high");

        // Lease statistics
        var totalLeases = await _context.Leases.CountAsync();
        var activeLeases = await _context.Leases.CountAsync(l => l.Status == "active");
        var expiringLeases = await _context.Leases
            .CountAsync(l => l.Status == "active" && 
                           l.EndDate <= currentDate.AddDays(30) && 
                           l.EndDate > currentDate);

        return new
        {
            Properties = new
            {
                Total = totalProperties,
                TotalUnits = totalUnits,
                OccupiedUnits = occupiedUnits,
                OccupancyRate = Math.Round(occupancyRate, 2)
            },
            Tenants = new
            {
                Total = totalTenants,
                Active = activeTenants
            },
            Payments = new
            {
                MonthlyRevenue = monthlyRevenue,
                PendingCount = pendingPayments,
                OverdueCount = overduePayments
            },
            Maintenance = new
            {
                TotalRequests = totalMaintenanceRequests,
                PendingRequests = pendingMaintenance,
                UrgentRequests = urgentMaintenance
            },
            Leases = new
            {
                Total = totalLeases,
                Active = activeLeases,
                ExpiringSoon = expiringLeases
            }
        };
    }

    // GET: api/Dashboard/recent-activity
    [HttpGet("recent-activity")]
    public async Task<ActionResult<object>> GetRecentActivity()
    {
        var recentActivity = new List<object>();

        // Recent payments
        var recentPayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .OrderByDescending(p => p.CreatedAt)
            .Take(5)
            .Select(p => new
            {
                Type = "Payment",
                Id = p.Id,
                Title = $"Payment from {p.Tenant.FullName}",
                Description = $"${p.Amount} for {p.Lease.Unit.Property.Name} - {p.Lease.Unit.UnitNumber}",
                Status = p.Status,
                Date = p.CreatedAt,
                Amount = p.Amount
            })
            .ToListAsync();

        recentActivity.AddRange(recentPayments);

        // Recent maintenance requests
        var recentMaintenance = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .OrderByDescending(m => m.CreatedAt)
            .Take(5)
            .Select(m => new
            {
                Type = "Maintenance",
                Id = m.Id,
                Title = m.Title,
                Description = $"{m.Property.Name}" + (m.Unit != null ? $" - {m.Unit.UnitNumber}" : ""),
                Status = m.Status,
                Priority = m.Priority,
                Date = m.CreatedAt
            })
            .ToListAsync();

        recentActivity.AddRange(recentMaintenance);

        // Recent lease changes
        var recentLeases = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .OrderByDescending(l => l.CreatedAt)
            .Take(5)
            .Select(l => new
            {
                Type = "Lease",
                Id = l.Id,
                Title = $"Lease for {l.Tenant.FullName}",
                Description = $"{l.Unit.Property.Name} - {l.Unit.UnitNumber}",
                Status = l.Status,
                Date = l.CreatedAt,
                MonthlyRent = l.MonthlyRent
            })
            .ToListAsync();

        recentActivity.AddRange(recentLeases);

        // Sort all activities by date and take top 10
        var sortedActivity = recentActivity
            .OrderByDescending(a => ((dynamic)a).Date)
            .Take(10)
            .ToList();

        return sortedActivity;
    }

    // GET: api/Dashboard/monthly-revenue
    [HttpGet("monthly-revenue")]
    public async Task<ActionResult<object>> GetMonthlyRevenue()
    {
        var now = DateTime.UtcNow;
        var currentYear = now.Year;
        var currentMonth = now.Month;
        var monthlyRevenue = new List<object>();

        for (int month = 1; month <= 12; month++)
        {
            // Sum completed payments by default
            var revenue = await _context.Payments
                .Where(p => p.DueDate.Year == currentYear &&
                           p.DueDate.Month == month &&
                           (p.Status == "completed"))
                .SumAsync(p => p.Amount);

            // For the current month, include pending payments as the overview does
            if (month == currentMonth)
            {
                var pendingRevenue = await _context.Payments
                    .Where(p => p.DueDate.Year == currentYear &&
                               p.DueDate.Month == month &&
                               (p.Status == "pending"))
                    .SumAsync(p => p.Amount);

                revenue += pendingRevenue;

                // If still zero, align with overview fallback: expected revenue from active leases
                if (revenue == 0)
                {
                    var activeLeasesList = await _context.Leases
                        .Where(l => l.Status == "active")
                        .ToListAsync();

                    revenue = activeLeasesList.Sum(l => l.MonthlyRent);
                }
            }

            monthlyRevenue.Add(new
            {
                Month = month,
                MonthName = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month),
                Revenue = revenue
            });
        }

        return monthlyRevenue;
    }

    // GET: api/Dashboard/property-performance
    [HttpGet("property-performance")]
    public async Task<ActionResult<object>> GetPropertyPerformance()
    {
        var propertyPerformance = await _context.Properties
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.TotalUnits,
                p.OccupiedUnits,
                OccupancyRate = p.TotalUnits > 0 ? (double)p.OccupiedUnits / p.TotalUnits * 100 : 0,
                p.PropertyValue,
                p.MinRent,
                p.MaxRent,
                AverageRent = (p.MinRent + p.MaxRent) / 2
            })
            .OrderByDescending(p => p.OccupancyRate)
            .ToListAsync();

        return propertyPerformance;
    }

    // GET: api/Dashboard/maintenance-summary
    [HttpGet("maintenance-summary")]
    public async Task<ActionResult<object>> GetMaintenanceSummary()
    {
        var maintenanceSummary = await _context.MaintenanceRequests
            .GroupBy(m => m.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalEstimatedCost = g.Sum(m => m.EstimatedCost ?? 0),
                TotalActualCost = g.Sum(m => m.ActualCost ?? 0)
            })
            .ToListAsync();

        var prioritySummary = await _context.MaintenanceRequests
            .GroupBy(m => m.Priority)
            .Select(g => new
            {
                Priority = g.Key,
                Count = g.Count()
            })
            .ToListAsync();

        return new
        {
            StatusBreakdown = maintenanceSummary,
            PriorityBreakdown = prioritySummary
        };
    }

    // GET: api/Dashboard/tenant-summary
    [HttpGet("tenant-summary")]
    public async Task<ActionResult<object>> GetTenantSummary()
    {
        var tenantSummary = await _context.Tenants
            .GroupBy(t => t.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count()
            })
            .ToListAsync();

        var cityBreakdown = await _context.Tenants
            .Where(t => !string.IsNullOrEmpty(t.City))
            .GroupBy(t => t.City)
            .Select(g => new
            {
                City = g.Key,
                Count = g.Count()
            })
            .OrderByDescending(x => x.Count)
            .Take(10)
            .ToListAsync();

        return new
        {
            StatusBreakdown = tenantSummary,
            CityBreakdown = cityBreakdown
        };
    }

    // GET: api/Dashboard/debug-payments
    [HttpGet("debug-payments")]
    public async Task<ActionResult<object>> GetDebugPayments()
    {
        var currentDate = DateTime.UtcNow;
        var currentMonth = currentDate.Month;
        var currentYear = currentDate.Year;

        var allPayments = await _context.Payments
            .Include(p => p.Lease)
            .ThenInclude(l => l.Unit)
            .ThenInclude(u => u.Property)
            .ToListAsync();

        var currentMonthPayments = allPayments
            .Where(p => p.DueDate.Month == currentMonth && p.DueDate.Year == currentYear)
            .ToList();

        return new
        {
            CurrentDate = currentDate,
            CurrentMonth = currentMonth,
            CurrentYear = currentYear,
            TotalPayments = allPayments.Count,
            CurrentMonthPayments = currentMonthPayments.Select(p => new
            {
                p.Id,
                p.Amount,
                p.Status,
                p.DueDate,
                PropertyName = p.Lease.Unit.Property.Name,
                UnitNumber = p.Lease.Unit.UnitNumber
            }).ToList(),
            AllPayments = allPayments.Select(p => new
            {
                p.Id,
                p.Amount,
                p.Status,
                p.DueDate,
                PropertyName = p.Lease.Unit.Property.Name,
                UnitNumber = p.Lease.Unit.UnitNumber
            }).OrderBy(p => p.DueDate).ToList()
        };
    }

    // GET: api/Dashboard/alerts
    [HttpGet("alerts")]
    public async Task<ActionResult<object>> GetAlerts()
    {
        var alerts = new List<object>();
        var currentDate = DateTime.UtcNow;

        // Overdue payments
        var overduePayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "overdue" || 
                       (p.Status == "pending" && p.DueDate < currentDate.AddDays(-7)))
            .Take(5)
            .Select(p => new
            {
                Type = "Payment",
                Severity = "High",
                Message = $"Overdue payment from {p.Tenant.FullName}",
                Details = $"${p.Amount} for {p.Lease.Unit.Property.Name} - {p.Lease.Unit.UnitNumber}",
                Date = p.DueDate
            })
            .ToListAsync();

        alerts.AddRange(overduePayments);

        // Expiring leases
        var expiringLeases = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active" && 
                       l.EndDate <= currentDate.AddDays(30) && 
                       l.EndDate > currentDate)
            .Take(5)
            .Select(l => new
            {
                Type = "Lease",
                Severity = "Medium",
                Message = $"Lease expiring for {l.Tenant.FullName}",
                Details = $"{l.Unit.Property.Name} - {l.Unit.UnitNumber} expires on {l.EndDate:MMM dd, yyyy}",
                Date = l.EndDate
            })
            .ToListAsync();

        alerts.AddRange(expiringLeases);

        // Urgent maintenance
        var urgentMaintenance = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Where(m => m.Priority == "high" && m.Status == "pending")
            .Take(5)
            .Select(m => new
            {
                Type = "Maintenance",
                Severity = "High",
                Message = $"Urgent maintenance request: {m.Title}",
                Details = $"{m.Property.Name}" + (m.Unit != null ? $" - {m.Unit.UnitNumber}" : ""),
                Date = m.CreatedAt
            })
            .ToListAsync();

        alerts.AddRange(urgentMaintenance);

        // Sort all alerts by severity and date
        var sortedAlerts = alerts
            .OrderByDescending(a => ((dynamic)a).Severity == "High")
            .ThenByDescending(a => ((dynamic)a).Date)
            .Take(10)
            .ToList();

        return sortedAlerts;
    }
}
