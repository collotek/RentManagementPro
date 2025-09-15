using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PropertiesController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public PropertiesController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Properties
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Property>>> GetProperties()
    {
        return await _context.Properties
            .Include(p => p.Units)
            .ToListAsync();
    }

    // GET: api/Properties/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Property>> GetProperty(int id)
    {
        var property = await _context.Properties
            .Include(p => p.Units)
            .Include(p => p.MaintenanceRequests)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (property == null)
        {
            return NotFound();
        }

        return property;
    }

    // GET: api/Properties/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetPropertiesSummary()
    {
        var summary = await _context.Properties
            .GroupBy(p => p.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalUnits = g.Sum(p => p.TotalUnits),
                OccupiedUnits = g.Sum(p => p.OccupiedUnits),
                TotalValue = g.Sum(p => p.PropertyValue)
            })
            .ToListAsync();

        var totalProperties = await _context.Properties.CountAsync();
        var totalUnits = await _context.Properties.SumAsync(p => p.TotalUnits);
        var occupiedUnits = await _context.Properties.SumAsync(p => p.OccupiedUnits);
        var occupancyRate = totalUnits > 0 ? (double)occupiedUnits / totalUnits * 100 : 0;

        return new
        {
            TotalProperties = totalProperties,
            TotalUnits = totalUnits,
            OccupiedUnits = occupiedUnits,
            OccupancyRate = Math.Round(occupancyRate, 2),
            StatusBreakdown = summary
        };
    }

    // POST: api/Properties
    [HttpPost]
    public async Task<ActionResult<Property>> CreateProperty(Property property)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        property.CreatedAt = DateTime.UtcNow;
        _context.Properties.Add(property);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProperty), new { id = property.Id }, property);
    }

    // PUT: api/Properties/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProperty(int id, Property property)
    {
        if (id != property.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingProperty = await _context.Properties.FindAsync(id);
        if (existingProperty == null)
        {
            return NotFound();
        }

        existingProperty.Name = property.Name;
        existingProperty.Address = property.Address;
        existingProperty.City = property.City;
        existingProperty.State = property.State;
        existingProperty.ZipCode = property.ZipCode;
        existingProperty.Status = property.Status;
        existingProperty.TotalUnits = property.TotalUnits;
        existingProperty.OccupiedUnits = property.OccupiedUnits;
        existingProperty.MinRent = property.MinRent;
        existingProperty.MaxRent = property.MaxRent;
        existingProperty.PropertyValue = property.PropertyValue;
        existingProperty.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!PropertyExists(id))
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

    // DELETE: api/Properties/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProperty(int id)
    {
        var property = await _context.Properties.FindAsync(id);
        if (property == null)
        {
            return NotFound();
        }

        _context.Properties.Remove(property);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Properties/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Property>>> SearchProperties(
        [FromQuery] string? name,
        [FromQuery] string? city,
        [FromQuery] string? status,
        [FromQuery] decimal? minRent,
        [FromQuery] decimal? maxRent)
    {
        var query = _context.Properties.AsQueryable();

        if (!string.IsNullOrEmpty(name))
        {
            query = query.Where(p => p.Name.Contains(name));
        }

        if (!string.IsNullOrEmpty(city))
        {
            query = query.Where(p => p.City != null && p.City.Contains(city));
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(p => p.Status == status);
        }

        if (minRent.HasValue)
        {
            query = query.Where(p => p.MinRent >= minRent.Value);
        }

        if (maxRent.HasValue)
        {
            query = query.Where(p => p.MaxRent <= maxRent.Value);
        }

        return await query.Include(p => p.Units).ToListAsync();
    }

    // GET: api/Properties/advanced-search
    [HttpGet("advanced-search")]
    public async Task<ActionResult<object>> AdvancedSearchProperties([FromQuery] AdvancedPropertySearchRequest request)
    {
        try
        {
            var query = _context.Properties.AsQueryable();

            // Text search across multiple fields
            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(p => 
                    p.Name.Contains(request.SearchTerm) ||
                    (p.Address != null && p.Address.Contains(request.SearchTerm)) ||
                    (p.City != null && p.City.Contains(request.SearchTerm)) ||
                    (p.State != null && p.State.Contains(request.SearchTerm)) ||
                    (p.ZipCode != null && p.ZipCode.Contains(request.SearchTerm)));
            }

            // Status filter
            if (!string.IsNullOrEmpty(request.Status))
            {
                query = query.Where(p => p.Status == request.Status);
            }

            // Rent range filter
            if (request.MinRent.HasValue)
            {
                query = query.Where(p => p.MinRent >= request.MinRent.Value);
            }
            if (request.MaxRent.HasValue)
            {
                query = query.Where(p => p.MaxRent <= request.MaxRent.Value);
            }

            // Property value range filter
            if (request.MinPropertyValue.HasValue)
            {
                query = query.Where(p => p.PropertyValue >= request.MinPropertyValue.Value);
            }
            if (request.MaxPropertyValue.HasValue)
            {
                query = query.Where(p => p.PropertyValue <= request.MaxPropertyValue.Value);
            }

            // Units range filter
            if (request.MinUnits.HasValue)
            {
                query = query.Where(p => p.TotalUnits >= request.MinUnits.Value);
            }
            if (request.MaxUnits.HasValue)
            {
                query = query.Where(p => p.TotalUnits <= request.MaxUnits.Value);
            }

            // Occupancy rate filter
            if (request.MinOccupancyRate.HasValue)
            {
                query = query.Where(p => p.TotalUnits > 0 && 
                    (double)p.OccupiedUnits / p.TotalUnits * 100 >= request.MinOccupancyRate.Value);
            }
            if (request.MaxOccupancyRate.HasValue)
            {
                query = query.Where(p => p.TotalUnits > 0 && 
                    (double)p.OccupiedUnits / p.TotalUnits * 100 <= request.MaxOccupancyRate.Value);
            }

            // Date range filters
            if (request.CreatedAfter.HasValue)
            {
                query = query.Where(p => p.CreatedAt >= request.CreatedAfter.Value);
            }
            if (request.CreatedBefore.HasValue)
            {
                query = query.Where(p => p.CreatedAt <= request.CreatedBefore.Value);
            }

            // Location filters
            if (!string.IsNullOrEmpty(request.City))
            {
                query = query.Where(p => p.City == request.City);
            }
            if (!string.IsNullOrEmpty(request.State))
            {
                query = query.Where(p => p.State == request.State);
            }
            if (!string.IsNullOrEmpty(request.ZipCode))
            {
                query = query.Where(p => p.ZipCode == request.ZipCode);
            }

            // Get total count before pagination
            var totalCount = await query.CountAsync();

            // Apply sorting
            query = request.SortBy?.ToLowerInvariant() switch
            {
                "name" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.Name) : query.OrderBy(p => p.Name),
                "city" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.City) : query.OrderBy(p => p.City),
                "status" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
                "minrent" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.MinRent) : query.OrderBy(p => p.MinRent),
                "maxrent" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.MaxRent) : query.OrderBy(p => p.MaxRent),
                "propertyvalue" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.PropertyValue) : query.OrderBy(p => p.PropertyValue),
                "totalunits" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.TotalUnits) : query.OrderBy(p => p.TotalUnits),
                "createdat" => request.SortOrder == "desc" ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt),
                _ => query.OrderByDescending(p => p.CreatedAt)
            };

            // Apply pagination
            var page = request.Page ?? 1;
            var pageSize = request.PageSize ?? 20;
            var properties = await query
                .Include(p => p.Units)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Calculate additional metrics
            var totalUnits = properties.Sum(p => p.TotalUnits);
            var occupiedUnits = properties.Sum(p => p.OccupiedUnits);
            var averageOccupancyRate = totalUnits > 0 ? (double)occupiedUnits / totalUnits * 100 : 0;

            return Ok(new
            {
                Properties = properties,
                Pagination = new
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
                },
                Summary = new
                {
                    TotalProperties = totalCount,
                    TotalUnits = totalUnits,
                    OccupiedUnits = occupiedUnits,
                    AverageOccupancyRate = Math.Round(averageOccupancyRate, 2),
                    TotalPropertyValue = properties.Sum(p => p.PropertyValue)
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Properties/search-suggestions
    [HttpGet("search-suggestions")]
    public async Task<ActionResult<object>> GetSearchSuggestions([FromQuery] string q)
    {
        try
        {
            if (string.IsNullOrEmpty(q) || q.Length < 2)
            {
                return Ok(new { suggestions = new string[0] });
            }

            var suggestions = new List<string>();

            // Property name suggestions
            var nameSuggestions = await _context.Properties
                .Where(p => p.Name.Contains(q))
                .Select(p => p.Name)
                .Distinct()
                .Take(5)
                .ToListAsync();
            suggestions.AddRange(nameSuggestions);

            // City suggestions
            var citySuggestions = await _context.Properties
                .Where(p => p.City != null && p.City.Contains(q))
                .Select(p => p.City!)
                .Distinct()
                .Take(5)
                .ToListAsync();
            suggestions.AddRange(citySuggestions);

            // State suggestions
            var stateSuggestions = await _context.Properties
                .Where(p => p.State != null && p.State.Contains(q))
                .Select(p => p.State!)
                .Distinct()
                .Take(3)
                .ToListAsync();
            suggestions.AddRange(stateSuggestions);

            return Ok(new { suggestions = suggestions.Distinct().Take(10) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Properties/5/upload-image
    [HttpPost("{id}/upload-image")]
    public async Task<IActionResult> UploadPropertyImage(int id, IFormFile image)
    {
        try
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null)
            {
                return NotFound("Property not found");
            }

            if (image == null || image.Length == 0)
            {
                return BadRequest("No image provided");
            }

            // Validate file size (5MB limit for images)
            if (image.Length > 5 * 1024 * 1024)
            {
                return BadRequest("Image size exceeds 5MB limit");
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            var fileExtension = Path.GetExtension(image.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest("Image type not allowed. Only JPG, PNG, GIF, and WebP are supported");
            }

            // Create property images directory if it doesn't exist
            var imagesDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "properties");
            if (!Directory.Exists(imagesDir))
            {
                Directory.CreateDirectory(imagesDir);
            }

            // Generate unique filename
            var fileName = $"property_{id}_{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(imagesDir, fileName);

            // Save image
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await image.CopyToAsync(stream);
            }

            // Update property with image path
            property.ImageUrl = $"/images/properties/{fileName}";
            property.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Image uploaded successfully", 
                imageUrl = property.ImageUrl,
                fileName = fileName
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Properties/5/image
    [HttpGet("{id}/image")]
    public async Task<IActionResult> GetPropertyImage(int id)
    {
        try
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null)
            {
                return NotFound("Property not found");
            }

            if (string.IsNullOrEmpty(property.ImageUrl))
            {
                return NotFound("No image found for this property");
            }

            var imagePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", property.ImageUrl.TrimStart('/'));
            if (!System.IO.File.Exists(imagePath))
            {
                return NotFound("Image file not found");
            }

            var mimeType = GetMimeType(Path.GetExtension(imagePath));
            return PhysicalFile(imagePath, mimeType);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // DELETE: api/Properties/5/image
    [HttpDelete("{id}/image")]
    public async Task<IActionResult> DeletePropertyImage(int id)
    {
        try
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null)
            {
                return NotFound("Property not found");
            }

            if (string.IsNullOrEmpty(property.ImageUrl))
            {
                return NotFound("No image found for this property");
            }

            // Delete physical file
            var imagePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", property.ImageUrl.TrimStart('/'));
            if (System.IO.File.Exists(imagePath))
            {
                System.IO.File.Delete(imagePath);
            }

            // Remove image URL from property
            property.ImageUrl = null;
            property.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Image deleted successfully" });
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
            ".webp" => "image/webp",
            _ => "application/octet-stream"
        };
    }

    private bool PropertyExists(int id)
    {
        return _context.Properties.Any(e => e.Id == id);
    }
}

public class AdvancedPropertySearchRequest
{
    public string? SearchTerm { get; set; }
    public string? Status { get; set; }
    public decimal? MinRent { get; set; }
    public decimal? MaxRent { get; set; }
    public decimal? MinPropertyValue { get; set; }
    public decimal? MaxPropertyValue { get; set; }
    public int? MinUnits { get; set; }
    public int? MaxUnits { get; set; }
    public double? MinOccupancyRate { get; set; }
    public double? MaxOccupancyRate { get; set; }
    public DateTime? CreatedAfter { get; set; }
    public DateTime? CreatedBefore { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? SortBy { get; set; }
    public string? SortOrder { get; set; } = "asc";
    public int? Page { get; set; } = 1;
    public int? PageSize { get; set; } = 20;
}
