using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TenantsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public TenantsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Tenants
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Tenant>>> GetTenants()
    {
        return await _context.Tenants
            .Include(t => t.Leases)
            .Include(t => t.Payments)
            .Include(t => t.MaintenanceRequests)
            .ToListAsync();
    }

    // GET: api/Tenants/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Tenant>> GetTenant(int id)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Leases)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(t => t.Payments)
            .Include(t => t.MaintenanceRequests)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tenant == null)
        {
            return NotFound();
        }

        return tenant;
    }

    // GET: api/Tenants/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetTenantsSummary()
    {
        var summary = await _context.Tenants
            .GroupBy(t => t.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count()
            })
            .ToListAsync();

        var totalTenants = await _context.Tenants.CountAsync();
        var activeTenants = await _context.Tenants.CountAsync(t => t.Status == "active");
        var inactiveTenants = await _context.Tenants.CountAsync(t => t.Status == "inactive");

        return new
        {
            TotalTenants = totalTenants,
            ActiveTenants = activeTenants,
            InactiveTenants = inactiveTenants,
            StatusBreakdown = summary
        };
    }

    // POST: api/Tenants
    [HttpPost]
    public async Task<ActionResult<Tenant>> CreateTenant(Tenant tenant)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if email already exists
        if (await _context.Tenants.AnyAsync(t => t.Email == tenant.Email))
        {
            return BadRequest("A tenant with this email already exists.");
        }

        tenant.CreatedAt = DateTime.UtcNow;
        _context.Tenants.Add(tenant);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTenant), new { id = tenant.Id }, tenant);
    }

    // PUT: api/Tenants/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTenant(int id, Tenant tenant)
    {
        if (id != tenant.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingTenant = await _context.Tenants.FindAsync(id);
        if (existingTenant == null)
        {
            return NotFound();
        }

        // Check if email is being changed and if it conflicts with another tenant
        if (existingTenant.Email != tenant.Email && 
            await _context.Tenants.AnyAsync(t => t.Email == tenant.Email))
        {
            return BadRequest("A tenant with this email already exists.");
        }

        existingTenant.FirstName = tenant.FirstName;
        existingTenant.LastName = tenant.LastName;
        existingTenant.Email = tenant.Email;
        existingTenant.Phone = tenant.Phone;
        existingTenant.AlternatePhone = tenant.AlternatePhone;
        existingTenant.Address = tenant.Address;
        existingTenant.City = tenant.City;
        existingTenant.State = tenant.State;
        existingTenant.ZipCode = tenant.ZipCode;
        existingTenant.Status = tenant.Status;
        existingTenant.DateOfBirth = tenant.DateOfBirth;
        existingTenant.SSN = tenant.SSN;
        existingTenant.EmergencyContactName = tenant.EmergencyContactName;
        existingTenant.EmergencyContactPhone = tenant.EmergencyContactPhone;
        existingTenant.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!TenantExists(id))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    // DELETE: api/Tenants/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTenant(int id)
    {
        var tenant = await _context.Tenants.FindAsync(id);
        if (tenant == null)
        {
            return NotFound();
        }

        // Check if tenant has active leases
        var hasActiveLeases = await _context.Leases
            .AnyAsync(l => l.TenantId == id && l.Status == "active");

        if (hasActiveLeases)
        {
            return BadRequest("Cannot delete tenant with active leases.");
        }

        _context.Tenants.Remove(tenant);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Tenants/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Tenant>>> SearchTenants(
        [FromQuery] string? name,
        [FromQuery] string? email,
        [FromQuery] string? status,
        [FromQuery] string? city)
    {
        var query = _context.Tenants.AsQueryable();

        if (!string.IsNullOrEmpty(name))
        {
            query = query.Where(t => 
                t.FirstName.Contains(name) || 
                t.LastName.Contains(name) || 
                (t.FirstName + " " + t.LastName).Contains(name));
        }

        if (!string.IsNullOrEmpty(email))
        {
            query = query.Where(t => t.Email.Contains(email));
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(t => t.Status == status);
        }

        if (!string.IsNullOrEmpty(city))
        {
            query = query.Where(t => t.City != null && t.City.Contains(city));
        }

        return await query
            .Include(t => t.Leases)
            .Include(t => t.Payments)
            .ToListAsync();
    }

    // GET: api/Tenants/5/leases
    [HttpGet("{id}/leases")]
    public async Task<ActionResult<IEnumerable<Lease>>> GetTenantLeases(int id)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Leases)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tenant == null)
        {
            return NotFound();
        }

        return Ok(tenant.Leases);
    }

    // GET: api/Tenants/5/payments
    [HttpGet("{id}/payments")]
    public async Task<ActionResult<IEnumerable<Payment>>> GetTenantPayments(int id)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Payments)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tenant == null)
        {
            return NotFound();
        }

        return Ok(tenant.Payments);
    }

    // POST: api/Tenants/5/upload-avatar
    [HttpPost("{id}/upload-avatar")]
    public async Task<IActionResult> UploadTenantAvatar(int id, IFormFile avatar)
    {
        try
        {
            var tenant = await _context.Tenants.FindAsync(id);
            if (tenant == null)
            {
                return NotFound("Tenant not found");
            }

            if (avatar == null || avatar.Length == 0)
            {
                return BadRequest("No avatar provided");
            }

            // Validate file size (2MB limit for avatars)
            if (avatar.Length > 2 * 1024 * 1024)
            {
                return BadRequest("Avatar size exceeds 2MB limit");
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
            var fileExtension = Path.GetExtension(avatar.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest("Avatar type not allowed. Only JPG, PNG, and GIF are supported");
            }

            // Create tenant avatars directory if it doesn't exist
            var avatarsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "tenants");
            if (!Directory.Exists(avatarsDir))
            {
                Directory.CreateDirectory(avatarsDir);
            }

            // Generate unique filename
            var fileName = $"tenant_{id}_{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(avatarsDir, fileName);

            // Save avatar
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await avatar.CopyToAsync(stream);
            }

            // Update tenant with avatar path
            tenant.AvatarUrl = $"/images/tenants/{fileName}";
            tenant.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Avatar uploaded successfully", 
                avatarUrl = tenant.AvatarUrl,
                fileName = fileName
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Tenants/5/avatar
    [HttpGet("{id}/avatar")]
    public async Task<IActionResult> GetTenantAvatar(int id)
    {
        try
        {
            var tenant = await _context.Tenants.FindAsync(id);
            if (tenant == null)
            {
                return NotFound("Tenant not found");
            }

            if (string.IsNullOrEmpty(tenant.AvatarUrl))
            {
                return NotFound("No avatar found for this tenant");
            }

            var avatarPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", tenant.AvatarUrl.TrimStart('/'));
            if (!System.IO.File.Exists(avatarPath))
            {
                return NotFound("Avatar file not found");
            }

            var mimeType = GetMimeType(Path.GetExtension(avatarPath));
            return PhysicalFile(avatarPath, mimeType);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // DELETE: api/Tenants/5/avatar
    [HttpDelete("{id}/avatar")]
    public async Task<IActionResult> DeleteTenantAvatar(int id)
    {
        try
        {
            var tenant = await _context.Tenants.FindAsync(id);
            if (tenant == null)
            {
                return NotFound("Tenant not found");
            }

            if (string.IsNullOrEmpty(tenant.AvatarUrl))
            {
                return NotFound("No avatar found for this tenant");
            }

            // Delete physical file
            var avatarPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", tenant.AvatarUrl.TrimStart('/'));
            if (System.IO.File.Exists(avatarPath))
            {
                System.IO.File.Delete(avatarPath);
            }

            // Remove avatar URL from tenant
            tenant.AvatarUrl = null;
            tenant.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Avatar deleted successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    private string GetMimeType(string extension)
    {
        return extension.ToLowerInvariant() switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".gif" => "image/gif",
            _ => "application/octet-stream"
        };
    }

    // GET: api/Tenants/advanced-search
    [HttpGet("advanced-search")]
    public async Task<ActionResult<object>> AdvancedSearchTenants([FromQuery] AdvancedTenantSearchRequest request)
    {
        try
        {
            var query = _context.Tenants.AsQueryable();

            // Text search across multiple fields
            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(t => 
                    t.FirstName.Contains(request.SearchTerm) ||
                    t.LastName.Contains(request.SearchTerm) ||
                    t.Email.Contains(request.SearchTerm) ||
                    (t.Phone != null && t.Phone.Contains(request.SearchTerm)) ||
                    (t.EmergencyContactName != null && t.EmergencyContactName.Contains(request.SearchTerm)) ||
                    (t.EmergencyContactPhone != null && t.EmergencyContactPhone.Contains(request.SearchTerm)));
            }

            // Status filter
            if (!string.IsNullOrEmpty(request.Status))
            {
                query = query.Where(t => t.Status == request.Status);
            }

            // Date range filters
            if (request.CreatedAfter.HasValue)
            {
                query = query.Where(t => t.CreatedAt >= request.CreatedAfter.Value);
            }
            if (request.CreatedBefore.HasValue)
            {
                query = query.Where(t => t.CreatedAt <= request.CreatedBefore.Value);
            }

            // Property filter
            if (request.PropertyId.HasValue)
            {
                query = query.Where(t => t.Leases.Any(l => l.Unit != null && l.Unit.PropertyId == request.PropertyId));
            }

            // Unit filter
            if (request.UnitId.HasValue)
            {
                query = query.Where(t => t.Leases.Any(l => l.UnitId == request.UnitId));
            }

            // Lease status filter
            if (!string.IsNullOrEmpty(request.LeaseStatus))
            {
                query = query.Where(t => t.Leases.Any(l => l.Status == request.LeaseStatus));
            }

            // Payment status filter
            if (!string.IsNullOrEmpty(request.PaymentStatus))
            {
                query = query.Where(t => t.Payments.Any(p => p.Status == request.PaymentStatus));
            }

            // Get total count before pagination
            var totalCount = await query.CountAsync();

            // Apply sorting
            query = request.SortBy?.ToLowerInvariant() switch
            {
                "firstname" => request.SortOrder == "desc" ? query.OrderByDescending(t => t.FirstName) : query.OrderBy(t => t.FirstName),
                "lastname" => request.SortOrder == "desc" ? query.OrderByDescending(t => t.LastName) : query.OrderBy(t => t.LastName),
                "email" => request.SortOrder == "desc" ? query.OrderByDescending(t => t.Email) : query.OrderBy(t => t.Email),
                "status" => request.SortOrder == "desc" ? query.OrderByDescending(t => t.Status) : query.OrderBy(t => t.Status),
                "createdat" => request.SortOrder == "desc" ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt),
                _ => query.OrderByDescending(t => t.CreatedAt)
            };

            // Apply pagination
            var page = request.Page ?? 1;
            var pageSize = request.PageSize ?? 20;
            var tenants = await query
                .Include(t => t.Leases)
                    .ThenInclude(l => l.Unit)
                        .ThenInclude(u => u.Property)
                .Include(t => t.Payments)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Calculate additional metrics
            var activeTenants = tenants.Count(t => t.Status == "active");
            var totalLeases = tenants.Sum(t => t.Leases.Count);
            var totalPayments = tenants.Sum(t => t.Payments.Count);

            return Ok(new
            {
                Tenants = tenants,
                Pagination = new
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
                },
                Summary = new
                {
                    TotalTenants = totalCount,
                    ActiveTenants = activeTenants,
                    TotalLeases = totalLeases,
                    TotalPayments = totalPayments
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Tenants/search-suggestions
    [HttpGet("search-suggestions")]
    public async Task<ActionResult<object>> GetTenantSearchSuggestions([FromQuery] string q)
    {
        try
        {
            if (string.IsNullOrEmpty(q) || q.Length < 2)
            {
                return Ok(new { suggestions = new string[0] });
            }

            var suggestions = new List<string>();

            // Name suggestions
            var nameSuggestions = await _context.Tenants
                .Where(t => t.FirstName.Contains(q) || t.LastName.Contains(q))
                .Select(t => $"{t.FirstName} {t.LastName}")
                .Distinct()
                .Take(5)
                .ToListAsync();
            suggestions.AddRange(nameSuggestions);

            // Email suggestions
            var emailSuggestions = await _context.Tenants
                .Where(t => t.Email.Contains(q))
                .Select(t => t.Email)
                .Distinct()
                .Take(3)
                .ToListAsync();
            suggestions.AddRange(emailSuggestions);

            return Ok(new { suggestions = suggestions.Distinct().Take(8) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    private bool TenantExists(int id)
    {
        return _context.Tenants.Any(e => e.Id == id);
    }
}

public class AdvancedTenantSearchRequest
{
    public string? SearchTerm { get; set; }
    public string? Status { get; set; }
    public DateTime? CreatedAfter { get; set; }
    public DateTime? CreatedBefore { get; set; }
    public int? PropertyId { get; set; }
    public int? UnitId { get; set; }
    public string? LeaseStatus { get; set; }
    public string? PaymentStatus { get; set; }
    public string? SortBy { get; set; }
    public string? SortOrder { get; set; } = "asc";
    public int? Page { get; set; } = 1;
    public int? PageSize { get; set; } = 20;
}




