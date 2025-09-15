using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Net.Mail;

namespace RentalManagement.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;
        private readonly string _smtpHost;
        private readonly int _smtpPort;
        private readonly string _smtpUsername;
        private readonly string _smtpPassword;
        private readonly string _fromEmail;
        private readonly string _fromName;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
            
            // Get SMTP settings from configuration
            _smtpHost = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";
            _smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
            _smtpUsername = _configuration["Email:SmtpUsername"] ?? "";
            _smtpPassword = _configuration["Email:SmtpPassword"] ?? "";
            _fromEmail = _configuration["Email:FromEmail"] ?? "noreply@rentmanagerpro.com";
            _fromName = _configuration["Email:FromName"] ?? "RentManager Pro";
        }

        public async Task<bool> SendEmailAsync(string to, string subject, string body, bool isHtml = true)
        {
            try
            {
                // For development, just log the email instead of sending
                if (string.IsNullOrEmpty(_smtpUsername) || string.IsNullOrEmpty(_smtpPassword))
                {
                    _logger.LogInformation("Email would be sent to {To}: {Subject}\n{Body}", to, subject, body);
                    return true;
                }

                using var client = new SmtpClient(_smtpHost, _smtpPort);
                client.EnableSsl = true;
                client.Credentials = new NetworkCredential(_smtpUsername, _smtpPassword);

                using var message = new MailMessage();
                message.From = new MailAddress(_fromEmail, _fromName);
                message.To.Add(to);
                message.Subject = subject;
                message.Body = body;
                message.IsBodyHtml = isHtml;

                await client.SendMailAsync(message);
                _logger.LogInformation("Email sent successfully to {To}", to);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {To}", to);
                return false;
            }
        }

        public async Task<bool> SendPasswordResetEmailAsync(string email, string resetToken)
        {
            var subject = "Password Reset Request - RentManager Pro";
            var resetUrl = $"{_configuration["App:BaseUrl"]}/reset-password?token={resetToken}&email={email}";
            
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px;'>
                        <h2 style='color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;'>
                            Password Reset Request
                        </h2>
                        <p>Hello,</p>
                        <p>You have requested to reset your password for your RentManager Pro account.</p>
                        <p>Click the button below to reset your password:</p>
                        <div style='text-align: center; margin: 30px 0;'>
                            <a href='{resetUrl}' 
                               style='background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;'>
                                Reset Password
                            </a>
                        </div>
                        <p>If the button doesn't work, copy and paste this link into your browser:</p>
                        <p style='word-break: break-all; color: #666;'>{resetUrl}</p>
                        <p><strong>This link will expire in 1 hour.</strong></p>
                        <p>If you didn't request this password reset, please ignore this email.</p>
                        <hr style='margin: 30px 0; border: none; border-top: 1px solid #eee;'>
                        <p style='font-size: 12px; color: #666;'>
                            This email was sent by RentManager Pro. Please do not reply to this email.
                        </p>
                    </div>
                </body>
                </html>";

            return await SendEmailAsync(email, subject, body);
        }

        public async Task<bool> SendEmailVerificationEmailAsync(string email, string verificationToken)
        {
            var subject = "Verify Your Email - RentManager Pro";
            var verificationUrl = $"{_configuration["App:BaseUrl"]}/verify-email?token={verificationToken}&email={email}";
            
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px;'>
                        <h2 style='color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;'>
                            Verify Your Email Address
                        </h2>
                        <p>Hello,</p>
                        <p>Welcome to RentManager Pro! Please verify your email address to complete your account setup.</p>
                        <p>Click the button below to verify your email:</p>
                        <div style='text-align: center; margin: 30px 0;'>
                            <a href='{verificationUrl}' 
                               style='background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;'>
                                Verify Email
                            </a>
                        </div>
                        <p>If the button doesn't work, copy and paste this link into your browser:</p>
                        <p style='word-break: break-all; color: #666;'>{verificationUrl}</p>
                        <p><strong>This link will expire in 24 hours.</strong></p>
                        <p>If you didn't create this account, please ignore this email.</p>
                        <hr style='margin: 30px 0; border: none; border-top: 1px solid #eee;'>
                        <p style='font-size: 12px; color: #666;'>
                            This email was sent by RentManager Pro. Please do not reply to this email.
                        </p>
                    </div>
                </body>
                </html>";

            return await SendEmailAsync(email, subject, body);
        }

        public async Task<bool> SendWelcomeEmailAsync(string email, string name)
        {
            var subject = "Welcome to RentManager Pro!";
            
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px;'>
                        <h2 style='color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;'>
                            Welcome to RentManager Pro!
                        </h2>
                        <p>Hello {name},</p>
                        <p>Welcome to RentManager Pro! Your account has been successfully created and you can now start managing your rental properties.</p>
                        <p>Here's what you can do with RentManager Pro:</p>
                        <ul>
                            <li>Manage your properties and units</li>
                            <li>Track tenants and leases</li>
                            <li>Process payments and generate reports</li>
                            <li>Handle maintenance requests</li>
                            <li>And much more!</li>
                        </ul>
                        <p>If you have any questions or need help getting started, please don't hesitate to contact our support team.</p>
                        <p>Best regards,<br>The RentManager Pro Team</p>
                        <hr style='margin: 30px 0; border: none; border-top: 1px solid #eee;'>
                        <p style='font-size: 12px; color: #666;'>
                            This email was sent by RentManager Pro. Please do not reply to this email.
                        </p>
                    </div>
                </body>
                </html>";

            return await SendEmailAsync(email, subject, body);
        }

        public async Task<bool> SendNotificationEmailAsync(string email, string subject, string message)
        {
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px;'>
                        <h2 style='color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;'>
                            {subject}
                        </h2>
                        <p>{message}</p>
                        <hr style='margin: 30px 0; border: none; border-top: 1px solid #eee;'>
                        <p style='font-size: 12px; color: #666;'>
                            This notification was sent by RentManager Pro. Please do not reply to this email.
                        </p>
                    </div>
                </body>
                </html>";

            return await SendEmailAsync(email, subject, body);
        }
    }
}



