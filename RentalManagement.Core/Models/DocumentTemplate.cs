using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models
{
    public class DocumentTemplate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        [StringLength(50)]
        public string Category { get; set; } = string.Empty; // Lease, Application, Receipt, etc.

        [Required]
        [StringLength(50)]
        public string Type { get; set; } = string.Empty; // Template, Auto-generated, Manual

        [Required]
        public string TemplateContent { get; set; } = string.Empty; // HTML/PDF template content

        [StringLength(50)]
        public string FileFormat { get; set; } = "pdf"; // pdf, docx, html

        [Required]
        public string FieldDefinitions { get; set; } = string.Empty; // JSON field definitions

        [Required]
        public string AutoGenerationRules { get; set; } = string.Empty; // JSON rules for auto-generation

        [StringLength(100)]
        public string? TriggerEvent { get; set; } // payment_completed, lease_signed, etc.

        [StringLength(200)]
        public string? EmailTemplate { get; set; } // Email template for sharing

        [StringLength(200)]
        public string? WhatsAppTemplate { get; set; } // WhatsApp message template

        public bool RequiresSignature { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public bool IsSystemTemplate { get; set; } = false; // System-generated vs admin-created

        [StringLength(50)]
        public string? AccessLevel { get; set; } = "tenant"; // tenant, admin, public

        public int? CreatedByUserId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Navigation Properties
        public virtual User? CreatedByUser { get; set; }
        public virtual ICollection<Document> Documents { get; set; } = new List<Document>();
    }
}
