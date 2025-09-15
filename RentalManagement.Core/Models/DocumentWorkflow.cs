using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models
{
    public class DocumentWorkflow
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int DocumentId { get; set; }

        [Required]
        [StringLength(50)]
        public string Status { get; set; } = "draft"; // draft, pending_review, approved, signed, archived

        [StringLength(200)]
        public string? Comments { get; set; }

        [Required]
        public int ActionByUserId { get; set; }

        [StringLength(50)]
        public string? ActionType { get; set; } // created, reviewed, approved, signed, rejected

        public DateTime ActionDate { get; set; } = DateTime.UtcNow;

        [StringLength(500)]
        public string? DigitalSignature { get; set; } // Base64 encoded signature

        [StringLength(100)]
        public string? SignatureMethod { get; set; } // email, sms, digital_certificate

        [StringLength(45)]
        public string? IpAddress { get; set; }

        [StringLength(500)]
        public string? UserAgent { get; set; }

        public bool IsCompleted { get; set; } = false;

        // Navigation Properties
        public virtual Document Document { get; set; } = null!;
        public virtual User ActionByUser { get; set; } = null!;
    }
}
