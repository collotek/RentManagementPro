using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using System.Security.Cryptography;
using System.Text;

namespace RentalManagement.Data;

public static class DataSeeder
{
    public static async Task SeedDataAsync(RentalManagementContext context)
    {
        // Seed Users first (admin and test users) - always check and seed if needed
        await SeedUsersAsync(context);

        // Check if other data already exists
        if (await context.Properties.AnyAsync() && await context.Documents.AnyAsync())
        {
            return; // Other data already seeded
        }

        // Seed Properties
        var properties = new List<Property>
        {
            new Property
            {
                Name = "Sunset Apartments",
                Address = "123 Sunset Blvd",
                City = "Los Angeles",
                State = "CA",
                ZipCode = "90210",
                Status = "active",
                TotalUnits = 24,
                OccupiedUnits = 22,
                MinRent = 1200,
                MaxRent = 1800,
                PropertyValue = 2500000,
                CreatedAt = DateTime.UtcNow.AddDays(-365)
            },
            new Property
            {
                Name = "Garden View Complex",
                Address = "456 Garden St",
                City = "San Francisco",
                State = "CA",
                ZipCode = "94102",
                Status = "active",
                TotalUnits = 18,
                OccupiedUnits = 16,
                MinRent = 1500,
                MaxRent = 2200,
                PropertyValue = 3200000,
                CreatedAt = DateTime.UtcNow.AddDays(-300)
            },
            new Property
            {
                Name = "Executive Townhomes",
                Address = "789 Executive Dr",
                City = "San Diego",
                State = "CA",
                ZipCode = "92101",
                Status = "active",
                TotalUnits = 12,
                OccupiedUnits = 11,
                MinRent = 2500,
                MaxRent = 3500,
                PropertyValue = 4500000,
                CreatedAt = DateTime.UtcNow.AddDays(-250)
            },
            new Property
            {
                Name = "Riverside Lofts",
                Address = "321 Riverside Ave",
                City = "Sacramento",
                State = "CA",
                ZipCode = "95814",
                Status = "active",
                TotalUnits = 8,
                OccupiedUnits = 6,
                MinRent = 1800,
                MaxRent = 2500,
                PropertyValue = 1800000,
                CreatedAt = DateTime.UtcNow.AddDays(-200)
            }
        };

        context.Properties.AddRange(properties);
        await context.SaveChangesAsync();

        // Seed Units
        var units = new List<Unit>();
        foreach (var property in properties)
        {
            for (int i = 1; i <= property.TotalUnits; i++)
            {
                var isOccupied = i <= property.OccupiedUnits;
                units.Add(new Unit
                {
                    PropertyId = property.Id,
                    UnitNumber = $"Unit {i:D3}",
                    Status = isOccupied ? "occupied" : "available",
                    MonthlyRent = property.MinRent + (property.MaxRent - property.MinRent) * (i - 1) / Math.Max(1, property.TotalUnits - 1),
                    SecurityDeposit = 1000,
                    Bedrooms = i % 3 + 1,
                    Bathrooms = i % 2 + 1,
                    SquareFootage = 800 + (i * 50),
                    CreatedAt = DateTime.UtcNow.AddDays(-365 + i)
                });
            }
        }

        context.Units.AddRange(units);
        await context.SaveChangesAsync();

        // Seed Tenants
        var tenants = new List<Tenant>
        {
            new Tenant
            {
                FirstName = "John",
                LastName = "Doe",
                Email = "john.doe@email.com",
                Phone = "(555) 123-4567",
                Address = "123 Main St",
                City = "Los Angeles",
                State = "CA",
                ZipCode = "90210",
                Status = "active",
                DateOfBirth = new DateTime(1985, 5, 15),
                EmergencyContactName = "Jane Doe",
                EmergencyContactPhone = "(555) 123-4568",
                CreatedAt = DateTime.UtcNow.AddDays(-300)
            },
            new Tenant
            {
                FirstName = "Sarah",
                LastName = "Johnson",
                Email = "sarah.johnson@email.com",
                Phone = "(555) 234-5678",
                Address = "456 Oak Ave",
                City = "San Francisco",
                State = "CA",
                ZipCode = "94102",
                Status = "active",
                DateOfBirth = new DateTime(1990, 8, 22),
                EmergencyContactName = "Mike Johnson",
                EmergencyContactPhone = "(555) 234-5679",
                CreatedAt = DateTime.UtcNow.AddDays(-280)
            },
            new Tenant
            {
                FirstName = "Michael",
                LastName = "Chen",
                Email = "michael.chen@email.com",
                Phone = "(555) 345-6789",
                Address = "789 Pine St",
                City = "San Diego",
                State = "CA",
                ZipCode = "92101",
                Status = "active",
                DateOfBirth = new DateTime(1988, 3, 10),
                EmergencyContactName = "Lisa Chen",
                EmergencyContactPhone = "(555) 345-6790",
                CreatedAt = DateTime.UtcNow.AddDays(-260)
            },
            new Tenant
            {
                FirstName = "Emily",
                LastName = "Rodriguez",
                Email = "emily.rodriguez@email.com",
                Phone = "(555) 456-7890",
                Address = "321 Elm St",
                City = "Sacramento",
                State = "CA",
                ZipCode = "95814",
                Status = "active",
                DateOfBirth = new DateTime(1992, 11, 5),
                EmergencyContactName = "Carlos Rodriguez",
                EmergencyContactPhone = "(555) 456-7891",
                CreatedAt = DateTime.UtcNow.AddDays(-240)
            },
            new Tenant
            {
                FirstName = "David",
                LastName = "Wilson",
                Email = "david.wilson@email.com",
                Phone = "(555) 567-8901",
                Address = "654 Maple Dr",
                City = "Los Angeles",
                State = "CA",
                ZipCode = "90210",
                Status = "active",
                DateOfBirth = new DateTime(1987, 7, 18),
                EmergencyContactName = "Mary Wilson",
                EmergencyContactPhone = "(555) 567-8902",
                CreatedAt = DateTime.UtcNow.AddDays(-220)
            }
        };

        context.Tenants.AddRange(tenants);
        await context.SaveChangesAsync();

        // Seed Leases
        var leases = new List<Lease>();
        var occupiedUnits = units.Where(u => u.Status == "occupied").ToList();
        var random = new Random(42); // Fixed seed for consistent results

        for (int i = 0; i < Math.Min(tenants.Count, occupiedUnits.Count); i++)
        {
            var startDate = DateTime.UtcNow.AddDays(-random.Next(100, 300));
            leases.Add(new Lease
            {
                LeaseNumber = $"L-{DateTime.Now.Year}-{i + 1:D4}",
                UnitId = occupiedUnits[i].Id,
                TenantId = tenants[i].Id,
                StartDate = startDate,
                EndDate = startDate.AddYears(1),
                MonthlyRent = occupiedUnits[i].MonthlyRent,
                SecurityDeposit = occupiedUnits[i].SecurityDeposit ?? 0,
                Status = "active",
                CreatedAt = startDate.AddDays(-7)
            });
        }

        context.Leases.AddRange(leases);
        await context.SaveChangesAsync();

        // Seed Payments
        var payments = new List<Payment>();
        var paymentMethods = new[] { "Credit Card", "Bank Transfer", "Cash", "Check" };
        var paymentStatuses = new[] { "completed", "pending", "overdue" };

        foreach (var lease in leases)
        {
            var startDate = lease.StartDate;
            var currentDate = DateTime.UtcNow;
            var monthsSinceStart = ((currentDate.Year - startDate.Year) * 12) + currentDate.Month - startDate.Month;

            for (int month = 0; month <= monthsSinceStart; month++)
            {
                var paymentDate = startDate.AddMonths(month);
                var status = month < monthsSinceStart ? "completed" : 
                            month == monthsSinceStart ? "pending" : "overdue";

                payments.Add(new Payment
                {
                    PaymentNumber = $"P-{DateTime.Now.Year}-{payments.Count + 1:D4}",
                    LeaseId = lease.Id,
                    TenantId = lease.TenantId,
                    Amount = lease.MonthlyRent,
                    DueDate = paymentDate,
                    Status = status,
                    PaymentMethod = paymentMethods[random.Next(paymentMethods.Length)],
                    Notes = $"Rent payment for {paymentDate:MMMM yyyy}",
                    CreatedAt = paymentDate.AddDays(-random.Next(1, 5))
                });
            }
        }

        context.Payments.AddRange(payments);
        await context.SaveChangesAsync();

        // Seed Maintenance Requests
        var maintenanceRequests = new List<MaintenanceRequest>();
        var maintenanceTitles = new[]
        {
            "HVAC not working",
            "Leaky faucet",
            "Broken window",
            "Electrical outlet not working",
            "Clogged drain",
            "Broken door lock",
            "Water heater issues",
            "Roof leak",
            "Broken appliance",
            "Pest control needed"
        };

        var priorities = new[] { "low", "medium", "high" };
        var statuses = new[] { "pending", "in_progress", "completed" };

        for (int i = 0; i < 15; i++)
        {
            var property = properties[random.Next(properties.Count)];
            var unit = units.FirstOrDefault(u => u.PropertyId == property.Id);
            var tenant = unit != null ? tenants.FirstOrDefault(t => 
                leases.Any(l => l.UnitId == unit.Id && l.TenantId == t.Id)) : null;

            var status = statuses[random.Next(statuses.Length)];
            var estimatedCost = random.Next(50, 500);
            var actualCost = status == "completed" ? estimatedCost + random.Next(-50, 100) : (decimal?)null;

            maintenanceRequests.Add(new MaintenanceRequest
            {
                PropertyId = property.Id,
                UnitId = unit?.Id,
                TenantId = tenant?.Id,
                Title = maintenanceTitles[random.Next(maintenanceTitles.Length)],
                Description = $"Maintenance request for {property.Name}" + (unit != null ? $" - {unit.UnitNumber}" : ""),
                Priority = priorities[random.Next(priorities.Length)],
                Status = status,
                EstimatedCost = estimatedCost,
                ActualCost = actualCost,
                ScheduledDate = DateTime.UtcNow.AddDays(random.Next(1, 30)),
                CompletedDate = status == "completed" ? DateTime.UtcNow.AddDays(-random.Next(1, 60)) : (DateTime?)null,
                CompletionNotes = "Sample maintenance request for testing purposes",
                CreatedAt = DateTime.UtcNow.AddDays(-random.Next(1, 90))
            });
        }

        context.MaintenanceRequests.AddRange(maintenanceRequests);
        await context.SaveChangesAsync();

        // Seed Documents
        var documents = new List<Document>();
        var documentTypes = new[] { "Lease", "Insurance", "Contract", "Application", "Tax", "Receipt", "Inspection", "Maintenance", "Invoice", "Certificate" };
        var categories = new[] { "Legal", "Property", "Maintenance", "Tenant", "Financial", "Administrative", "Compliance" };
        var documentStatuses = new[] { "active", "archived" };
        var fileExtensions = new[] { ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png" };
        var mimeTypes = new[] { "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "image/jpeg", "image/png" };

        for (int i = 0; i < 25; i++)
        {
            var property = properties[random.Next(properties.Count)];
            var tenant = random.Next(2) == 0 && tenants.Any() ? tenants[random.Next(tenants.Count)] : null;
            var unit = units.FirstOrDefault(u => u.PropertyId == property.Id);
            var lease = tenant != null && leases.Any() ? leases.FirstOrDefault(l => l.TenantId == tenant.Id) : null;
            var maintenanceRequest = random.Next(3) == 0 && maintenanceRequests.Any() ? maintenanceRequests[random.Next(maintenanceRequests.Count)] : null;

            var type = documentTypes[random.Next(documentTypes.Length)];
            var category = categories[random.Next(categories.Length)];
            var status = documentStatuses[random.Next(documentStatuses.Length)];
            var fileExtIndex = random.Next(fileExtensions.Length);
            var fileExtension = fileExtensions[fileExtIndex];
            var mimeType = mimeTypes[fileExtIndex];
            var fileSize = random.Next(50, 5000) / 100.0m;
            var fileName = $"document_{i + 1}";
            var uniqueFileName = $"{Guid.NewGuid()}_{fileName}{fileExtension}";

            documents.Add(new Document
            {
                Name = $"{type} - {property.Name}" + (unit != null ? $" {unit.UnitNumber}" : ""),
                Title = $"{type} - {property.Name}" + (unit != null ? $" {unit.UnitNumber}" : ""),
                FileName = fileName,
                Type = type,
                FileType = fileExtension,
                FileSize = (long)fileSize,
                FilePath = $"/documents/{property.Name.ToLower().Replace(" ", "_")}/",
                StoragePath = uniqueFileName,
                Status = status,
                Notes = $"Sample {type.ToLower()} document for {property.Name}" + (unit != null ? $" Unit {unit.UnitNumber}" : ""),
                Version = "1.0",
                AccessLevel = random.Next(2) == 0 ? "public" : "restricted",
                IsPublic = random.Next(2) == 0,
                CreatedDate = DateTime.UtcNow.AddDays(-random.Next(1, 365)),
                LastUpdated = DateTime.UtcNow.AddDays(-random.Next(1, 365)),
                ExpirationDate = random.Next(4) == 0 ? DateTime.UtcNow.AddDays(random.Next(30, 1095)) : (DateTime?)null,
                PropertyId = property.Id,
                TenantId = tenant?.Id,
                UnitId = unit?.Id,
                LeaseId = lease?.Id
            });
        }

        context.Documents.AddRange(documents);
        await context.SaveChangesAsync();

        // Seed Document Categories
        await SeedDocumentCategoriesAsync(context);

        // Seed Document Templates
        await SeedDocumentTemplatesAsync(context);

        // Update property occupied units count
        foreach (var property in properties)
        {
            property.OccupiedUnits = units.Count(u => u.PropertyId == property.Id && u.Status == "occupied");
        }
        await context.SaveChangesAsync();
    }

    public static async Task SeedDocumentsAsync(RentalManagementContext context)
    {
        // Check if documents already exist
        if (await context.Documents.AnyAsync())
        {
            return; // Documents already seeded
        }

        // Get existing data for relationships
        var properties = await context.Properties.ToListAsync();

        if (!properties.Any())
        {
            return; // Need properties first
        }

        // Seed Documents - simplified version
        var documents = new List<Document>();
        var documentTypes = new[] { "Lease", "Insurance", "Contract", "Application", "Tax", "Receipt", "Inspection", "Maintenance", "Invoice", "Certificate" };
        var categories = new[] { "Legal", "Property", "Maintenance", "Tenant", "Financial", "Administrative", "Compliance" };
        var documentStatuses = new[] { "active", "archived" };
        var fileExtensions = new[] { ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png" };

        var random = new Random();

        for (int i = 0; i < 10; i++) // Reduced from 25 to 10
        {
            var property = properties[random.Next(properties.Count)];
            var type = documentTypes[random.Next(documentTypes.Length)];
            var category = categories[random.Next(categories.Length)];
            var status = documentStatuses[random.Next(documentStatuses.Length)];
            var fileExtIndex = random.Next(fileExtensions.Length);
            var fileExtension = fileExtensions[fileExtIndex];
            var fileSize = random.Next(50, 5000) / 100.0m;
            var fileName = $"document_{i + 1}";
            var uniqueFileName = $"{Guid.NewGuid()}_{fileName}{fileExtension}";

            documents.Add(new Document
            {
                Name = $"{type} - {property.Name}",
                Title = $"{type} - {property.Name}",
                FileName = fileName,
                Type = type,
                FileType = fileExtension,
                FileSize = (long)fileSize,
                FilePath = $"/documents/{property.Name.ToLower().Replace(" ", "_")}/",
                StoragePath = uniqueFileName,
                Status = status,
                Notes = $"Sample {type.ToLower()} document for {property.Name}",
                Version = "1.0",
                AccessLevel = random.Next(2) == 0 ? "public" : "restricted",
                IsPublic = random.Next(2) == 0,
                CreatedDate = DateTime.UtcNow.AddDays(-random.Next(1, 365)),
                LastUpdated = DateTime.UtcNow.AddDays(-random.Next(1, 365)),
                ExpirationDate = random.Next(4) == 0 ? DateTime.UtcNow.AddDays(random.Next(30, 1095)) : (DateTime?)null,
                PropertyId = property.Id,
                TenantId = null, // Simplified - no complex relationships
                UnitId = null,   // Simplified - no complex relationships
                LeaseId = null   // Simplified - no complex relationships
            });
        }

        context.Documents.AddRange(documents);
        await context.SaveChangesAsync();
    }



    public static async Task SeedUsersAsync(RentalManagementContext context)
    {
        try
        {
            // Check if users already exist
            if (await context.Users.AnyAsync())
            {
                return; // Users already seeded
            }
        }
        catch (Exception ex)
        {
            // Table doesn't exist yet, that's okay - we'll create it
            Console.WriteLine($"Users table doesn't exist yet, will create it: {ex.Message}");
        }

        var users = new List<User>
        {
            new User
            {
                FirstName = "System",
                LastName = "Administrator",
                Email = "admin@rentmanager.com",
                PasswordHash = HashPassword("password123"),
                Role = UserRoleEnum.Admin,
                PhoneNumber = "(555) 000-0001",
                IsActive = true,
                EmailVerified = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new User
            {
                FirstName = "Property",
                LastName = "Manager",
                Email = "manager@rentmanager.com",
                PasswordHash = HashPassword("password123"),
                Role = UserRoleEnum.PropertyManager,
                PhoneNumber = "(555) 000-0002",
                IsActive = true,
                EmailVerified = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new User
            {
                FirstName = "Test",
                LastName = "Tenant",
                Email = "tenant@rentmanager.com",
                PasswordHash = HashPassword("password123"),
                Role = UserRoleEnum.Tenant,
                PhoneNumber = "(555) 000-0003",
                IsActive = true,
                EmailVerified = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new User
            {
                FirstName = "Maintenance",
                LastName = "Staff",
                Email = "maintenance@rentmanager.com",
                PasswordHash = HashPassword("password123"),
                Role = UserRoleEnum.MaintenanceStaff,
                PhoneNumber = "(555) 000-0004",
                IsActive = true,
                EmailVerified = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        try
        {
            context.Users.AddRange(users);
            await context.SaveChangesAsync();
            Console.WriteLine($"Successfully seeded {users.Count} users");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error seeding users: {ex.Message}");
            throw;
        }
    }

    private static string HashPassword(string password)
    {
        using (var sha256 = SHA256.Create())
        {
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }
    }

    private static bool VerifyPassword(string password, string hash)
    {
        var hashedPassword = HashPassword(password);
        return hashedPassword == hash;
    }

    public static async Task SeedDocumentCategoriesAsync(RentalManagementContext context)
    {
        // Check if categories already exist
        if (await context.DocumentCategories.AnyAsync())
        {
            return; // Categories already seeded
        }

        var categories = new List<DocumentCategory>
        {
            new DocumentCategory
            {
                Name = "Lease Documents",
                Code = "LEASE",
                Description = "Lease agreements and related documents",
                Color = "#3B82F6",
                Icon = "DocumentTextIcon",
                AccessLevel = "tenant",
                RequiresApproval = true,
                AutoGenerate = true,
                SortOrder = 1
            },
            new DocumentCategory
            {
                Name = "Application Documents",
                Code = "APPLICATION",
                Description = "Tenant applications and screening documents",
                Color = "#10B981",
                Icon = "ClipboardDocumentListIcon",
                AccessLevel = "admin",
                RequiresApproval = true,
                AutoGenerate = false,
                SortOrder = 2
            },
            new DocumentCategory
            {
                Name = "Financial Documents",
                Code = "FINANCIAL",
                Description = "Rent receipts, invoices, and payment records",
                Color = "#F59E0B",
                Icon = "CurrencyDollarIcon",
                AccessLevel = "tenant",
                RequiresApproval = false,
                AutoGenerate = true,
                SortOrder = 3
            },
            new DocumentCategory
            {
                Name = "Maintenance Documents",
                Code = "MAINTENANCE",
                Description = "Work orders, completion reports, and warranties",
                Color = "#EF4444",
                Icon = "WrenchScrewdriverIcon",
                AccessLevel = "admin",
                RequiresApproval = false,
                AutoGenerate = true,
                SortOrder = 4
            },
            new DocumentCategory
            {
                Name = "Inspection Documents",
                Code = "INSPECTION",
                Description = "Property and unit inspection reports",
                Color = "#8B5CF6",
                Icon = "EyeIcon",
                AccessLevel = "admin",
                RequiresApproval = true,
                AutoGenerate = true,
                SortOrder = 5
            },
            new DocumentCategory
            {
                Name = "Legal Documents",
                Code = "LEGAL",
                Description = "Contracts, notices, and compliance documents",
                Color = "#6B7280",
                Icon = "ScaleIcon",
                AccessLevel = "admin",
                RequiresApproval = true,
                AutoGenerate = false,
                SortOrder = 6
            },
            new DocumentCategory
            {
                Name = "Insurance Documents",
                Code = "INSURANCE",
                Description = "Property and liability insurance documents",
                Color = "#06B6D4",
                Icon = "ShieldCheckIcon",
                AccessLevel = "admin",
                RequiresApproval = false,
                AutoGenerate = false,
                SortOrder = 7
            },
            new DocumentCategory
            {
                Name = "Certificates & Permits",
                Code = "CERTIFICATE",
                Description = "Occupancy certificates, permits, and licenses",
                Color = "#84CC16",
                Icon = "AcademicCapIcon",
                AccessLevel = "admin",
                RequiresApproval = false,
                AutoGenerate = false,
                SortOrder = 8
            }
        };

        context.DocumentCategories.AddRange(categories);
        await context.SaveChangesAsync();
    }

    public static async Task SeedDocumentTemplatesAsync(RentalManagementContext context)
    {
        // Check if templates already exist
        if (await context.DocumentTemplates.AnyAsync())
        {
            return; // Templates already seeded
        }

        var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Role == UserRoleEnum.Admin);
        var adminUserId = adminUser?.Id ?? 1;

        var templates = new List<DocumentTemplate>
        {
            new DocumentTemplate
            {
                Name = "Rent Receipt Template",
                Title = "Rent Payment Receipt - {{tenantName}}",
                Description = "Automated rent payment receipt",
                Category = "Financial",
                Type = "Auto-generated",
                FileFormat = "pdf",
                TemplateContent = GetRentReceiptTemplate(),
                FieldDefinitions = GetRentReceiptFields(),
                AutoGenerationRules = GetRentReceiptRules(),
                TriggerEvent = "payment_completed",
                EmailTemplate = "Your rent payment receipt is attached.",
                WhatsAppTemplate = "Your rent payment receipt is ready: {{shareUrl}}",
                RequiresSignature = false,
                IsActive = true,
                IsSystemTemplate = true,
                AccessLevel = "tenant",
                CreatedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow
            },
            new DocumentTemplate
            {
                Name = "Lease Agreement Template",
                Title = "Lease Agreement - {{propertyName}} Unit {{unitNumber}}",
                Description = "Standard lease agreement template",
                Category = "Lease",
                Type = "Template",
                FileFormat = "pdf",
                TemplateContent = GetLeaseAgreementTemplate(),
                FieldDefinitions = GetLeaseAgreementFields(),
                AutoGenerationRules = GetLeaseAgreementRules(),
                TriggerEvent = "lease_signed",
                EmailTemplate = "Your lease agreement is ready for review and signing.",
                WhatsAppTemplate = "Your lease agreement is ready: {{shareUrl}}",
                RequiresSignature = true,
                IsActive = true,
                IsSystemTemplate = true,
                AccessLevel = "tenant",
                CreatedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow
            },
            new DocumentTemplate
            {
                Name = "Tenancy Commitment Certificate",
                Title = "Tenancy Commitment Certificate - {{tenantName}}",
                Description = "Certificate confirming tenancy commitment after first payment",
                Category = "Lease",
                Type = "Auto-generated",
                FileFormat = "pdf",
                TemplateContent = GetTenancyCommitmentTemplate(),
                FieldDefinitions = GetTenancyCommitmentFields(),
                AutoGenerationRules = GetTenancyCommitmentRules(),
                TriggerEvent = "payment_completed",
                EmailTemplate = "Your tenancy commitment certificate is attached.",
                WhatsAppTemplate = "Your tenancy commitment certificate is ready: {{shareUrl}}",
                RequiresSignature = true,
                IsActive = true,
                IsSystemTemplate = true,
                AccessLevel = "tenant",
                CreatedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow
            },
            new DocumentTemplate
            {
                Name = "Maintenance Work Order",
                Title = "Maintenance Work Order - {{maintenanceTitle}}",
                Description = "Maintenance work order template",
                Category = "Maintenance",
                Type = "Auto-generated",
                FileFormat = "pdf",
                TemplateContent = GetMaintenanceWorkOrderTemplate(),
                FieldDefinitions = GetMaintenanceWorkOrderFields(),
                AutoGenerationRules = GetMaintenanceWorkOrderRules(),
                TriggerEvent = "maintenance_requested",
                EmailTemplate = "A maintenance work order has been created for your request.",
                WhatsAppTemplate = "Maintenance work order created: {{shareUrl}}",
                RequiresSignature = false,
                IsActive = true,
                IsSystemTemplate = true,
                AccessLevel = "tenant",
                CreatedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow
            }
        };

        context.DocumentTemplates.AddRange(templates);
        await context.SaveChangesAsync();
    }

    private static string GetRentReceiptTemplate()
    {
        return @"
<!DOCTYPE html>
<html>
<head>
    <title>Rent Payment Receipt</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .receipt-details { margin: 20px 0; }
        .amount { font-size: 24px; font-weight: bold; color: #059669; }
        .footer { margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class='header'>
        <h1>Rent Payment Receipt</h1>
        <p>RentManager Pro</p>
    </div>
    
    <div class='receipt-details'>
        <p><strong>Tenant:</strong> {{tenantName}}</p>
        <p><strong>Property:</strong> {{propertyName}}</p>
        <p><strong>Unit:</strong> {{unitNumber}}</p>
        <p><strong>Payment Date:</strong> {{currentDate}}</p>
        <p><strong>Amount Paid:</strong> <span class='amount'>${{amount}}</span></p>
        <p><strong>Payment Method:</strong> {{paymentMethod}}</p>
        <p><strong>Reference:</strong> {{paymentReference}}</p>
    </div>
    
    <div class='footer'>
        <p>This receipt confirms payment of rent for the period specified above.</p>
        <p>Generated on {{currentDate}} by RentManager Pro</p>
    </div>
</body>
</html>";
    }

    private static string GetRentReceiptFields()
    {
        return @"{
            ""tenantName"": ""string"",
            ""propertyName"": ""string"",
            ""unitNumber"": ""string"",
            ""amount"": ""decimal"",
            ""paymentMethod"": ""string"",
            ""paymentReference"": ""string""
        }";
    }

    private static string GetRentReceiptRules()
    {
        return @"{
            ""trigger"": ""payment_completed"",
            ""conditions"": {
                ""paymentStatus"": ""completed"",
                ""paymentType"": ""rent""
            }
        }";
    }

    private static string GetLeaseAgreementTemplate()
    {
        return @"
<!DOCTYPE html>
<html>
<head>
    <title>Lease Agreement</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .section { margin: 20px 0; }
        .signature-section { margin-top: 50px; }
    </style>
</head>
<body>
    <div class='header'>
        <h1>RESIDENTIAL LEASE AGREEMENT</h1>
        <p>{{propertyName}} - Unit {{unitNumber}}</p>
    </div>
    
    <div class='section'>
        <h2>PARTIES</h2>
        <p><strong>Landlord:</strong> RentManager Pro</p>
        <p><strong>Tenant:</strong> {{tenantName}}</p>
        <p><strong>Property Address:</strong> {{propertyAddress}}</p>
    </div>
    
    <div class='section'>
        <h2>TERMS</h2>
        <p><strong>Lease Term:</strong> {{leaseStartDate}} to {{leaseEndDate}}</p>
        <p><strong>Monthly Rent:</strong> ${{monthlyRent}}</p>
        <p><strong>Security Deposit:</strong> ${{securityDeposit}}</p>
    </div>
    
    <div class='signature-section'>
        <p><strong>Tenant Signature:</strong> _________________________ Date: _________</p>
        <p><strong>Landlord Signature:</strong> _________________________ Date: _________</p>
    </div>
</body>
</html>";
    }

    private static string GetLeaseAgreementFields()
    {
        return @"{
            ""tenantName"": ""string"",
            ""propertyName"": ""string"",
            ""unitNumber"": ""string"",
            ""propertyAddress"": ""string"",
            ""leaseStartDate"": ""date"",
            ""leaseEndDate"": ""date"",
            ""monthlyRent"": ""decimal"",
            ""securityDeposit"": ""decimal""
        }";
    }

    private static string GetLeaseAgreementRules()
    {
        return @"{
            ""trigger"": ""lease_signed"",
            ""conditions"": {
                ""leaseStatus"": ""active""
            }
        }";
    }

    private static string GetTenancyCommitmentTemplate()
    {
        return @"
<!DOCTYPE html>
<html>
<head>
    <title>Tenancy Commitment Certificate</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .certificate { border: 3px solid #059669; padding: 30px; margin: 20px 0; }
        .signature-section { margin-top: 50px; }
    </style>
</head>
<body>
    <div class='header'>
        <h1>TENANCY COMMITMENT CERTIFICATE</h1>
        <p>RentManager Pro</p>
    </div>
    
    <div class='certificate'>
        <p>This certifies that <strong>{{tenantName}}</strong> has successfully completed their first month tenancy commitment at <strong>{{propertyName}} - Unit {{unitNumber}}</strong>.</p>
        
        <p><strong>Tenancy Details:</strong></p>
        <ul>
            <li>Property: {{propertyName}}</li>
            <li>Unit: {{unitNumber}}</li>
            <li>Lease Start Date: {{leaseStartDate}}</li>
            <li>Monthly Rent: ${{monthlyRent}}</li>
            <li>Certificate Date: {{currentDate}}</li>
        </ul>
        
        <p>This certificate confirms the tenant's commitment to the lease terms and successful completion of the initial tenancy period.</p>
    </div>
    
    <div class='signature-section'>
        <p><strong>Tenant Signature:</strong> _________________________ Date: _________</p>
        <p><strong>Property Manager:</strong> _________________________ Date: _________</p>
    </div>
</body>
</html>";
    }

    private static string GetTenancyCommitmentFields()
    {
        return @"{
            ""tenantName"": ""string"",
            ""propertyName"": ""string"",
            ""unitNumber"": ""string"",
            ""leaseStartDate"": ""date"",
            ""monthlyRent"": ""decimal""
        }";
    }

    private static string GetTenancyCommitmentRules()
    {
        return @"{
            ""trigger"": ""payment_completed"",
            ""conditions"": {
                ""paymentStatus"": ""completed"",
                ""paymentType"": ""rent"",
                ""isFirstPayment"": true
            }
        }";
    }

    private static string GetMaintenanceWorkOrderTemplate()
    {
        return @"
<!DOCTYPE html>
<html>
<head>
    <title>Maintenance Work Order</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .work-order { border: 1px solid #ccc; padding: 20px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class='header'>
        <h1>MAINTENANCE WORK ORDER</h1>
        <p>Work Order #{{workOrderNumber}}</p>
    </div>
    
    <div class='work-order'>
        <p><strong>Property:</strong> {{propertyName}}</p>
        <p><strong>Unit:</strong> {{unitNumber}}</p>
        <p><strong>Tenant:</strong> {{tenantName}}</p>
        <p><strong>Issue:</strong> {{maintenanceTitle}}</p>
        <p><strong>Description:</strong> {{maintenanceDescription}}</p>
        <p><strong>Priority:</strong> {{priority}}</p>
        <p><strong>Requested Date:</strong> {{requestedDate}}</p>
        <p><strong>Estimated Cost:</strong> ${{estimatedCost}}</p>
    </div>
</body>
</html>";
    }

    private static string GetMaintenanceWorkOrderFields()
    {
        return @"{
            ""workOrderNumber"": ""string"",
            ""propertyName"": ""string"",
            ""unitNumber"": ""string"",
            ""tenantName"": ""string"",
            ""maintenanceTitle"": ""string"",
            ""maintenanceDescription"": ""string"",
            ""priority"": ""string"",
            ""requestedDate"": ""date"",
            ""estimatedCost"": ""decimal""
        }";
    }

    private static string GetMaintenanceWorkOrderRules()
    {
        return @"{
            ""trigger"": ""maintenance_requested"",
            ""conditions"": {
                ""maintenanceStatus"": ""pending""
            }
        }";
    }

    public static async Task RestoreMissingDataAsync(RentalManagementContext context)
    {
        // Check if we have properties but no maintenance requests or documents
        var hasProperties = await context.Properties.AnyAsync();
        var hasMaintenanceRequests = await context.MaintenanceRequests.AnyAsync();
        var hasDocuments = await context.Documents.AnyAsync();

        if (!hasProperties)
        {
            Console.WriteLine("No properties found. Running full data seeding...");
            await SeedDataAsync(context);
            return;
        }

        Console.WriteLine("Properties exist. Checking for missing data...");

        // Restore maintenance requests if missing
        if (!hasMaintenanceRequests)
        {
            Console.WriteLine("No maintenance requests found. Restoring...");
            await SeedMaintenanceRequestsAsync(context);
        }

        // Restore documents if missing
        if (!hasDocuments)
        {
            Console.WriteLine("No documents found. Restoring...");
            await SeedDocumentsAsync(context);
        }

        Console.WriteLine("Missing data restoration completed.");
    }

    public static async Task SeedMaintenanceRequestsAsync(RentalManagementContext context)
    {
        // Get existing properties
        var properties = await context.Properties.ToListAsync();
        if (!properties.Any())
        {
            Console.WriteLine("No properties found. Cannot seed maintenance requests.");
            return;
        }

        // Get existing tenants and units for relationships
        var tenants = await context.Tenants.ToListAsync();
        var units = await context.Units.ToListAsync();
        var leases = await context.Leases.ToListAsync();

        var maintenanceRequests = new List<MaintenanceRequest>();
        var maintenanceTitles = new[]
        {
            "HVAC not working",
            "Leaky faucet",
            "Broken window",
            "Electrical outlet not working",
            "Clogged drain",
            "Broken door lock",
            "Water heater issues",
            "Roof leak",
            "Broken appliance",
            "Pest control needed",
            "Elevator maintenance",
            "Balcony railing repair",
            "Heating system check",
            "Parking gate repair",
            "Light fixture replacement"
        };

        var priorities = new[] { "low", "medium", "high", "urgent" };
        var statuses = new[] { "pending", "in_progress", "completed" };
        var random = new Random(42); // Fixed seed for consistent results

        for (int i = 0; i < 15; i++)
        {
            var property = properties[random.Next(properties.Count)];
            var unit = units.FirstOrDefault(u => u.PropertyId == property.Id);
            var tenant = unit != null ? tenants.FirstOrDefault(t => 
                leases.Any(l => l.UnitId == unit.Id && l.TenantId == t.Id)) : null;

            var status = statuses[random.Next(statuses.Length)];
            var estimatedCost = random.Next(50, 800);
            var actualCost = status == "completed" ? estimatedCost + random.Next(-50, 100) : (decimal?)null;

            maintenanceRequests.Add(new MaintenanceRequest
            {
                PropertyId = property.Id,
                UnitId = unit?.Id,
                TenantId = tenant?.Id,
                Title = maintenanceTitles[random.Next(maintenanceTitles.Length)],
                Description = $"Maintenance request for {property.Name}" + (unit != null ? $" - {unit.UnitNumber}" : ""),
                Priority = priorities[random.Next(priorities.Length)],
                Status = status,
                EstimatedCost = estimatedCost,
                ActualCost = actualCost,
                ScheduledDate = DateTime.UtcNow.AddDays(random.Next(1, 30)),
                CompletedDate = status == "completed" ? DateTime.UtcNow.AddDays(-random.Next(1, 60)) : (DateTime?)null,
                CompletionNotes = status == "completed" ? "Maintenance completed successfully" : null,
                CreatedAt = DateTime.UtcNow.AddDays(-random.Next(1, 90))
            });
        }

        context.MaintenanceRequests.AddRange(maintenanceRequests);
        await context.SaveChangesAsync();
        Console.WriteLine($"Created {maintenanceRequests.Count} maintenance requests");
    }

    public static async Task SeedSettingsDataAsync(RentalManagementContext context)
    {
        // Seed default roles
        if (!await context.UserRoles.AnyAsync())
        {
            var roles = new[]
            {
                new UserRole { Name = "Admin", Description = "Full system access", IsSystemRole = true, Priority = 100, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new UserRole { Name = "PropertyManager", Description = "Manage properties and tenants", IsSystemRole = true, Priority = 80, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new UserRole { Name = "MaintenanceStaff", Description = "Handle maintenance requests", IsSystemRole = true, Priority = 60, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new UserRole { Name = "Accountant", Description = "Manage finances and reports", IsSystemRole = true, Priority = 70, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new UserRole { Name = "Tenant", Description = "Tenant access", IsSystemRole = true, Priority = 20, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new UserRole { Name = "Viewer", Description = "Read-only access", IsSystemRole = true, Priority = 10, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow }
            };
            context.UserRoles.AddRange(roles);
            await context.SaveChangesAsync();
        }

        // Seed default permissions
        if (!await context.Permissions.AnyAsync())
        {
            var modules = new[] { "dashboard", "properties", "tenants", "units", "leases", "payments", "maintenance", "documents", "reports", "settings", "users" };
            var actions = new[] { "view", "create", "edit", "delete", "export", "manage" };
            
            var permissions = new List<Permission>();
            foreach (var module in modules)
            {
                foreach (var action in actions)
                {
                    permissions.Add(new Permission
                    {
                        Name = $"{module}.{action}",
                        Description = $"{action} {module}",
                        Module = module,
                        Action = action,
                        IsActive = true,
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }
            context.Permissions.AddRange(permissions);
            await context.SaveChangesAsync();

            // Assign permissions to Admin role
            var adminRole = await context.UserRoles.FirstAsync(r => r.Name == "Admin");
            var allPermissions = await context.Permissions.ToListAsync();
            
            foreach (var permission in allPermissions)
            {
                context.RolePermissions.Add(new RolePermission
                {
                    RoleId = adminRole.Id,
                    PermissionId = permission.Id,
                    CanGrant = true,
                    CreatedAt = DateTime.UtcNow
                });
            }
            await context.SaveChangesAsync();
        }

        // Seed default system settings
        if (!await context.SystemSettings.AnyAsync())
        {
            var settings = new[]
            {
                new SystemSettings { Key = "general_company_name", Value = "RentManager Pro", Category = "general", DataType = "string", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new SystemSettings { Key = "general_company_email", Value = "admin@rentmanager.com", Category = "general", DataType = "email", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new SystemSettings { Key = "general_currency", Value = "USD", Category = "general", DataType = "string", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new SystemSettings { Key = "security_password_min_length", Value = "8", Category = "security", DataType = "number", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new SystemSettings { Key = "security_max_login_attempts", Value = "5", Category = "security", DataType = "number", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
                new SystemSettings { Key = "notifications_email_enabled", Value = "true", Category = "notifications", DataType = "boolean", IsReadOnly = false, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow }
            };
            context.SystemSettings.AddRange(settings);
            await context.SaveChangesAsync();
        }

        // Seed notification templates
        if (!await context.NotificationTemplates.AnyAsync())
        {
            var templates = new[]
            {
                new NotificationTemplate
                {
                    Name = "payment_received",
                    Description = "Sent when payment is received",
                    Type = "email",
                    Subject = "Payment Received - {{amount}}",
                    Body = "Dear {{tenant_name}}, We have received your payment of {{amount}}. Thank you!",
                    Category = "payment",
                    IsSystemTemplate = true,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                },
                new NotificationTemplate
                {
                    Name = "lease_expiry_warning",
                    Description = "Sent before lease expires",
                    Type = "email",
                    Subject = "Lease Expiring Soon",
                    Body = "Dear {{tenant_name}}, Your lease will expire on {{expiry_date}}. Please contact us to discuss renewal.",
                    Category = "lease",
                    IsSystemTemplate = true,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                }
            };
            context.NotificationTemplates.AddRange(templates);
            await context.SaveChangesAsync();
        }
    }
}
