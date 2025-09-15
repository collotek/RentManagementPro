using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeasesController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public LeasesController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Leases
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Lease>>> GetLeases()
    {
        return await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Include(l => l.Payments)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();
    }

    // GET: api/Leases/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Lease>> GetLease(int id)
    {
        var lease = await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Include(l => l.Payments)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (lease == null)
        {
            return NotFound();
        }

        return lease;
    }

    // GET: api/Leases/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetLeasesSummary()
    {
        var summary = await _context.Leases
            .GroupBy(l => l.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalRent = g.Sum(l => l.MonthlyRent)
            })
            .ToListAsync();

        var totalLeases = await _context.Leases.CountAsync();
        var activeLeases = await _context.Leases.CountAsync(l => l.Status == "active");
        var expiredLeases = await _context.Leases.CountAsync(l => l.Status == "expired");
        var terminatedLeases = await _context.Leases.CountAsync(l => l.Status == "terminated");

        return new
        {
            TotalLeases = totalLeases,
            ActiveLeases = activeLeases,
            ExpiredLeases = expiredLeases,
            TerminatedLeases = terminatedLeases,
            StatusBreakdown = summary
        };
    }

    // GET: api/Leases/active
    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<Lease>>> GetActiveLeases()
    {
        return await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active")
            .OrderBy(l => l.EndDate)
            .ToListAsync();
    }

    // GET: api/Leases/expiring-soon
    [HttpGet("expiring-soon")]
    public async Task<ActionResult<IEnumerable<Lease>>> GetExpiringLeases()
    {
        var thirtyDaysFromNow = DateTime.UtcNow.AddDays(30);
        return await _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .Where(l => l.Status == "active" && l.EndDate <= thirtyDaysFromNow)
            .OrderBy(l => l.EndDate)
            .ToListAsync();
    }

    // POST: api/Leases
    [HttpPost]
    public async Task<ActionResult<Lease>> CreateLease(Lease lease)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Validate tenant exists
        var tenant = await _context.Tenants.FindAsync(lease.TenantId);
        if (tenant == null)
        {
            return BadRequest("Invalid tenant ID.");
        }

        // Validate unit exists
        var unit = await _context.Units.FindAsync(lease.UnitId);
        if (unit == null)
        {
            return BadRequest("Invalid unit ID.");
        }

        // Check if unit is available
        if (unit.Status != "vacant")
        {
            return BadRequest("Unit is not available for lease.");
        }

        // Check if tenant already has an active lease
        var existingActiveLease = await _context.Leases
            .FirstOrDefaultAsync(l => l.TenantId == lease.TenantId && l.Status == "active");
        if (existingActiveLease != null)
        {
            return BadRequest("Tenant already has an active lease.");
        }

        lease.CreatedAt = DateTime.UtcNow;
        lease.Status = lease.Status ?? "active";
        _context.Leases.Add(lease);

        // Update unit status to occupied
        unit.Status = "occupied";
        unit.UpdatedAt = DateTime.UtcNow;

        // Update property occupied units count
        var property = await _context.Properties.FindAsync(unit.PropertyId);
        if (property != null)
        {
            property.OccupiedUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id && u.Status == "occupied");
        }

        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetLease), new { id = lease.Id }, lease);
    }

    // PUT: api/Leases/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateLease(int id, Lease lease)
    {
        if (id != lease.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingLease = await _context.Leases.FindAsync(id);
        if (existingLease == null)
        {
            return NotFound();
        }

        // Validate tenant exists
        var tenant = await _context.Tenants.FindAsync(lease.TenantId);
        if (tenant == null)
        {
            return BadRequest("Invalid tenant ID.");
        }

        // Validate unit exists
        var unit = await _context.Units.FindAsync(lease.UnitId);
        if (unit == null)
        {
            return BadRequest("Invalid unit ID.");
        }

        // Check if unit is available (if changing units)
        if (existingLease.UnitId != lease.UnitId && unit.Status != "vacant")
        {
            return BadRequest("New unit is not available for lease.");
        }

        // Update lease properties
        existingLease.TenantId = lease.TenantId;
        existingLease.UnitId = lease.UnitId;
        existingLease.StartDate = lease.StartDate;
        existingLease.EndDate = lease.EndDate;
        existingLease.MonthlyRent = lease.MonthlyRent;
        existingLease.SecurityDeposit = lease.SecurityDeposit;
        existingLease.Status = lease.Status;
        // Note: Notes property removed from Lease model
        existingLease.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();

            // Update unit statuses if unit changed
            if (existingLease.UnitId != lease.UnitId)
            {
                // Set old unit to vacant
                var oldUnit = await _context.Units.FindAsync(existingLease.UnitId);
                if (oldUnit != null)
                {
                    oldUnit.Status = "vacant";
                    oldUnit.UpdatedAt = DateTime.UtcNow;
                }

                // Set new unit to occupied
                unit.Status = "occupied";
                unit.UpdatedAt = DateTime.UtcNow;

                // Update property occupied units count
                var property = await _context.Properties.FindAsync(unit.PropertyId);
                if (property != null)
                {
                    property.OccupiedUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id && u.Status == "occupied");
                }

                await _context.SaveChangesAsync();
            }
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!LeaseExists(id))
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

    // DELETE: api/Leases/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteLease(int id)
    {
        var lease = await _context.Leases.FindAsync(id);
        if (lease == null)
        {
            return NotFound();
        }

        // Check if lease has payments
        var hasPayments = await _context.Payments
            .AnyAsync(p => p.LeaseId == id);

        if (hasPayments)
        {
            return BadRequest("Cannot delete lease with associated payments.");
        }

        _context.Leases.Remove(lease);

        // Update unit status to vacant
        var unit = await _context.Units.FindAsync(lease.UnitId);
        if (unit != null)
        {
            unit.Status = "vacant";
            unit.UpdatedAt = DateTime.UtcNow;
        }

        // Update property occupied units count
        if (unit != null)
        {
            var property = await _context.Properties.FindAsync(unit.PropertyId);
            if (property != null)
            {
                property.OccupiedUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id && u.Status == "occupied");
            }
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // POST: api/Leases/5/terminate
    [HttpPost("{id}/terminate")]
    public async Task<IActionResult> TerminateLease(int id, [FromBody] string reason)
    {
        var lease = await _context.Leases.FindAsync(id);
        if (lease == null)
        {
            return NotFound();
        }

        if (lease.Status != "active")
        {
            return BadRequest("Only active leases can be terminated.");
        }

        lease.Status = "terminated";
        // Note: Notes property removed from Lease model, using TerminationReason instead
        lease.TerminationReason = reason;
        lease.UpdatedAt = DateTime.UtcNow;

        // Update unit status to vacant
        var unit = await _context.Units.FindAsync(lease.UnitId);
        if (unit != null)
        {
            unit.Status = "vacant";
            unit.UpdatedAt = DateTime.UtcNow;
        }

        // Update property occupied units count
        if (unit != null)
        {
            var property = await _context.Properties.FindAsync(unit.PropertyId);
            if (property != null)
            {
                property.OccupiedUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id && u.Status == "occupied");
            }
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // GET: api/Leases/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Lease>>> SearchLeases(
        [FromQuery] int? tenantId,
        [FromQuery] int? unitId,
        [FromQuery] string? status,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        var query = _context.Leases
            .Include(l => l.Tenant)
            .Include(l => l.Unit)
                .ThenInclude(u => u.Property)
            .AsQueryable();

        if (tenantId.HasValue)
        {
            query = query.Where(l => l.TenantId == tenantId.Value);
        }

        if (unitId.HasValue)
        {
            query = query.Where(l => l.UnitId == unitId.Value);
        }

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(l => l.Status == status);
        }

        if (startDate.HasValue)
        {
            query = query.Where(l => l.StartDate >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(l => l.EndDate <= endDate.Value);
        }

        return await query.OrderByDescending(l => l.CreatedAt).ToListAsync();
    }

    private bool LeaseExists(int id)
    {
        return _context.Leases.Any(e => e.Id == id);
    }
}
