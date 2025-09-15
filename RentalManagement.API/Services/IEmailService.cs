using RentalManagement.Core.DTOs;

namespace RentalManagement.API.Services
{
    public interface IEmailService
    {
        Task<bool> SendEmailAsync(string to, string subject, string body, bool isHtml = true);
        Task<bool> SendPasswordResetEmailAsync(string email, string resetToken);
        Task<bool> SendEmailVerificationEmailAsync(string email, string verificationToken);
        Task<bool> SendWelcomeEmailAsync(string email, string name);
        Task<bool> SendNotificationEmailAsync(string email, string subject, string message);
    }
}



