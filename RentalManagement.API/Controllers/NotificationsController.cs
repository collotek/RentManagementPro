using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using RentalManagement.API.Services;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotificationsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public NotificationsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Notifications
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetNotifications([FromQuery] int? userId = null, [FromQuery] bool? isRead = null)
    {
        var query = _context.Notifications
            .Include(n => n.User)
            .Include(n => n.Tenant)
            .Include(n => n.Property)
            .Include(n => n.Unit)
            .AsQueryable();

        if (userId.HasValue)
        {
            query = query.Where(n => n.UserId == userId.Value);
        }

        if (isRead.HasValue)
        {
            query = query.Where(n => n.IsRead == isRead.Value);
        }

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();

        var notificationList = notifications.Select(n => new
        {
            Id = n.Id,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type,
            Priority = n.Priority,
            IsRead = n.IsRead,
            CreatedAt = n.CreatedAt,
            ReadAt = n.ReadAt,
            User = n.User != null ? new
            {
                Id = n.User.Id,
                Name = n.User.FullName,
                Email = n.User.Email
            } : null,
            Tenant = n.Tenant != null ? new
            {
                Id = n.Tenant.Id,
                Name = n.Tenant.FullName,
                Email = n.Tenant.Email
            } : null,
            Property = n.Property != null ? new
            {
                Id = n.Property.Id,
                Name = n.Property.Name
            } : null,
            Unit = n.Unit != null ? new
            {
                Id = n.Unit.Id,
                UnitNumber = n.Unit.UnitNumber
            } : null,
            ActionUrl = n.ActionUrl,
            ActionText = n.ActionText
        }).ToList();

        return new
        {
            Notifications = notificationList,
            TotalCount = notificationList.Count,
            UnreadCount = notificationList.Count(n => !n.IsRead),
            NotificationsByType = notificationList.GroupBy(n => n.Type)
                .Select(g => new { Type = g.Key, Count = g.Count() })
                .ToList(),
            NotificationsByPriority = notificationList.GroupBy(n => n.Priority)
                .Select(g => new { Priority = g.Key, Count = g.Count() })
                .ToList()
        };
    }

    // GET: api/Notifications/{id}
    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetNotification(int id)
    {
        var notification = await _context.Notifications
            .Include(n => n.User)
            .Include(n => n.Tenant)
            .Include(n => n.Property)
            .Include(n => n.Unit)
            .FirstOrDefaultAsync(n => n.Id == id);

        if (notification == null)
        {
            return NotFound();
        }

        // Mark as read if not already read
        if (!notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return new
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type,
            Priority = notification.Priority,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt,
            ReadAt = notification.ReadAt,
            User = notification.User != null ? new
            {
                Id = notification.User.Id,
                Name = notification.User.FullName,
                Email = notification.User.Email
            } : null,
            Tenant = notification.Tenant != null ? new
            {
                Id = notification.Tenant.Id,
                Name = notification.Tenant.FullName,
                Email = notification.Tenant.Email
            } : null,
            Property = notification.Property != null ? new
            {
                Id = notification.Property.Id,
                Name = notification.Property.Name
            } : null,
            Unit = notification.Unit != null ? new
            {
                Id = notification.Unit.Id,
                UnitNumber = notification.Unit.UnitNumber
            } : null,
            ActionUrl = notification.ActionUrl,
            ActionText = notification.ActionText
        };
    }

    // POST: api/Notifications
    [HttpPost]
    public async Task<ActionResult<object>> CreateNotification([FromBody] CreateNotificationRequest request)
    {
        var notification = new Notification
        {
            Title = request.Title,
            Message = request.Message,
            Type = request.Type,
            Priority = request.Priority ?? "normal",
            UserId = request.UserId,
            TenantId = request.TenantId,
            PropertyId = request.PropertyId,
            UnitId = request.UnitId,
            ActionUrl = request.ActionUrl,
            ActionText = request.ActionText,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetNotification), new { id = notification.Id }, new
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type,
            Priority = notification.Priority,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt
        });
    }

    // PUT: api/Notifications/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateNotification(int id, [FromBody] UpdateNotificationRequest request)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }

        notification.Title = request.Title ?? notification.Title;
        notification.Message = request.Message ?? notification.Message;
        notification.Type = request.Type ?? notification.Type;
        notification.Priority = request.Priority ?? notification.Priority;
        notification.ActionUrl = request.ActionUrl ?? notification.ActionUrl;
        notification.ActionText = request.ActionText ?? notification.ActionText;

        if (request.IsRead.HasValue && request.IsRead.Value && !notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Notification updated successfully" });
    }

    // DELETE: api/Notifications/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteNotification(int id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Notification deleted successfully" });
    }

    // POST: api/Notifications/mark-read/{id}
    [HttpPost("mark-read/{id}")]
    public async Task<ActionResult> MarkNotificationAsRead(int id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
        {
            return NotFound();
        }

        if (!notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return Ok(new { Message = "Notification marked as read" });
    }

    // POST: api/Notifications/mark-all-read
    [HttpPost("mark-all-read")]
    public async Task<ActionResult> MarkAllNotificationsAsRead([FromBody] MarkAllNotificationsReadRequest request)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == request.UserId && !n.IsRead)
            .ToListAsync();

        foreach (var notification in notifications)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "All notifications marked as read",
            MarkedCount = notifications.Count
        });
    }

    // GET: api/Notifications/system-alerts
    [HttpGet("system-alerts")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetSystemAlerts()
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
            .ToListAsync();

        foreach (var payment in overduePayments)
        {
            alerts.Add(new
            {
                Id = $"payment-{payment.Id}",
                Type = "Payment",
                Priority = "high",
                Title = "Overdue Payment",
                Message = $"Payment of ${payment.Amount:F2} is overdue from {payment.Tenant.FullName}",
                Details = $"{payment.Lease.Unit.Property.Name} - Unit {payment.Lease.Unit.UnitNumber}",
                CreatedAt = payment.DueDate,
                ActionUrl = $"/app/payments/{payment.Id}",
                ActionText = "View Payment"
            });
        }

        // Expiring leases
        var expiringLeases = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active" && 
                       l.EndDate <= currentDate.AddDays(30) && 
                       l.EndDate > currentDate)
            .Take(5)
            .ToListAsync();

        foreach (var lease in expiringLeases)
        {
            alerts.Add(new
            {
                Id = $"lease-{lease.Id}",
                Type = "Lease",
                Priority = "medium",
                Title = "Lease Expiring",
                Message = $"Lease for {lease.Tenant.FullName} expires on {lease.EndDate:MMM dd, yyyy}",
                Details = $"{lease.Unit.Property.Name} - Unit {lease.Unit.UnitNumber}",
                CreatedAt = lease.EndDate,
                ActionUrl = $"/app/leases/{lease.Id}",
                ActionText = "View Lease"
            });
        }

        // Urgent maintenance
        var urgentMaintenance = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Where(m => m.Priority == "urgent" && m.Status == "pending")
            .Take(5)
            .ToListAsync();

        foreach (var maintenance in urgentMaintenance)
        {
            alerts.Add(new
            {
                Id = $"maintenance-{maintenance.Id}",
                Type = "Maintenance",
                Priority = "high",
                Title = "Urgent Maintenance",
                Message = $"Urgent maintenance request: {maintenance.Title}",
                Details = $"{maintenance.Property.Name}" + (maintenance.Unit != null ? $" - Unit {maintenance.Unit.UnitNumber}" : ""),
                CreatedAt = maintenance.CreatedAt,
                ActionUrl = $"/app/maintenance/{maintenance.Id}",
                ActionText = "View Request"
            });
        }

        return new
        {
            Alerts = alerts.OrderByDescending(a => ((dynamic)a).Priority == "high")
                          .ThenByDescending(a => ((dynamic)a).CreatedAt)
                          .ToList(),
            TotalAlerts = alerts.Count,
            HighPriorityAlerts = alerts.Count(a => ((dynamic)a).Priority == "high"),
            MediumPriorityAlerts = alerts.Count(a => ((dynamic)a).Priority == "medium")
        };
    }

    // POST: api/Notifications/generate-system-notifications
    [HttpPost("generate-system-notifications")]
    public async Task<ActionResult> GenerateSystemNotifications()
    {
        var notificationsCreated = 0;
        var currentDate = DateTime.UtcNow;

        // Get all users who should receive notifications
        var users = await _context.Users
            .Where(u => u.Role == UserRoleEnum.Admin || u.Role == UserRoleEnum.PropertyManager)
            .ToListAsync();

        // Generate notifications for overdue payments
        var overduePayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "overdue" || 
                       (p.Status == "pending" && p.DueDate < currentDate.AddDays(-7)))
            .ToListAsync();

        foreach (var payment in overduePayments)
        {
            foreach (var user in users)
            {
                var existingNotification = await _context.Notifications
                    .FirstOrDefaultAsync(n => n.UserId == user.Id && 
                                            n.Type == "Payment" && 
                                            n.Message.Contains(payment.Id.ToString()));

                if (existingNotification == null)
                {
                    var notification = new Notification
                    {
                        Title = "Overdue Payment Alert",
                        Message = $"Payment of ${payment.Amount:F2} is overdue from {payment.Tenant.FullName}",
                        Type = "Payment",
                        Priority = "high",
                        UserId = user.Id,
                        TenantId = payment.TenantId,
                        PropertyId = payment.Lease.Unit.PropertyId,
                        UnitId = payment.Lease.UnitId,
                        ActionUrl = $"/app/payments/{payment.Id}",
                        ActionText = "View Payment",
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Notifications.Add(notification);
                    notificationsCreated++;
                }
            }
        }

        // Generate notifications for expiring leases
        var expiringLeases = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active" && 
                       l.EndDate <= currentDate.AddDays(30) && 
                       l.EndDate > currentDate)
            .ToListAsync();

        foreach (var lease in expiringLeases)
        {
            foreach (var user in users)
            {
                var existingNotification = await _context.Notifications
                    .FirstOrDefaultAsync(n => n.UserId == user.Id && 
                                            n.Type == "Lease" && 
                                            n.Message.Contains(lease.Id.ToString()));

                if (existingNotification == null)
                {
                    var notification = new Notification
                    {
                        Title = "Lease Expiration Alert",
                        Message = $"Lease for {lease.Tenant.FullName} expires on {lease.EndDate:MMM dd, yyyy}",
                        Type = "Lease",
                        Priority = "medium",
                        UserId = user.Id,
                        TenantId = lease.TenantId,
                        PropertyId = lease.Unit.PropertyId,
                        UnitId = lease.UnitId,
                        ActionUrl = $"/app/leases/{lease.Id}",
                        ActionText = "View Lease",
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Notifications.Add(notification);
                    notificationsCreated++;
                }
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "System notifications generated successfully",
            NotificationsCreated = notificationsCreated
        });
    }

    // POST: api/Notifications/generate-payment-notifications
    [HttpPost("generate-payment-notifications")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GeneratePaymentNotifications()
    {
        try
        {
            var paymentNotificationService = HttpContext.RequestServices.GetRequiredService<IPaymentNotificationService>();
            await paymentNotificationService.GeneratePaymentNotificationsAsync();
            
            return Ok(new { message = "Payment notifications generated successfully" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error generating payment notifications: {ex.Message}");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET: api/Notifications/statistics
    [HttpGet("statistics")]
    [AllowAnonymous]
    public async Task<ActionResult<object>> GetNotificationStatistics()
    {
        var totalNotifications = await _context.Notifications.CountAsync();
        var unreadNotifications = await _context.Notifications.CountAsync(n => !n.IsRead);
        var notificationsThisMonth = await _context.Notifications
            .CountAsync(n => n.CreatedAt.Month == DateTime.UtcNow.Month && 
                           n.CreatedAt.Year == DateTime.UtcNow.Year);

        var notificationsByType = await _context.Notifications
            .GroupBy(n => n.Type)
            .Select(g => new { Type = g.Key, Count = g.Count() })
            .ToListAsync();

        var notificationsByPriority = await _context.Notifications
            .GroupBy(n => n.Priority)
            .Select(g => new { Priority = g.Key, Count = g.Count() })
            .ToListAsync();

        return new
        {
            TotalNotifications = totalNotifications,
            UnreadNotifications = unreadNotifications,
            NotificationsThisMonth = notificationsThisMonth,
            NotificationsByType = notificationsByType,
            NotificationsByPriority = notificationsByPriority,
            ReadRate = totalNotifications > 0 ? (double)(totalNotifications - unreadNotifications) / totalNotifications * 100 : 0
        };
    }
}

// Request models
public class CreateNotificationRequest
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string? Priority { get; set; }
    public int UserId { get; set; }
    public int? TenantId { get; set; }
    public int? PropertyId { get; set; }
    public int? UnitId { get; set; }
    public string? ActionUrl { get; set; }
    public string? ActionText { get; set; }
}

public class UpdateNotificationRequest
{
    public string? Title { get; set; }
    public string? Message { get; set; }
    public string? Type { get; set; }
    public string? Priority { get; set; }
    public string? ActionUrl { get; set; }
    public string? ActionText { get; set; }
    public bool? IsRead { get; set; }
}

public class MarkAllNotificationsReadRequest
{
    public int UserId { get; set; }
}
