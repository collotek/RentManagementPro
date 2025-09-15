using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public ReportsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Reports/test
    [HttpGet("test")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> Test()
    {
        Console.WriteLine("TEST ENDPOINT CALLED!");
        return new { message = "Test endpoint working", timestamp = DateTime.UtcNow };
    }

    // GET: api/Reports/financial-summary
    [HttpGet("financial-summary")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetFinancialSummary()
    {
        try
        {
            // Try to get data from ReportsData table first
            var currentDate = DateTime.UtcNow.Date;
            var currentMonth = currentDate.Month;
            var currentYear = currentDate.Year;
            
            Console.WriteLine($"Looking for data for date: {currentDate}");
            
            // Check if ReportsData table has any data at all
            var totalRecords = await _context.ReportsData.CountAsync();
            Console.WriteLine($"Total ReportsData records: {totalRecords}");
            
            // First try exact date match
            var reportsData = await _context.ReportsData
                .Where(r => r.ReportDate.Date == currentDate)
                .FirstOrDefaultAsync();
            
            Console.WriteLine($"Exact date match found: {reportsData != null}");
            
            // If no data for current date, get the most recent data
            if (reportsData == null)
            {
                reportsData = await _context.ReportsData
                    .OrderByDescending(r => r.ReportDate)
                    .FirstOrDefaultAsync();
                Console.WriteLine($"Most recent data found: {reportsData != null}");
                if (reportsData != null)
                {
                    Console.WriteLine($"Most recent data date: {reportsData.ReportDate}");
                }
            }

            if (reportsData != null)
            {
                // Get last month data for comparison
                var lastMonth = currentMonth == 1 ? 12 : currentMonth - 1;
                var lastMonthYear = currentMonth == 1 ? currentYear - 1 : currentYear;
                var lastMonthDate = new DateTime(lastMonthYear, lastMonth, 1);
                
                var lastMonthData = await _context.ReportsData
                    .Where(r => r.ReportDate == lastMonthDate)
                    .FirstOrDefaultAsync();

                var lastMonthRevenueData = lastMonthData?.MonthlyRevenue ?? 0;
                var revenueGrowthData = lastMonthRevenueData > 0 
                    ? ((reportsData.MonthlyRevenue - lastMonthRevenueData) / lastMonthRevenueData) * 100 
                    : 0;

                return new
                {
                    CurrentMonthRevenue = reportsData.MonthlyRevenue,
                    LastMonthRevenue = lastMonthRevenueData,
                    YearToDateRevenue = reportsData.TotalRevenue,
                    OutstandingPayments = reportsData.OutstandingPayments,
                    MaintenanceCosts = reportsData.MaintenanceCosts,
                    RevenueGrowth = Math.Round(revenueGrowthData, 2),
                    NetIncome = reportsData.NetIncome
                };
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error getting ReportsData: {ex.Message}");
        }

        // Fallback to real-time calculation
        var currentDateFallback = DateTime.UtcNow;
        var currentMonthFallback = currentDateFallback.Month;
        var currentYearFallback = currentDateFallback.Year;
        var lastMonthFallback = currentMonthFallback == 1 ? 12 : currentMonthFallback - 1;
        var lastMonthYearFallback = currentMonthFallback == 1 ? currentYearFallback - 1 : currentYearFallback;

        // Current month revenue
        var currentMonthRevenue = await _context.Payments
            .Where(p => p.DueDate.Month == currentMonthFallback && p.DueDate.Year == currentYearFallback && p.Status == "completed")
            .SumAsync(p => p.Amount);

        // Last month revenue
        var lastMonthRevenue = await _context.Payments
            .Where(p => p.DueDate.Month == lastMonthFallback && p.DueDate.Year == lastMonthYearFallback && p.Status == "completed")
            .SumAsync(p => p.Amount);

        // Year to date revenue
        var yearToDateRevenue = await _context.Payments
            .Where(p => p.DueDate.Year == currentYearFallback && p.Status == "completed")
            .SumAsync(p => p.Amount);

        // Outstanding payments
        var outstandingPayments = await _context.Payments
            .Where(p => p.Status == "pending" || p.Status == "overdue")
            .SumAsync(p => p.Amount);

        // Maintenance costs
        var maintenanceCosts = await _context.MaintenanceRequests
            .Where(m => m.ActualCost.HasValue)
            .SumAsync(m => m.ActualCost.Value);

        // Calculate growth percentage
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

    // GET: api/Reports/monthly-revenue
    [HttpGet("monthly-revenue")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetMonthlyRevenue([FromQuery] int year = 0)
    {
        try
        {
            if (year == 0) year = DateTime.UtcNow.Year;

            var monthlyRevenue = new List<object>();

            for (int month = 1; month <= 12; month++)
            {
                try
                {
                    var revenue = await _context.Payments
                        .Where(p => p.DueDate.Year == year && 
                                   p.DueDate.Month == month && 
                                   p.Status == "completed")
                        .SumAsync(p => (decimal?)p.Amount) ?? 0;

                    var paymentCount = await _context.Payments
                        .Where(p => p.DueDate.Year == year && 
                                   p.DueDate.Month == month && 
                                   p.Status == "completed")
                        .CountAsync();

                    monthlyRevenue.Add(new
                    {
                        Month = month,
                        MonthName = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month),
                        Revenue = revenue,
                        PaymentCount = paymentCount
                    });
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Error processing month {month} for year {year}: {ex.Message}");
                    monthlyRevenue.Add(new
                    {
                        Month = month,
                        MonthName = System.Globalization.CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month),
                        Revenue = 0,
                        PaymentCount = 0
                    });
                }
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
        catch (Exception ex)
        {
            // Log the exception (you might want to use a proper logging framework)
            Console.WriteLine($"Error in GetMonthlyRevenue: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
            
            return StatusCode(500, new { 
                message = "An error occurred while generating the monthly revenue report",
                error = ex.Message 
            });
        }
    }

    // GET: api/Reports/property-performance
    [HttpGet("property-performance")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetPropertyPerformance()
    {
        Console.WriteLine("GetPropertyPerformance called");
        var properties = await _context.Properties
            .Include(p => p.Units)
            .Include(p => p.MaintenanceRequests)
            .ToListAsync();
        
        Console.WriteLine($"Found {properties.Count} properties");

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

    // GET: api/Reports/tenant-analytics
    [HttpGet("tenant-analytics")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetTenantAnalytics()
    {
        var tenants = await _context.Tenants
            .Include(t => t.Payments)
            .Include(t => t.Leases)
            .ToListAsync();

        var tenantAnalytics = new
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

        return tenantAnalytics;
    }

    // GET: api/Reports/maintenance-analytics
    [HttpGet("maintenance-analytics")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetMaintenanceAnalytics()
    {
        var maintenanceRequests = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .ToListAsync();

        var maintenanceAnalytics = new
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

        return maintenanceAnalytics;
    }

    // GET: api/Reports/occupancy-trends
    [HttpGet("occupancy-trends")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetOccupancyTrends([FromQuery] int months = 12)
    {
        var trends = new List<object>();
        var currentDate = DateTime.UtcNow;

        for (int i = months - 1; i >= 0; i--)
        {
            var targetDate = currentDate.AddMonths(-i);
            var month = targetDate.Month;
            var year = targetDate.Year;

            // Get properties and their occupancy at that time
            var properties = await _context.Properties.ToListAsync();
            var totalUnits = properties.Sum(p => p.TotalUnits);
            
            // For simplicity, using current occupancy data
            // In a real system, you'd track historical occupancy data
            var occupiedUnits = properties.Sum(p => p.OccupiedUnits);
            var occupancyRate = totalUnits > 0 ? (double)occupiedUnits / totalUnits * 100 : 0;

            trends.Add(new
            {
                Month = month,
                MonthName = targetDate.ToString("MMM yyyy"),
                TotalUnits = totalUnits,
                OccupiedUnits = occupiedUnits,
                OccupancyRate = Math.Round(occupancyRate, 2)
            });
        }

        return new
        {
            Trends = trends,
            AverageOccupancyRate = trends.Average(t => (double)((dynamic)t).OccupancyRate),
            HighestOccupancyRate = trends.Max(t => (double)((dynamic)t).OccupancyRate),
            LowestOccupancyRate = trends.Min(t => (double)((dynamic)t).OccupancyRate)
        };
    }

    // GET: api/Reports/expense-breakdown
    [HttpGet("expense-breakdown")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetExpenseBreakdown([FromQuery] int year = 0)
    {
        if (year == 0) year = DateTime.UtcNow.Year;

        var maintenanceExpenses = await _context.MaintenanceRequests
            .Where(m => m.ActualCost.HasValue && m.CompletedDate.HasValue && m.CompletedDate.Value.Year == year)
            .SumAsync(m => m.ActualCost.Value);

        // You could add more expense categories here (utilities, insurance, etc.)
        var expenseBreakdown = new
        {
            Year = year,
            MaintenanceExpenses = maintenanceExpenses,
            TotalExpenses = maintenanceExpenses, // Add other expenses here
            ExpenseCategories = new[]
            {
                new { Category = "Maintenance", Amount = maintenanceExpenses },
                // Add more categories as needed
            }
        };

        return expenseBreakdown;
    }

    // GET: api/Reports/export/{reportType}
    [HttpGet("export/{reportType}")]
    public async Task<ActionResult> ExportReport(string reportType, [FromQuery] string format = "json")
    {
        try
        {
            object reportData = reportType.ToLower() switch
            {
                "financial-summary" => await GetFinancialSummaryData(),
                "monthly-revenue" => await GetMonthlyRevenueData(),
                "property-performance" => await GetPropertyPerformanceData(),
                "tenant-analytics" => await GetTenantAnalyticsData(),
                "maintenance-analytics" => await GetMaintenanceAnalyticsData(),
                _ => new { Error = "Invalid report type" }
            };

            if (format.ToLower() == "json")
            {
                return Ok(reportData);
            }
            else if (format.ToLower() == "csv")
            {
                var csvContent = ConvertToCsv(reportData, reportType);
                var fileName = $"{reportType}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.csv";
                return File(System.Text.Encoding.UTF8.GetBytes(csvContent), "text/csv", fileName);
            }
            else if (format.ToLower() == "html")
            {
                var htmlContent = ConvertToHtml(reportData, reportType);
                var fileName = $"{reportType}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.html";
                return File(System.Text.Encoding.UTF8.GetBytes(htmlContent), "text/html", fileName);
            }

            // For other formats, you would implement PDF/Excel generation
            return BadRequest("Unsupported format. Supported formats: json, csv, html");
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Error exporting report: {ex.Message}");
        }
    }

    private string ConvertToCsv(object data, string reportType)
    {
        var csv = new System.Text.StringBuilder();
        csv.AppendLine($"Report: {reportType}");
        csv.AppendLine($"Generated: {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}");
        csv.AppendLine();

        // Basic CSV conversion - this would be more sophisticated in production
        if (data is System.Collections.IEnumerable enumerable)
        {
            var first = true;
            foreach (var item in enumerable)
            {
                if (first)
                {
                    // Add headers
                    var properties = item.GetType().GetProperties();
                    csv.AppendLine(string.Join(",", properties.Select(p => p.Name)));
                    first = false;
                }
                
                var values = item.GetType().GetProperties()
                    .Select(p => p.GetValue(item)?.ToString()?.Replace(",", ";") ?? "");
                csv.AppendLine(string.Join(",", values));
            }
        }
        else
        {
            csv.AppendLine("Data: " + data.ToString());
        }

        return csv.ToString();
    }

    private string ConvertToHtml(object data, string reportType)
    {
        var html = $@"
        <!DOCTYPE html>
        <html>
        <head>
            <title>{reportType} Report</title>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 20px; }}
                h1 {{ color: #333; border-bottom: 2px solid #007bff; }}
                table {{ width: 100%; border-collapse: collapse; margin: 20px 0; }}
                th, td {{ border: 1px solid #ddd; padding: 8px; text-align: left; }}
                th {{ background-color: #f2f2f2; }}
                .header {{ margin-bottom: 20px; }}
                .footer {{ margin-top: 40px; font-size: 12px; color: #666; }}
            </style>
        </head>
        <body>
            <div class='header'>
                <h1>{reportType.Replace("-", " ").ToUpper()} Report</h1>
                <p>Generated on {DateTime.UtcNow:MMMM dd, yyyy} at {DateTime.UtcNow:HH:mm:ss}</p>
            </div>
            <div class='content'>
                <pre>{data}</pre>
            </div>
            <div class='footer'>
                <p>This report was generated by RentManager Pro</p>
            </div>
        </body>
        </html>";

        return html;
    }

    // Helper methods for export functionality
    private async Task<object> GetFinancialSummaryData()
    {
        var result = await GetFinancialSummary();
        return result.Value;
    }

    private async Task<object> GetMonthlyRevenueData()
    {
        var result = await GetMonthlyRevenue();
        return result.Value;
    }

    private async Task<object> GetPropertyPerformanceData()
    {
        var result = await GetPropertyPerformance();
        return result.Value;
    }

    private async Task<object> GetTenantAnalyticsData()
    {
        var result = await GetTenantAnalytics();
        return result.Value;
    }

    private async Task<object> GetMaintenanceAnalyticsData()
    {
        var result = await GetMaintenanceAnalytics();
        return result.Value;
    }

    // POST: api/Reports/export/financial-summary
    [HttpPost("export/financial-summary")]
    public async Task<IActionResult> ExportFinancialSummary([FromQuery] string format = "json")
    {
        try
        {
            var data = await GetFinancialSummaryData();
            var fileName = $"financial_summary_{DateTime.UtcNow:yyyyMMdd_HHmmss}";

            return await GenerateExportFile(data, fileName, format);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Reports/export/monthly-revenue
    [HttpPost("export/monthly-revenue")]
    public async Task<IActionResult> ExportMonthlyRevenue([FromQuery] string format = "json")
    {
        try
        {
            var data = await GetMonthlyRevenueData();
            var fileName = $"monthly_revenue_{DateTime.UtcNow:yyyyMMdd_HHmmss}";

            return await GenerateExportFile(data, fileName, format);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Reports/export/property-performance
    [HttpPost("export/property-performance")]
    public async Task<IActionResult> ExportPropertyPerformance([FromQuery] string format = "json")
    {
        try
        {
            var data = await GetPropertyPerformanceData();
            var fileName = $"property_performance_{DateTime.UtcNow:yyyyMMdd_HHmmss}";

            return await GenerateExportFile(data, fileName, format);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Reports/export/tenant-analytics
    [HttpPost("export/tenant-analytics")]
    public async Task<IActionResult> ExportTenantAnalytics([FromQuery] string format = "json")
    {
        try
        {
            var data = await GetTenantAnalyticsData();
            var fileName = $"tenant_analytics_{DateTime.UtcNow:yyyyMMdd_HHmmss}";

            return await GenerateExportFile(data, fileName, format);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Reports/export/maintenance-analytics
    [HttpPost("export/maintenance-analytics")]
    public async Task<IActionResult> ExportMaintenanceAnalytics([FromQuery] string format = "json")
    {
        try
        {
            var data = await GetMaintenanceAnalyticsData();
            var fileName = $"maintenance_analytics_{DateTime.UtcNow:yyyyMMdd_HHmmss}";

            return await GenerateExportFile(data, fileName, format);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Reports/export/custom
    [HttpPost("export/custom")]
    public async Task<IActionResult> ExportCustomReport([FromBody] CustomReportRequest request)
    {
        try
        {
            if (string.IsNullOrEmpty(request.ReportType))
            {
                return BadRequest("Report type is required");
            }

            object data = request.ReportType.ToLowerInvariant() switch
            {
                "financial-summary" => await GetFinancialSummaryData(),
                "monthly-revenue" => await GetMonthlyRevenueData(),
                "property-performance" => await GetPropertyPerformanceData(),
                "tenant-analytics" => await GetTenantAnalyticsData(),
                "maintenance-analytics" => await GetMaintenanceAnalyticsData(),
                _ => throw new ArgumentException("Invalid report type")
            };

            var fileName = $"{request.ReportType}_{DateTime.UtcNow:yyyyMMdd_HHmmss}";
            return await GenerateExportFile(data, fileName, request.Format ?? "json");
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    private async Task<IActionResult> GenerateExportFile(object data, string fileName, string format)
    {
        var formatLower = format.ToLowerInvariant();

        switch (formatLower)
        {
            case "json":
                var jsonContent = System.Text.Json.JsonSerializer.Serialize(data, new System.Text.Json.JsonSerializerOptions
                {
                    WriteIndented = true
                });
                var jsonBytes = System.Text.Encoding.UTF8.GetBytes(jsonContent);
                return File(jsonBytes, "application/json", $"{fileName}.json");

            case "csv":
                var csvContent = ConvertToCsv(data);
                var csvBytes = System.Text.Encoding.UTF8.GetBytes(csvContent);
                return File(csvBytes, "text/csv", $"{fileName}.csv");

            case "xml":
                var xmlContent = ConvertToXml(data);
                var xmlBytes = System.Text.Encoding.UTF8.GetBytes(xmlContent);
                return File(xmlBytes, "application/xml", $"{fileName}.xml");

            default:
                return BadRequest("Unsupported format. Supported formats: json, csv, xml");
        }
    }

    private string ConvertToCsv(object data)
    {
        // Simple CSV conversion - in a real application, you'd use a proper CSV library
        var json = System.Text.Json.JsonSerializer.Serialize(data);
        var jsonDoc = System.Text.Json.JsonDocument.Parse(json);
        
        var csv = new System.Text.StringBuilder();
        
        if (jsonDoc.RootElement.ValueKind == System.Text.Json.JsonValueKind.Array)
        {
            // Handle array data
            var first = true;
            foreach (var item in jsonDoc.RootElement.EnumerateArray())
            {
                if (first && item.ValueKind == System.Text.Json.JsonValueKind.Object)
                {
                    // Add headers
                    foreach (var property in item.EnumerateObject())
                    {
                        csv.Append(property.Name);
                        csv.Append(",");
                    }
                    csv.AppendLine();
                    first = false;
                }
                
                if (item.ValueKind == System.Text.Json.JsonValueKind.Object)
                {
                    foreach (var property in item.EnumerateObject())
                    {
                        csv.Append(property.Value.ToString());
                        csv.Append(",");
                    }
                    csv.AppendLine();
                }
            }
        }
        
        return csv.ToString();
    }

    private string ConvertToXml(object data)
    {
        // Simple XML conversion - in a real application, you'd use a proper XML library
        var json = System.Text.Json.JsonSerializer.Serialize(data);
        var jsonDoc = System.Text.Json.JsonDocument.Parse(json);
        
        var xml = new System.Text.StringBuilder();
        xml.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
        xml.AppendLine("<Report>");
        xml.AppendLine($"<GeneratedAt>{DateTime.UtcNow:yyyy-MM-ddTHH:mm:ssZ}</GeneratedAt>");
        xml.AppendLine("<Data>");
        xml.AppendLine(json);
        xml.AppendLine("</Data>");
        xml.AppendLine("</Report>");
        
        return xml.ToString();
    }
}

public class CustomReportRequest
{
    public string ReportType { get; set; } = string.Empty;
    public string? Format { get; set; }
    public Dictionary<string, object>? Parameters { get; set; }
}
