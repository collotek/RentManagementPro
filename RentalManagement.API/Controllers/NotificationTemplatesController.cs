using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using System.Security.Claims;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotificationTemplatesController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public NotificationTemplatesController(RentalManagementContext context)
    {
        _context = context;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out int userId) ? userId : 1; // Default to 1 if not found
    }

    // GET: api/NotificationTemplates
    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationTemplate>>> GetTemplates()
    {
        return await _context.NotificationTemplates
            .OrderBy(t => t.Type)
            .ThenBy(t => t.Name)
            .ToListAsync();
    }

    // GET: api/NotificationTemplates/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<NotificationTemplate>> GetTemplate(int id)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null)
        {
            return NotFound();
        }
        return template;
    }

    // POST: api/NotificationTemplates
    [HttpPost]
    public async Task<ActionResult<NotificationTemplate>> CreateTemplate(NotificationTemplate template)
    {
        template.CreatedAt = DateTime.UtcNow;
        template.UpdatedAt = DateTime.UtcNow;
        
        _context.NotificationTemplates.Add(template);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTemplate), new { id = template.Id }, template);
    }

    // PUT: api/NotificationTemplates/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTemplate(int id, UpdateTemplateRequest request)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null)
        {
            return NotFound();
        }

        if (!string.IsNullOrEmpty(request.Name))
            template.Name = request.Name;
        if (!string.IsNullOrEmpty(request.Description))
            template.Description = request.Description;
        if (request.Enabled.HasValue)
            template.IsActive = request.Enabled.Value;
        if (!string.IsNullOrEmpty(request.Subject))
            template.Subject = request.Subject;
        if (!string.IsNullOrEmpty(request.Body))
            template.Body = request.Body;
        if (!string.IsNullOrEmpty(request.Category))
            template.Category = request.Category;

        template.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!TemplateExists(id))
            {
                return NotFound();
            }
            throw;
        }

        return NoContent();
    }

    // DELETE: api/NotificationTemplates/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTemplate(int id)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null)
        {
            return NotFound();
        }

        _context.NotificationTemplates.Remove(template);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // POST: api/NotificationTemplates/{id}/override
    [HttpPost("{id}/override")]
    public async Task<ActionResult<NotificationTemplateOverride>> CreateOverride(int id, TemplateOverrideRequest request)
    {
        var template = await _context.NotificationTemplates.FindAsync(id);
        if (template == null)
        {
            return NotFound();
        }

        var override_ = new NotificationTemplateOverride
        {
            TemplateId = id,
            OverrideType = request.OverrideType,
            OverrideConfig = request.OverrideConfig,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            CreatedBy = GetCurrentUserId(),
            CreatedAt = DateTime.UtcNow
        };

        _context.NotificationTemplateOverrides.Add(override_);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetOverride), new { id = override_.Id }, override_);
    }

    // GET: api/NotificationTemplates/{id}/overrides
    [HttpGet("{id}/overrides")]
    public async Task<ActionResult<IEnumerable<NotificationTemplateOverride>>> GetOverrides(int id)
    {
        return await _context.NotificationTemplateOverrides
            .Where(o => o.TemplateId == id)
            .OrderByDescending(o => o.StartDate)
            .ToListAsync();
    }

    // GET: api/NotificationTemplates/overrides/{overrideId}
    [HttpGet("overrides/{overrideId}")]
    public async Task<ActionResult<NotificationTemplateOverride>> GetOverride(int overrideId)
    {
        var override_ = await _context.NotificationTemplateOverrides.FindAsync(overrideId);
        if (override_ == null)
        {
            return NotFound();
        }
        return override_;
    }

    // DELETE: api/NotificationTemplates/overrides/{overrideId}
    [HttpDelete("overrides/{overrideId}")]
    public async Task<IActionResult> DeleteOverride(int overrideId)
    {
        var override_ = await _context.NotificationTemplateOverrides.FindAsync(overrideId);
        if (override_ == null)
        {
            return NotFound();
        }

        _context.NotificationTemplateOverrides.Remove(override_);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool TemplateExists(int id)
    {
        return _context.NotificationTemplates.Any(e => e.Id == id);
    }
}

[ApiController]
[Route("api/[controller]")]
public class CustomNotificationsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public CustomNotificationsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/CustomNotifications
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomNotification>>> GetCustomNotifications()
    {
        return await _context.CustomNotifications
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }

    // GET: api/CustomNotifications/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<CustomNotification>> GetCustomNotification(int id)
    {
        var notification = await _context.CustomNotifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }
        return notification;
    }

    // POST: api/CustomNotifications
    [HttpPost]
    public async Task<ActionResult<CustomNotification>> CreateCustomNotification(CreateCustomNotificationRequest request)
    {
        var notification = new CustomNotification
        {
            Title = request.Title,
            Message = request.Message,
            Type = request.Type,
            Priority = request.Priority,
            TargetType = request.TargetType,
            TargetConfig = request.TargetConfig,
            ActionUrl = request.ActionUrl,
            ActionText = request.ActionText,
            ScheduledFor = request.ScheduledFor,
            CreatedBy = GetCurrentUserId(),
            CreatedAt = DateTime.UtcNow
        };

        _context.CustomNotifications.Add(notification);
        await _context.SaveChangesAsync();

        // If not scheduled, send immediately
        if (request.ScheduledFor == null || request.ScheduledFor <= DateTime.UtcNow)
        {
            await ProcessCustomNotification(notification);
        }

        return CreatedAtAction(nameof(GetCustomNotification), new { id = notification.Id }, notification);
    }

    // POST: api/CustomNotifications/{id}/send
    [HttpPost("{id}/send")]
    public async Task<IActionResult> SendCustomNotification(int id)
    {
        var notification = await _context.CustomNotifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }

        if (notification.IsSent)
        {
            return BadRequest("Notification has already been sent");
        }

        await ProcessCustomNotification(notification);
        return Ok();
    }

    // DELETE: api/CustomNotifications/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCustomNotification(int id)
    {
        var notification = await _context.CustomNotifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }

        _context.CustomNotifications.Remove(notification);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task ProcessCustomNotification(CustomNotification customNotification)
    {
        // Get target tenants based on TargetType and TargetConfig
        var targetTenants = await GetTargetTenants(customNotification);

        // Create individual notifications for each target tenant
        foreach (var tenantId in targetTenants)
        {
            var notification = new Notification
            {
                Title = customNotification.Title,
                Message = customNotification.Message,
                Type = customNotification.Type,
                Priority = customNotification.Priority,
                TenantId = tenantId,
                ActionUrl = customNotification.ActionUrl,
                ActionText = customNotification.ActionText,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.Notifications.Add(notification);
        }

        // Mark custom notification as sent
        customNotification.IsSent = true;
        customNotification.SentAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    private async Task<List<int>> GetTargetTenants(CustomNotification customNotification)
    {
        var tenants = new List<int>();

        switch (customNotification.TargetType.ToLower())
        {
            case "all":
                tenants = await _context.Tenants
                    .Where(t => t.Status == "active")
                    .Select(t => t.Id)
                    .ToListAsync();
                break;

            case "specific":
                if (!string.IsNullOrEmpty(customNotification.TargetConfig))
                {
                    var targetTenantIds = System.Text.Json.JsonSerializer.Deserialize<int[]>(customNotification.TargetConfig);
                    if (targetTenantIds != null)
                    {
                        tenants = targetTenantIds.ToList();
                    }
                }
                break;

            case "property":
                if (!string.IsNullOrEmpty(customNotification.TargetConfig))
                {
                    var propertyIds = System.Text.Json.JsonSerializer.Deserialize<int[]>(customNotification.TargetConfig);
                    if (propertyIds != null)
                    {
                        tenants = await _context.Tenants
                            .Where(t => t.Status == "active" && 
                                      t.Leases.Any(l => l.Status == "active" && 
                                                      propertyIds.Contains(l.Unit.PropertyId)))
                            .Select(t => t.Id)
                            .ToListAsync();
                    }
                }
                break;

            case "role":
                // TODO: Implement role-based targeting
                break;
        }

        return tenants;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst("userId");
        if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int userId))
        {
            return userId;
        }
        throw new UnauthorizedAccessException("User ID not found in token");
    }
}
