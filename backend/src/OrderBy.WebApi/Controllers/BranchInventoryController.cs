using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Domain.Entities;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/branch-inventory")]
public class BranchInventoryController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BranchInventoryController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get inventory items for a branch
    /// </summary>
    [HttpGet("{tenantId:guid}")]
    public async Task<IActionResult> GetInventory(Guid tenantId, CancellationToken ct)
    {
        var items = await _context.InventoryItems
            .Where(i => i.TenantId == tenantId)
            .OrderBy(i => i.Name)
            .ToListAsync(ct);

        var response = items.Select(i => new
        {
            id = i.Id,
            name = i.Name,
            quantity = i.Quantity,
            unit = i.Unit,
            minQuantity = i.MinQuantity,
            price = i.Price,
            status = i.Quantity <= i.MinQuantity * 0.5m ? "critical" 
                    : i.Quantity <= i.MinQuantity ? "low" 
                    : "ok"
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Add inventory item
    /// </summary>
    [HttpPost("{tenantId:guid}")]
    public async Task<IActionResult> AddInventoryItem(Guid tenantId, [FromBody] AddInventoryRequest request, CancellationToken ct)
    {
        var item = new InventoryItem
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Quantity = request.Quantity,
            Unit = request.Unit,
            MinQuantity = request.MinQuantity,
            Price = request.Price,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow
        };

        _context.InventoryItems.Add(item);
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = item.Id,
            name = item.Name,
            quantity = item.Quantity,
            unit = item.Unit,
            minQuantity = item.MinQuantity,
            price = item.Price,
            status = "ok"
        });
    }

    /// <summary>
    /// Update inventory item
    /// </summary>
    [HttpPut("{tenantId:guid}/{itemId:guid}")]
    public async Task<IActionResult> UpdateInventoryItem(Guid tenantId, Guid itemId, [FromBody] UpdateInventoryRequest request, CancellationToken ct)
    {
        var item = await _context.InventoryItems
            .FirstOrDefaultAsync(i => i.Id == itemId && i.TenantId == tenantId, ct);

        if (item == null)
            return NotFound();

        if (request.Quantity.HasValue) item.Quantity = request.Quantity.Value;
        if (request.MinQuantity.HasValue) item.MinQuantity = request.MinQuantity.Value;
        if (request.Price.HasValue) item.Price = request.Price.Value;

        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = item.Id,
            name = item.Name,
            quantity = item.Quantity,
            unit = item.Unit,
            minQuantity = item.MinQuantity,
            price = item.Price,
            status = item.Quantity <= item.MinQuantity * 0.5m ? "critical" 
                    : item.Quantity <= item.MinQuantity ? "low" 
                    : "ok"
        });
    }

    /// <summary>
    /// Delete inventory item
    /// </summary>
    [HttpDelete("{tenantId:guid}/{itemId:guid}")]
    public async Task<IActionResult> DeleteInventoryItem(Guid tenantId, Guid itemId, CancellationToken ct)
    {
        var item = await _context.InventoryItems
            .FirstOrDefaultAsync(i => i.Id == itemId && i.TenantId == tenantId, ct);

        if (item == null)
            return NotFound();

        _context.InventoryItems.Remove(item);
        await _context.SaveChangesAsync(ct);

        return Ok(new { message = "Item deleted" });
    }
}

public class AddInventoryRequest
{
    public string Name { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal MinQuantity { get; set; }
    public decimal Price { get; set; }
}

public class UpdateInventoryRequest
{
    public decimal? Quantity { get; set; }
    public decimal? MinQuantity { get; set; }
    public decimal? Price { get; set; }
}
