using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MenuController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get public menu for a restaurant by tenant ID or name/slug
    /// </summary>
    [HttpGet("{restaurant}")]
    [AllowAnonymous]
    public async Task<ActionResult<RestaurantMenuResponse>> GetMenu(string restaurant, CancellationToken ct)
    {
        // Try to parse as GUID first, otherwise search by name
        Guid? tenantId = null;
        if (Guid.TryParse(restaurant, out var parsedGuid))
        {
            tenantId = parsedGuid;
        }

        var query = _context.Restaurants.AsQueryable();
        
        if (tenantId.HasValue)
        {
            query = query.Where(r => r.TenantId == tenantId.Value);
        }
        else
        {
            // Search by name (slug) - case insensitive
            query = query.Where(r => r.Name.ToLower() == restaurant.ToLower());
        }

        var restaurantEntity = await query.FirstOrDefaultAsync(ct);

        if (restaurantEntity == null)
            return NotFound(new { message = "Restaurant not found" });

        var actualTenantId = restaurantEntity.TenantId;

        var categories = await _context.Categories
            .Where(c => c.TenantId == actualTenantId)
            .OrderBy(c => c.Name)
            .Select(c => new CategoryResponse
            {
                Id = c.Id,
                Name = c.Name,
                Icon = c.Description
            })
            .ToListAsync(ct);

        var products = await _context.Products
            .Where(p => p.TenantId == actualTenantId && p.IsAvailable)
            .Select(p => new ProductResponse
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                ImageUrl = p.ImageUrl,
                CategoryId = p.CategoryId,
                IsPopular = false
            })
            .ToListAsync(ct);

        return Ok(new RestaurantMenuResponse
        {
            RestaurantId = actualTenantId,
            RestaurantName = restaurantEntity.Name,
            Categories = categories,
            Products = products
        });
    }
}

public class RestaurantMenuResponse
{
    public Guid RestaurantId { get; set; }
    public string RestaurantName { get; set; } = string.Empty;
    public List<CategoryResponse> Categories { get; set; } = new();
    public List<ProductResponse> Products { get; set; } = new();
}

public class CategoryResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Icon { get; set; }
}

public class ProductResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public Guid CategoryId { get; set; }
    public bool IsPopular { get; set; }
}
