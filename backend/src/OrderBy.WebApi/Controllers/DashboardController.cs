using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get Super Admin dashboard stats
    /// </summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats(CancellationToken ct)
    {
        var totalTenants = await _context.Tenants.CountAsync(ct);
        var activeTenants = await _context.Tenants.CountAsync(t => t.IsActive, ct);
        
        var totalRestaurants = await _context.Restaurants.CountAsync(ct);
        var activeRestaurants = await _context.Restaurants.CountAsync(ct); // Could add IsActive field
        
        var totalUsers = await _context.Users.CountAsync(ct);
        var totalOrders = await _context.CustomerOrders.CountAsync(ct);
        
        // Calculate total revenue (from orders)
        var totalRevenue = await _context.CustomerOrders
            .Where(o => o.PaymentStatus == OrderBy.Domain.Enums.PaymentStatus.Completed)
            .SumAsync(o => o.Items.Sum(i => i.Price * i.Quantity), ct);

        return Ok(new
        {
            totalTenants,
            activeTenants,
            totalRestaurants,
            activeRestaurants,
            totalUsers,
            totalOrders,
            totalRevenue
        });
    }

    /// <summary>
    /// Get recent restaurants for dashboard
    /// </summary>
    [HttpGet("recent-restaurants")]
    public async Task<IActionResult> GetRecentRestaurants(CancellationToken ct)
    {
        var restaurants = await _context.Restaurants
            .OrderByDescending(r => r.CreatedAt)
            .Take(5)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.Address,
                r.TenantId,
                r.CreatedAt
            })
            .ToListAsync(ct);

        return Ok(restaurants);
    }

    /// <summary>
    /// Get recent orders
    /// </summary>
    [HttpGet("recent-orders")]
    public async Task<IActionResult> GetRecentOrders(CancellationToken ct)
    {
        var orders = await _context.CustomerOrders
            .OrderByDescending(o => o.OrderDate)
            .Take(10)
            .Select(o => new
            {
                o.Id,
                o.OrderDate,
                o.Status,
                o.PaymentStatus,
                Total = o.Items.Sum(i => i.Price * i.Quantity)
            })
            .ToListAsync(ct);

        return Ok(orders);
    }

    /// <summary>
    /// Get branch/restaurant dashboard stats
    /// </summary>
    [HttpGet("branch/{restaurantId:guid}")]
    public async Task<IActionResult> GetBranchStats(Guid restaurantId, CancellationToken ct)
    {
        var tenantId = await ResolveTenantIdFromBranchId(restaurantId, ct);
        if (!tenantId.HasValue)
            return NotFound(new { message = "Branch not found" });

        var today = DateTime.UtcNow.Date;
        var tomorrow = today.AddDays(1);

        // In this module, branch id may come as tenant id or restaurant id.
        // Orders currently map to tenant scope, so we aggregate by tenant.
        var todayOrders = await _context.CustomerOrders
            .Include(o => o.Items)
            .Where(o => o.TenantId == tenantId.Value && o.OrderDate >= today && o.OrderDate < tomorrow)
            .ToListAsync(ct);

        var orderCount = todayOrders.Count;
        var revenue = todayOrders
            .Where(o => o.PaymentStatus == OrderBy.Domain.Enums.PaymentStatus.Completed)
            .Sum(o => o.Items.Sum(i => i.Price * i.Quantity));

        var allOrders = await _context.CustomerOrders
            .Include(o => o.Items)
            .Where(o => o.TenantId == tenantId.Value)
            .ToListAsync(ct);
        
        return Ok(new
        {
            todayOrders = orderCount,
            todayRevenue = revenue,
            totalOrders = allOrders.Count,
            totalRevenue = allOrders
                .Where(o => o.PaymentStatus == OrderBy.Domain.Enums.PaymentStatus.Completed)
                .Sum(o => o.Items.Sum(i => i.Price * i.Quantity)),
            pendingOrders = todayOrders.Count(o => o.Status == OrderBy.Domain.Entities.OrderStatus.Created || o.Status == OrderBy.Domain.Entities.OrderStatus.Started),
            completedOrders = todayOrders.Count(o => o.Status == OrderBy.Domain.Entities.OrderStatus.Completed)
        });
    }

    /// <summary>
    /// Get recent orders for a branch/restaurant
    /// </summary>
    [HttpGet("branch/{restaurantId:guid}/orders")]
    public async Task<IActionResult> GetBranchOrders(Guid restaurantId, CancellationToken ct)
    {
        var tenantId = await ResolveTenantIdFromBranchId(restaurantId, ct);
        if (!tenantId.HasValue)
            return NotFound(new { message = "Branch not found" });

        var orders = await _context.CustomerOrders
            .Where(o => o.TenantId == tenantId.Value)
            .OrderByDescending(o => o.OrderDate)
            .Take(20)
            .Select(o => new
            {
                id = o.Id,
                orderId = "ORD-" + o.Id.ToString().Substring(0, 8),
                orderDate = o.OrderDate,
                status = o.Status.ToString(),
                paymentStatus = o.PaymentStatus.ToString(),
                total = o.Items.Sum(i => i.Price * i.Quantity) + (o.DeliveryFee ?? 0),
                itemCount = o.Items.Sum(i => (int)i.Quantity),
                items = o.Items.Select(i => new
                {
                    productName = i.ProductName,
                    quantity = i.Quantity,
                    price = i.Price
                }).ToList()
            })
            .ToListAsync(ct);

        return Ok(orders);
    }

    /// <summary>
    /// Get popular products for a branch/restaurant
    /// </summary>
    [HttpGet("branch/{restaurantId:guid}/popular-products")]
    public async Task<IActionResult> GetPopularProducts(Guid restaurantId, CancellationToken ct)
    {
        var tenantId = await ResolveTenantIdFromBranchId(restaurantId, ct);
        if (!tenantId.HasValue)
            return NotFound(new { message = "Branch not found" });

        var allOrders = await _context.CustomerOrders
            .Include(o => o.Items)
            .Where(o => o.TenantId == tenantId.Value)
            .ToListAsync(ct);

        var popularProducts = allOrders
            .SelectMany(o => o.Items)
            .GroupBy(i => i.ProductName)
            .Select(g => new
            {
                name = g.Key,
                orderCount = g.Sum(i => (int)i.Quantity),
                revenue = g.Sum(i => i.Price * i.Quantity)
            })
            .OrderByDescending(p => p.orderCount)
            .Take(5)
            .ToList();

        return Ok(popularProducts);
    }

    private async Task<Guid?> ResolveTenantIdFromBranchId(Guid branchId, CancellationToken ct)
    {
        var tenantExists = await _context.Tenants
            .AsNoTracking()
            .AnyAsync(t => t.Id == branchId, ct);
        if (tenantExists)
            return branchId;

        var tenantIdFromRestaurant = await _context.Restaurants
            .AsNoTracking()
            .Where(r => r.Id == branchId)
            .Select(r => (Guid?)r.TenantId)
            .FirstOrDefaultAsync(ct);

        return tenantIdFromRestaurant;
    }
}
