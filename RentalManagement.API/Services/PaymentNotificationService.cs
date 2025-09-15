using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Services;

public interface IPaymentNotificationService
{
    Task GeneratePaymentNotificationsAsync();
    Task GenerateOverdueNotificationsAsync();
    Task GenerateUpcomingPaymentNotificationsAsync();
}

public class PaymentNotificationService : IPaymentNotificationService
{
    private readonly RentalManagementContext _context;
    private readonly ILogger<PaymentNotificationService> _logger;

    public PaymentNotificationService(RentalManagementContext context, ILogger<PaymentNotificationService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task GeneratePaymentNotificationsAsync()
    {
        try
        {
            await GenerateUpcomingPaymentNotificationsAsync();
            await GenerateOverdueNotificationsAsync();
            await GeneratePaymentSuccessNotificationsAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating payment notifications");
        }
    }

    public async Task GenerateUpcomingPaymentNotificationsAsync()
    {
        var today = DateTime.UtcNow.Date;
        var fiveDaysFromNow = today.AddDays(5);

        // Get payments due in 5 days
        var upcomingPayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "pending" && 
                       p.DueDate.Date == fiveDaysFromNow)
            .ToListAsync();

        foreach (var payment in upcomingPayments)
        {
            await CreateNotificationAsync(
                userId: 1, // System user
                tenantId: payment.TenantId,
                propertyId: payment.Lease.Unit.PropertyId,
                unitId: payment.Lease.UnitId,
                type: "Payment",
                priority: "normal",
                title: "Rent Payment Due Soon",
                message: $"Rent payment of ${payment.Amount:F2} is due in 5 days on {payment.DueDate:MMM dd, yyyy}",
                actionUrl: $"/app/payments/{payment.Id}",
                actionText: "View Payment"
            );
        }

        _logger.LogInformation($"Generated {upcomingPayments.Count} upcoming payment notifications");
    }

    public async Task GenerateOverdueNotificationsAsync()
    {
        var today = DateTime.UtcNow.Date;

        // Get overdue payments
        var overduePayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "pending" && p.DueDate.Date < today)
            .ToListAsync();

        foreach (var payment in overduePayments)
        {
            var daysOverdue = (today - payment.DueDate.Date).Days;
            var lateFee = CalculateLateFee(payment.Amount, daysOverdue);
            var totalAmount = payment.Amount + lateFee;

            string priority = daysOverdue switch
            {
                <= 1 => "high",
                <= 3 => "urgent",
                _ => "urgent"
            };

            string title = daysOverdue switch
            {
                1 => "Rent Payment Overdue - 1 Day",
                3 => "Rent Payment Overdue - 3 Days",
                5 => "URGENT: Rent Payment Overdue - 5 Days",
                _ => $"Rent Payment Overdue - {daysOverdue} Days"
            };

            string message = daysOverdue switch
            {
                1 => $"Rent payment of ${payment.Amount:F2} was due yesterday. Late fee: ${lateFee:F2}",
                3 => $"Rent payment of ${payment.Amount:F2} is 3 days overdue. Late fee: ${lateFee:F2}",
                5 => $"URGENT: Rent payment of ${payment.Amount:F2} is 5 days overdue. Late fee: ${lateFee:F2}. Legal action may be taken.",
                _ => $"Rent payment of ${payment.Amount:F2} is {daysOverdue} days overdue. Late fee: ${lateFee:F2}. Total due: ${totalAmount:F2}"
            };

            await CreateNotificationAsync(
                userId: 1, // System user
                tenantId: payment.TenantId,
                propertyId: payment.Lease.Unit.PropertyId,
                unitId: payment.Lease.UnitId,
                type: "Payment",
                priority: priority,
                title: title,
                message: message,
                actionUrl: $"/app/payments/{payment.Id}",
                actionText: "Pay Now"
            );
        }

        _logger.LogInformation($"Generated {overduePayments.Count} overdue payment notifications");
    }

    public async Task GeneratePaymentSuccessNotificationsAsync()
    {
        var today = DateTime.UtcNow.Date;
        var yesterday = today.AddDays(-1);

        // Get payments made yesterday
        var successfulPayments = await _context.Payments
            .Include(p => p.Tenant)
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Where(p => p.Status == "paid" && 
                       p.PaidDate.HasValue && 
                       p.PaidDate.Value.Date == yesterday)
            .ToListAsync();

        foreach (var payment in successfulPayments)
        {
            await CreateNotificationAsync(
                userId: 1, // System user
                tenantId: payment.TenantId,
                propertyId: payment.Lease.Unit.PropertyId,
                unitId: payment.Lease.UnitId,
                type: "Payment",
                priority: "normal",
                title: "Payment Received",
                message: $"✅ Rent payment of ${payment.Amount:F2} received successfully. Thank you!",
                actionUrl: $"/app/payments/{payment.Id}",
                actionText: "View Receipt"
            );
        }

        _logger.LogInformation($"Generated {successfulPayments.Count} payment success notifications");
    }

    private decimal CalculateLateFee(decimal amount, int daysOverdue)
    {
        // Late fee calculation: $50 for first 3 days, then $10 per day
        if (daysOverdue <= 0) return 0;
        
        if (daysOverdue <= 3) return 50;
        
        return 50 + ((daysOverdue - 3) * 10);
    }

    private async Task CreateNotificationAsync(
        int userId,
        int? tenantId,
        int? propertyId,
        int? unitId,
        string type,
        string priority,
        string title,
        string message,
        string? actionUrl = null,
        string? actionText = null)
    {
        // Check if notification already exists for this payment
        var existingNotification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.TenantId == tenantId && 
                                    n.Type == type && 
                                    n.Title == title && 
                                    n.CreatedAt.Date == DateTime.UtcNow.Date);

        if (existingNotification != null) return;

        var notification = new Notification
        {
            UserId = userId,
            TenantId = tenantId,
            PropertyId = propertyId,
            UnitId = unitId,
            Type = type,
            Priority = priority,
            Title = title,
            Message = message,
            ActionUrl = actionUrl,
            ActionText = actionText,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
    }
}
