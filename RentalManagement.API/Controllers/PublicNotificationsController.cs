using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PublicNotificationsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public PublicNotificationsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/PublicNotifications
    [HttpGet]
    public async Task<ActionResult<object>> GetNotifications()
    {
        try
        {
            var notifications = await _context.Notifications
                .Include(n => n.Tenant)
                .Include(n => n.Property)
                .Include(n => n.Unit)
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
                ActionUrl = n.ActionUrl,
                ActionText = n.ActionText,
                TenantName = n.Tenant != null ? $"{n.Tenant.FirstName} {n.Tenant.LastName}" : null,
                PropertyName = n.Property?.Name,
                UnitNumber = n.Unit?.UnitNumber
            }).ToList();

            return Ok(new { 
                notifications = notificationList,
                totalCount = notifications.Count,
                unreadCount = notifications.Count(n => !n.IsRead)
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET: api/PublicNotifications/statistics
    [HttpGet("statistics")]
    public async Task<ActionResult<object>> GetStatistics()
    {
        try
        {
            var totalNotifications = await _context.Notifications.CountAsync();
            var unreadNotifications = await _context.Notifications.CountAsync(n => !n.IsRead);
            var notificationsThisMonth = await _context.Notifications
                .CountAsync(n => n.CreatedAt.Month == DateTime.UtcNow.Month && 
                               n.CreatedAt.Year == DateTime.UtcNow.Year);
            var readRate = totalNotifications > 0 ? 
                (double)(totalNotifications - unreadNotifications) / totalNotifications * 100 : 0;

            return Ok(new
            {
                totalNotifications,
                unreadNotifications,
                notificationsThisMonth,
                readRate = Math.Round(readRate, 1)
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // PUT: api/PublicNotifications/{id}/read
    [HttpPut("{id}/read")]
    public async Task<ActionResult<object>> MarkAsRead(int id)
    {
        try
        {
            var notification = await _context.Notifications.FindAsync(id);
            if (notification == null)
            {
                return NotFound(new { error = "Notification not found" });
            }

            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Notification marked as read" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // PUT: api/PublicNotifications/mark-all-read
    [HttpPut("mark-all-read")]
    public async Task<ActionResult<object>> MarkAllAsRead()
    {
        try
        {
            var unreadNotifications = await _context.Notifications
                .Where(n => !n.IsRead)
                .ToListAsync();

            foreach (var notification in unreadNotifications)
            {
                notification.IsRead = true;
                notification.ReadAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "All notifications marked as read",
                markedCount = unreadNotifications.Count
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
