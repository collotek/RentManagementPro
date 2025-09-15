using RentalManagement.API.Services;
using System.Security.Claims;

namespace RentalManagement.API.Middleware;

public class PermissionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<PermissionMiddleware> _logger;

    public PermissionMiddleware(RequestDelegate next, ILogger<PermissionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, ISettingsService settingsService)
    {
        // Skip for non-API routes
        if (!context.Request.Path.StartsWithSegments("/api"))
        {
            await _next(context);
            return;
        }

        // Skip for auth endpoints
        if (context.Request.Path.StartsWithSegments("/api/Auth"))
        {
            await _next(context);
            return;
        }

        // Get user ID from claims
        var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
        {
            await _next(context);
            return;
        }

        // Extract module from path (e.g., /api/Properties -> properties)
        var pathSegments = context.Request.Path.Value?.Split('/', StringSplitOptions.RemoveEmptyEntries);
        if (pathSegments == null || pathSegments.Length < 2)
        {
            await _next(context);
            return;
        }

        var module = pathSegments[1].ToLower();
        
        // Determine action based on HTTP method
        var action = context.Request.Method switch
        {
            "GET" => "view",
            "POST" => "create",
            "PUT" or "PATCH" => "edit",
            "DELETE" => "delete",
            _ => "view"
        };

        // Check permission
        if (int.TryParse(userIdClaim.Value, out int userId))
        {
            var hasPermission = await settingsService.HasPermissionAsync(userId, module, action);
            
            if (!hasPermission)
            {
                _logger.LogWarning($"Access denied for user {userId} to {module}:{action}");
                context.Response.StatusCode = 403;
                await context.Response.WriteAsync("Access denied");
                return;
            }
        }

        await _next(context);
    }
}
