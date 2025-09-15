using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;

namespace RentalManagement.Data;

public class RentalManagementContext : DbContext
{
    public RentalManagementContext(DbContextOptions<RentalManagementContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Property> Properties { get; set; }
    public DbSet<Unit> Units { get; set; }
    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<Lease> Leases { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<MpesaTransaction> MpesaTransactions { get; set; }
    public DbSet<MaintenanceRequest> MaintenanceRequests { get; set; }
    public DbSet<Document> Documents { get; set; }
    public DbSet<DocumentTemplate> DocumentTemplates { get; set; }
    public DbSet<DocumentCategory> DocumentCategories { get; set; }
    public DbSet<DocumentWorkflow> DocumentWorkflows { get; set; }
    public DbSet<Message> Messages { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<CalendarEvent> CalendarEvents { get; set; }
    
    // Settings and permissions tables
    public DbSet<SystemSettings> SystemSettings { get; set; }
    public DbSet<UserRole> UserRoles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }
    
    // Notification management tables
    public DbSet<NotificationTemplate> NotificationTemplates { get; set; }
    public DbSet<CustomNotification> CustomNotifications { get; set; }
    public DbSet<NotificationTemplateOverride> NotificationTemplateOverrides { get; set; }
    
    // Denormalized reporting table
    public DbSet<ReportsData> ReportsData { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {

        // Property configuration
        modelBuilder.Entity<Property>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Address).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("active");
            entity.Property(e => e.MinRent).HasColumnType("decimal(18,2)");
            entity.Property(e => e.MaxRent).HasColumnType("decimal(18,2)");
            entity.Property(e => e.PropertyValue).HasColumnType("decimal(18,2)");
        });

        // Unit configuration
        modelBuilder.Entity<Unit>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UnitNumber).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("available");
            entity.Property(e => e.MonthlyRent).HasColumnType("decimal(18,2)");
            entity.Property(e => e.SecurityDeposit).HasColumnType("decimal(18,2)");
            
            entity.HasOne(e => e.Property)
                .WithMany(p => p.Units)
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.CurrentTenant)
                .WithMany()
                .HasForeignKey(e => e.CurrentTenantId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Tenant configuration
        modelBuilder.Entity<Tenant>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Phone).HasMaxLength(20);
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("active");
            
            entity.HasIndex(e => e.Email).IsUnique();
        });

        // Lease configuration
        modelBuilder.Entity<Lease>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.LeaseNumber).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("active");
            entity.Property(e => e.MonthlyRent).HasColumnType("decimal(18,2)");
            entity.Property(e => e.SecurityDeposit).HasColumnType("decimal(18,2)");
            
            entity.HasOne(e => e.Unit)
                .WithMany(u => u.Leases)
                .HasForeignKey(e => e.UnitId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasOne(e => e.Tenant)
                .WithMany(t => t.Leases)
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Payment configuration
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.PaymentNumber).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Amount).HasColumnType("decimal(18,2)");
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("pending");
            entity.Property(e => e.PaymentMethod).HasMaxLength(50);
            
            entity.HasOne(e => e.Lease)
                .WithMany(l => l.Payments)
                .HasForeignKey(e => e.LeaseId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Tenant)
                .WithMany(t => t.Payments)
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // MaintenanceRequest configuration
        modelBuilder.Entity<MaintenanceRequest>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.Priority).HasMaxLength(50).HasDefaultValue("medium");
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("pending");
            entity.Property(e => e.EstimatedCost).HasColumnType("decimal(18,2)");
            entity.Property(e => e.ActualCost).HasColumnType("decimal(18,2)");
            
            entity.HasOne(e => e.Property)
                .WithMany(p => p.MaintenanceRequests)
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Unit)
                .WithMany(u => u.MaintenanceRequests)
                .HasForeignKey(e => e.UnitId)
                .OnDelete(DeleteBehavior.SetNull);
                
            entity.HasOne(e => e.Tenant)
                .WithMany(t => t.MaintenanceRequests)
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Document configuration
        modelBuilder.Entity<Document>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(255);
            entity.Property(e => e.FileName).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(100);
            entity.Property(e => e.FileType).IsRequired().HasMaxLength(100);
            entity.Property(e => e.FileSize).IsRequired();
            entity.Property(e => e.FilePath).HasMaxLength(500);
            entity.Property(e => e.StoragePath).HasMaxLength(500);
            entity.Property(e => e.FileHash).HasMaxLength(100);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(50).HasDefaultValue("active");
            entity.Property(e => e.Notes).HasMaxLength(500);
            entity.Property(e => e.CreatedDate).IsRequired();
            entity.Property(e => e.LastUpdated);
            entity.Property(e => e.ExpirationDate);
            entity.Property(e => e.Version).HasMaxLength(50);
            entity.Property(e => e.AccessLevel).HasMaxLength(100).HasDefaultValue("public");
            entity.Property(e => e.IsPublic).HasDefaultValue(true);
            entity.Property(e => e.WorkflowStatus).HasMaxLength(50).HasDefaultValue("draft");
            entity.Property(e => e.GenerationTrigger).HasMaxLength(50);
            entity.Property(e => e.ShareUrl).HasMaxLength(500);
            entity.Property(e => e.ShareMethod).HasMaxLength(100);
            entity.Property(e => e.DigitalSignature).HasMaxLength(500);
            entity.Property(e => e.SignatureMethod).HasMaxLength(50);
            entity.Property(e => e.TemplateData).HasMaxLength(1000);
            
            entity.HasOne(e => e.Property)
                .WithMany()
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Tenant)
                .WithMany()
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Unit)
                .WithMany()
                .HasForeignKey(e => e.UnitId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Lease)
                .WithMany()
                .HasForeignKey(e => e.LeaseId)
                .OnDelete(DeleteBehavior.NoAction);

            entity.HasOne(e => e.DocumentTemplate)
                .WithMany(dt => dt.Documents)
                .HasForeignKey(e => e.DocumentTemplateId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(e => e.DocumentCategory)
                .WithMany(dc => dc.Documents)
                .HasForeignKey(e => e.DocumentCategoryId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(e => e.SignedByUser)
                .WithMany()
                .HasForeignKey(e => e.SignedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // DocumentTemplate configuration
        modelBuilder.Entity<DocumentTemplate>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Category).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.TemplateContent).IsRequired();
            entity.Property(e => e.FileFormat).IsRequired().HasMaxLength(50);
            entity.Property(e => e.FieldDefinitions).IsRequired();
            entity.Property(e => e.AutoGenerationRules).IsRequired();
            entity.Property(e => e.TriggerEvent).HasMaxLength(100);
            entity.Property(e => e.EmailTemplate).HasMaxLength(200);
            entity.Property(e => e.WhatsAppTemplate).HasMaxLength(200);
            entity.Property(e => e.AccessLevel).HasMaxLength(50).HasDefaultValue("tenant");
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.CreatedByUser)
                .WithMany()
                .HasForeignKey(e => e.CreatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // DocumentCategory configuration
        modelBuilder.Entity<DocumentCategory>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.Code).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Color).HasMaxLength(7).HasDefaultValue("#6B7280");
            entity.Property(e => e.Icon).HasMaxLength(50).HasDefaultValue("DocumentTextIcon");
            entity.Property(e => e.AccessLevel).IsRequired().HasMaxLength(50).HasDefaultValue("tenant");
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.ParentCategory)
                .WithMany(pc => pc.SubCategories)
                .HasForeignKey(e => e.ParentCategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // DocumentWorkflow configuration
        modelBuilder.Entity<DocumentWorkflow>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.DocumentId).IsRequired();
            entity.Property(e => e.Status).IsRequired().HasMaxLength(50).HasDefaultValue("draft");
            entity.Property(e => e.Comments).HasMaxLength(200);
            entity.Property(e => e.ActionByUserId).IsRequired();
            entity.Property(e => e.ActionType).HasMaxLength(50);
            entity.Property(e => e.ActionDate).IsRequired();
            entity.Property(e => e.DigitalSignature).HasMaxLength(500);
            entity.Property(e => e.SignatureMethod).HasMaxLength(100);
            entity.Property(e => e.IpAddress).HasMaxLength(45);
            entity.Property(e => e.UserAgent).HasMaxLength(500);
            
            entity.HasOne(e => e.Document)
                .WithMany(d => d.WorkflowHistory)
                .HasForeignKey(e => e.DocumentId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.ActionByUser)
                .WithMany()
                .HasForeignKey(e => e.ActionByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(150);
            entity.Property(e => e.PasswordHash).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Role).IsRequired();
            entity.Property(e => e.PhoneNumber).HasMaxLength(20);
            entity.Property(e => e.ProfilePictureUrl).HasMaxLength(500);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.EmailVerified).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.UpdatedAt).IsRequired();
            
            // Unique email constraint
            entity.HasIndex(e => e.Email).IsUnique();
            
            // Role enum configuration
            entity.Property(e => e.Role)
                .HasConversion<string>()
                .HasMaxLength(50);
        });

        // Message configuration
        modelBuilder.Entity<Message>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Subject).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Content).IsRequired();
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("sent");
            entity.Property(e => e.Priority).HasMaxLength(20).HasDefaultValue("normal");
            entity.Property(e => e.MessageType).HasMaxLength(50).HasDefaultValue("general");
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Sender)
                .WithMany()
                .HasForeignKey(e => e.SenderId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Recipient)
                .WithMany()
                .HasForeignKey(e => e.RecipientId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Tenant)
                .WithMany()
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Notification configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Message).IsRequired();
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Priority).HasMaxLength(20).HasDefaultValue("normal");
            entity.Property(e => e.ActionText).HasMaxLength(100);
            entity.Property(e => e.IsRead).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasOne(e => e.Tenant)
                .WithMany()
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.SetNull);
                
            entity.HasOne(e => e.Property)
                .WithMany()
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.SetNull);
                
            entity.HasOne(e => e.Unit)
                .WithMany()
                .HasForeignKey(e => e.UnitId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // CalendarEvent configuration
        modelBuilder.Entity<CalendarEvent>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Time).HasMaxLength(20).HasDefaultValue("09:00");
            entity.Property(e => e.Duration).HasMaxLength(50).HasDefaultValue("1 hour");
            entity.Property(e => e.Location).HasMaxLength(200);
            entity.Property(e => e.AssignedTo).HasMaxLength(100);
            entity.Property(e => e.Status).HasMaxLength(50).HasDefaultValue("scheduled");
            entity.Property(e => e.Priority).HasMaxLength(50).HasDefaultValue("medium");
            entity.Property(e => e.Description).HasMaxLength(1000);
            entity.Property(e => e.Color).HasMaxLength(7).HasDefaultValue("#6B7280");
            entity.Property(e => e.Icon).HasMaxLength(50).HasDefaultValue("CalendarIcon");
            entity.Property(e => e.CreatedAt).IsRequired();
            
            // Optional foreign key relationships - using NoAction to avoid cascade conflicts
            entity.HasOne(e => e.Property)
                .WithMany()
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Unit)
                .WithMany()
                .HasForeignKey(e => e.UnitId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Tenant)
                .WithMany()
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.MaintenanceRequest)
                .WithMany()
                .HasForeignKey(e => e.MaintenanceRequestId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Lease)
                .WithMany()
                .HasForeignKey(e => e.LeaseId)
                .OnDelete(DeleteBehavior.NoAction);
                
            entity.HasOne(e => e.Payment)
                .WithMany()
                .HasForeignKey(e => e.PaymentId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        // NotificationTemplate configuration
        modelBuilder.Entity<NotificationTemplate>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Subject).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Body).IsRequired();
            entity.Property(e => e.Category).HasMaxLength(50).HasDefaultValue("general");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsSystemTemplate).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.UpdatedAt).IsRequired();
            
            entity.HasIndex(e => e.Name).IsUnique();
            
            entity.HasOne(e => e.UpdatedByUser)
                .WithMany(u => u.UpdatedTemplates)
                .HasForeignKey(e => e.UpdatedBy)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // CustomNotification configuration
        modelBuilder.Entity<CustomNotification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Message).IsRequired();
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Priority).IsRequired().HasMaxLength(20);
            entity.Property(e => e.TargetType).IsRequired().HasMaxLength(20);
            entity.Property(e => e.TargetConfig).HasMaxLength(4000);
            entity.Property(e => e.ActionUrl).HasMaxLength(500);
            entity.Property(e => e.ActionText).HasMaxLength(100);
            entity.Property(e => e.IsSent).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).IsRequired();
        });

        // NotificationTemplateOverride configuration
        modelBuilder.Entity<NotificationTemplateOverride>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.OverrideType).IsRequired().HasMaxLength(50);
            entity.Property(e => e.OverrideConfig).HasMaxLength(4000);
            entity.Property(e => e.StartDate).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Template)
                .WithMany()
                .HasForeignKey(e => e.TemplateId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // SystemSettings configuration
        modelBuilder.Entity<SystemSettings>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Key).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Value).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Category).HasMaxLength(50).HasDefaultValue("general");
            entity.Property(e => e.DataType).HasMaxLength(50).HasDefaultValue("string");
            entity.Property(e => e.IsEncrypted).HasDefaultValue(false);
            entity.Property(e => e.IsReadOnly).HasDefaultValue(false);
            entity.Property(e => e.AllowedValues).HasMaxLength(1000);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.UpdatedAt).IsRequired();
            
            entity.HasIndex(e => e.Key).IsUnique();
            
            entity.HasOne(e => e.UpdatedByUser)
                .WithMany(u => u.UpdatedSettings)
                .HasForeignKey(e => e.UpdatedBy)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // UserRole configuration
        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsSystemRole).HasDefaultValue(false);
            entity.Property(e => e.Priority).HasDefaultValue(0);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.UpdatedAt).IsRequired();
            
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Permission configuration
        modelBuilder.Entity<Permission>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.Module).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Action).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Resource).HasMaxLength(100);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasIndex(e => new { e.Module, e.Action, e.Resource }).IsUnique();
        });

        // RolePermission configuration
        modelBuilder.Entity<RolePermission>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.CanGrant).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Role)
                .WithMany(r => r.Permissions)
                .HasForeignKey(e => e.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasOne(e => e.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(e => e.PermissionId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasIndex(e => new { e.RoleId, e.PermissionId }).IsUnique();
        });

        // AuditLog configuration
        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EntityType).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Action).IsRequired().HasMaxLength(50);
            entity.Property(e => e.OldValues).HasMaxLength(1000);
            entity.Property(e => e.NewValues).HasMaxLength(1000);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.IpAddress).HasMaxLength(45);
            entity.Property(e => e.UserAgent).HasMaxLength(500);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.User)
                .WithMany(u => u.AuditLogs)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // MpesaTransaction configuration
        modelBuilder.Entity<MpesaTransaction>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.MerchantRequestId).IsRequired().HasMaxLength(100);
            entity.Property(e => e.CheckoutRequestId).IsRequired().HasMaxLength(100);
            entity.Property(e => e.TransactionId).HasMaxLength(100);
            entity.Property(e => e.PhoneNumber).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Amount).HasColumnType("decimal(18,2)");
            entity.Property(e => e.AccountReference).IsRequired().HasMaxLength(100);
            entity.Property(e => e.TransactionDesc).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(50);
            entity.Property(e => e.ResultCode).HasMaxLength(10);
            entity.Property(e => e.ResultDesc).HasMaxLength(500);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Payment)
                .WithMany()
                .HasForeignKey(e => e.PaymentId)
                .OnDelete(DeleteBehavior.SetNull);
                
            entity.HasOne(e => e.Tenant)
                .WithMany()
                .HasForeignKey(e => e.TenantId)
                .OnDelete(DeleteBehavior.SetNull);
                
            entity.HasIndex(e => e.CheckoutRequestId).IsUnique();
            entity.HasIndex(e => e.MerchantRequestId);
            entity.HasIndex(e => e.TransactionId);
        });

        // Update User configuration to include CustomRole relationship
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasOne(e => e.CustomRole)
                .WithMany(r => r.Users)
                .HasForeignKey(e => e.CustomRoleId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
