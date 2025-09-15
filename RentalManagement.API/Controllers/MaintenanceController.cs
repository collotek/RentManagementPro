using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MaintenanceController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public MaintenanceController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Maintenance
    [HttpGet]
    public async Task<ActionResult<IEnumerable<MaintenanceRequest>>> GetMaintenanceRequests()
    {
        return await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();
    }

    // GET: api/Maintenance/5
    [HttpGet("{id}")]
    public async Task<ActionResult<MaintenanceRequest>> GetMaintenanceRequest(int id)
    {
        var maintenanceRequest = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (maintenanceRequest == null)
        {
            return NotFound();
        }

        return maintenanceRequest;
    }

    // GET: api/Maintenance/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetMaintenanceSummary()
    {
        var summary = await _context.MaintenanceRequests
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

        var totalRequests = await _context.MaintenanceRequests.CountAsync();
        var pendingRequests = await _context.MaintenanceRequests.CountAsync(m => m.Status == "pending");
        var inProgressRequests = await _context.MaintenanceRequests.CountAsync(m => m.Status == "in_progress");
        var completedRequests = await _context.MaintenanceRequests.CountAsync(m => m.Status == "completed");
        var urgentRequests = await _context.MaintenanceRequests.CountAsync(m => m.Priority == "high");

        var totalEstimatedCost = await _context.MaintenanceRequests.SumAsync(m => m.EstimatedCost ?? 0);
        var totalActualCost = await _context.MaintenanceRequests.SumAsync(m => m.ActualCost ?? 0);

        return new
        {
            TotalRequests = totalRequests,
            PendingRequests = pendingRequests,
            InProgressRequests = inProgressRequests,
            CompletedRequests = completedRequests,
            UrgentRequests = urgentRequests,
            TotalEstimatedCost = totalEstimatedCost,
            TotalActualCost = totalActualCost,
            StatusBreakdown = summary,
            PriorityBreakdown = prioritySummary
        };
    }

    // POST: api/Maintenance
    [HttpPost]
    public async Task<ActionResult<MaintenanceRequest>> CreateMaintenanceRequest(MaintenanceRequest maintenanceRequest)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Validate property exists
        if (maintenanceRequest.PropertyId > 0)
        {
            var property = await _context.Properties.FindAsync(maintenanceRequest.PropertyId);
            if (property == null)
            {
                return BadRequest("Invalid property ID.");
            }
        }

        // Validate unit exists if specified
        if (maintenanceRequest.UnitId.HasValue)
        {
            var unit = await _context.Units.FindAsync(maintenanceRequest.UnitId.Value);
            if (unit == null)
            {
                return BadRequest("Invalid unit ID.");
            }
        }

        // Validate tenant exists if specified
        if (maintenanceRequest.TenantId.HasValue)
        {
            var tenant = await _context.Tenants.FindAsync(maintenanceRequest.TenantId.Value);
            if (tenant == null)
            {
                return BadRequest("Invalid tenant ID.");
            }
        }

        maintenanceRequest.CreatedAt = DateTime.UtcNow;
        maintenanceRequest.Status = maintenanceRequest.Status ?? "pending";
        maintenanceRequest.Priority = maintenanceRequest.Priority ?? "medium";

        _context.MaintenanceRequests.Add(maintenanceRequest);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMaintenanceRequest), new { id = maintenanceRequest.Id }, maintenanceRequest);
    }

    // PUT: api/Maintenance/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateMaintenanceRequest(int id, MaintenanceRequest maintenanceRequest)
    {
        if (id != maintenanceRequest.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingRequest = await _context.MaintenanceRequests.FindAsync(id);
        if (existingRequest == null)
        {
            return NotFound();
        }

        existingRequest.Title = maintenanceRequest.Title;
        existingRequest.Description = maintenanceRequest.Description;
        existingRequest.Priority = maintenanceRequest.Priority;
        existingRequest.Status = maintenanceRequest.Status;
        existingRequest.EstimatedCost = maintenanceRequest.EstimatedCost;
        existingRequest.ActualCost = maintenanceRequest.ActualCost;
        existingRequest.ScheduledDate = maintenanceRequest.ScheduledDate;
        existingRequest.CompletedDate = maintenanceRequest.CompletedDate;
        existingRequest.CompletionNotes = maintenanceRequest.CompletionNotes;
        existingRequest.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!MaintenanceRequestExists(id))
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

    // DELETE: api/Maintenance/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMaintenanceRequest(int id)
    {
        var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
        if (maintenanceRequest == null)
        {
            return NotFound();
        }

        _context.MaintenanceRequests.Remove(maintenanceRequest);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Maintenance/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<MaintenanceRequest>>> SearchMaintenanceRequests(
        [FromQuery] string? title,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] int? propertyId,
        [FromQuery] int? unitId,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        var query = _context.MaintenanceRequests.AsQueryable();

        if (!string.IsNullOrEmpty(title))
        {
            query = query.Where(m => m.Title.Contains(title));
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(m => m.Status == status);
        }

        if (!string.IsNullOrEmpty(priority))
        {
            query = query.Where(m => m.Priority == priority);
        }

        if (propertyId.HasValue)
        {
            query = query.Where(m => m.PropertyId == propertyId.Value);
        }

        if (unitId.HasValue)
        {
            query = query.Where(m => m.UnitId == unitId.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(m => m.CreatedAt >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(m => m.CreatedAt <= endDate.Value);
        }

        return await query
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();
    }

    // GET: api/Maintenance/urgent
    [HttpGet("urgent")]
    public async Task<ActionResult<IEnumerable<MaintenanceRequest>>> GetUrgentMaintenanceRequests()
    {
        var urgentRequests = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .Where(m => m.Priority == "high" && (m.Status == "pending" || m.Status == "in_progress"))
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        return urgentRequests;
    }

    // GET: api/Maintenance/property/{propertyId}
    [HttpGet("property/{propertyId}")]
    public async Task<ActionResult<IEnumerable<MaintenanceRequest>>> GetMaintenanceRequestsByProperty(int propertyId)
    {
        var requests = await _context.MaintenanceRequests
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .Where(m => m.PropertyId == propertyId)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();

        return requests;
    }

    // GET: api/Maintenance/unit/{unitId}
    [HttpGet("unit/{unitId}")]
    public async Task<ActionResult<IEnumerable<MaintenanceRequest>>> GetMaintenanceRequestsByUnit(int unitId)
    {
        var requests = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Tenant)
            .Where(m => m.UnitId == unitId)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();

        return requests;
    }

    // POST: api/Maintenance/5/update-status
    [HttpPost("{id}/update-status")]
    public async Task<IActionResult> UpdateMaintenanceStatus(int id, [FromBody] string status)
    {
        var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
        if (maintenanceRequest == null)
        {
            return NotFound();
        }

        maintenanceRequest.Status = status;
        maintenanceRequest.UpdatedAt = DateTime.UtcNow;

        if (status == "completed")
        {
            maintenanceRequest.CompletedDate = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // POST: api/Maintenance/5/update-priority
    [HttpPost("{id}/update-priority")]
    public async Task<IActionResult> UpdateMaintenancePriority(int id, [FromBody] string priority)
    {
        var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
        if (maintenanceRequest == null)
        {
            return NotFound();
        }

        maintenanceRequest.Priority = priority;
        maintenanceRequest.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // GET: api/Maintenance/costs/summary
    [HttpGet("costs/summary")]
    public async Task<ActionResult<object>> GetMaintenanceCostsSummary()
    {
        var monthlyCosts = await _context.MaintenanceRequests
            .Where(m => m.ActualCost.HasValue && m.CompletedDate.HasValue)
            .GroupBy(m => new { m.CompletedDate!.Value.Year, m.CompletedDate!.Value.Month })
            .Select(g => new
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                TotalCost = g.Sum(m => m.ActualCost!.Value),
                RequestCount = g.Count()
            })
            .OrderByDescending(x => x.Year)
            .ThenByDescending(x => x.Month)
            .Take(12)
            .ToListAsync();

        var totalEstimatedCost = await _context.MaintenanceRequests.SumAsync(m => m.EstimatedCost ?? 0);
        var totalActualCost = await _context.MaintenanceRequests.SumAsync(m => m.ActualCost ?? 0);
        var completedRequests = await _context.MaintenanceRequests.CountAsync(m => m.Status == "completed");

        return new
        {
            TotalEstimatedCost = totalEstimatedCost,
            TotalActualCost = totalActualCost,
            CompletedRequests = completedRequests,
            MonthlyCosts = monthlyCosts
        };
    }

    // POST: api/Maintenance/5/upload-attachment
    [HttpPost("{id}/upload-attachment")]
    public async Task<IActionResult> UploadMaintenanceAttachment(int id, IFormFile attachment)
    {
        try
        {
            var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
            if (maintenanceRequest == null)
            {
                return NotFound("Maintenance request not found");
            }

            if (attachment == null || attachment.Length == 0)
            {
                return BadRequest("No attachment provided");
            }

            // Validate file size (10MB limit for attachments)
            if (attachment.Length > 10 * 1024 * 1024)
            {
                return BadRequest("Attachment size exceeds 10MB limit");
            }

            // Validate file type
            var allowedExtensions = new[] { ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png", ".gif", ".zip", ".rar" };
            var fileExtension = Path.GetExtension(attachment.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest("Attachment type not allowed");
            }

            // Create maintenance attachments directory if it doesn't exist
            var attachmentsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "attachments", "maintenance");
            if (!Directory.Exists(attachmentsDir))
            {
                Directory.CreateDirectory(attachmentsDir);
            }

            // Generate unique filename
            var fileName = $"maintenance_{id}_{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(attachmentsDir, fileName);

            // Save attachment
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await attachment.CopyToAsync(stream);
            }

            // Create document record for the attachment
            var document = new Document
            {
                Name = attachment.FileName,
                Title = $"Maintenance Attachment - {attachment.FileName}",
                Type = "maintenance_attachment",
                FileName = Path.GetFileNameWithoutExtension(attachment.FileName),
                FileType = fileExtension,
                FileSize = attachment.Length,
                FilePath = attachment.FileName,
                StoragePath = fileName,
                Status = "active",
                Notes = $"Attachment for maintenance request #{id}",
                PropertyId = maintenanceRequest.PropertyId,
                TenantId = maintenanceRequest.TenantId,
                UnitId = maintenanceRequest.UnitId,
                CreatedDate = DateTime.UtcNow,
                LastUpdated = DateTime.UtcNow
            };

            _context.Documents.Add(document);
            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Attachment uploaded successfully", 
                documentId = document.Id,
                fileName = fileName,
                originalFileName = attachment.FileName
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Maintenance/5/attachments
    [HttpGet("{id}/attachments")]
    public async Task<ActionResult<IEnumerable<Document>>> GetMaintenanceAttachments(int id)
    {
        try
        {
            var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
            if (maintenanceRequest == null)
            {
                return NotFound("Maintenance request not found");
            }

            var attachments = await _context.Documents
                .Where(d => d.Type == "maintenance_attachment" && 
                           d.Notes != null && 
                           d.Notes.Contains($"maintenance request #{id}"))
                .OrderByDescending(d => d.CreatedDate)
                .ToListAsync();

            return Ok(attachments);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Maintenance/5/upload-before-photo
    [HttpPost("{id}/upload-before-photo")]
    public async Task<IActionResult> UploadBeforePhoto(int id, IFormFile photo)
    {
        try
        {
            var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
            if (maintenanceRequest == null)
            {
                return NotFound("Maintenance request not found");
            }

            if (photo == null || photo.Length == 0)
            {
                return BadRequest("No photo provided");
            }

            // Validate file size (5MB limit for photos)
            if (photo.Length > 5 * 1024 * 1024)
            {
                return BadRequest("Photo size exceeds 5MB limit");
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
            var fileExtension = Path.GetExtension(photo.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest("Photo type not allowed. Only JPG, PNG, and GIF are supported");
            }

            // Create maintenance photos directory if it doesn't exist
            var photosDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "maintenance");
            if (!Directory.Exists(photosDir))
            {
                Directory.CreateDirectory(photosDir);
            }

            // Generate unique filename
            var fileName = $"maintenance_{id}_before_{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(photosDir, fileName);

            // Save photo
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await photo.CopyToAsync(stream);
            }

            // Update maintenance request with before photo path
            maintenanceRequest.BeforePhotoUrl = $"/images/maintenance/{fileName}";
            maintenanceRequest.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Before photo uploaded successfully", 
                photoUrl = maintenanceRequest.BeforePhotoUrl,
                fileName = fileName
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // POST: api/Maintenance/5/upload-after-photo
    [HttpPost("{id}/upload-after-photo")]
    public async Task<IActionResult> UploadAfterPhoto(int id, IFormFile photo)
    {
        try
        {
            var maintenanceRequest = await _context.MaintenanceRequests.FindAsync(id);
            if (maintenanceRequest == null)
            {
                return NotFound("Maintenance request not found");
            }

            if (photo == null || photo.Length == 0)
            {
                return BadRequest("No photo provided");
            }

            // Validate file size (5MB limit for photos)
            if (photo.Length > 5 * 1024 * 1024)
            {
                return BadRequest("Photo size exceeds 5MB limit");
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
            var fileExtension = Path.GetExtension(photo.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest("Photo type not allowed. Only JPG, PNG, and GIF are supported");
            }

            // Create maintenance photos directory if it doesn't exist
            var photosDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "maintenance");
            if (!Directory.Exists(photosDir))
            {
                Directory.CreateDirectory(photosDir);
            }

            // Generate unique filename
            var fileName = $"maintenance_{id}_after_{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(photosDir, fileName);

            // Save photo
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await photo.CopyToAsync(stream);
            }

            // Update maintenance request with after photo path
            maintenanceRequest.AfterPhotoUrl = $"/images/maintenance/{fileName}";
            maintenanceRequest.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "After photo uploaded successfully", 
                photoUrl = maintenanceRequest.AfterPhotoUrl,
                fileName = fileName
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Maintenance/advanced-search
    [HttpGet("advanced-search")]
    public async Task<ActionResult<object>> AdvancedSearchMaintenanceRequests([FromQuery] AdvancedMaintenanceSearchRequest request)
    {
        try
        {
            var query = _context.MaintenanceRequests.AsQueryable();

            // Text search across multiple fields
            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(m => 
                    m.Title.Contains(request.SearchTerm) ||
                    m.Description.Contains(request.SearchTerm) ||
                    (m.AdditionalNotes != null && m.AdditionalNotes.Contains(request.SearchTerm)) ||
                    (m.AssignedTo != null && m.AssignedTo.Contains(request.SearchTerm)));
            }

            // Status filter
            if (!string.IsNullOrEmpty(request.Status))
            {
                query = query.Where(m => m.Status == request.Status);
            }

            // Priority filter
            if (!string.IsNullOrEmpty(request.Priority))
            {
                query = query.Where(m => m.Priority == request.Priority);
            }

            // Property filter
            if (request.PropertyId.HasValue)
            {
                query = query.Where(m => m.PropertyId == request.PropertyId);
            }

            // Unit filter
            if (request.UnitId.HasValue)
            {
                query = query.Where(m => m.UnitId == request.UnitId);
            }

            // Tenant filter
            if (request.TenantId.HasValue)
            {
                query = query.Where(m => m.TenantId == request.TenantId);
            }

            // Date range filters
            if (request.CreatedAfter.HasValue)
            {
                query = query.Where(m => m.CreatedAt >= request.CreatedAfter.Value);
            }
            if (request.CreatedBefore.HasValue)
            {
                query = query.Where(m => m.CreatedAt <= request.CreatedBefore.Value);
            }

            // Due date filters
            if (request.DueAfter.HasValue)
            {
                query = query.Where(m => m.DueDate >= request.DueAfter.Value);
            }
            if (request.DueBefore.HasValue)
            {
                query = query.Where(m => m.DueDate <= request.DueBefore.Value);
            }

            // Cost range filters
            if (request.MinEstimatedCost.HasValue)
            {
                query = query.Where(m => m.EstimatedCost >= request.MinEstimatedCost.Value);
            }
            if (request.MaxEstimatedCost.HasValue)
            {
                query = query.Where(m => m.EstimatedCost <= request.MaxEstimatedCost.Value);
            }
            if (request.MinActualCost.HasValue)
            {
                query = query.Where(m => m.ActualCost >= request.MinActualCost.Value);
            }
            if (request.MaxActualCost.HasValue)
            {
                query = query.Where(m => m.ActualCost <= request.MaxActualCost.Value);
            }

            // Get total count before pagination
            var totalCount = await query.CountAsync();

            // Apply sorting
            query = request.SortBy?.ToLowerInvariant() switch
            {
                "title" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.Title) : query.OrderBy(m => m.Title),
                "status" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.Status) : query.OrderBy(m => m.Status),
                "priority" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.Priority) : query.OrderBy(m => m.Priority),
                "createdat" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.CreatedAt) : query.OrderBy(m => m.CreatedAt),
                "duedate" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.DueDate) : query.OrderBy(m => m.DueDate),
                "estimatedcost" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.EstimatedCost) : query.OrderBy(m => m.EstimatedCost),
                "actualcost" => request.SortOrder == "desc" ? query.OrderByDescending(m => m.ActualCost) : query.OrderBy(m => m.ActualCost),
                _ => query.OrderByDescending(m => m.CreatedAt)
            };

            // Apply pagination
            var page = request.Page ?? 1;
            var pageSize = request.PageSize ?? 20;
            var maintenanceRequests = await query
                .Include(m => m.Property)
                .Include(m => m.Unit)
                .Include(m => m.Tenant)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Calculate additional metrics
            var totalEstimatedCost = maintenanceRequests.Sum(m => m.EstimatedCost ?? 0);
            var totalActualCost = maintenanceRequests.Sum(m => m.ActualCost ?? 0);
            var completedRequests = maintenanceRequests.Count(m => m.Status == "completed");
            var overdueRequests = maintenanceRequests.Count(m => m.DueDate < DateTime.UtcNow && m.Status != "completed");

            return Ok(new
            {
                MaintenanceRequests = maintenanceRequests,
                Pagination = new
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalCount = totalCount,
                    TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
                },
                Summary = new
                {
                    TotalRequests = totalCount,
                    CompletedRequests = completedRequests,
                    OverdueRequests = overdueRequests,
                    TotalEstimatedCost = totalEstimatedCost,
                    TotalActualCost = totalActualCost
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    // GET: api/Maintenance/search-suggestions
    [HttpGet("search-suggestions")]
    public async Task<ActionResult<object>> GetMaintenanceSearchSuggestions([FromQuery] string q)
    {
        try
        {
            if (string.IsNullOrEmpty(q) || q.Length < 2)
            {
                return Ok(new { suggestions = new string[0] });
            }

            var suggestions = new List<string>();

            // Title suggestions
            var titleSuggestions = await _context.MaintenanceRequests
                .Where(m => m.Title.Contains(q))
                .Select(m => m.Title)
                .Distinct()
                .Take(5)
                .ToListAsync();
            suggestions.AddRange(titleSuggestions);

            // Assigned to suggestions
            var assignedToSuggestions = await _context.MaintenanceRequests
                .Where(m => m.AssignedTo != null && m.AssignedTo.Contains(q))
                .Select(m => m.AssignedTo!)
                .Distinct()
                .Take(3)
                .ToListAsync();
            suggestions.AddRange(assignedToSuggestions);

            return Ok(new { suggestions = suggestions.Distinct().Take(8) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    private bool MaintenanceRequestExists(int id)
    {
        return _context.MaintenanceRequests.Any(e => e.Id == id);
    }
}

public class AdvancedMaintenanceSearchRequest
{
    public string? SearchTerm { get; set; }
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public int? PropertyId { get; set; }
    public int? UnitId { get; set; }
    public int? TenantId { get; set; }
    public DateTime? CreatedAfter { get; set; }
    public DateTime? CreatedBefore { get; set; }
    public DateTime? DueAfter { get; set; }
    public DateTime? DueBefore { get; set; }
    public decimal? MinEstimatedCost { get; set; }
    public decimal? MaxEstimatedCost { get; set; }
    public decimal? MinActualCost { get; set; }
    public decimal? MaxActualCost { get; set; }
    public string? SortBy { get; set; }
    public string? SortOrder { get; set; } = "asc";
    public int? Page { get; set; } = 1;
    public int? PageSize { get; set; } = 20;
}
