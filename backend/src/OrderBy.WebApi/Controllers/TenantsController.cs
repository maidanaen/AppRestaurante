using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TenantsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TenantsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all tenants/restaurants
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var tenants = await _context.Tenants
            .Include(t => t.Restaurants)
            .Select(t => new
            {
                t.Id,
                t.Name,
                t.Subdomain,
                t.IsActive,
                t.CreatedAt,
                RestaurantCount = t.Restaurants.Count()
            })
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync(ct);

        return Ok(tenants);
    }

    /// <summary>
    /// Get tenant by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Restaurants)
            .FirstOrDefaultAsync(t => t.Id == id, ct);

        if (tenant == null)
            return NotFound();

        return Ok(new
        {
            tenant.Id,
            tenant.Name,
            tenant.Subdomain,
            tenant.IsActive,
            tenant.CreatedAt,
            Restaurants = tenant.Restaurants.Select(r => new
            {
                r.Id,
                r.Name,
                r.Address,
                r.Phone
            })
        });
    }

    /// <summary>
    /// Create new tenant/restaurant
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTenantRequest request, CancellationToken ct)
    {
        var tenant = new OrderBy.Domain.Entities.Tenant
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Subdomain = request.Subdomain,
            IsActive = true
        };

        _context.Tenants.Add(tenant);
        await _context.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = tenant.Id }, new
        {
            tenant.Id,
            tenant.Name,
            tenant.Subdomain,
            tenant.IsActive
        });
    }

    /// <summary>
    /// Update tenant
    /// </summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTenantRequest request, CancellationToken ct)
    {
        var tenant = await _context.Tenants.FindAsync(new object[] { id }, ct);
        if (tenant == null)
            return NotFound();

        tenant.Name = request.Name;
        tenant.Subdomain = request.Subdomain;
        tenant.IsActive = request.IsActive;

        await _context.SaveChangesAsync(ct);

        return Ok(new { tenant.Id, tenant.Name, tenant.Subdomain, tenant.IsActive });
    }

    /// <summary>
    /// Delete tenant
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var tenant = await _context.Tenants.FindAsync(new object[] { id }, ct);
        if (tenant == null)
            return NotFound();

        _context.Tenants.Remove(tenant);
        await _context.SaveChangesAsync(ct);

        return NoContent();
    }
}

public class CreateTenantRequest
{
    public string Name { get; set; } = string.Empty;
    public string Subdomain { get; set; } = string.Empty;
}

public class UpdateTenantRequest
{
    public string Name { get; set; } = string.Empty;
    public string Subdomain { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
