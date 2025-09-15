using RentalManagement.Core.DTOs;
using RentalManagement.Core.Models;

namespace RentalManagement.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponse> LoginAsync(LoginRequest request);
        Task<AuthResponse> RegisterAsync(RegisterRequest request);
        Task<bool> IsEmailAvailableAsync(string email);
        Task<bool> ChangePasswordAsync(int userId, ChangePasswordRequest request);
        Task<bool> ForgotPasswordAsync(ForgotPasswordRequest request);
        Task<bool> ResetPasswordAsync(ResetPasswordRequest request);
        Task<bool> VerifyEmailAsync(string email, string token);
        Task<AuthResponse> RefreshTokenAsync(RefreshTokenRequest request);
        Task<int> GetUserCountAsync();
        Task<List<UserDto>> GetAllUsersAsync();
        Task<bool> LogoutAsync(int userId);
        Task<User> ResetAdminPasswordAsync();
    }
}


