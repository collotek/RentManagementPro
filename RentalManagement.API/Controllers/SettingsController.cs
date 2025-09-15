using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RentalManagement.Core.DTOs;
using RentalManagement.API.Services;
using System.Security.Claims;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SettingsController : ControllerBase
{
    private readonly ISettingsService _settingsService;
    private readonly ILogger<SettingsController> _logger;

    public SettingsController(ISettingsService settingsService, ILogger<SettingsController> logger)
    {
        _settingsService = settingsService;
        _logger = logger;
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out int userId) ? userId : 0;
    }

    #region System Settings

    [HttpGet("system-settings")]
    public async Task<ActionResult<List<SystemSettingDto>>> GetAllSettings()
    {
        try
        {
            var settings = await _settingsService.GetAllSettingsAsync();
            return Ok(settings);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving system settings");
            return StatusCode(500, "An error occurred while retrieving settings");
        }
    }

    [HttpGet("system-settings/{key}")]
    public async Task<ActionResult<SystemSettingDto>> GetSettingByKey(string key)
    {
        try
        {
            var setting = await _settingsService.GetSettingByKeyAsync(key);
            if (setting == null)
                return NotFound($"Setting with key '{key}' not found");

            return Ok(setting);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving setting with key: {Key}", key);
            return StatusCode(500, "An error occurred while retrieving the setting");
        }
    }

    [HttpGet("configuration")]
    public async Task<ActionResult<SystemConfigurationDto>> GetSystemConfiguration()
    {
        try
        {
            var config = await _settingsService.GetSystemConfigurationAsync();
            return Ok(config);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving system configuration");
            return StatusCode(500, "An error occurred while retrieving configuration");
        }
    }

    [HttpPost("system-settings")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<SystemSettingDto>> CreateSetting([FromBody] CreateSystemSettingDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetCurrentUserId();
            var setting = await _settingsService.CreateSettingAsync(dto, userId);
            return CreatedAtAction(nameof(GetSettingByKey), new { key = setting.Key }, setting);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating system setting");
            return StatusCode(500, "An error occurred while creating the setting");
        }
    }

    [HttpPut("system-settings/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<SystemSettingDto>> UpdateSetting(int id, [FromBody] UpdateSystemSettingDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetCurrentUserId();
            var setting = await _settingsService.UpdateSettingAsync(id, dto, userId);
            return Ok(setting);
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating system setting with ID: {Id}", id);
            return StatusCode(500, "An error occurred while updating the setting");
        }
    }

    [HttpDelete("system-settings/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteSetting(int id)
    {
        try
        {
            var success = await _settingsService.DeleteSettingAsync(id);
            if (!success)
                return NotFound("Setting not found");

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting system setting with ID: {Id}", id);
            return StatusCode(500, "An error occurred while deleting the setting");
        }
    }

    [HttpPut("configuration")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateSystemConfiguration([FromBody] SystemConfigurationDto config)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetCurrentUserId();
            var success = await _settingsService.UpdateSystemConfigurationAsync(config, userId);
            if (!success)
                return BadRequest("Failed to update system configuration");

            return Ok(new { message = "System configuration updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating system configuration");
            return StatusCode(500, "An error occurred while updating configuration");
        }
    }

    #endregion

    #region User Roles

    [HttpGet("roles")]
    public async Task<ActionResult<List<UserRoleDto>>> GetAllRoles()
    {
        try
        {
            var roles = await _settingsService.GetAllRolesAsync();
            return Ok(roles);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving user roles");
            return StatusCode(500, "An error occurred while retrieving roles");
        }
    }

    [HttpGet("roles/{id}")]
    public async Task<ActionResult<UserRoleDto>> GetRoleById(int id)
    {
        try
        {
            var role = await _settingsService.GetRoleByIdAsync(id);
            if (role == null)
                return NotFound($"Role with ID {id} not found");

            return Ok(role);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving role with ID: {Id}", id);
            return StatusCode(500, "An error occurred while retrieving the role");
        }
    }

    [HttpPost("roles")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserRoleDto>> CreateRole([FromBody] CreateUserRoleDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var role = await _settingsService.CreateRoleAsync(dto);
            return Ok(role);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating user role");
            return StatusCode(500, "An error occurred while creating the role");
        }
    }

    [HttpPut("roles/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserRoleDto>> UpdateRole(int id, [FromBody] UpdateUserRoleDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var role = await _settingsService.UpdateRoleAsync(id, dto);
            return Ok(role);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating role with ID: {Id}", id);
            return StatusCode(500, "An error occurred while updating the role");
        }
    }

    [HttpDelete("roles/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteRole(int id)
    {
        try
        {
            var success = await _settingsService.DeleteRoleAsync(id);
            if (!success)
                return NotFound("Role not found");

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting role with ID: {Id}", id);
            return StatusCode(500, "An error occurred while deleting the role");
        }
    }

    #endregion

    #region Permissions

    [HttpGet("permissions")]
    public async Task<ActionResult<List<PermissionDto>>> GetAllPermissions()
    {
        try
        {
            var permissions = await _settingsService.GetAllPermissionsAsync();
            return Ok(permissions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving permissions");
            return StatusCode(500, "An error occurred while retrieving permissions");
        }
    }

    [HttpGet("permissions/module/{module}")]
    public async Task<ActionResult<List<PermissionDto>>> GetPermissionsByModule(string module)
    {
        try
        {
            var permissions = await _settingsService.GetPermissionsByModuleAsync(module);
            return Ok(permissions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving permissions for module: {Module}", module);
            return StatusCode(500, "An error occurred while retrieving permissions");
        }
    }

    [HttpGet("permissions/current-user")]
    public async Task<ActionResult<List<string>>> GetCurrentUserPermissions()
    {
        try
        {
            var userId = GetCurrentUserId();
            if (userId == 0)
                return Unauthorized("User not authenticated");

            var permissions = await _settingsService.GetUserPermissionsAsync(userId);
            return Ok(permissions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving current user permissions");
            return StatusCode(500, "An error occurred while retrieving permissions");
        }
    }

    [HttpPost("permissions")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PermissionDto>> CreatePermission([FromBody] CreatePermissionDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var permission = await _settingsService.CreatePermissionAsync(dto);
            return Ok(permission);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating permission");
            return StatusCode(500, "An error occurred while creating the permission");
        }
    }

    [HttpPut("permissions/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PermissionDto>> UpdatePermission(int id, [FromBody] CreatePermissionDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var permission = await _settingsService.UpdatePermissionAsync(id, dto);
            return Ok(permission);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating permission with ID: {Id}", id);
            return StatusCode(500, "An error occurred while updating the permission");
        }
    }

    [HttpDelete("permissions/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeletePermission(int id)
    {
        try
        {
            var success = await _settingsService.DeletePermissionAsync(id);
            if (!success)
                return NotFound("Permission not found");

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting permission with ID: {Id}", id);
            return StatusCode(500, "An error occurred while deleting the permission");
        }
    }

    #endregion

    #region User Management

    [HttpGet("users")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<UserManagementDto>>> GetAllUsers()
    {
        try
        {
            var users = await _settingsService.GetAllUsersAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving users");
            return StatusCode(500, "An error occurred while retrieving users");
        }
    }

    [HttpGet("users/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserManagementDto>> GetUserById(int id)
    {
        try
        {
            var user = await _settingsService.GetUserByIdAsync(id);
            if (user == null)
                return NotFound($"User with ID {id} not found");

            return Ok(user);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving user with ID: {Id}", id);
            return StatusCode(500, "An error occurred while retrieving the user");
        }
    }

    [HttpPut("users/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateUserStatus([FromBody] UpdateUserStatusDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var success = await _settingsService.UpdateUserStatusAsync(dto);
            if (!success)
                return NotFound("User not found");

            return Ok(new { message = "User status updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user status");
            return StatusCode(500, "An error occurred while updating user status");
        }
    }

    [HttpPut("users/role")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateUserRole([FromBody] UpdateUserRoleDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var success = await _settingsService.UpdateUserRoleAsync(dto);
            if (!success)
                return NotFound("User or role not found");

            return Ok(new { message = "User role updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user role");
            return StatusCode(500, "An error occurred while updating user role");
        }
    }

    [HttpPost("users/{id}/reset-password")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> ResetUserPassword(int id, [FromBody] AdminResetPasswordRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var success = await _settingsService.ResetUserPasswordAsync(id, request.NewPassword);
            if (!success)
                return NotFound("User not found");

            return Ok(new { message = "Password reset successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error resetting password for user ID: {Id}", id);
            return StatusCode(500, "An error occurred while resetting password");
        }
    }

    [HttpPost("users/{id}/lock")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> LockUser(int id, [FromBody] LockUserRequest? request = null)
    {
        try
        {
            var lockoutEnd = request?.LockoutEnd;
            var success = await _settingsService.LockUserAsync(id, lockoutEnd);
            if (!success)
                return NotFound("User not found");

            return Ok(new { message = "User locked successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error locking user with ID: {Id}", id);
            return StatusCode(500, "An error occurred while locking user");
        }
    }

    [HttpPost("users/{id}/unlock")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UnlockUser(int id)
    {
        try
        {
            var success = await _settingsService.UnlockUserAsync(id);
            if (!success)
                return NotFound("User not found");

            return Ok(new { message = "User unlocked successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error unlocking user with ID: {Id}", id);
            return StatusCode(500, "An error occurred while unlocking user");
        }
    }

    #endregion

    #region Audit Logs

    [HttpGet("audit-logs")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<AuditLogDto>>> GetAuditLogs([FromQuery] AuditLogFilterDto filter)
    {
        try
        {
            var logs = await _settingsService.GetAuditLogsAsync(filter);
            return Ok(logs);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving audit logs");
            return StatusCode(500, "An error occurred while retrieving audit logs");
        }
    }

    [HttpGet("audit-logs/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<AuditLogDto>> GetAuditLogById(int id)
    {
        try
        {
            var log = await _settingsService.GetAuditLogByIdAsync(id);
            if (log == null)
                return NotFound($"Audit log with ID {id} not found");

            return Ok(log);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving audit log with ID: {Id}", id);
            return StatusCode(500, "An error occurred while retrieving the audit log");
        }
    }

    #endregion

    #region Notification Templates

    [HttpGet("notification-templates")]
    public async Task<ActionResult<List<NotificationTemplateDto>>> GetAllTemplates()
    {
        try
        {
            var templates = await _settingsService.GetAllTemplatesAsync();
            return Ok(templates);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving notification templates");
            return StatusCode(500, "An error occurred while retrieving templates");
        }
    }

    [HttpGet("notification-templates/{id}")]
    public async Task<ActionResult<NotificationTemplateDto>> GetTemplateById(int id)
    {
        try
        {
            var template = await _settingsService.GetTemplateByIdAsync(id);
            if (template == null)
                return NotFound($"Template with ID {id} not found");

            return Ok(template);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving template with ID: {Id}", id);
            return StatusCode(500, "An error occurred while retrieving the template");
        }
    }

    [HttpGet("notification-templates/category/{category}")]
    public async Task<ActionResult<List<NotificationTemplateDto>>> GetTemplatesByCategory(string category)
    {
        try
        {
            var templates = await _settingsService.GetTemplatesByCategoryAsync(category);
            return Ok(templates);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving templates for category: {Category}", category);
            return StatusCode(500, "An error occurred while retrieving templates");
        }
    }

    [HttpPost("notification-templates")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<NotificationTemplateDto>> CreateTemplate([FromBody] CreateNotificationTemplateDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetCurrentUserId();
            var template = await _settingsService.CreateTemplateAsync(dto, userId);
            return CreatedAtAction(nameof(GetTemplateById), new { id = template.Id }, template);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating notification template");
            return StatusCode(500, "An error occurred while creating the template");
        }
    }

    [HttpPut("notification-templates/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<NotificationTemplateDto>> UpdateTemplate(int id, [FromBody] UpdateNotificationTemplateDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetCurrentUserId();
            var template = await _settingsService.UpdateTemplateAsync(id, dto, userId);
            return Ok(template);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating template with ID: {Id}", id);
            return StatusCode(500, "An error occurred while updating the template");
        }
    }

    [HttpDelete("notification-templates/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteTemplate(int id)
    {
        try
        {
            var success = await _settingsService.DeleteTemplateAsync(id);
            if (!success)
                return NotFound("Template not found");

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting template with ID: {Id}", id);
            return StatusCode(500, "An error occurred while deleting the template");
        }
    }

    #endregion

    #region Permission Checking

    [HttpGet("permissions/check")]
    public async Task<ActionResult<PermissionCheckResponse>> CheckPermission([FromQuery] string module, [FromQuery] string action, [FromQuery] string? resource = null)
    {
        try
        {
            var userId = GetCurrentUserId();
            var hasPermission = await _settingsService.HasPermissionAsync(userId, module, action, resource);
            var canGrant = await _settingsService.CanGrantPermissionAsync(userId, module, action, resource);

            return Ok(new PermissionCheckResponse
            {
                HasPermission = hasPermission,
                CanGrant = canGrant,
                Module = module,
                Action = action,
                Resource = resource
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking permission for module: {Module}, action: {Action}", module, action);
            return StatusCode(500, "An error occurred while checking permission");
        }
    }

    [HttpGet("permissions/user/{userId}")]
    public async Task<ActionResult<List<string>>> GetUserPermissions(int userId)
    {
        try
        {
            var permissions = await _settingsService.GetUserPermissionsAsync(userId);
            return Ok(permissions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving permissions for user ID: {UserId}", userId);
            return StatusCode(500, "An error occurred while retrieving user permissions");
        }
    }

    #endregion
}

// Additional DTOs for specific requests
public class AdminResetPasswordRequest
{
    public string NewPassword { get; set; } = string.Empty;
}

public class LockUserRequest
{
    public DateTime? LockoutEnd { get; set; }
}

public class PermissionCheckResponse
{
    public bool HasPermission { get; set; }
    public bool CanGrant { get; set; }
    public string Module { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? Resource { get; set; }
}
