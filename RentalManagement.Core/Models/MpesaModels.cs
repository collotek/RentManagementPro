using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalManagement.Core.Models;

public class MpesaSettings
{
    public string ConsumerKey { get; set; } = string.Empty;
    public string ConsumerSecret { get; set; } = string.Empty;
    public string PassKey { get; set; } = string.Empty;
    public string BusinessShortCode { get; set; } = string.Empty;
    public string CallbackUrl { get; set; } = string.Empty;
    public string Environment { get; set; } = "sandbox"; // sandbox or production
    public string BaseUrl => Environment == "production" 
        ? "https://api.safaricom.co.ke" 
        : "https://sandbox.safaricom.co.ke";
}

public class MpesaTransaction
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string MerchantRequestId { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100)]
    public string CheckoutRequestId { get; set; } = string.Empty;
    
    [StringLength(100)]
    public string TransactionId { get; set; } = string.Empty;
    
    [Required]
    [StringLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }
    
    [Required]
    [StringLength(100)]
    public string AccountReference { get; set; } = string.Empty;
    
    [Required]
    [StringLength(200)]
    public string TransactionDesc { get; set; } = string.Empty;
    
    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Pending"; // Pending, Success, Failed
    
    [StringLength(10)]
    public string ResultCode { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string ResultDesc { get; set; } = string.Empty;
    
    public int? PaymentId { get; set; }
    public int? TenantId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    
    // Navigation properties
    public virtual Payment? Payment { get; set; }
    public virtual Tenant? Tenant { get; set; }
}

// DTOs for M-Pesa API
public class StkPushRequest
{
    [Required]
    [StringLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;
    
    [Required]
    [Range(1, double.MaxValue, ErrorMessage = "Amount must be greater than 0")]
    public decimal Amount { get; set; }
    
    [Required]
    [StringLength(100)]
    public string AccountReference { get; set; } = string.Empty;
    
    [Required]
    [StringLength(200)]
    public string TransactionDesc { get; set; } = string.Empty;
    
    public int? PaymentId { get; set; }
    public int? TenantId { get; set; }
}

public class StkPushResponse
{
    public string MerchantRequestID { get; set; } = string.Empty;
    public string CheckoutRequestID { get; set; } = string.Empty;
    public string ResponseCode { get; set; } = string.Empty;
    public string ResponseDescription { get; set; } = string.Empty;
    public string CustomerMessage { get; set; } = string.Empty;
}

public class MpesaCallbackData
{
    public Body Body { get; set; } = new Body();
}

public class Body
{
    public StkCallback stkCallback { get; set; } = new StkCallback();
}

public class StkCallback
{
    public string MerchantRequestID { get; set; } = string.Empty;
    public string CheckoutRequestID { get; set; } = string.Empty;
    public int ResultCode { get; set; }
    public string ResultDesc { get; set; } = string.Empty;
    public CallbackMetadata? CallbackMetadata { get; set; }
}

public class CallbackMetadata
{
    public List<Item> Item { get; set; } = new List<Item>();
}

public class Item
{
    public string Name { get; set; } = string.Empty;
    public object? Value { get; set; }
}

// DTO for payment status check
public class PaymentStatusResponse
{
    public int PaymentId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string MpesaStatus { get; set; } = string.Empty;
    public string TransactionId { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string ResultDescription { get; set; } = string.Empty;
}



