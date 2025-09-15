using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using System.IO;

namespace RentalManagement.API.Controllers;

[ApiController]
// [Authorize] // Temporarily disabled for testing
[Route("api/[controller]")]
public class DocumentsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public DocumentsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Documents
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Document>>> GetDocuments()
    {
        return await _context.Documents
            .Include(d => d.Property)
            .Include(d => d.Unit)
            .Include(d => d.Tenant)
            .Include(d => d.Lease)
            .Include(d => d.MaintenanceRequest)
            .Include(d => d.DocumentCategory)
            .Include(d => d.DocumentTemplate)
            .OrderByDescending(d => d.CreatedDate)
            .ToListAsync();
    }

    // GET: api/Documents/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Document>> GetDocument(int id)
    {
        var document = await _context.Documents
            .Include(d => d.Property)
            .Include(d => d.Unit)
            .Include(d => d.Tenant)
            .FirstOrDefaultAsync(d => d.Id == id);

        if (document == null)
        {
            return NotFound();
        }

        return document;
    }

    // GET: api/Documents/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetDocumentsSummary()
    {
        var summary = await _context.Documents
            .GroupBy(d => d.Type)
            .Select(g => new
            {
                Type = g.Key,
                Count = g.Count()
            })
            .ToListAsync();

        var totalDocuments = await _context.Documents.CountAsync();
        var recentDocuments = await _context.Documents
            .OrderByDescending(d => d.CreatedDate)
            .Take(5)
            .Select(d => new
            {
                d.Id,
                d.Name,
                d.Type,
                d.Category,
                d.CreatedDate
            })
            .ToListAsync();

        return new
        {
            TotalDocuments = totalDocuments,
            TypeBreakdown = summary,
            RecentDocuments = recentDocuments
        };
    }

    // POST: api/Documents
    [HttpPost]
    public async Task<ActionResult<Document>> CreateDocument(Document document)
    {
        document.CreatedDate = DateTime.UtcNow;
        document.LastUpdated = DateTime.UtcNow;
        
        _context.Documents.Add(document);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetDocument), new { id = document.Id }, document);
    }

    // PUT: api/Documents/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateDocument(int id, Document document)
    {
        if (id != document.Id)
        {
            return BadRequest();
        }

        document.LastUpdated = DateTime.UtcNow;
        _context.Entry(document).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!DocumentExists(id))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    // DELETE: api/Documents/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteDocument(int id)
    {
        var document = await _context.Documents.FindAsync(id);
        if (document == null)
        {
            return NotFound();
        }

        _context.Documents.Remove(document);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Documents/5/download
    [HttpGet("{id}/download")]
    public async Task<IActionResult> DownloadDocument(int id)
    {
        var document = await _context.Documents.FindAsync(id);
        
        if (document == null)
        {
            return NotFound();
        }

        // Check if document has a real file path
        if (!string.IsNullOrEmpty(document.FilePath) && System.IO.File.Exists(document.FilePath))
        {
            // Serve the actual file using FilePath (this contains the secure filename)
            var fileBytes = await System.IO.File.ReadAllBytesAsync(document.FilePath);
            var mimeType = GetMimeType(document.FileType);
            var fileName = document.Title ?? document.Name ?? "document";
            
            return File(fileBytes, mimeType, fileName);
        }
        else if (!string.IsNullOrEmpty(document.StoragePath) && System.IO.File.Exists(document.StoragePath))
        {
            // Try the storage path as fallback
            var fileBytes = await System.IO.File.ReadAllBytesAsync(document.StoragePath);
            var mimeType = GetMimeType(document.FileType);
            var fileName = document.Title ?? document.Name ?? "document";
            
            return File(fileBytes, mimeType, fileName);
        }
        else if (!string.IsNullOrEmpty(document.FileName))
        {
            // Try to find the file by stored filename in the uploads directory
            // First try with the secure filename (from FilePath)
            var secureFileName = Path.GetFileName(document.FilePath);
            if (!string.IsNullOrEmpty(secureFileName))
            {
                var filePath = Path.Combine("uploads", "documents", secureFileName);
                if (System.IO.File.Exists(filePath))
                {
                    var fileBytes = await System.IO.File.ReadAllBytesAsync(filePath);
                    var mimeType = GetMimeType(document.FileType);
                    var fileName = document.Title ?? document.Name ?? "document";
                    
                    return File(fileBytes, mimeType, fileName);
                }
            }
            
            // Fallback to original filename (for older records)
            var fallbackPath = Path.Combine("uploads", "documents", document.FileName);
            if (System.IO.File.Exists(fallbackPath))
            {
                var fileBytes = await System.IO.File.ReadAllBytesAsync(fallbackPath);
                var mimeType = GetMimeType(document.FileType);
                var fileName = document.Title ?? document.Name ?? "document";
                
                return File(fileBytes, mimeType, fileName);
            }
        }
        
        // Fallback to sample content if no real file exists
        {
            var sampleContent = $@"RENTMANAGER PRO - DOCUMENT DOWNLOAD
=====================================

Document Details:
-----------------
ID: {document.Id}
Name: {document.Name}
Title: {document.Title}
Type: {document.Type}
File Type: {document.FileType}
File Size: {document.FileSize} bytes
Status: {document.Status}
Created: {document.CreatedDate:yyyy-MM-dd HH:mm:ss}
Notes: {document.Notes ?? "No notes available"}

Property Information:
-------------------
Property ID: {document.PropertyId}
Property: {document.Property?.Name ?? "Unknown"}

Note: This is sample content because the actual file was not found.
File Path: {document.FilePath ?? "Not specified"}
Storage Path: {document.StoragePath ?? "Not specified"}

Generated at: {DateTime.Now:yyyy-MM-dd HH:mm:ss}
=====================================";

            var fileName = $"{document.Title?.Replace(" ", "_") ?? "document"}.txt";
            var fileBytes = System.Text.Encoding.UTF8.GetBytes(sampleContent);
            
            return File(fileBytes, "text/plain", fileName);
        }
    }

    // GET: api/Documents/file/{fileName}
    [HttpGet("file/{fileName}")]
    public async Task<IActionResult> DownloadFileByName(string fileName)
    {
        try
        {
            var filePath = Path.Combine("uploads", "documents", fileName);
            
            if (!System.IO.File.Exists(filePath))
            {
                return NotFound($"File '{fileName}' not found");
            }

            var fileBytes = await System.IO.File.ReadAllBytesAsync(filePath);
            var fileExtension = Path.GetExtension(fileName);
            var mimeType = GetMimeType(fileExtension);
            
            return File(fileBytes, mimeType, fileName);
        }
        catch (Exception ex)
        {
            return BadRequest($"Error downloading file: {ex.Message}");
        }
    }

    private string GetMimeType(string fileExtension)
    {
        return fileExtension?.ToLowerInvariant() switch
        {
            ".pdf" => "application/pdf",
            ".doc" => "application/msword",
            ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".txt" => "text/plain",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            ".xls" => "application/vnd.ms-excel",
            _ => "application/octet-stream"
        };
    }

    // Category Management Endpoints
    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<DocumentCategory>>> GetCategories()
    {
        return await _context.DocumentCategories
            .Where(c => c.IsActive)
            .OrderBy(c => c.Name)
            .ToListAsync();
    }

    [HttpPost("categories")]
    public async Task<ActionResult<DocumentCategory>> CreateCategory(DocumentCategory category)
    {
        category.CreatedDate = DateTime.UtcNow;
        category.IsActive = true;
        
        _context.DocumentCategories.Add(category);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetCategories), new { id = category.Id }, category);
    }

    [HttpPut("categories/{id}")]
    public async Task<IActionResult> UpdateCategory(int id, DocumentCategory category)
    {
        if (id != category.Id)
        {
            return BadRequest();
        }

        var existingCategory = await _context.DocumentCategories.FindAsync(id);
        if (existingCategory == null)
        {
            return NotFound();
        }

        existingCategory.Name = category.Name;
        existingCategory.Description = category.Description;
        existingCategory.IsActive = category.IsActive;
        existingCategory.LastUpdated = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!CategoryExists(id))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    [HttpDelete("categories/{id}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var category = await _context.DocumentCategories.FindAsync(id);
        if (category == null)
        {
            return NotFound();
        }

        // Soft delete - just mark as inactive
        category.IsActive = false;
        category.LastUpdated = DateTime.UtcNow;
        
        await _context.SaveChangesAsync();
        
        return NoContent();
    }

    private bool CategoryExists(int id)
    {
        return _context.DocumentCategories.Any(e => e.Id == id);
    }

    private string GetContentType(string fileName)
    {
        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        return extension switch
        {
            ".pdf" => "application/pdf",
            ".doc" => "application/msword",
            ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".jpg" => "image/jpeg",
            ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".txt" => "text/plain",
            _ => "application/octet-stream"
        };
    }

    private bool DocumentExists(int id)
    {
        return _context.Documents.Any(e => e.Id == id);
    }
}