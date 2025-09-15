using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

using RentalManagement.Data;

using RentalManagement.API.Services;
using System.Text.Json.Serialization;
using System.Text;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Handle circular references
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        // Ignore null values to reduce response size
        options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();

// Add Entity Framework
builder.Services.AddDbContext<RentalManagementContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));



// Add Authentication Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IEmailService, EmailService>();

// Add Settings Services
builder.Services.AddScoped<ISettingsService, SettingsService>();

// Add Document Generation Services
builder.Services.AddScoped<IDocumentGenerationService, DocumentGenerationService>();

// File storage service
builder.Services.AddScoped<IFileStorageService, FileStorageService>();

// Add Notification Services
builder.Services.AddScoped<IPaymentNotificationService, PaymentNotificationService>();
builder.Services.AddHostedService<NotificationBackgroundService>();

// Add M-Pesa Service
builder.Services.AddScoped<IMpesaService, MpesaService>();

// Configure JWT Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:SecretKey"]!)),
        RoleClaimType = ClaimTypes.Role
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireAdmin", policy => policy.RequireRole("Admin"));
    options.AddPolicy("RequireManagerOrAdmin", policy => policy.RequireRole("PropertyManager", "Admin"));
});

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection(); // Commented out for development
app.UseCors("AllowReactApp");
app.UseAuthentication();
app.UseAuthorization();

// Add permission middleware
// app.UseMiddleware<PermissionMiddleware>();

app.MapControllers();

// Seed data on startup
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<RentalManagementContext>();
    
    // Apply any pending migrations
    try
    {
        await context.Database.MigrateAsync();
        Console.WriteLine("Database migrations applied successfully");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error applying migrations: {ex.Message}");
    }
    
    // Seed settings (roles, permissions, system settings, templates)
    await DataSeeder.SeedSettingsDataAsync(context);
    
    // Always check and seed users if they don't exist
    await DataSeeder.SeedUsersAsync(context);
    
    // Only seed other data if no properties exist
    if (!await context.Properties.AnyAsync())
    {
        await DataSeeder.SeedDataAsync(context);
    }
    else
    {
        // Properties exist, check for missing maintenance requests and documents
        await DataSeeder.RestoreMissingDataAsync(context);
    }
    
    // Re-enable document seeding with error handling
    try
    {
        await DataSeeder.SeedDocumentsAsync(context);
    }
    catch (Exception ex)
    {
        // Log the error but don't crash the app
        Console.WriteLine($"Warning: Document seeding failed: {ex.Message}");
    }
}

app.Run();
