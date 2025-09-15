using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using RentalManagement.Core.DTOs;
using RentalManagement.Core.Models;
using RentalManagement.Data;


namespace RentalManagement.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly RentalManagementContext _context;
        private readonly IJwtService _jwtService;
        private readonly IEmailService _emailService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthService> _logger;

        public AuthService(RentalManagementContext context, IJwtService jwtService, IEmailService emailService, IConfiguration configuration, ILogger<AuthService> logger)
        {
            _context = context;
            _jwtService = jwtService;
            _emailService = emailService;
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            Console.WriteLine($"DEBUG: Starting login for email: {request.Email}");
            Console.WriteLine($"DEBUG: Total users in database: {await _context.Users.CountAsync()}");
            
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());

            Console.WriteLine($"DEBUG: User lookup result: {(user != null ? $"Found user ID {user.Id}" : "User not found")}");
            
            if (user == null)
            {
                Console.WriteLine($"DEBUG: Throwing UnauthorizedAccessException - User not found");
                throw new UnauthorizedAccessException("Invalid email or password");
            }



            if (!user.IsActive)
            {
                throw new UnauthorizedAccessException("Account is deactivated");
            }

            // Verify password
            if (!VerifyPassword(request.Password, user.PasswordHash))
            {
                throw new UnauthorizedAccessException("Invalid email or password");
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var accessToken = _jwtService.GenerateAccessToken(claims);
            var refreshToken = _jwtService.GenerateRefreshToken();

            // Store refresh token in database
            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(Convert.ToDouble(_configuration["Jwt:RefreshTokenExpirationDays"]));
            user.LastLoginAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return new AuthResponse
            {
                Success = true,
                Message = "Login successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                User = new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role.ToString(),
                    PhoneNumber = user.PhoneNumber,
                    ProfilePictureUrl = user.ProfilePictureUrl
                }
            };
        }

        public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            Console.WriteLine($"DEBUG: Starting registration for email: {request.Email}");
            
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == request.Email.ToLower()))
            {
                Console.WriteLine($"DEBUG: Email {request.Email} already exists");
                throw new InvalidOperationException("Email already exists");
            }

            var user = new User
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                PasswordHash = HashPassword(request.Password),
                PhoneNumber = request.PhoneNumber,
                IsActive = true,
                EmailVerified = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            // Set default role to PropertyManager if not specified or invalid
            if (Enum.TryParse<UserRoleEnum>(request.Role, out var role))
            {
                user.Role = role;
            }
            else
            {
                user.Role = UserRoleEnum.PropertyManager;
            }

            Console.WriteLine($"DEBUG: Created user object: {user.FirstName} {user.LastName}, Email: {user.Email}, Role: {user.Role}");
            Console.WriteLine($"DEBUG: About to add user to context. Users count before: {await _context.Users.CountAsync()}");

            _context.Users.Add(user);
            
            Console.WriteLine($"DEBUG: User added to context. Users count after add: {await _context.Users.CountAsync()}");
            Console.WriteLine($"DEBUG: About to save changes...");
            
            // Check if we're in a transaction
            var transaction = _context.Database.CurrentTransaction;
            Console.WriteLine($"DEBUG: Current transaction: {(transaction != null ? $"ID: {transaction.TransactionId}" : "None")}");
            
            var result = await _context.SaveChangesAsync();
            
            Console.WriteLine($"DEBUG: SaveChangesAsync completed. Result: {result} rows affected");
            Console.WriteLine($"DEBUG: Users count after save: {await _context.Users.CountAsync()}");
            Console.WriteLine($"DEBUG: User ID after save: {user.Id}");
            
            // Verify the user was actually saved
            var savedUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (savedUser != null)
            {
                Console.WriteLine($"DEBUG: User verified in database. ID: {savedUser.Id}");
            }
            else
            {
                Console.WriteLine($"DEBUG: ERROR - User not found in database after save!");
            }
            
            // Additional database debugging
            Console.WriteLine($"DEBUG: Database name: {_context.Database.GetDbConnection().Database}");
            Console.WriteLine($"DEBUG: Connection string: {_context.Database.GetConnectionString()}");
            Console.WriteLine($"DEBUG: Total users in database: {await _context.Users.CountAsync()}");
            
            // Try to get all users to see what's actually there
            var allUsers = await _context.Users.ToListAsync();
            Console.WriteLine($"DEBUG: All users in context: {string.Join(", ", allUsers.Select(u => $"{u.Id}:{u.Email}"))}");
            
            // Check if the user entity is properly configured
            Console.WriteLine($"DEBUG: User entity state: {_context.Entry(user).State}");
            Console.WriteLine($"DEBUG: User entity metadata: {_context.Model.FindEntityType(typeof(User))?.GetTableName()}");
            
            // Check database connection details
            var connection = _context.Database.GetDbConnection();
            Console.WriteLine($"DEBUG: Connection state: {connection.State}");
            Console.WriteLine($"DEBUG: Connection timeout: {connection.ConnectionTimeout}");
            Console.WriteLine($"DEBUG: Database: {connection.Database}");
            Console.WriteLine($"DEBUG: Data source: {connection.DataSource}");

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var accessToken = _jwtService.GenerateAccessToken(claims);
            var refreshToken = _jwtService.GenerateRefreshToken();

            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(Convert.ToDouble(_configuration["Jwt:RefreshTokenExpirationDays"]));
            await _context.SaveChangesAsync();

            return new AuthResponse
            {
                Success = true,
                Message = "Registration successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                User = new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role.ToString(),
                    PhoneNumber = user.PhoneNumber,
                    ProfilePictureUrl = user.ProfilePictureUrl
                }
            };
        }

        public async Task<bool> IsEmailAvailableAsync(string email)
        {
            return !await _context.Users.AnyAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<bool> ChangePasswordAsync(int userId, ChangePasswordRequest request)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return false;

            if (!VerifyPassword(request.CurrentPassword, user.PasswordHash))
            {
                return false;
            }

            user.PasswordHash = HashPassword(request.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ForgotPasswordAsync(ForgotPasswordRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());
            if (user == null) return false;

            // Generate a secure reset token
            var resetToken = Guid.NewGuid().ToString();
            user.ResetToken = resetToken;
            user.ResetTokenExpiry = DateTime.UtcNow.AddHours(1); // Token expires in 1 hour
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Send password reset email
            var emailSent = await _emailService.SendPasswordResetEmailAsync(request.Email, resetToken);
            if (emailSent)
            {
                _logger.LogInformation($"Password reset email sent to {request.Email}");
            }
            else
            {
                _logger.LogWarning($"Failed to send password reset email to {request.Email}. Token: {resetToken}");
            }
            
            return true;
        }

        public async Task<bool> ResetPasswordAsync(ResetPasswordRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());
            if (user == null) return false;

            // Validate reset token
            if (string.IsNullOrEmpty(user.ResetToken) || 
                user.ResetToken != request.Token || 
                user.ResetTokenExpiry == null || 
                user.ResetTokenExpiry < DateTime.UtcNow)
            {
                return false; // Invalid or expired token
            }

            user.PasswordHash = HashPassword(request.NewPassword);
            user.ResetToken = null; // Clear the reset token
            user.ResetTokenExpiry = null;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> VerifyEmailAsync(string email, string token)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());
            if (user == null) return false;

            // Validate email verification token
            if (string.IsNullOrEmpty(user.EmailVerificationToken) || 
                user.EmailVerificationToken != token || 
                user.EmailVerificationExpiry == null || 
                user.EmailVerificationExpiry < DateTime.UtcNow)
            {
                return false; // Invalid or expired token
            }

            user.EmailVerified = true;
            user.EmailVerificationToken = null; // Clear the verification token
            user.EmailVerificationExpiry = null;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<AuthResponse> RefreshTokenAsync(RefreshTokenRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.RefreshToken == request.RefreshToken);
            
            if (user == null || user.RefreshTokenExpiry <= DateTime.UtcNow)
            {
                throw new UnauthorizedAccessException("Invalid refresh token");
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var accessToken = _jwtService.GenerateAccessToken(claims);
            var refreshToken = _jwtService.GenerateRefreshToken();

            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(Convert.ToDouble(_configuration["Jwt:RefreshTokenExpirationDays"]));
            await _context.SaveChangesAsync();

            return new AuthResponse
            {
                Success = true,
                Message = "Token refreshed successfully",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                User = new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role.ToString(),
                    PhoneNumber = user.PhoneNumber,
                    ProfilePictureUrl = user.ProfilePictureUrl
                }
            };
        }

        public async Task<int> GetUserCountAsync()
        {
            return await _context.Users.CountAsync();
        }

        public async Task<List<UserDto>> GetAllUsersAsync()
        {
            var users = await _context.Users.ToListAsync();
            var userDtos = new List<UserDto>();
            
            foreach (var user in users)
            {
                userDtos.Add(new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role.ToString(),
                    PhoneNumber = user.PhoneNumber,
                    ProfilePictureUrl = user.ProfilePictureUrl,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt,
                    LastLoginAt = user.LastLoginAt
                });
            }
            
            return userDtos;
        }

        public async Task<bool> LogoutAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return false;

            // Invalidate refresh token
            user.RefreshToken = null;
            user.RefreshTokenExpiry = null;
            await _context.SaveChangesAsync();
            
            return true;
        }

        private string HashPassword(string password)
        {
            using (var sha256 = System.Security.Cryptography.SHA256.Create())
            {
                var hashedBytes = sha256.ComputeHash(System.Text.Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        private bool VerifyPassword(string password, string hash)
        {
            var hashedPassword = HashPassword(password);
            return hashedPassword == hash;
        }

        public async Task<User> ResetAdminPasswordAsync()
        {
            var adminUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == "admin@rentmanager.com");
            
            if (adminUser == null)
            {
                throw new InvalidOperationException("Admin user not found");
            }

            // Reset password to password123
            adminUser.PasswordHash = HashPassword("password123");
            adminUser.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return adminUser;
        }
    }
}
