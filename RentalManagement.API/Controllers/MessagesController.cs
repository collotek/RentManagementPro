using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;
using System.Security.Claims;

namespace RentalManagement.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class MessagesController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public MessagesController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Messages
    [HttpGet]
    public async Task<ActionResult<object>> GetMessages(
        [FromQuery] int? tenantId = null, 
        [FromQuery] string? status = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var currentUserRoleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
        
        Console.WriteLine($"DEBUG: GetMessages - User ID Claim: {currentUserIdClaim}");
        Console.WriteLine($"DEBUG: GetMessages - Role Claim: {currentUserRoleClaim}");
        
        if (!int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            Console.WriteLine($"DEBUG: GetMessages - Failed to parse user ID: {currentUserIdClaim}");
            return Unauthorized("Invalid user token");
        }
        
        var query = _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Recipient)
            .Include(m => m.Tenant)
            .AsQueryable();
            
        // Filter messages based on user role
        bool isAdmin = currentUserRoleClaim?.ToLower() == "admin";
        if (!isAdmin)
        {
            // Regular users can only see messages they sent or received
            query = query.Where(m => m.SenderId == currentUserId || m.RecipientId == currentUserId);
        }

        if (tenantId.HasValue)
        {
            query = query.Where(m => m.TenantId == tenantId.Value);
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(m => m.Status == status);
        }

        // Get total count before pagination
        var totalCount = await query.CountAsync();
        
        var messages = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var messageList = messages.Select(m => new
        {
            Id = m.Id,
            Subject = m.Subject,
            Content = m.Content,
            Sender = m.Sender != null ? new
            {
                Id = m.Sender.Id,
                Name = m.Sender.FullName,
                Email = m.Sender.Email,
                Role = m.Sender.Role
            } : null,
            Recipient = m.Recipient != null ? new
            {
                Id = m.Recipient.Id,
                Name = m.Recipient.FullName,
                Email = m.Recipient.Email,
                Role = m.Recipient.Role
            } : null,
            Tenant = m.Tenant != null ? new
            {
                Id = m.Tenant.Id,
                Name = m.Tenant.FullName,
                Email = m.Tenant.Email
            } : null,
            Status = m.Status,
            Priority = m.Priority,
            MessageType = m.MessageType,
            CreatedAt = m.CreatedAt,
            ReadAt = m.ReadAt,
            IsRead = m.ReadAt.HasValue
        }).ToList();

        return new
        {
            messages = messageList,
            pagination = new
            {
                currentPage = page,
                pageSize = pageSize,
                totalCount = totalCount,
                totalPages = (int)Math.Ceiling((double)totalCount / pageSize),
                hasNextPage = page < (int)Math.Ceiling((double)totalCount / pageSize),
                hasPreviousPage = page > 1
            },
            unreadCount = messageList.Count(m => !m.IsRead),
            messagesByStatus = messageList.GroupBy(m => m.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToList()
        };
    }

    // GET: api/Messages/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetMessage(int id)
    {
        var message = await _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Recipient)
            .Include(m => m.Tenant)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (message == null)
        {
            return NotFound();
        }

        // Mark as read if not already read
        if (!message.ReadAt.HasValue)
        {
            message.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return new
        {
            Id = message.Id,
            Subject = message.Subject,
            Content = message.Content,
            Sender = message.Sender != null ? new
            {
                Id = message.Sender.Id,
                Name = message.Sender.FullName,
                Email = message.Sender.Email,
                Role = message.Sender.Role
            } : null,
            Recipient = message.Recipient != null ? new
            {
                Id = message.Recipient.Id,
                Name = message.Recipient.FullName,
                Email = message.Recipient.Email,
                Role = message.Recipient.Role
            } : null,
            Tenant = message.Tenant != null ? new
            {
                Id = message.Tenant.Id,
                Name = message.Tenant.FullName,
                Email = message.Tenant.Email
            } : null,
            Status = message.Status,
            Priority = message.Priority,
            MessageType = message.MessageType,
            CreatedAt = message.CreatedAt,
            ReadAt = message.ReadAt,
            IsRead = message.ReadAt.HasValue
        };
    }

    // POST: api/Messages
    [HttpPost]
    public async Task<ActionResult<object>> CreateMessage([FromBody] CreateMessageRequest request)
    {
        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        Console.WriteLine($"DEBUG: CreateMessage - User ID Claim: {currentUserIdClaim}");
        Console.WriteLine($"DEBUG: CreateMessage - Request SenderId: {request.SenderId}");
        
        if (!int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            Console.WriteLine($"DEBUG: CreateMessage - Failed to parse user ID: {currentUserIdClaim}");
            return Unauthorized("Invalid user token");
        }
        
        // Ensure users can only send messages as themselves
        if (request.SenderId != currentUserId)
        {
            return BadRequest("You can only send messages as yourself");
        }
        
        var message = new Message
        {
            Subject = request.Subject,
            Content = request.Content,
            SenderId = request.SenderId,
            RecipientId = request.RecipientId,
            TenantId = request.TenantId,
            Status = "sent",
            Priority = request.Priority ?? "normal",
            MessageType = request.MessageType ?? "general",
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(message);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMessage), new { id = message.Id }, new
        {
            Id = message.Id,
            Subject = message.Subject,
            Content = message.Content,
            Status = message.Status,
            Priority = message.Priority,
            MessageType = message.MessageType,
            CreatedAt = message.CreatedAt
        });
    }

    // PUT: api/Messages/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateMessage(int id, [FromBody] UpdateMessageRequest request)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        message.Subject = request.Subject ?? message.Subject;
        message.Content = request.Content ?? message.Content;
        message.Status = request.Status ?? message.Status;
        message.Priority = request.Priority ?? message.Priority;
        message.MessageType = request.MessageType ?? message.MessageType;

        if (request.Status == "read" && !message.ReadAt.HasValue)
        {
            message.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new { Message = "Message updated successfully" });
    }

    // DELETE: api/Messages/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteMessage(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        _context.Messages.Remove(message);
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Message deleted successfully" });
    }

    // GET: api/Messages/conversations
    [HttpGet("conversations")]
    public async Task<ActionResult<object>> GetConversations(
        [FromQuery] int? userId = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var conversations = new List<object>();
        var totalCount = 0;
        
        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var currentUserRoleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
        
        Console.WriteLine($"DEBUG: MessagesController - User ID Claim: {currentUserIdClaim}");
        Console.WriteLine($"DEBUG: MessagesController - Role Claim: {currentUserRoleClaim}");
        Console.WriteLine($"DEBUG: MessagesController - All Claims: {string.Join(", ", User.Claims.Select(c => $"{c.Type}={c.Value}"))}");
        
        if (int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            // If no userId parameter provided, use current user's ID
            if (!userId.HasValue)
            {
                userId = currentUserId;
            }
            
            // Check if user is admin or requesting their own data
            bool isAdmin = currentUserRoleClaim?.ToLower() == "admin";
            bool isOwnData = userId == currentUserId;
            
            if (!isAdmin && !isOwnData)
            {
                return Forbid("You can only access your own conversations");
            }
        }
        else
        {
            return Unauthorized("Invalid user token");
        }

        if (userId.HasValue)
        {
            // Get conversations for a specific user
            var userMessages = await _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Recipient)
                .Include(m => m.Tenant)
                .Where(m => m.SenderId == userId || m.RecipientId == userId)
                .OrderByDescending(m => m.CreatedAt)
                .ToListAsync();

            var groupedConversations = userMessages
                .GroupBy(m => new
                {
                    OtherUserId = m.SenderId == userId ? m.RecipientId : m.SenderId,
                    TenantId = m.TenantId
                })
                .Select(g => new
                {
                    OtherUser = g.First().SenderId == userId ? g.First().Recipient : g.First().Sender,
                    Tenant = g.First().Tenant,
                    LastMessage = g.First(),
                    UnreadCount = g.Count(m => m.RecipientId == userId && !m.ReadAt.HasValue),
                    TotalMessages = g.Count()
                })
                .ToList();

            // Apply pagination
            totalCount = groupedConversations.Count();
            var paginatedConversations = groupedConversations
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(c => new
                {
                    OtherUser = c.OtherUser != null ? new
                    {
                        Id = c.OtherUser.Id,
                        Name = c.OtherUser.FullName,
                        Email = c.OtherUser.Email,
                        Role = c.OtherUser.Role
                    } : null,
                    Tenant = c.Tenant != null ? new
                    {
                        Id = c.Tenant.Id,
                        Name = c.Tenant.FullName,
                        Email = c.Tenant.Email
                    } : null,
                    LastMessage = new
                    {
                        Id = c.LastMessage.Id,
                        Subject = c.LastMessage.Subject,
                        Content = c.LastMessage.Content,
                        CreatedAt = c.LastMessage.CreatedAt,
                        IsRead = c.LastMessage.ReadAt.HasValue
                    },
                    UnreadCount = c.UnreadCount,
                    TotalMessages = c.TotalMessages
                }).ToList<object>();

            conversations = paginatedConversations;
        }
        else
        {
            // Get all conversations (admin view only)
            if (currentUserRoleClaim?.ToLower() != "admin")
            {
                return Forbid("Only administrators can view all conversations");
            }
            
            var allMessages = await _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Recipient)
                .Include(m => m.Tenant)
                .OrderByDescending(m => m.CreatedAt)
                .ToListAsync();

            var groupedConversations = allMessages
                .GroupBy(m => new { m.SenderId, m.RecipientId, m.TenantId })
                .Select(g => new
                {
                    Sender = g.First().Sender,
                    Recipient = g.First().Recipient,
                    Tenant = g.First().Tenant,
                    LastMessage = g.First(),
                    UnreadCount = g.Count(m => !m.ReadAt.HasValue),
                    TotalMessages = g.Count()
                })
                .ToList();

            // Apply pagination for admin view
            totalCount = groupedConversations.Count();
            var paginatedConversations = groupedConversations
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(c => new
                {
                    Sender = c.Sender != null ? new
                    {
                        Id = c.Sender.Id,
                        Name = c.Sender.FullName,
                        Email = c.Sender.Email,
                        Role = c.Sender.Role
                    } : null,
                    Recipient = c.Recipient != null ? new
                    {
                        Id = c.Recipient.Id,
                        Name = c.Recipient.FullName,
                        Email = c.Recipient.Email,
                        Role = c.Recipient.Role
                    } : null,
                    Tenant = c.Tenant != null ? new
                    {
                        Id = c.Tenant.Id,
                        Name = c.Tenant.FullName,
                        Email = c.Tenant.Email
                    } : null,
                    LastMessage = new
                    {
                        Id = c.LastMessage.Id,
                        Subject = c.LastMessage.Subject,
                        Content = c.LastMessage.Content,
                        CreatedAt = c.LastMessage.CreatedAt,
                        IsRead = c.LastMessage.ReadAt.HasValue
                    },
                    UnreadCount = c.UnreadCount,
                    TotalMessages = c.TotalMessages
                }).ToList<object>();

            conversations = paginatedConversations;
        }

        return new
        {
            conversations = conversations,
            pagination = new
            {
                currentPage = page,
                pageSize = pageSize,
                totalCount = totalCount,
                totalPages = (int)Math.Ceiling((double)totalCount / pageSize),
                hasNextPage = page < (int)Math.Ceiling((double)totalCount / pageSize),
                hasPreviousPage = page > 1
            },
            totalUnreadMessages = conversations.Sum(c => ((dynamic)c).UnreadCount)
        };
    }

    // GET: api/Messages/conversations/{tenantId}
    [HttpGet("conversations/{tenantId}")]
    public async Task<ActionResult<object>> GetConversationWithTenant(int tenantId)
    {
        var messages = await _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Recipient)
            .Include(m => m.Tenant)
            .Where(m => m.TenantId == tenantId)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        var messageList = messages.Select(m => new
        {
            Id = m.Id,
            Subject = m.Subject,
            Content = m.Content,
            Sender = m.Sender != null ? new
            {
                Id = m.Sender.Id,
                Name = m.Sender.FullName,
                Email = m.Sender.Email,
                Role = m.Sender.Role
            } : null,
            Recipient = m.Recipient != null ? new
            {
                Id = m.Recipient.Id,
                Name = m.Recipient.FullName,
                Email = m.Recipient.Email,
                Role = m.Recipient.Role
            } : null,
            Status = m.Status,
            Priority = m.Priority,
            MessageType = m.MessageType,
            CreatedAt = m.CreatedAt,
            ReadAt = m.ReadAt,
            IsRead = m.ReadAt.HasValue
        }).ToList();

        return new
        {
            TenantId = tenantId,
            Messages = messageList,
            TotalMessages = messageList.Count,
            UnreadCount = messageList.Count(m => !m.IsRead)
        };
    }

    // POST: api/Messages/bulk
    [HttpPost("bulk")]
    public async Task<ActionResult<object>> SendBulkMessage([FromBody] BulkMessageRequest request)
    {
        var messages = new List<Message>();

        foreach (var recipientId in request.RecipientIds)
        {
            var message = new Message
            {
                Subject = request.Subject,
                Content = request.Content,
                SenderId = request.SenderId,
                RecipientId = recipientId,
                TenantId = request.TenantId,
                Status = "sent",
                Priority = request.Priority ?? "normal",
                MessageType = request.MessageType ?? "bulk",
                CreatedAt = DateTime.UtcNow
            };

            messages.Add(message);
        }

        _context.Messages.AddRange(messages);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "Bulk message sent successfully",
            SentCount = messages.Count,
            Recipients = request.RecipientIds.Count
        });
    }

    // GET: api/Messages/statistics
    [HttpGet("statistics")]
    public async Task<ActionResult<object>> GetMessageStatistics()
    {
        var totalMessages = await _context.Messages.CountAsync();
        var unreadMessages = await _context.Messages.CountAsync(m => !m.ReadAt.HasValue);
        var messagesThisMonth = await _context.Messages
            .CountAsync(m => m.CreatedAt.Month == DateTime.UtcNow.Month && 
                           m.CreatedAt.Year == DateTime.UtcNow.Year);

        var messagesByType = await _context.Messages
            .GroupBy(m => m.MessageType)
            .Select(g => new { Type = g.Key, Count = g.Count() })
            .ToListAsync();

        var messagesByPriority = await _context.Messages
            .GroupBy(m => m.Priority)
            .Select(g => new { Priority = g.Key, Count = g.Count() })
            .ToListAsync();

        return new
        {
            TotalMessages = totalMessages,
            UnreadMessages = unreadMessages,
            MessagesThisMonth = messagesThisMonth,
            MessagesByType = messagesByType,
            MessagesByPriority = messagesByPriority,
            ReadRate = totalMessages > 0 ? (double)(totalMessages - unreadMessages) / totalMessages * 100 : 0
        };
    }

    // POST: api/Messages/mark-all-read
    [HttpPost("mark-all-read")]
    public async Task<ActionResult> MarkAllMessagesAsRead([FromBody] MarkAllMessagesReadRequest request)
    {
        var messages = await _context.Messages
            .Where(m => m.RecipientId == request.UserId && !m.ReadAt.HasValue)
            .ToListAsync();

        foreach (var message in messages)
        {
            message.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "All messages marked as read",
            MarkedCount = messages.Count
        });
    }

    // GET: api/Messages/conversation-thread/{otherUserId}
    [HttpGet("conversation-thread/{otherUserId}")]
    public async Task<ActionResult<object>> GetConversationThread(int otherUserId)
    {
        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (!int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            return Unauthorized("Invalid user token");
        }

        // Get all messages between current user and other user
        var messages = await _context.Messages
            .Include(m => m.Sender)
            .Include(m => m.Recipient)
            .Include(m => m.Tenant)
            .Where(m => (m.SenderId == currentUserId && m.RecipientId == otherUserId) ||
                       (m.SenderId == otherUserId && m.RecipientId == currentUserId))
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        var messageList = messages.Select(m => new
        {
            Id = m.Id,
            Subject = m.Subject,
            Content = m.Content,
            Sender = m.Sender != null ? new
            {
                Id = m.Sender.Id,
                Name = m.Sender.FullName,
                Email = m.Sender.Email,
                Role = m.Sender.Role
            } : null,
            Recipient = m.Recipient != null ? new
            {
                Id = m.Recipient.Id,
                Name = m.Recipient.FullName,
                Email = m.Recipient.Email,
                Role = m.Recipient.Role
            } : null,
            Tenant = m.Tenant != null ? new
            {
                Id = m.Tenant.Id,
                Name = m.Tenant.FullName,
                Email = m.Tenant.Email
            } : null,
            Status = m.Status,
            Priority = m.Priority,
            MessageType = m.MessageType,
            CreatedAt = m.CreatedAt,
            ReadAt = m.ReadAt,
            IsRead = m.ReadAt.HasValue,
            IsFromCurrentUser = m.SenderId == currentUserId
        }).ToList();

        return new
        {
            OtherUserId = otherUserId,
            Messages = messageList,
            TotalMessages = messageList.Count,
            UnreadCount = messageList.Count(m => !m.IsRead && m.Recipient.Id == currentUserId)
        };
    }

    // PUT: api/Messages/{id}/mark-read
    [HttpPut("{id}/mark-read")]
    public async Task<ActionResult> MarkMessageAsRead(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (!int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            return Unauthorized("Invalid user token");
        }

        // Only the recipient can mark a message as read
        if (message.RecipientId != currentUserId)
        {
            return Forbid("You can only mark messages sent to you as read");
        }

        if (!message.ReadAt.HasValue)
        {
            message.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return Ok(new { Message = "Message marked as read" });
    }

    // PUT: api/Messages/{id}/mark-unread
    [HttpPut("{id}/mark-unread")]
    public async Task<ActionResult> MarkMessageAsUnread(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        // Get current user from JWT token
        var currentUserIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (!int.TryParse(currentUserIdClaim, out int currentUserId))
        {
            return Unauthorized("Invalid user token");
        }

        // Only the recipient can mark a message as unread
        if (message.RecipientId != currentUserId)
        {
            return Forbid("You can only mark messages sent to you as unread");
        }

        message.ReadAt = null;
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Message marked as unread" });
    }
}

// Request models
public class CreateMessageRequest
{
    public string Subject { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int SenderId { get; set; }
    public int RecipientId { get; set; }
    public int? TenantId { get; set; }
    public string? Priority { get; set; }
    public string? MessageType { get; set; }
}

public class UpdateMessageRequest
{
    public string? Subject { get; set; }
    public string? Content { get; set; }
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public string? MessageType { get; set; }
}

public class BulkMessageRequest
{
    public string Subject { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int SenderId { get; set; }
    public List<int> RecipientIds { get; set; } = new();
    public int? TenantId { get; set; }
    public string? Priority { get; set; }
    public string? MessageType { get; set; }
}

public class MarkAllMessagesReadRequest
{
    public int UserId { get; set; }
}
