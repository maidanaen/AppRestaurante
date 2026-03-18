using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enums;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/branch-settings")]
[Route("api/branchsettings")]
public class BranchSettingsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BranchSettingsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get branch/tenant settings
    /// </summary>
    [HttpGet("{tenantId:guid}")]
    public async Task<IActionResult> GetSettings(Guid tenantId, CancellationToken ct)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Restaurants)
            .Include(t => t.Owner)
            .FirstOrDefaultAsync(t => t.Id == tenantId, ct);
        
        if (tenant == null)
            return NotFound();

        var restaurant = tenant.Restaurants
            .OrderBy(r => r.CreatedAt)
            .FirstOrDefault();

        var hasDeliveryOrders = await _context.CustomerOrders
            .AnyAsync(o => o.TenantId == tenantId && o.DeliveryType == DeliveryType.Delivery, ct);

        var latestDeliveryFee = await _context.CustomerOrders
            .Where(o => o.TenantId == tenantId && o.DeliveryType == DeliveryType.Delivery && o.DeliveryFee.HasValue)
            .OrderByDescending(o => o.OrderDate)
            .Select(o => o.DeliveryFee!.Value)
            .FirstOrDefaultAsync(ct);

        var response = new
        {
            id = tenant.Id,
            name = tenant.Name,
            subdomain = tenant.Subdomain,
            isActive = tenant.IsActive,
            address = restaurant?.Address ?? string.Empty,
            phone = restaurant?.Phone ?? string.Empty,
            email = tenant.Owner?.Email ?? string.Empty,
            openingHours = new Dictionary<string, string>()
            {
            },
            delivery = new
            {
                enabled = hasDeliveryOrders,
                minOrder = 0,
                fee = latestDeliveryFee
            }
        };

        return Ok(response);
    }

    /// <summary>
    /// Update branch settings
    /// </summary>
    [HttpPut("{tenantId:guid}")]
    public async Task<IActionResult> UpdateSettings(Guid tenantId, [FromBody] UpdateSettingsRequest request, CancellationToken ct)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Restaurants)
            .Include(t => t.Owner)
            .FirstOrDefaultAsync(t => t.Id == tenantId, ct);
        
        if (tenant == null)
            return NotFound();

        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            tenant.Name = request.Name.Trim();
        }

        var restaurant = tenant.Restaurants
            .OrderBy(r => r.CreatedAt)
            .FirstOrDefault();

        if (restaurant != null)
        {
            if (request.Address != null) restaurant.Address = request.Address.Trim();
            if (request.Phone != null) restaurant.Phone = request.Phone.Trim();
        }

        if (request.Email != null)
        {
            var owner = tenant.Owner;
            if (owner == null && tenant.OwnerId.HasValue)
            {
                owner = await _context.Users.FirstOrDefaultAsync(u => u.Id == tenant.OwnerId.Value, ct);
            }

            if (owner != null)
            {
                var normalizedEmail = request.Email.Trim();
                var emailInUse = await _context.Users
                    .AnyAsync(u => u.Email == normalizedEmail && u.Id != owner.Id, ct);

                if (emailInUse)
                {
                    return Conflict(new { message = "Email is already in use" });
                }

                owner.Email = normalizedEmail;
                tenant.Owner = owner;
            }
        }
        
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = tenant.Id,
            name = tenant.Name,
            address = restaurant?.Address ?? string.Empty,
            phone = restaurant?.Phone ?? string.Empty,
            email = tenant.Owner?.Email ?? string.Empty,
            message = "Settings updated successfully"
        });
    }
}

public class UpdateSettingsRequest
{
    public string? Name { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
}
