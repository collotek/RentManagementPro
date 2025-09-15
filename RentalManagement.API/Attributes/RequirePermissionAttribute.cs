using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using RentalManagement.API.Services;

namespace RentalManagement.API.Attributes;

public class RequirePermissionAttribute : ActionFilterAttribute
{
    private readonly string _module;
    private readonly string _action;

    public RequirePermissionAttribute(string module, string action)
    {
        _module = module;
        _action = action;
    }

    public override async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var settingsService = context.HttpContext.RequestServices.GetService<ISettingsService>();
        var userIdClaim = context.HttpContext.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId) || settingsService == null)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var hasPermission = await settingsService.HasPermissionAsync(userId, _module, _action);
        
        if (!hasPermission)
        {
            context.Result = new ForbidResult("Insufficient permissions");
            return;
        }

        await next();
    }
}