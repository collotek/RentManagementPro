using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public HealthController(RentalManagementContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        try
        {
            // Test database connectivity
            var canConnect = await _context.Database.CanConnectAsync();
            
            if (!canConnect)
            {
                return StatusCode(503, new { 
                    status = "unhealthy", 
                    message = "Database connection failed",
                    timestamp = DateTime.UtcNow
                });
            }

            // Test a simple query
            var propertiesCount = await _context.Properties.CountAsync();
            
            return Ok(new { 
                status = "healthy", 
                message = "API and database are working correctly",
                database = "connected",
                propertiesCount = propertiesCount,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return StatusCode(503, new { 
                status = "unhealthy", 
                message = "Health check failed",
                error = ex.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }
}
