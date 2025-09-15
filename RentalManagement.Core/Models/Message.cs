using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class Message
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    public string Content { get; set; } = string.Empty;

    [Required]
    public int SenderId { get; set; }

    [Required]
    public int RecipientId { get; set; }

    public int? TenantId { get; set; }

    [MaxLength(50)]
    public string Status { get; set; } = "sent"; // sent, read, archived

    [MaxLength(20)]
    public string Priority { get; set; } = "normal"; // low, normal, high, urgent

    [MaxLength(50)]
    public string MessageType { get; set; } = "general"; // general, maintenance, payment, lease, bulk

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? ReadAt { get; set; }

    // Navigation properties
    [ForeignKey("SenderId")]
    public virtual User? Sender { get; set; }

    [ForeignKey("RecipientId")]
    public virtual User? Recipient { get; set; }

    [ForeignKey("TenantId")]
    public virtual Tenant? Tenant { get; set; }
}
