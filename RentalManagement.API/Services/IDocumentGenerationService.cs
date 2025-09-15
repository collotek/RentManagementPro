using RentalManagement.Core.Models;

namespace RentalManagement.API.Services
{
    public interface IDocumentGenerationService
    {
        Task<Document> GenerateDocumentAsync(DocumentTemplate template, Dictionary<string, object> data);
        Task<Document> GenerateDocumentFromTriggerAsync(string triggerEvent, Dictionary<string, object> context);
        Task<List<Document>> GenerateDocumentsForTenantAsync(int tenantId, string triggerEvent);
        Task<string> GenerateDocumentContentAsync(DocumentTemplate template, Dictionary<string, object> data);
        Task<byte[]> GeneratePdfAsync(string htmlContent);
        Task<byte[]> GenerateDocxAsync(string htmlContent);
        Task<string> CreateShareableLinkAsync(Document document, int expiryDays = 7);
        Task<bool> SendDocumentViaEmailAsync(Document document, string email, string message);
        Task<bool> SendDocumentViaWhatsAppAsync(Document document, string phoneNumber, string message);
        Task<bool> ProcessDocumentSignatureAsync(int documentId, int userId, string signature, string method);
        Task<List<DocumentTemplate>> GetTemplatesForTriggerAsync(string triggerEvent);
        Task<List<DocumentCategory>> GetDocumentCategoriesAsync();
        Task<DocumentCategory> CreateDocumentCategoryAsync(DocumentCategory category);
        Task<DocumentTemplate> CreateDocumentTemplateAsync(DocumentTemplate template);
    }
}
