using RentalManagement.API.Services;

namespace RentalManagement.API.Services;

public class NotificationBackgroundService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<NotificationBackgroundService> _logger;
    private readonly TimeSpan _period = TimeSpan.FromHours(1); // Run every hour

    public NotificationBackgroundService(
        IServiceProvider serviceProvider,
        ILogger<NotificationBackgroundService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Notification Background Service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var paymentNotificationService = scope.ServiceProvider.GetRequiredService<IPaymentNotificationService>();
                
                await paymentNotificationService.GeneratePaymentNotificationsAsync();
                
                _logger.LogInformation("Payment notifications generated successfully");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while generating notifications");
            }

            await Task.Delay(_period, stoppingToken);
        }

        _logger.LogInformation("Notification Background Service stopped");
    }
}
