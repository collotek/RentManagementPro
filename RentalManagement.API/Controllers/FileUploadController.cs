using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using RentalManagement.API.Services;
using RentalManagement.Data;
using RentalManagement.Core.DTOs;
using RentalManagement.Core.Models;
using System.IO;

namespace RentalManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    // [Authorize] // Temporarily disabled for testing
    public class FileUploadController : ControllerBase
    {
        private readonly IFileStorageService _fileStorageService;
        private readonly ILogger<FileUploadController> _logger;
        private readonly RentalManagementContext _context;
        private readonly IWebHostEnvironment _environment;

        public FileUploadController(IFileStorageService fileStorageService, ILogger<FileUploadController> logger, RentalManagementContext context, IWebHostEnvironment environment)
        {
            _fileStorageService = fileStorageService;
            _logger = logger;
            _context = context;
            _environment = environment;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadFile(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest(new { error = "No file uploaded" });
                }

                // Validate file type
                if (!_fileStorageService.IsValidFileType(file.FileName))
                {
                    return BadRequest(new { error = "Invalid file type. Allowed types: PDF, DOC, DOCX, JPG, JPEG, PNG, TXT, XLSX, XLS" });
                }

                // Validate file size
                if (!_fileStorageService.IsValidFileSize(file.Length))
                {
                    return BadRequest(new { error = "File size exceeds 50MB limit" });
                }

                // Save file using storage service
                var filePath = await _fileStorageService.SaveFileAsync(file, "documents");
                var fileUrl = await _fileStorageService.GetFileUrlAsync(filePath);
                
                _logger.LogInformation($"File uploaded successfully: {filePath}");
                
                return Ok(new { 
                    fileUrl, 
                    filePath,
                    fileName = file.FileName,
                    fileSize = file.Length,
                    fileType = _fileStorageService.GetContentType(file.FileName)
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading file");
                return StatusCode(500, new { error = "Internal server error during file upload" });
            }
        }

        [HttpPost("upload-and-create-document")]
        public async Task<IActionResult> UploadFileAndCreateDocument(IFormFile file, [FromForm] CreateDocumentRequest request)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest(new { error = "No file uploaded" });
                }

                if (!_fileStorageService.IsValidFileType(file.FileName))
                {
                    return BadRequest(new { error = "Invalid file type. Allowed types: PDF, DOC, DOCX, JPG, JPEG, PNG, TXT, XLSX, XLS" });
                }

                if (!_fileStorageService.IsValidFileSize(file.Length))
                {
                    return BadRequest(new { error = "File size exceeds 50MB limit" });
                }

                // 1. Save file
                var filePath = await _fileStorageService.SaveFileAsync(file, "documents");
                var fileUrl = await _fileStorageService.GetFileUrlAsync(filePath);

                // 2. Create document record
                // Extract the actual stored filename from the filePath
                var actualStoredFileName = Path.GetFileName(filePath);
                
                var document = new Document
                {
                    Name = request.Name ?? file.FileName,
                    Title = request.Title ?? Path.GetFileNameWithoutExtension(file.FileName),
                    FileName = actualStoredFileName, // Store the actual stored filename
                    Type = request.Category ?? "General",
                    FileType = Path.GetExtension(file.FileName),
                    FileSize = file.Length,
                    FilePath = filePath,
                    PropertyId = request.PropertyId,
                    UnitId = request.UnitId,
                    TenantId = request.TenantId,
                    LeaseId = request.LeaseId,
                    MaintenanceRequestId = request.MaintenanceRequestId,
                    Status = request.Status,
                    Notes = request.Description, // Map Description to Notes since Description is computed
                    CreatedDate = DateTime.UtcNow,
                    LastUpdated = DateTime.UtcNow,
                    StoragePath = filePath,
                    Version = "1.0",
                    AccessLevel = request.AccessLevel,
                    IsPublic = request.IsPublic,
                    RequiresSignature = request.RequiresSignature,
                    IsAutoGenerated = false,
                    IsSigned = false,
                    DocumentCategoryId = request.DocumentCategoryId,
                    DocumentTemplateId = request.DocumentTemplateId,
                    WorkflowStatus = "draft"
                };

                _context.Documents.Add(document);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"File uploaded and document created successfully: {filePath}, Document ID: {document.Id}");

                return Ok(new DocumentResponse
                {
                    Id = document.Id,
                    Name = document.Name,
                    Title = document.Title,
                    FileName = document.FileName,
                    Type = document.Type,
                    FileType = document.FileType,
                    FileSize = document.FileSize,
                    FilePath = document.FilePath,
                    PropertyId = document.PropertyId,
                    UnitId = document.UnitId,
                    TenantId = document.TenantId,
                    LeaseId = document.LeaseId,
                    MaintenanceRequestId = document.MaintenanceRequestId,
                    Status = document.Status,
                    Notes = document.Notes,
                    CreatedDate = document.CreatedDate,
                    LastUpdated = document.LastUpdated,
                    ExpirationDate = document.ExpirationDate,
                    StoragePath = document.StoragePath,
                    Version = document.Version,
                    AccessLevel = document.AccessLevel,
                    IsPublic = document.IsPublic ?? true,
                    RequiresSignature = document.RequiresSignature,
                    IsAutoGenerated = document.IsAutoGenerated,
                    IsSigned = document.IsSigned,
                    DocumentCategoryId = document.DocumentCategoryId,
                    DocumentTemplateId = document.DocumentTemplateId,
                    WorkflowStatus = document.WorkflowStatus
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading file and creating document");
                return StatusCode(500, new { error = "Internal server error during file upload and document creation" });
            }
        }

        [HttpGet("download/{fileName}")]
        public async Task<IActionResult> DownloadFile(string fileName)
        {
            try
            {
                // First try the direct path
                var filePath = $"uploads/documents/{fileName}";
                
                try
                {
                    var fileBytes = await _fileStorageService.GetFileAsync(filePath);
                    var contentType = _fileStorageService.GetContentType(fileName);
                    return File(fileBytes, contentType, fileName);
                }
                catch (FileNotFoundException)
                {
                    // If not found, try to find by searching for files that contain the filename
                    var uploadsDir = Path.Combine("uploads", "documents");
                    if (Directory.Exists(uploadsDir))
                    {
                        var files = Directory.GetFiles(uploadsDir, "*" + Path.GetExtension(fileName));
                        var matchingFile = files.FirstOrDefault(f => 
                            Path.GetFileName(f).Contains(Path.GetFileNameWithoutExtension(fileName)) ||
                            f.EndsWith(fileName, StringComparison.OrdinalIgnoreCase));
                        
                        if (matchingFile != null)
                        {
                            var relativePath = Path.GetRelativePath(Path.Combine(_environment.ContentRootPath, "uploads", "documents"), matchingFile);
                            filePath = $"uploads/documents/{relativePath}";
                            var fileBytes = await _fileStorageService.GetFileAsync(filePath);
                            var contentType = _fileStorageService.GetContentType(fileName);
                            return File(fileBytes, contentType, fileName);
                        }
                    }
                    
                    return NotFound($"File '{fileName}' not found");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error downloading file: {FileName}", fileName);
                return StatusCode(500, "Internal server error during file download");
            }
        }

        [HttpDelete("delete/{fileName}")]
        public async Task<IActionResult> DeleteFile(string fileName)
        {
            try
            {
                var filePath = $"uploads/documents/{fileName}";
                var deleted = await _fileStorageService.DeleteFileAsync(filePath);
                
                if (!deleted)
                {
                    return NotFound("File not found");
                }
                
                _logger.LogInformation($"File deleted successfully: {fileName}");
                
                return Ok(new { message = "File deleted successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting file: {FileName}", fileName);
                return StatusCode(500, "Internal server error during file deletion");
            }
        }

    }
}
