using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RentalManagement.API.Services;
using RentalManagement.Core.Models;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MpesaController : ControllerBase
{
    private readonly IMpesaService _mpesaService;
    private readonly ILogger<MpesaController> _logger;

    public MpesaController(IMpesaService mpesaService, ILogger<MpesaController> logger)
    {
        _mpesaService = mpesaService;
        _logger = logger;
    }

    [HttpPost("stkpush")]
    [AllowAnonymous] // Temporarily allow anonymous for testing
    public async Task<ActionResult<StkPushResponse>> InitiateStkPush([FromBody] StkPushRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var response = await _mpesaService.InitiateStkPushAsync(request);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "STK Push failed for payment {PaymentId}", request.PaymentId);
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("callback")]
    [AllowAnonymous] // M-Pesa will call this endpoint
    public async Task<IActionResult> ProcessCallback([FromBody] MpesaCallbackData callback)
    {
        try
        {
            _logger.LogInformation("Received M-Pesa callback: {MerchantRequestId}", 
                callback.Body.stkCallback.MerchantRequestID);
                
            await _mpesaService.ProcessCallbackAsync(callback);
            return Ok(new { ResultCode = 0, ResultDesc = "Success" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Callback processing failed for {MerchantRequestId}", 
                callback.Body.stkCallback.MerchantRequestID);
            return Ok(new { ResultCode = 1, ResultDesc = "Failed" });
        }
    }

    [HttpGet("status/{checkoutRequestId}")]
    [Authorize]
    public async Task<ActionResult<MpesaTransaction>> GetTransactionStatus(string checkoutRequestId)
    {
        try
        {
            var transaction = await _mpesaService.GetTransactionStatusAsync(checkoutRequestId);
            
            if (transaction == null)
                return NotFound(new { error = "Transaction not found" });
            
            return Ok(transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get transaction status for {CheckoutRequestId}", checkoutRequestId);
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("payment-status/{paymentId}")]
    [Authorize]
    public async Task<ActionResult<PaymentStatusResponse>> GetPaymentStatus(int paymentId)
    {
        try
        {
            var status = await _mpesaService.GetPaymentStatusAsync(paymentId);
            return Ok(status);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get payment status for {PaymentId}", paymentId);
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("test")]
    [AllowAnonymous]
    public IActionResult TestMpesaService()
    {
        try
        {
            return Ok(new { 
                message = "M-Pesa service is working", 
                timestamp = DateTime.UtcNow,
                serviceRegistered = _mpesaService != null
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "M-Pesa service test failed");
            return BadRequest(new { error = ex.Message, stackTrace = ex.StackTrace });
        }
    }

    [HttpGet("test-config")]
    [AllowAnonymous]
    public async Task<IActionResult> TestMpesaConfig()
    {
        try
        {
            var token = await _mpesaService.GetAccessTokenAsync();
            return Ok(new { 
                message = "M-Pesa configuration is working", 
                hasToken = !string.IsNullOrEmpty(token),
                tokenLength = token?.Length ?? 0
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "M-Pesa config test failed");
            return BadRequest(new { 
                error = ex.Message, 
                innerException = ex.InnerException?.Message,
                stackTrace = ex.StackTrace 
            });
        }
    }

    [HttpPost("test-stkpush-debug")]
    [AllowAnonymous]
    public async Task<IActionResult> TestStkPushDebug([FromBody] StkPushRequest request)
    {
        try
        {
            _logger.LogInformation("Testing STK Push with debug info");
            _logger.LogInformation("Request: {Request}", System.Text.Json.JsonSerializer.Serialize(request));
            
            var result = await _mpesaService.InitiateStkPushAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "STK Push debug test failed");
            return BadRequest(new { 
                error = ex.Message, 
                innerException = ex.InnerException?.Message,
                details = ex.ToString()
            });
        }
    }

    [HttpPost("test-stkpush")]
    [Authorize]
    public async Task<ActionResult<object>> TestStkPush([FromBody] StkPushRequest request)
    {
        try
        {
            // This is for testing purposes only
            var response = await _mpesaService.InitiateStkPushAsync(request);
            
            return Ok(new 
            { 
                message = "STK Push initiated successfully",
                checkoutRequestId = response.CheckoutRequestID,
                merchantRequestId = response.MerchantRequestID,
                customerMessage = response.CustomerMessage
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Test STK Push failed");
            return BadRequest(new { error = ex.Message });
        }
    }
}
