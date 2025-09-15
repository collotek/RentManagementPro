using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestNotificationsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public TestNotificationsController(RentalManagementContext context)
    {
        _context = context;
    }

    // POST: api/TestNotifications/populate-sample-data
    [HttpPost("populate-sample-data")]
    public async Task<ActionResult<object>> PopulateSampleNotifications()
    {
        try
        {
            // Clear existing notifications
            _context.Notifications.RemoveRange(_context.Notifications);
            await _context.SaveChangesAsync();

            // Create sample notifications
            var sampleNotifications = new List<Notification>
            {
                new Notification
                {
                    UserId = 1,
                    TenantId = 1,
                    PropertyId = 1,
                    UnitId = 1,
                    Type = "Payment",
                    Priority = "high",
                    Title = "Rent Payment Due Soon",
                    Message = "Rent payment of $1,200.00 is due in 5 days on Jan 15, 2025",
                    ActionUrl = "/app/payments/1",
                    ActionText = "View Payment",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow.AddHours(-2)
                },
                new Notification
                {
                    UserId = 1,
                    TenantId = 2,
                    PropertyId = 1,
                    UnitId = 2,
                    Type = "Payment",
                    Priority = "urgent",
                    Title = "Rent Payment Overdue - 3 Days",
                    Message = "Rent payment of $1,200.00 is 3 days overdue. Late fee: $50.00",
                    ActionUrl = "/app/payments/2",
                    ActionText = "Pay Now",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow.AddHours(-1)
                },
                new Notification
                {
                    UserId = 1,
                    TenantId = 1,
                    PropertyId = 1,
                    UnitId = 1,
                    Type = "Payment",
                    Priority = "normal",
                    Title = "Payment Received",
                    Message = "✅ Rent payment of $1,200.00 received successfully. Thank you!",
                    ActionUrl = "/app/payments/3",
                    ActionText = "View Receipt",
                    IsRead = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new Notification
                {
                    UserId = 1,
                    TenantId = 3,
                    PropertyId = 2,
                    UnitId = 3,
                    Type = "Maintenance",
                    Priority = "high",
                    Title = "Maintenance Request Completed",
                    Message = "Maintenance request #123 has been completed in Unit 3A",
                    ActionUrl = "/app/maintenance/123",
                    ActionText = "View Details",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow.AddMinutes(-30)
                },
                new Notification
                {
                    UserId = 1,
                    TenantId = 4,
                    PropertyId = 2,
                    UnitId = 4,
                    Type = "Lease",
                    Priority = "normal",
                    Title = "Lease Expiring Soon",
                    Message = "Lease for Unit 4A expires in 30 days. Renewal options available.",
                    ActionUrl = "/app/leases/4",
                    ActionText = "View Lease",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow.AddHours(-4)
                }
            };

            _context.Notifications.AddRange(sampleNotifications);
            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Sample notifications populated successfully",
                count = sampleNotifications.Count
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET: api/TestNotifications
    [HttpGet]
    public async Task<ActionResult<object>> GetTestNotifications()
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
                TenantName = n.Tenant?.FirstName + " " + n.Tenant?.LastName,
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
}
