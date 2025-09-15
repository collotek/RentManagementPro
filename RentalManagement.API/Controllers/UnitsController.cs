using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using RentalManagement.Core.Models;
using RentalManagement.Data;

namespace RentalManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UnitsController : ControllerBase
{
    private readonly RentalManagementContext _context;

    public UnitsController(RentalManagementContext context)
    {
        _context = context;
    }

    // GET: api/Units
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Unit>>> GetUnits()
    {
        return await _context.Units
            .Include(u => u.Property)
            .Include(u => u.Leases)
            .Include(u => u.MaintenanceRequests)
            .ToListAsync();
    }

    // GET: api/Units/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Unit>> GetUnit(int id)
    {
        var unit = await _context.Units
            .Include(u => u.Property)
            .Include(u => u.Leases)
                .ThenInclude(l => l.Tenant)
            .Include(u => u.MaintenanceRequests)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (unit == null)
        {
            return NotFound();
        }

        return unit;
    }

    // GET: api/Units/summary
    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetUnitsSummary()
    {
        var summary = await _context.Units
            .GroupBy(u => u.Status)
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalRent = g.Sum(u => u.MonthlyRent)
            })
            .ToListAsync();

        var totalUnits = await _context.Units.CountAsync();
        var occupiedUnits = await _context.Units.CountAsync(u => u.Status == "occupied");
        var vacantUnits = await _context.Units.CountAsync(u => u.Status == "vacant");
        var maintenanceUnits = await _context.Units.CountAsync(u => u.Status == "maintenance");
        var occupancyRate = totalUnits > 0 ? (double)occupiedUnits / totalUnits * 100 : 0;

        return new
        {
            TotalUnits = totalUnits,
            OccupiedUnits = occupiedUnits,
            VacantUnits = vacantUnits,
            MaintenanceUnits = maintenanceUnits,
            OccupancyRate = Math.Round(occupancyRate, 2),
            StatusBreakdown = summary
        };
    }

    // GET: api/Units/by-property/5
    [HttpGet("by-property/{propertyId}")]
    public async Task<ActionResult<IEnumerable<Unit>>> GetUnitsByProperty(int propertyId)
    {
        return await _context.Units
            .Include(u => u.Leases)
                .ThenInclude(l => l.Tenant)
            .Where(u => u.PropertyId == propertyId)
            .ToListAsync();
    }

    // POST: api/Units
    [HttpPost]
    public async Task<ActionResult<Unit>> CreateUnit(Unit unit)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Validate property exists
        var property = await _context.Properties.FindAsync(unit.PropertyId);
        if (property == null)
        {
            return BadRequest("Invalid property ID.");
        }

        // Check if unit number already exists in the property
        var existingUnit = await _context.Units
            .FirstOrDefaultAsync(u => u.PropertyId == unit.PropertyId && u.UnitNumber == unit.UnitNumber);
        if (existingUnit != null)
        {
            return BadRequest("A unit with this number already exists in the property.");
        }

        unit.CreatedAt = DateTime.UtcNow;
        unit.Status = unit.Status ?? "vacant";
        _context.Units.Add(unit);
        await _context.SaveChangesAsync();

        // Update property unit count
        property.TotalUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetUnit), new { id = unit.Id }, unit);
    }

    // PUT: api/Units/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUnit(int id, Unit unit)
    {
        if (id != unit.Id)
        {
            return BadRequest();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingUnit = await _context.Units.FindAsync(id);
        if (existingUnit == null)
        {
            return NotFound();
        }

        // Check if unit number is being changed and if it conflicts with another unit in the same property
        if (existingUnit.UnitNumber != unit.UnitNumber)
        {
            var conflictingUnit = await _context.Units
                .FirstOrDefaultAsync(u => u.PropertyId == unit.PropertyId && u.UnitNumber == unit.UnitNumber && u.Id != id);
            if (conflictingUnit != null)
            {
                return BadRequest("A unit with this number already exists in the property.");
            }
        }

        existingUnit.UnitNumber = unit.UnitNumber;
        existingUnit.Status = unit.Status;
        existingUnit.MonthlyRent = unit.MonthlyRent;
        existingUnit.SecurityDeposit = unit.SecurityDeposit;
        existingUnit.SquareFootage = unit.SquareFootage;
        existingUnit.Bedrooms = unit.Bedrooms;
        existingUnit.Bathrooms = unit.Bathrooms;
        existingUnit.Description = unit.Description;
        existingUnit.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!UnitExists(id))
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

    // DELETE: api/Units/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUnit(int id)
    {
        var unit = await _context.Units.FindAsync(id);
        if (unit == null)
        {
            return NotFound();
        }

        // Check if unit has active leases
        var hasActiveLeases = await _context.Leases
            .AnyAsync(l => l.UnitId == id && l.Status == "active");

        if (hasActiveLeases)
        {
            return BadRequest("Cannot delete unit with active leases.");
        }

        _context.Units.Remove(unit);
        await _context.SaveChangesAsync();

        // Update property unit count
        var property = await _context.Properties.FindAsync(unit.PropertyId);
        if (property != null)
        {
            property.TotalUnits = await _context.Units.CountAsync(u => u.PropertyId == property.Id);
            await _context.SaveChangesAsync();
        }

        return NoContent();
    }

    // GET: api/Units/search
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<Unit>>> SearchUnits(
        [FromQuery] string? unitNumber,
        [FromQuery] string? status,
        [FromQuery] int? propertyId,
        [FromQuery] decimal? minRent,
        [FromQuery] decimal? maxRent)
    {
        var query = _context.Units
            .Include(u => u.Property)
            .AsQueryable();

        if (!string.IsNullOrEmpty(unitNumber))
        {
            query = query.Where(u => u.UnitNumber.Contains(unitNumber));
        }

        // Note: Type property removed from Unit model, filtering by type is not available

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(u => u.Status == status);
        }

        if (propertyId.HasValue)
        {
            query = query.Where(u => u.PropertyId == propertyId.Value);
        }

        if (minRent.HasValue)
        {
            query = query.Where(u => u.MonthlyRent >= minRent.Value);
        }

        if (maxRent.HasValue)
        {
            query = query.Where(u => u.MonthlyRent <= maxRent.Value);
        }

        return await query.ToListAsync();
    }

    private bool UnitExists(int id)
    {
        return _context.Units.Any(e => e.Id == id);
    }
}
