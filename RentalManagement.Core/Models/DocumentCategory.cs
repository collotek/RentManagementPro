using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models
{
    public class DocumentCategory
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(200)]
        public string? Description { get; set; }

        [Required]
        [StringLength(50)]
        public string Code { get; set; } = string.Empty; // LEASE, APPLICATION, RECEIPT, etc.

        [StringLength(7)]
        public string? Color { get; set; } = "#6B7280"; // Hex color for UI

        [StringLength(50)]
        public string? Icon { get; set; } = "DocumentTextIcon"; // Heroicon name

        [Required]
        [StringLength(50)]
        public string AccessLevel { get; set; } = "tenant"; // tenant, admin, public

        public bool RequiresApproval { get; set; } = false;

        public bool AutoGenerate { get; set; } = false;

        public int? ParentCategoryId { get; set; }

        public int SortOrder { get; set; } = 0;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // For backward compatibility - make these settable
        public DateTime CreatedDate 
        { 
            get => CreatedAt; 
            set => CreatedAt = value; 
        }

        public DateTime? LastUpdated 
        { 
            get => UpdatedAt; 
            set => UpdatedAt = value; 
        }

        // Navigation Properties
        public virtual DocumentCategory? ParentCategory { get; set; }
        public virtual ICollection<DocumentCategory> SubCategories { get; set; } = new List<DocumentCategory>();
        public virtual ICollection<Document> Documents { get; set; } = new List<Document>();
    }
}
