using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CalendarController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public CalendarController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Calendar/events
    [HttpGet("events")]
    public async Task<ActionResult<object>> GetEvents([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.Date.AddMonths(-1);
        var end = endDate ?? DateTime.UtcNow.Date.AddMonths(12);

        var events = new List<object>();

        // Lease expiration events
        var expiringLeases = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active" && 
                       l.EndDate >= start && 
                       l.EndDate <= end)
            .ToListAsync();

        foreach (var lease in expiringLeases)
        {
            events.Add(new
            {
                Id = $"lease-{lease.Id}",
                Title = $"Lease Expires - {lease.Tenant.FullName}",
                Type = "Lease",
                Date = lease.EndDate,
                Time = "12:00 AM",
                Duration = "1 day",
                Location = $"{lease.Unit.Property.Name} - Unit {lease.Unit.UnitNumber}",
                AssignedTo = "Property Manager",
                Status = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "urgent" : "scheduled",
                Priority = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "high" : "medium",
                Description = $"Lease for {lease.Tenant.FullName} expires on {lease.EndDate:MMM dd, yyyy}",
                Color = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "#EF4444" : "#F59E0B",
                Icon = "DocumentDuplicateIcon"
            });
        }

        // Payment due events
        var duePayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "pending" && 
                       p.DueDate >= start && 
                       p.DueDate <= end)
            .ToListAsync();

        foreach (var payment in duePayments)
        {
            events.Add(new
            {
                Id = $"payment-{payment.Id}",
                Title = $"Payment Due - {payment.Tenant.FullName}",
                Type = "Payment",
                Date = payment.DueDate,
                Time = "12:00 AM",
                Duration = "1 day",
                Location = $"{payment.Lease.Unit.Property.Name} - Unit {payment.Lease.Unit.UnitNumber}",
                AssignedTo = "Property Manager",
                Status = payment.DueDate <= DateTime.UtcNow ? "overdue" : "scheduled",
                Priority = payment.DueDate <= DateTime.UtcNow ? "high" : "medium",
                Description = $"Payment of ${payment.Amount:F2} due from {payment.Tenant.FullName}",
                Color = payment.DueDate <= DateTime.UtcNow ? "#EF4444" : "#10B981",
                Icon = "CurrencyDollarIcon"
            });
        }

        // Maintenance scheduled events
        var scheduledMaintenance = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .Where(m => m.ScheduledDate.HasValue && 
                       m.ScheduledDate >= start && 
                       m.ScheduledDate <= end)
            .ToListAsync();

        foreach (var maintenance in scheduledMaintenance)
        {
            events.Add(new
            {
                Id = $"maintenance-{maintenance.Id}",
                Title = $"Maintenance - {maintenance.Title}",
                Type = "Maintenance",
                Date = maintenance.ScheduledDate.Value,
                Time = "9:00 AM",
                Duration = "2 hours",
                Location = $"{maintenance.Property.Name}" + (maintenance.Unit != null ? $" - Unit {maintenance.Unit.UnitNumber}" : ""),
                AssignedTo = maintenance.AssignedTo ?? "Maintenance Team",
                Status = maintenance.Status,
                Priority = maintenance.Priority,
                Description = maintenance.Description,
                Color = maintenance.Priority switch
                {
                    "urgent" => "#EF4444",
                    "high" => "#F59E0B",
                    "medium" => "#3B82F6",
                    _ => "#6B7280"
                },
                Icon = "WrenchScrewdriverIcon"
            });
        }

        // Property inspection events (generated based on properties)
        var properties = await _context.Properties.ToListAsync();
        var inspectionDate = DateTime.UtcNow.Date.AddDays(7); // Next week
        if (inspectionDate >= start && inspectionDate <= end)
        {
            foreach (var property in properties)
            {
                events.Add(new
                {
                    Id = $"inspection-{property.Id}",
                    Title = $"Property Inspection - {property.Name}",
                    Type = "Inspection",
                    Date = inspectionDate,
                    Time = "10:00 AM",
                    Duration = "2 hours",
                    Location = property.Name,
                    AssignedTo = "Property Manager",
                    Status = "scheduled",
                    Priority = "medium",
                    Description = $"Quarterly property inspection for {property.Name}",
                    Color = "#8B5CF6",
                    Icon = "BuildingOfficeIcon"
                });
            }
        }

        // Custom calendar events
        var customEvents = await _context.CalendarEvents
            .Where(e => e.Date >= start && e.Date <= end)
            .ToListAsync();

        // Debug logging
        Console.WriteLine($"Calendar Events Query - Start: {start}, End: {end}, Found: {customEvents.Count} events");

        foreach (var customEvent in customEvents)
        {
            events.Add(new
            {
                Id = $"custom-{customEvent.Id}",
                Title = customEvent.Title,
                Type = customEvent.Type,
                Date = customEvent.Date,
                Time = customEvent.Time,
                Duration = customEvent.Duration,
                Location = customEvent.Location,
                AssignedTo = customEvent.AssignedTo,
                Status = customEvent.Status,
                Priority = customEvent.Priority,
                Description = customEvent.Description,
                Color = customEvent.Color,
                Icon = customEvent.Icon
            });
        }

        return new
        {
            Events = events.OrderBy(e => ((dynamic)e).Date).ToList(),
            TotalEvents = events.Count,
            EventsByType = events.GroupBy(e => ((dynamic)e).Type)
                .Select(g => new { Type = g.Key, Count = g.Count() })
                .ToList()
        };
    }

    // GET: api/Calendar/all-events (for debugging - gets all events without date filtering)
    [HttpGet("all-events")]
    public async Task<ActionResult<object>> GetAllEvents()
    {
        var allCustomEvents = await _context.CalendarEvents.ToListAsync();
        
        var events = new List<object>();
        foreach (var customEvent in allCustomEvents)
        {
            events.Add(new
            {
                Id = $"custom-{customEvent.Id}",
                Title = customEvent.Title,
                Type = customEvent.Type,
                Date = customEvent.Date,
                Time = customEvent.Time,
                Duration = customEvent.Duration,
                Location = customEvent.Location,
                AssignedTo = customEvent.AssignedTo,
                Status = customEvent.Status,
                Priority = customEvent.Priority,
                Description = customEvent.Description,
                Color = customEvent.Color,
                Icon = customEvent.Icon
            });
        }

        return new
        {
            Events = events.OrderBy(e => ((dynamic)e).Date).ToList(),
            TotalEvents = events.Count,
            EventsByType = events.GroupBy(e => ((dynamic)e).Type)
                .Select(g => new { Type = g.Key, Count = g.Count() })
                .ToList()
        };
    }

    // GET: api/Calendar/events/{id}
    [HttpGet("events/{id}")]
    public async Task<ActionResult<object>> GetEvent(string id)
    {
        var parts = id.Split('-');
        if (parts.Length != 2) return BadRequest("Invalid event ID format");

        var type = parts[0];
        var eventId = int.Parse(parts[1]);

        return type switch
        {
            "lease" => await GetLeaseEvent(eventId),
            "payment" => await GetPaymentEvent(eventId),
            "maintenance" => await GetMaintenanceEvent(eventId),
            "inspection" => await GetInspectionEvent(eventId),
            "custom" => await GetCustomEvent(eventId),
            _ => BadRequest("Invalid event type")
        };
    }

    // POST: api/Calendar/events
    [HttpPost("events")]
    public async Task<ActionResult<object>> CreateEvent([FromBody] CreateEventRequest request)
    {
        var calendarEvent = new CalendarEvent
        {
            Title = request.Title,
            Type = request.Type,
            Date = request.Date,
            Time = request.Time,
            Duration = request.Duration,
            Location = request.Location,
            AssignedTo = request.AssignedTo,
            Status = "scheduled",
            Priority = request.Priority,
            Description = request.Description,
            Color = GetColorForType(request.Type),
            Icon = GetIconForType(request.Type),
            CreatedAt = DateTime.UtcNow
        };

        _context.CalendarEvents.Add(calendarEvent);
        await _context.SaveChangesAsync();

        var newEvent = new
        {
            Id = $"custom-{calendarEvent.Id}",
            Title = calendarEvent.Title,
            Type = calendarEvent.Type,
            Date = calendarEvent.Date,
            Time = calendarEvent.Time,
            Duration = calendarEvent.Duration,
            Location = calendarEvent.Location,
            AssignedTo = calendarEvent.AssignedTo,
            Status = calendarEvent.Status,
            Priority = calendarEvent.Priority,
            Description = calendarEvent.Description,
            Color = calendarEvent.Color,
            Icon = calendarEvent.Icon
        };

        return CreatedAtAction(nameof(GetEvent), new { id = newEvent.Id }, newEvent);
    }

    // PUT: api/Calendar/events/{id}
    [HttpPut("events/{id}")]
    public async Task<ActionResult> UpdateEvent(string id, [FromBody] UpdateEventRequest request)
    {
        var parts = id.Split('-');
        if (parts.Length != 2) return BadRequest("Invalid event ID format");

        var type = parts[0];
        var eventId = int.Parse(parts[1]);

        if (type == "custom")
        {
            var calendarEvent = await _context.CalendarEvents.FindAsync(eventId);
            if (calendarEvent == null) return NotFound();

            calendarEvent.Title = request.Title;
            calendarEvent.Type = request.Type;
            calendarEvent.Date = request.Date;
            calendarEvent.Time = request.Time;
            calendarEvent.Duration = request.Duration;
            calendarEvent.Location = request.Location;
            calendarEvent.AssignedTo = request.AssignedTo;
            calendarEvent.Priority = request.Priority;
            calendarEvent.Description = request.Description;
            calendarEvent.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { Message = "Event updated successfully" });
        }

        // For other event types, you would update the corresponding entity
        return Ok(new { Message = "Event updated successfully" });
    }

    // DELETE: api/Calendar/events/{id}
    [HttpDelete("events/{id}")]
    public async Task<ActionResult> DeleteEvent(string id)
    {
        var parts = id.Split('-');
        if (parts.Length != 2) return BadRequest("Invalid event ID format");

        var type = parts[0];
        var eventId = int.Parse(parts[1]);

        if (type == "custom")
        {
            var calendarEvent = await _context.CalendarEvents.FindAsync(eventId);
            if (calendarEvent == null) return NotFound();

            _context.CalendarEvents.Remove(calendarEvent);
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Event deleted successfully" });
        }

        // For other event types, you would delete the corresponding entity
        return Ok(new { Message = "Event deleted successfully" });
    }

    // GET: api/Calendar/upcoming
    [HttpGet("upcoming")]
    public async Task<ActionResult<object>> GetUpcomingEvents([FromQuery] int days = 30)
    {
        var startDate = DateTime.UtcNow.Date;
        var endDate = startDate.AddDays(days);

        var result = await GetEvents(startDate, endDate);
        var events = ((dynamic)result.Value).Events;

        var upcomingEvents = new
        {
            Events = events,
            TotalEvents = ((List<object>)events).Count,
            UrgentEvents = ((List<object>)events).Count(e => ((dynamic)e).Priority == "high" || ((dynamic)e).Priority == "urgent"),
            TodayEvents = ((List<object>)events).Count(e => ((DateTime)((dynamic)e).Date).Date == DateTime.UtcNow.Date)
        };

        return Ok(upcomingEvents);
    }

    // GET: api/Calendar/statistics
    [HttpGet("statistics")]
    public async Task<ActionResult<object>> GetCalendarStatistics()
    {
        var currentMonth = DateTime.UtcNow.Month;
        var currentYear = DateTime.UtcNow.Year;

        var expiringLeases = await _context.Leases
            .CountAsync(l => l.Status == "active" && 
                           l.EndDate.Month == currentMonth && 
                           l.EndDate.Year == currentYear);

        var duePayments = await _context.Payments
            .CountAsync(p => p.Status == "pending" && 
                           p.DueDate.Month == currentMonth && 
                           p.DueDate.Year == currentYear);

        var scheduledMaintenance = await _context.MaintenanceRequests
            .CountAsync(m => m.ScheduledDate.HasValue && 
                           m.ScheduledDate.Value.Month == currentMonth && 
                           m.ScheduledDate.Value.Year == currentYear);

        return new
        {
            CurrentMonth = new
            {
                ExpiringLeases = expiringLeases,
                DuePayments = duePayments,
                ScheduledMaintenance = scheduledMaintenance,
                TotalEvents = expiringLeases + duePayments + scheduledMaintenance
            },
            UrgentItems = new
            {
                OverduePayments = await _context.Payments
                    .CountAsync(p => p.Status == "overdue"),
                UrgentMaintenance = await _context.MaintenanceRequests
                    .CountAsync(m => m.Priority == "urgent" && m.Status != "completed"),
                ExpiringLeases = await _context.Leases
                    .CountAsync(l => l.Status == "active" && l.EndDate <= DateTime.UtcNow.AddDays(30))
            }
        };
    }

    // Helper methods
    private async Task<object> GetLeaseEvent(int leaseId)
    {
        var lease = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .FirstOrDefaultAsync(l => l.Id == leaseId);

        if (lease == null) return NotFound();

        return new
        {
            Id = $"lease-{lease.Id}",
            Title = $"Lease Expires - {lease.Tenant.FullName}",
            Type = "Lease",
            Date = lease.EndDate,
            Time = "12:00 AM",
            Duration = "1 day",
            Location = $"{lease.Unit.Property.Name} - Unit {lease.Unit.UnitNumber}",
            AssignedTo = "Property Manager",
            Status = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "urgent" : "scheduled",
            Priority = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "high" : "medium",
            Description = $"Lease for {lease.Tenant.FullName} expires on {lease.EndDate:MMM dd, yyyy}",
            Color = lease.EndDate <= DateTime.UtcNow.AddDays(30) ? "#EF4444" : "#F59E0B",
            Icon = "DocumentDuplicateIcon"
        };
    }

    private async Task<object> GetPaymentEvent(int paymentId)
    {
        var payment = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .FirstOrDefaultAsync(p => p.Id == paymentId);

        if (payment == null) return NotFound();

        return new
        {
            Id = $"payment-{payment.Id}",
            Title = $"Payment Due - {payment.Tenant.FullName}",
            Type = "Payment",
            Date = payment.DueDate,
            Time = "12:00 AM",
            Duration = "1 day",
            Location = $"{payment.Lease.Unit.Property.Name} - Unit {payment.Lease.Unit.UnitNumber}",
            AssignedTo = "Property Manager",
            Status = payment.DueDate <= DateTime.UtcNow ? "overdue" : "scheduled",
            Priority = payment.DueDate <= DateTime.UtcNow ? "high" : "medium",
            Description = $"Payment of ${payment.Amount:F2} due from {payment.Tenant.FullName}",
            Color = payment.DueDate <= DateTime.UtcNow ? "#EF4444" : "#10B981",
            Icon = "CurrencyDollarIcon"
        };
    }

    private async Task<object> GetMaintenanceEvent(int maintenanceId)
    {
        var maintenance = await _context.MaintenanceRequests
            .Include(m => m.Property)
            .Include(m => m.Unit)
            .Include(m => m.Tenant)
            .FirstOrDefaultAsync(m => m.Id == maintenanceId);

        if (maintenance == null) return NotFound();

        return new
        {
            Id = $"maintenance-{maintenance.Id}",
            Title = $"Maintenance - {maintenance.Title}",
            Type = "Maintenance",
            Date = maintenance.ScheduledDate ?? maintenance.CreatedAt.Date,
            Time = "9:00 AM",
            Duration = "2 hours",
            Location = $"{maintenance.Property.Name}" + (maintenance.Unit != null ? $" - Unit {maintenance.Unit.UnitNumber}" : ""),
            AssignedTo = maintenance.AssignedTo ?? "Maintenance Team",
            Status = maintenance.Status,
            Priority = maintenance.Priority,
            Description = maintenance.Description,
            Color = maintenance.Priority switch
            {
                "urgent" => "#EF4444",
                "high" => "#F59E0B",
                "medium" => "#3B82F6",
                _ => "#6B7280"
            },
            Icon = "WrenchScrewdriverIcon"
        };
    }

    private async Task<object> GetInspectionEvent(int propertyId)
    {
        var property = await _context.Properties
            .FirstOrDefaultAsync(p => p.Id == propertyId);

        if (property == null) return NotFound();

        var inspectionDate = DateTime.UtcNow.Date.AddDays(7);

        return new
        {
            Id = $"inspection-{property.Id}",
            Title = $"Property Inspection - {property.Name}",
            Type = "Inspection",
            Date = inspectionDate,
            Time = "10:00 AM",
            Duration = "2 hours",
            Location = property.Name,
            AssignedTo = "Property Manager",
            Status = "scheduled",
            Priority = "medium",
            Description = $"Quarterly property inspection for {property.Name}",
            Color = "#8B5CF6",
            Icon = "BuildingOfficeIcon"
        };
    }

    private async Task<object> GetCustomEvent(int eventId)
    {
        var calendarEvent = await _context.CalendarEvents
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (calendarEvent == null) return NotFound();

        return new
        {
            Id = $"custom-{calendarEvent.Id}",
            Title = calendarEvent.Title,
            Type = calendarEvent.Type,
            Date = calendarEvent.Date,
            Time = calendarEvent.Time,
            Duration = calendarEvent.Duration,
            Location = calendarEvent.Location,
            AssignedTo = calendarEvent.AssignedTo,
            Status = calendarEvent.Status,
            Priority = calendarEvent.Priority,
            Description = calendarEvent.Description,
            Color = calendarEvent.Color,
            Icon = calendarEvent.Icon
        };
    }

    private string GetColorForType(string type)
    {
        return type switch
        {
            "Lease" => "#F59E0B",
            "Payment" => "#10B981",
            "Maintenance" => "#3B82F6",
            "Inspection" => "#8B5CF6",
            "Meeting" => "#6366F1",
            "Administrative" => "#6B7280",
            _ => "#6B7280"
        };
    }

    private string GetIconForType(string type)
    {
        return type switch
        {
            "Lease" => "DocumentDuplicateIcon",
            "Payment" => "CurrencyDollarIcon",
            "Maintenance" => "WrenchScrewdriverIcon",
            "Inspection" => "BuildingOfficeIcon",
            "Meeting" => "UserIcon",
            "Administrative" => "DocumentDuplicateIcon",
            _ => "CalendarIcon"
        };
    }
}

// Request models
public class CreateEventRequest
{
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Time { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string AssignedTo { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium";
    public string Description { get; set; } = string.Empty;
}

public class UpdateEventRequest
{
    public string Title { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Time { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string AssignedTo { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium";
    public string Description { get; set; } = string.Empty;
}
