using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using RentalManagement.API.Services;
using System.Security.Claims;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EnhancedDocumentsController : ControllerBase
{
    private readonly RentalManagementContext _context;
    private readonly IDocumentGenerationService _documentGenerationService;
    private readonly ILogger<EnhancedDocumentsController> _logger;

    public EnhancedDocumentsController(
        RentalManagementContext context, 
        IDocumentGenerationService documentGenerationService,
        ILogger<EnhancedDocumentsController> logger)
    {
        _context = context;
        _documentGenerationService = documentGenerationService;
        _logger = logger;
    }

    // GET: api/EnhancedDocuments/categories
    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<DocumentCategory>>> GetDocumentCategories()
    {
        var categories = await _documentGenerationService.GetDocumentCategoriesAsync();
        return Ok(categories);
    }

    // POST: api/EnhancedDocuments/categories
    [HttpPost("categories")]
    public async Task<ActionResult<DocumentCategory>> CreateDocumentCategory(DocumentCategory category)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        category.CreatedAt = DateTime.UtcNow;
        var createdCategory = await _documentGenerationService.CreateDocumentCategoryAsync(category);
        
        return CreatedAtAction(nameof(GetDocumentCategories), new { id = createdCategory.Id }, createdCategory);
    }

    // GET: api/EnhancedDocuments/templates
    [HttpGet("templates")]
    public async Task<ActionResult<IEnumerable<DocumentTemplate>>> GetDocumentTemplates()
    {
        var templates = await _context.DocumentTemplates
            .Where(t => t.IsActive)
            .Include(t => t.CreatedByUser)
            .OrderBy(t => t.Name)
            .ToListAsync();

        return Ok(templates);
    }

    // POST: api/EnhancedDocuments/templates
    [HttpPost("templates")]
    public async Task<ActionResult<DocumentTemplate>> CreateDocumentTemplate(DocumentTemplate template)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = GetCurrentUserId();
        template.CreatedByUserId = userId;
        template.CreatedAt = DateTime.UtcNow;

        var createdTemplate = await _documentGenerationService.CreateDocumentTemplateAsync(template);
        
        return CreatedAtAction(nameof(GetDocumentTemplates), new { id = createdTemplate.Id }, createdTemplate);
    }

    // GET: api/EnhancedDocuments/tenant/{tenantId}
    [HttpGet("tenant/{tenantId}")]
    public async Task<ActionResult<IEnumerable<Document>>> GetTenantDocuments(int tenantId)
    {
        var currentUserId = GetCurrentUserId();
        var userRole = GetCurrentUserRole();

        // Check if user can access tenant documents
        if (userRole != "Admin" && userRole != "PropertyManager")
        {
            // For tenants, only show their own documents
            var tenant = await _context.Tenants
                .FirstOrDefaultAsync(t => t.Id == tenantId);
            
            if (tenant == null)
            {
                return NotFound("Tenant not found");
            }

            // This would need to be enhanced to check if the current user is the tenant
            // For now, we'll allow access for demonstration
        }

        var documents = await _context.Documents
            .Where(d => d.TenantId == tenantId)
            .Include(d => d.DocumentCategory)
            .Include(d => d.DocumentTemplate)
            .Include(d => d.Property)
            .Include(d => d.Unit)
            .OrderByDescending(d => d.CreatedDate)
            .ToListAsync();

        return Ok(documents);
    }

    // POST: api/EnhancedDocuments/generate
    [HttpPost("generate")]
    public async Task<ActionResult<Document>> GenerateDocument([FromBody] GenerateDocumentRequest request)
    {
        try
        {
            var template = await _context.DocumentTemplates
                .FirstOrDefaultAsync(t => t.Id == request.TemplateId && t.IsActive);

            if (template == null)
            {
                return NotFound("Document template not found");
            }

            var document = await _documentGenerationService.GenerateDocumentAsync(template, request.Data);
            
            return Ok(document);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating document with template {TemplateId}", request.TemplateId);
            return StatusCode(500, "Error generating document");
        }
    }

    // POST: api/EnhancedDocuments/generate-from-trigger
    [HttpPost("generate-from-trigger")]
    public async Task<ActionResult<IEnumerable<Document>>> GenerateDocumentsFromTrigger([FromBody] GenerateFromTriggerRequest request)
    {
        try
        {
            var documents = await _documentGenerationService.GenerateDocumentsForTenantAsync(
                request.TenantId, 
                request.TriggerEvent);

            return Ok(documents);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating documents for tenant {TenantId} with trigger {TriggerEvent}", 
                request.TenantId, request.TriggerEvent);
            return StatusCode(500, "Error generating documents");
        }
    }

    // POST: api/EnhancedDocuments/{id}/share
    [HttpPost("{id}/share")]
    public async Task<ActionResult<ShareDocumentResponse>> ShareDocument(int id, [FromBody] ShareDocumentRequest request)
    {
        var document = await _context.Documents.FindAsync(id);
        if (document == null)
        {
            return NotFound("Document not found");
        }

        try
        {
            string shareUrl = "";
            
            if (request.Method == "link")
            {
                shareUrl = await _documentGenerationService.CreateShareableLinkAsync(document, request.ExpiryDays);
            }
            else if (request.Method == "email")
            {
                var success = await _documentGenerationService.SendDocumentViaEmailAsync(
                    document, request.Email, request.Message);
                
                if (!success)
                {
                    return StatusCode(500, "Error sending document via email");
                }
            }
            else if (request.Method == "whatsapp")
            {
                var success = await _documentGenerationService.SendDocumentViaWhatsAppAsync(
                    document, request.PhoneNumber, request.Message);
                
                if (!success)
                {
                    return StatusCode(500, "Error sending document via WhatsApp");
                }
            }

            return Ok(new ShareDocumentResponse 
            { 
                Success = true, 
                ShareUrl = shareUrl,
                Message = "Document shared successfully" 
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sharing document {DocumentId}", id);
            return StatusCode(500, "Error sharing document");
        }
    }

    // POST: api/EnhancedDocuments/{id}/sign
    [HttpPost("{id}/sign")]
    public async Task<ActionResult> SignDocument(int id, [FromBody] SignDocumentRequest request)
    {
        var document = await _context.Documents.FindAsync(id);
        if (document == null)
        {
            return NotFound("Document not found");
        }

        if (!document.RequiresSignature)
        {
            return BadRequest("Document does not require signature");
        }

        var userId = GetCurrentUserId();
        var success = await _documentGenerationService.ProcessDocumentSignatureAsync(
            id, userId, request.Signature, request.Method);

        if (!success)
        {
            return StatusCode(500, "Error processing signature");
        }

        return Ok(new { message = "Document signed successfully" });
    }

    // GET: api/EnhancedDocuments/{id}/workflow
    [HttpGet("{id}/workflow")]
    public async Task<ActionResult<IEnumerable<DocumentWorkflow>>> GetDocumentWorkflow(int id)
    {
        var workflow = await _context.DocumentWorkflows
            .Where(w => w.DocumentId == id)
            .Include(w => w.ActionByUser)
            .OrderBy(w => w.ActionDate)
            .ToListAsync();

        return Ok(workflow);
    }

    // GET: api/EnhancedDocuments/triggers
    [HttpGet("triggers")]
    public ActionResult<IEnumerable<string>> GetAvailableTriggers()
    {
        var triggers = new[]
        {
            "payment_completed",
            "lease_signed",
            "lease_renewed",
            "maintenance_completed",
            "tenant_moved_in",
            "tenant_moved_out",
            "monthly_rent_due",
            "lease_expiring_soon",
            "inspection_scheduled",
            "document_expiring_soon"
        };

        return Ok(triggers);
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var userId) ? userId : 1; // Default to admin user
    }

    private string GetCurrentUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value ?? "Tenant";
    }
}

// Request/Response DTOs
public class GenerateDocumentRequest
{
    public int TemplateId { get; set; }
    public Dictionary<string, object> Data { get; set; } = new();
}

public class GenerateFromTriggerRequest
{
    public int TenantId { get; set; }
    public string TriggerEvent { get; set; } = string.Empty;
}

public class ShareDocumentRequest
{
    public string Method { get; set; } = string.Empty; // link, email, whatsapp
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public string Message { get; set; } = string.Empty;
    public int ExpiryDays { get; set; } = 7;
}

public class ShareDocumentResponse
{
    public bool Success { get; set; }
    public string ShareUrl { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class SignDocumentRequest
{
    public string Signature { get; set; } = string.Empty; // Base64 encoded signature
    public string Method { get; set; } = string.Empty; // email, sms, digital_certificate
}
