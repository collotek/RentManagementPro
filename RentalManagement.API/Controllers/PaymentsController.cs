using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public PaymentsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Payments
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Payment>>> GetPayments()
    {
        return await _context.Payments
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(p => p.Tenant)
            .OrderByDescending(p => p.DueDate)
            .ToListAsync();
    }

    // GET: api/Payments/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Payment>> GetPayment(int id)
    {
        var payment = await _context.Payments
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (payment == null)
        {
            return NotFound();
        }

        return payment;
    }

    // GET: api/Payments/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetPaymentsSummary()
    {
        var currentMonth = DateTime.UtcNow.Month;
        var currentYear = DateTime.UtcNow.Year;

        var monthlySummary = await _context.Payments
            .Where(p => p.DueDate.Month == currentMonth && p.DueDate.Year == currentYear)
            .GroupBy(p => p.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalAmount = g.Sum(p => p.Amount)
            })
            .ToListAsync();

        var totalPayments = await _context.Payments.CountAsync();
        var totalAmount = await _context.Payments.SumAsync(p => p.Amount);
        var pendingPayments = await _context.Payments.CountAsync(p => p.Status == "pending");
        var completedPayments = await _context.Payments.CountAsync(p => p.Status == "completed");
        var overduePayments = await _context.Payments.CountAsync(p => p.Status == "overdue");

        var monthlyTotal = await _context.Payments
            .Where(p => p.DueDate.Month == currentMonth && p.DueDate.Year == currentYear)
            .SumAsync(p => p.Amount);

        return new
        {
            TotalPayments = totalPayments,
            TotalAmount = totalAmount,
            PendingPayments = pendingPayments,
            CompletedPayments = completedPayments,
            OverduePayments = overduePayments,
            MonthlyTotal = monthlyTotal,
            MonthlyBreakdown = monthlySummary
        };
    }

    // POST: api/Payments
    [HttpPost]
    public async Task<ActionResult<Payment>> CreatePayment(Payment payment)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Validate lease exists
        var lease = await _context.Leases.FindAsync(payment.LeaseId);
        if (lease == null)
        {
            return BadRequest("Invalid lease ID.");
        }

        // Validate tenant exists
        var tenant = await _context.Tenants.FindAsync(payment.TenantId);
        if (tenant == null)
        {
            return BadRequest("Invalid tenant ID.");
        }

        payment.CreatedAt = DateTime.UtcNow;
        // DueDate is required, so we don't need null coalescing
        
        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPayment), new { id = payment.Id }, payment);
    }

    // PUT: api/Payments/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdatePayment(int id, Payment payment)
    {
        if (id != payment.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingPayment = await _context.Payments.FindAsync(id);
        if (existingPayment == null)
        {
            return NotFound();
        }

        existingPayment.PaymentNumber = payment.PaymentNumber;
        existingPayment.Amount = payment.Amount;
        existingPayment.DueDate = payment.DueDate;
        existingPayment.Status = payment.Status;
        existingPayment.PaymentMethod = payment.PaymentMethod;
        existingPayment.Notes = payment.Notes;
        existingPayment.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!PaymentExists(id))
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

    // DELETE: api/Payments/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePayment(int id)
    {
        var payment = await _context.Payments.FindAsync(id);
        if (payment == null)
        {
            return NotFound();
        }

        _context.Payments.Remove(payment);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Payments/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Payment>>> SearchPayments(
        [FromQuery] string? paymentNumber,
        [FromQuery] string? status,
        [FromQuery] string? paymentMethod,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] decimal? minAmount,
        [FromQuery] decimal? maxAmount)
    {
        var query = _context.Payments.AsQueryable();

        if (!string.IsNullOrEmpty(paymentNumber))
        {
            query = query.Where(p => p.PaymentNumber.Contains(paymentNumber));
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(p => p.Status == status);
        }

        if (!string.IsNullOrEmpty(paymentMethod))
        {
            query = query.Where(p => p.PaymentMethod == paymentMethod);
        }

        if (startDate.HasValue)
        {
            query = query.Where(p => p.DueDate >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(p => p.DueDate <= endDate.Value);
        }

        if (minAmount.HasValue)
        {
            query = query.Where(p => p.Amount >= minAmount.Value);
        }

        if (maxAmount.HasValue)
        {
            query = query.Where(p => p.Amount <= maxAmount.Value);
        }

        return await query
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(p => p.Tenant)
            .OrderByDescending(p => p.DueDate)
            .ToListAsync();
    }

    // GET: api/Payments/overdue
    [HttpGet("overdue")]
    public async Task<ActionResult<IEnumerable<Payment>>> GetOverduePayments()
    {
        var overduePayments = await _context.Payments
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(p => p.Tenant)
            .Where(p => p.Status == "overdue" || 
                       (p.Status == "pending" && p.DueDate < DateTime.UtcNow.AddDays(-7)))
            .OrderBy(p => p.DueDate)
            .ToListAsync();

        return overduePayments;
    }

    // GET: api/Payments/monthly/{year}/{month}
    [HttpGet("monthly/{year}/{month}")]
    public async Task<ActionResult<object>> GetMonthlyPayments(int year, int month)
    {
        var payments = await _context.Payments
            .Include(p => p.Lease)
                .ThenInclude(l => l.Unit)
                    .ThenInclude(u => u.Property)
            .Include(p => p.Tenant)
            .Where(p => p.DueDate.Year == year && p.DueDate.Month == month)
            .OrderByDescending(p => p.DueDate)
            .ToListAsync();

        var summary = new
        {
            Year = year,
            Month = month,
            TotalPayments = payments.Count,
            TotalAmount = payments.Sum(p => p.Amount),
            StatusBreakdown = payments.GroupBy(p => p.Status)
                .Select(g => new
                {
                    Status = g.Key,
                    Count = g.Count(),
                    Amount = g.Sum(p => p.Amount)
                }).ToList(),
            PaymentMethodBreakdown = payments.GroupBy(p => p.PaymentMethod)
                .Select(g => new
                {
                    Method = g.Key,
                    Count = g.Count(),
                    Amount = g.Sum(p => p.Amount)
                }).ToList()
        };

        return new { Payments = payments, Summary = summary };
    }

    // POST: api/Payments/5/mark-completed
    [HttpPost("{id}/mark-completed")]
    public async Task<IActionResult> MarkPaymentCompleted(int id)
    {
        var payment = await _context.Payments.FindAsync(id);
        if (payment == null)
        {
            return NotFound();
        }

        payment.Status = "completed";
        payment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    private bool PaymentExists(int id)
    {
        return _context.Payments.Any(e => e.Id == id);
    }
}
