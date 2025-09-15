using Microsoft.AspNetCore.Http;

namespace RentalManagement.API.Services
{
    public interface IFileStorageService
    {
        Task<string> SaveFileAsync(IFormFile file, string folder = "documents");
        Task<byte[]> GetFileAsync(string filePath);
        Task<bool> DeleteFileAsync(string filePath);
        Task<string> GetFileUrlAsync(string filePath);
        bool IsValidFileType(string fileName);
        bool IsValidFileSize(long fileSize);
        string GetContentType(string fileName);
    }
}
