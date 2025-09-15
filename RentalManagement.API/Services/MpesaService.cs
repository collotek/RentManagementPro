using System.Text;
using Newtonsoft.Json;
using RestSharp;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using Microsoft.EntityFrameworkCore;

namespace RentalManagement.API.Services;

public interface IMpesaService
{
    Task<string> GetAccessTokenAsync();
    Task<StkPushResponse> InitiateStkPushAsync(StkPushRequest request);
    Task<bool> ProcessCallbackAsync(MpesaCallbackData callback);
    Task<MpesaTransaction?> GetTransactionStatusAsync(string checkoutRequestId);
    Task<PaymentStatusResponse> GetPaymentStatusAsync(int paymentId);
}

public class MpesaService : IMpesaService
{
    private readonly MpesaSettings _settings;
    private readonly RentalManagementContext _context;
    private readonly ILogger<MpesaService> _logger;
    private string? _cachedToken;
    private DateTime _tokenExpiry = DateTime.MinValue;

    public MpesaService(
        IConfiguration configuration,
        RentalManagementContext context,
        ILogger<MpesaService> logger)
    {
        _settings = configuration.GetSection("MpesaSettings").Get<MpesaSettings>() 
            ?? new MpesaSettings();
        _context = context;
        _logger = logger;
    }

    public async Task<string> GetAccessTokenAsync()
    {
        // Return cached token if still valid
        if (!string.IsNullOrEmpty(_cachedToken) && DateTime.UtcNow < _tokenExpiry)
        {
            return _cachedToken;
        }

        _logger.LogInformation("Getting access token from: {BaseUrl}", _settings.BaseUrl);
        _logger.LogInformation("Using ConsumerKey: {ConsumerKey}", _settings.ConsumerKey?.Substring(0, Math.Min(10, _settings.ConsumerKey?.Length ?? 0)) + "...");
        
        var client = new RestClient($"{_settings.BaseUrl}/oauth/v1/generate?grant_type=client_credentials");
        var request = new RestRequest();
        
        var credentials = Convert.ToBase64String(
            Encoding.UTF8.GetBytes($"{_settings.ConsumerKey}:{_settings.ConsumerSecret}"));
        
        request.AddHeader("Authorization", $"Basic {credentials}");
        
        var response = await client.ExecuteAsync(request);
        
        _logger.LogInformation("Daraja API response - Status: {StatusCode}, Content: {Content}", 
            response.StatusCode, response.Content);
        
        if (response.IsSuccessful && !string.IsNullOrEmpty(response.Content))
        {
            dynamic? result = JsonConvert.DeserializeObject(response.Content);
            _cachedToken = result?.access_token;
            
            // Token expires in 1 hour, refresh after 50 minutes
            _tokenExpiry = DateTime.UtcNow.AddMinutes(50);
            
            return _cachedToken ?? string.Empty;
        }
        
        _logger.LogError("Failed to get access token. Status: {StatusCode}, Error: {ErrorMessage}, Content: {Content}", 
            response.StatusCode, response.ErrorMessage, response.Content);
        
        throw new Exception($"Failed to get access token: {response.ErrorMessage}. Content: {response.Content}");
    }

    public async Task<StkPushResponse> InitiateStkPushAsync(StkPushRequest request)
    {
        try
        {
            _logger.LogInformation("Initiating STK push for phone: {Phone}, amount: {Amount}", 
                request.PhoneNumber, request.Amount);
            
            // Check if we have a valid BusinessShortCode
            if (string.IsNullOrEmpty(_settings.BusinessShortCode) || _settings.BusinessShortCode == "N/A")
            {
                _logger.LogWarning("No BusinessShortCode configured. Using mock response for development.");
                
                // Return mock response for development
                var mockResponse = new StkPushResponse
                {
                    MerchantRequestID = $"MOCK_{Guid.NewGuid():N}",
                    CheckoutRequestID = $"ws_CO_{Guid.NewGuid():N}",
                    ResponseCode = "0",
                    ResponseDescription = "Success. Request accepted for processing",
                    CustomerMessage = "Success. Request accepted for processing"
                };
                
                // Save mock transaction to database
                var transaction = new MpesaTransaction
                {
                    MerchantRequestId = mockResponse.MerchantRequestID,
                    CheckoutRequestId = mockResponse.CheckoutRequestID,
                    PhoneNumber = request.PhoneNumber,
                    Amount = request.Amount,
                    AccountReference = request.AccountReference,
                    TransactionDesc = request.TransactionDesc,
                    Status = "Pending",
                    PaymentId = request.PaymentId,
                    TenantId = request.TenantId,
                    CreatedAt = DateTime.UtcNow
                };
                
                _context.MpesaTransactions.Add(transaction);
                await _context.SaveChangesAsync();
                
                _logger.LogInformation("Mock STK Push initiated for payment {PaymentId}: {CheckoutRequestID}", 
                    request.PaymentId, mockResponse.CheckoutRequestID);
                
                return mockResponse;
            }
                
            var token = await GetAccessTokenAsync();
        
        // Generate timestamp
        var timestamp = DateTime.Now.ToString("yyyyMMddHHmmss");
        
        // Generate password
        var password = Convert.ToBase64String(
            Encoding.UTF8.GetBytes($"{_settings.BusinessShortCode}{_settings.PassKey}{timestamp}"));
        
        var client = new RestClient($"{_settings.BaseUrl}/mpesa/stkpush/v1/processrequest");
        var restRequest = new RestRequest();
        
        restRequest.AddHeader("Authorization", $"Bearer {token}");
        restRequest.AddHeader("Content-Type", "application/json");
        
        var payload = new
        {
            BusinessShortCode = _settings.BusinessShortCode,
            Password = password,
            Timestamp = timestamp,
            TransactionType = "CustomerPayBillOnline",
            Amount = Math.Ceiling(request.Amount), // M-Pesa requires whole numbers
            PartyA = FormatPhoneNumber(request.PhoneNumber),
            PartyB = _settings.BusinessShortCode,
            PhoneNumber = FormatPhoneNumber(request.PhoneNumber),
            CallBackURL = _settings.CallbackUrl,
            AccountReference = request.AccountReference,
            TransactionDesc = request.TransactionDesc
        };
        
        restRequest.AddJsonBody(payload);
        
        _logger.LogInformation("STK Push payload: {Payload}", JsonConvert.SerializeObject(payload, Formatting.Indented));
        
        var response = await client.ExecutePostAsync(restRequest);
        
        _logger.LogInformation("STK Push response - Status: {StatusCode}, Content: {Content}", 
            response.StatusCode, response.Content);
        
        if (response.IsSuccessful && !string.IsNullOrEmpty(response.Content))
        {
            var stkResponse = JsonConvert.DeserializeObject<StkPushResponse>(response.Content);
            
            if (stkResponse != null && stkResponse.ResponseCode == "0")
            {
                // Save transaction to database
                var transaction = new MpesaTransaction
                {
                    MerchantRequestId = stkResponse.MerchantRequestID,
                    CheckoutRequestId = stkResponse.CheckoutRequestID,
                    PhoneNumber = request.PhoneNumber,
                    Amount = request.Amount,
                    AccountReference = request.AccountReference,
                    TransactionDesc = request.TransactionDesc,
                    Status = "Pending",
                    PaymentId = request.PaymentId,
                    TenantId = request.TenantId,
                    CreatedAt = DateTime.UtcNow
                };
                
                _context.MpesaTransactions.Add(transaction);
                await _context.SaveChangesAsync();
                
                _logger.LogInformation($"STK Push initiated for payment {request.PaymentId}: {stkResponse.CheckoutRequestID}");
                
                return stkResponse;
            }
        }
        
        _logger.LogError("STK Push failed. Status: {StatusCode}, Content: {Content}", 
            response.StatusCode, response.Content);
        throw new Exception($"STK Push failed: {response.Content}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "STK Push failed for phone: {Phone}, amount: {Amount}", 
                request.PhoneNumber, request.Amount);
            throw; // Re-throw to see the actual error
        }
    }

    public async Task<bool> ProcessCallbackAsync(MpesaCallbackData callback)
    {
        var merchantRequestId = callback.Body.stkCallback.MerchantRequestID;
        var checkoutRequestId = callback.Body.stkCallback.CheckoutRequestID;
        
        var transaction = await _context.MpesaTransactions
            .FirstOrDefaultAsync(t => t.CheckoutRequestId == checkoutRequestId);
        
        if (transaction == null)
        {
            _logger.LogWarning($"Transaction not found for CheckoutRequestId: {checkoutRequestId}");
            return false;
        }
        
        transaction.ResultCode = callback.Body.stkCallback.ResultCode.ToString();
        transaction.ResultDesc = callback.Body.stkCallback.ResultDesc;
        
        if (callback.Body.stkCallback.ResultCode == 0)
        {
            // Payment successful
            transaction.Status = "Success";
            transaction.CompletedAt = DateTime.UtcNow;
            
            // Extract transaction ID from callback metadata
            if (callback.Body.stkCallback.CallbackMetadata != null)
            {
                var transactionId = callback.Body.stkCallback.CallbackMetadata.Item
                    .FirstOrDefault(i => i.Name == "MpesaReceiptNumber")?.Value?.ToString();
                
                if (!string.IsNullOrEmpty(transactionId))
                {
                    transaction.TransactionId = transactionId;
                }
            }
            
            // Update the associated payment if exists
            if (transaction.PaymentId.HasValue)
            {
                var payment = await _context.Payments.FindAsync(transaction.PaymentId.Value);
                if (payment != null)
                {
                    payment.Status = "paid";
                    payment.PaidDate = DateTime.UtcNow;
                    payment.PaymentMethod = "mpesa";
                    payment.ReferenceNumber = transaction.TransactionId;
                }
            }
        }
        else
        {
            // Payment failed
            transaction.Status = "Failed";
        }
        
        await _context.SaveChangesAsync();
        
        _logger.LogInformation($"Processed M-Pesa callback for {checkoutRequestId}: {transaction.Status}");
        
        return true;
    }

    public async Task<MpesaTransaction?> GetTransactionStatusAsync(string checkoutRequestId)
    {
        return await _context.MpesaTransactions
            .Include(t => t.Payment)
            .FirstOrDefaultAsync(t => t.CheckoutRequestId == checkoutRequestId);
    }

    public async Task<PaymentStatusResponse> GetPaymentStatusAsync(int paymentId)
    {
        var payment = await _context.Payments
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.Id == paymentId);
            
        if (payment == null)
        {
            throw new Exception("Payment not found");
        }
        
        var mpesaTransaction = await _context.MpesaTransactions
            .FirstOrDefaultAsync(t => t.PaymentId == paymentId);
            
        return new PaymentStatusResponse
        {
            PaymentId = payment.Id,
            Status = payment.Status,
            MpesaStatus = mpesaTransaction?.Status ?? "Not Initiated",
            TransactionId = mpesaTransaction?.TransactionId ?? string.Empty,
            PhoneNumber = mpesaTransaction?.PhoneNumber ?? string.Empty,
            Amount = payment.Amount,
            CompletedAt = mpesaTransaction?.CompletedAt,
            ResultDescription = mpesaTransaction?.ResultDesc ?? string.Empty
        };
    }

    private string FormatPhoneNumber(string phoneNumber)
    {
        // Remove any spaces or special characters
        phoneNumber = phoneNumber.Replace(" ", "").Replace("-", "").Replace("+", "");
        
        // If starts with 0, replace with 254
        if (phoneNumber.StartsWith("0"))
        {
            phoneNumber = "254" + phoneNumber.Substring(1);
        }
        
        // If doesn't start with 254, add it
        if (!phoneNumber.StartsWith("254"))
        {
            phoneNumber = "254" + phoneNumber;
        }
        
        return phoneNumber;
    }
}
