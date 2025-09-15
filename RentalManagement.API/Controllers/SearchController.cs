using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class SearchController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public SearchController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Search/global
    [HttpGet("global")]
    public async Task<ActionResult<object>> GlobalSearch([FromQuery] string q)
    {
        try
        {
            if (string.IsNullOrEmpty(q) || q.Length < 2)
            {
                return Ok(new { 
                    Properties = new List<object>(),
                    Tenants = new List<object>(),
                    MaintenanceRequests = new List<object>(),
                    Documents = new List<object>(),
                    TotalResults = 0
                });
            }

            var searchTerm = q.ToLowerInvariant();

            // Search Properties
            var properties = await _context.Properties
                .Where(p => 
                    p.Name.ToLower().Contains(searchTerm) ||
                    (p.Address != null && p.Address.ToLower().Contains(searchTerm)) ||
                    (p.City != null && p.City.ToLower().Contains(searchTerm)) ||
                    (p.State != null && p.State.ToLower().Contains(searchTerm)))
                .Select(p => new
                {
                    p.Id,
                    Type = "Property",
                    Title = p.Name,
                    Subtitle = $"{p.City}, {p.State}",
                    Description = p.Address,
                    Status = p.Status,
                    CreatedAt = p.CreatedAt,
                    Url = $"/properties/{p.Id}"
                })
                .Take(5)
                .ToListAsync();

            // Search Tenants
            var tenants = await _context.Tenants
                .Where(t => 
                    t.FirstName.ToLower().Contains(searchTerm) ||
                    t.LastName.ToLower().Contains(searchTerm) ||
                    t.Email.ToLower().Contains(searchTerm) ||
                    (t.Phone != null && t.Phone.Contains(searchTerm)))
                .Select(t => new
                {
                    t.Id,
                    Type = "Tenant",
                    Title = $"{t.FirstName} {t.LastName}",
                    Subtitle = t.Email,
                    Description = t.Phone,
                    Status = t.Status,
                    CreatedAt = t.CreatedAt,
                    Url = $"/tenants/{t.Id}"
                })
                .Take(5)
                .ToListAsync();

            // Search Maintenance Requests
            var maintenanceRequests = await _context.MaintenanceRequests
                .Where(m => 
                    m.Title.ToLower().Contains(searchTerm) ||
                    m.Description.ToLower().Contains(searchTerm) ||
                    (m.AdditionalNotes != null && m.AdditionalNotes.ToLower().Contains(searchTerm)) ||
                    (m.AssignedTo != null && m.AssignedTo.ToLower().Contains(searchTerm)))
                .Include(m => m.Property)
                .Include(m => m.Unit)
                .Select(m => new
                {
                    m.Id,
                    Type = "Maintenance Request",
                    Title = m.Title,
                    Subtitle = m.Property != null ? m.Property.Name : "Unknown Property",
                    Description = m.Description,
                    Status = m.Status,
                    Priority = m.Priority,
                    CreatedAt = m.CreatedAt,
                    Url = $"/maintenance/{m.Id}"
                })
                .Take(5)
                .ToListAsync();

            // Search Documents
            var documents = await _context.Documents
                .Where(d => 
                    d.Title.ToLower().Contains(searchTerm) ||
                    d.Name.ToLower().Contains(searchTerm) ||
                    (d.Notes != null && d.Notes.ToLower().Contains(searchTerm)) ||
                    (d.FileName != null && d.FileName.ToLower().Contains(searchTerm)))
                .Select(d => new
                {
                    d.Id,
                    Type = "Document",
                    Title = d.Title,
                    Subtitle = d.Type,
                    Description = d.Notes,
                    Status = d.Status,
                    CreatedAt = d.CreatedDate,
                    Url = $"/documents/{d.Id}"
                })
                .Take(5)
                .ToListAsync();

            var totalResults = properties.Count + tenants.Count + maintenanceRequests.Count + documents.Count;

            return Ok(new
            {
                Properties = properties,
                Tenants = tenants,
                MaintenanceRequests = maintenanceRequests,
                Documents = documents,
                TotalResults = totalResults,
                SearchTerm = q
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Search/suggestions
    [HttpGet("suggestions")]
    public async Task<ActionResult<object>> GetGlobalSearchSuggestions([FromQuery] string q)
    {
        try
        {
            if (string.IsNullOrEmpty(q) || q.Length < 2)
            {
                return Ok(new { suggestions = new string[0] });
            }

            var searchTerm = q.ToLowerInvariant();
            var suggestions = new List<string>();

            // Property name suggestions
            var propertySuggestions = await _context.Properties
                .Where(p => p.Name.ToLower().Contains(searchTerm))
                .Select(p => p.Name)
                .Distinct()
                .Take(3)
                .ToListAsync();
            suggestions.AddRange(propertySuggestions);

            // Tenant name suggestions
            var tenantSuggestions = await _context.Tenants
                .Where(t => t.FirstName.ToLower().Contains(searchTerm) || t.LastName.ToLower().Contains(searchTerm))
                .Select(t => $"{t.FirstName} {t.LastName}")
                .Distinct()
                .Take(3)
                .ToListAsync();
            suggestions.AddRange(tenantSuggestions);

            // Maintenance request title suggestions
            var maintenanceSuggestions = await _context.MaintenanceRequests
                .Where(m => m.Title.ToLower().Contains(searchTerm))
                .Select(m => m.Title)
                .Distinct()
                .Take(2)
                .ToListAsync();
            suggestions.AddRange(maintenanceSuggestions);

            // Document title suggestions
            var documentSuggestions = await _context.Documents
                .Where(d => d.Title.ToLower().Contains(searchTerm))
                .Select(d => d.Title)
                .Distinct()
                .Take(2)
                .ToListAsync();
            suggestions.AddRange(documentSuggestions);

            return Ok(new { suggestions = suggestions.Distinct().Take(10) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Search/quick-stats
    [HttpGet("quick-stats")]
    public async Task<ActionResult<object>> GetQuickStats()
    {
        try
        {
            var totalProperties = await _context.Properties.CountAsync();
            var totalTenants = await _context.Tenants.CountAsync();
            var totalMaintenanceRequests = await _context.MaintenanceRequests.CountAsync();
            var totalDocuments = await _context.Documents.CountAsync();

            var activeMaintenanceRequests = await _context.MaintenanceRequests
                .CountAsync(m => m.Status == "open" || m.Status == "in_progress");

            var overdueMaintenanceRequests = await _context.MaintenanceRequests
                .CountAsync(m => m.DueDate < DateTime.UtcNow && m.Status != "completed");

            var recentMaintenanceRequests = await _context.MaintenanceRequests
                .CountAsync(m => m.CreatedAt >= DateTime.UtcNow.AddDays(-7));

            return Ok(new
            {
                TotalProperties = totalProperties,
                TotalTenants = totalTenants,
                TotalMaintenanceRequests = totalMaintenanceRequests,
                TotalDocuments = totalDocuments,
                ActiveMaintenanceRequests = activeMaintenanceRequests,
                OverdueMaintenanceRequests = overdueMaintenanceRequests,
                RecentMaintenanceRequests = recentMaintenanceRequests
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }
}
