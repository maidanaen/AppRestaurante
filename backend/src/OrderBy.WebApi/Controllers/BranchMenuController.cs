using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Domain.Entities;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/branch-menu")]
public class BranchMenuController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BranchMenuController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all categories and products for a branch
    /// </summary>
    [HttpGet("ping")]
    public IActionResult Ping()
    {
        return Ok(new { message = "Backend is working!", timestamp = DateTime.UtcNow });
    }

    /// <summary>
    /// Get all categories and products for a branch
    /// </summary>
    [HttpGet("{tenantId:guid}")]
    public async Task<IActionResult> GetMenu(Guid tenantId, CancellationToken ct)
    {
        var categories = await _context.Categories
            .Include(c => c.Products)
            .Where(c => c.TenantId == tenantId)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);

        var response = categories.Select(c => new
        {
            id = c.Id,
            name = c.Name,
            description = c.Description,
            products = c.Products.Select(p => new
            {
                id = p.Id,
                name = p.Name,
                description = p.Description,
                price = p.Price,
                imageUrl = p.ImageUrl,
                isAvailable = p.IsAvailable
            }).ToList()
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Get all products only
    /// </summary>
    [HttpGet("{tenantId:guid}/products")]
    public async Task<IActionResult> GetProducts(Guid tenantId, CancellationToken ct)
    {
        var products = await _context.Products
            .Include(p => p.Category)
            .Where(p => p.TenantId == tenantId)
            .OrderBy(p => p.Name)
            .ToListAsync(ct);

        var response = products.Select(p => new
        {
            id = p.Id,
            name = p.Name,
            description = p.Description,
            price = p.Price,
            imageUrl = p.ImageUrl,
            isAvailable = p.IsAvailable,
            categoryId = p.CategoryId,
            categoryName = p.Category?.Name
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Create a new category
    /// </summary>
    [HttpPost("{tenantId:guid}/categories")]
    public async Task<IActionResult> CreateCategory(Guid tenantId, [FromBody] CreateCategoryRequest request, CancellationToken ct)
    {
        var category = new Category
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = category.Id,
            name = category.Name,
            description = category.Description
        });
    }

    /// <summary>
    /// Create a new product
    /// </summary>
    [HttpPost("{tenantId:guid}/products")]
    public async Task<IActionResult> CreateProduct(Guid tenantId, [FromBody] CreateProductRequest request, CancellationToken ct)
    {
        var product = new Product
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            Price = request.Price,
            ImageUrl = request.ImageUrl,
            IsAvailable = true,
            CategoryId = request.CategoryId,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = product.Id,
            name = product.Name,
            description = product.Description,
            price = product.Price,
            imageUrl = product.ImageUrl,
            isAvailable = product.IsAvailable,
            categoryId = product.CategoryId
        });
    }

    /// <summary>
    /// Update a product
    /// </summary>
    [HttpPut("{tenantId:guid}/products/{productId:guid}")]
    public async Task<IActionResult> UpdateProduct(Guid tenantId, Guid productId, [FromBody] UpdateProductRequest request, CancellationToken ct)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == productId && p.TenantId == tenantId, ct);
        
        if (product == null)
            return NotFound();

        if (request.Name != null) product.Name = request.Name;
        if (request.Description != null) product.Description = request.Description;
        if (request.Price.HasValue) product.Price = request.Price.Value;
        if (request.ImageUrl != null) product.ImageUrl = request.ImageUrl;
        if (request.IsAvailable.HasValue) product.IsAvailable = request.IsAvailable.Value;
        
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = product.Id,
            name = product.Name,
            description = product.Description,
            price = product.Price,
            imageUrl = product.ImageUrl,
            isAvailable = product.IsAvailable
        });
    }

    /// <summary>
    /// Delete a product
    /// </summary>
    [HttpDelete("{tenantId:guid}/products/{productId:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid tenantId, Guid productId, CancellationToken ct)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == productId && p.TenantId == tenantId, ct);
        
        if (product == null)
            return NotFound();

        _context.Products.Remove(product);
        await _context.SaveChangesAsync(ct);

        return Ok(new { message = "Product deleted" });
    }

    /// <summary>
    /// Delete a category
    /// </summary>
    [HttpDelete("{tenantId:guid}/categories/{categoryId:guid}")]
    public async Task<IActionResult> DeleteCategory(Guid tenantId, Guid categoryId, CancellationToken ct)
    {
        var category = await _context.Categories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == categoryId && c.TenantId == tenantId, ct);
        
        if (category == null)
            return NotFound();

        // Also delete all products in this category
        _context.Products.RemoveRange(category.Products);
        _context.Categories.Remove(category);
        await _context.SaveChangesAsync(ct);

        return Ok(new { message = "Category deleted" });
    }
}

public class CreateCategoryRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class CreateProductRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public Guid CategoryId { get; set; }
}

public class UpdateProductRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public decimal? Price { get; set; }
    public string? ImageUrl { get; set; }
    public bool? IsAvailable { get; set; }
}
