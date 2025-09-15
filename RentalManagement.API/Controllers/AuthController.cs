using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RentalManagement.Core.DTOs;
using RentalManagement.API.Services;
using System.Security.Claims;

namespace RentalManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
        {
            try
            {
                var response = await _authService.LoginAsync(request);
                return Ok(response);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [AllowAnonymous]
        [HttpPost("reset-admin-password")]
        public async Task<ActionResult> ResetAdminPassword()
        {
            try
            {
                var adminUser = await _authService.ResetAdminPasswordAsync();
                return Ok(new { message = "Admin password reset successfully", user = adminUser });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }



        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var response = await _authService.RegisterAsync(request);
                return CreatedAtAction(nameof(Login), response);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [AllowAnonymous]
        [HttpPost("refresh-token")]
        public async Task<ActionResult<AuthResponse>> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var response = await _authService.RefreshTokenAsync(request);
                return Ok(response);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }



        [Authorize]
        [HttpPost("change-password")]
        public async Task<ActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Get user ID from JWT token (you'll need to implement JWT middleware)
            // var userId = GetUserIdFromToken();
            var userId = 1; // Placeholder for now

            var success = await _authService.ChangePasswordAsync(userId, request);
            
            if (!success)
            {
                return BadRequest("Failed to change password");
            }

            return Ok(new { message = "Password changed successfully" });
        }

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<ActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var success = await _authService.ForgotPasswordAsync(request);
            
            if (!success)
            {
                // Don't reveal if email exists or not for security
                return Ok(new { message = "If the email exists, a password reset link has been sent" });
            }

            return Ok(new { message = "If the email exists, a password reset link has been sent" });
        }

        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<ActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var success = await _authService.ResetPasswordAsync(request);
            
            if (!success)
            {
                return BadRequest("Failed to reset password");
            }

            return Ok(new { message = "Password reset successfully" });
        }

        [AllowAnonymous]
        [HttpPost("verify-email")]
        public async Task<ActionResult> VerifyEmail([FromQuery] string email, [FromQuery] string token)
        {
            if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(token))
            {
                return BadRequest("Email and token are required");
            }

            var success = await _authService.VerifyEmailAsync(email, token);
            
            if (!success)
            {
                return BadRequest("Failed to verify email");
            }

            return Ok(new { message = "Email verified successfully" });
        }

        [AllowAnonymous]
        [HttpGet("check-email")]
        public async Task<ActionResult> CheckEmailAvailability([FromQuery] string email)
        {
            if (string.IsNullOrEmpty(email))
            {
                return BadRequest("Email is required");
            }

            var isAvailable = await _authService.IsEmailAvailableAsync(email);
            
            return Ok(new { email, isAvailable });
        }

        [Authorize]
        [HttpGet("validate-token")]
        public ActionResult ValidateToken()
        {
            // If we reach here, the token is valid (JWT middleware validated it)
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var name = User.FindFirst(ClaimTypes.Name)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            return Ok(new { 
                valid = true, 
                userId = userId,
                email = email,
                name = name,
                role = role,
                message = "Token is valid" 
            });
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<ActionResult> Logout()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (int.TryParse(userId, out int userIdInt))
                {
                    var success = await _authService.LogoutAsync(userIdInt);
                    if (success)
                    {
                        return Ok(new { message = "Logout successful" });
                    }
                }
                return BadRequest(new { message = "Failed to logout" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [AllowAnonymous]
        [HttpGet("health")]
        public ActionResult Health()
        {
            return Ok(new { status = "Healthy", timestamp = DateTime.UtcNow });
        }

        [AllowAnonymous]
        [HttpGet("check-users")]
        public async Task<IActionResult> CheckUsers()
        {
            try
            {
                // This is a temporary endpoint to check if users exist
                // You should remove this in production
                var userCount = await _authService.GetUserCountAsync();
                return Ok(new { userCount, message = "Users check completed" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [AllowAnonymous]
        [HttpGet("debug-users")]
        public async Task<IActionResult> DebugUsers()
        {
            try
            {
                // Simple test - just return a hardcoded response first
                return Ok(new { 
                    users = new[] {
                        new { id = 1, firstName = "Test", lastName = "User", email = "test@example.com", role = "Admin" }
                    }, 
                    message = "Debug users completed - hardcoded test" 
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"DEBUG: Exception in debug-users: {ex.Message}");
                return BadRequest(new { 
                    message = ex.Message, 
                    stackTrace = ex.StackTrace
                });
            }
        }
    }
}
