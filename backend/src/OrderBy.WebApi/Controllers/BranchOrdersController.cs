using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enums;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/branch-orders")]
public class BranchOrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BranchOrdersController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all orders for a branch/tenant
    /// </summary>
    [HttpGet("{tenantId:guid}")]
    public async Task<IActionResult> GetOrders(Guid tenantId, CancellationToken ct)
    {
        var orders = await _context.CustomerOrders
            .Include(o => o.Items)
            .Where(o => o.TenantId == tenantId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync(ct);

        var response = orders.Select(o => new
        {
            id = o.Id,
            orderId = "ORD-" + o.Id.ToString().Substring(0, 8).ToUpper(),
            orderDate = o.OrderDate,
            status = o.Status.ToString(),
            paymentStatus = o.PaymentStatus.ToString(),
            deliveryType = o.DeliveryType.ToString(),
            total = o.Items.Sum(i => i.Price * i.Quantity) + (o.DeliveryFee ?? 0),
            itemCount = o.Items.Sum(i => (int)i.Quantity),
            items = o.Items.Select(i => new
            {
                productName = i.ProductName,
                quantity = i.Quantity,
                price = i.Price,
                notes = (string?)null
            }).ToList()
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Get orders by status (for kitchen view)
    /// </summary>
    [HttpGet("{tenantId:guid}/status/{status}")]
    public async Task<IActionResult> GetOrdersByStatus(Guid tenantId, string status, CancellationToken ct)
    {
        var orderStatus = Enum.Parse<OrderStatus>(status, true);
        
        var orders = await _context.CustomerOrders
            .Include(o => o.Items)
            .Where(o => o.TenantId == tenantId && o.Status == orderStatus)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync(ct);

        var response = orders.Select(o => new
        {
            id = o.Id,
            orderId = "ORD-" + o.Id.ToString().Substring(0, 8).ToUpper(),
            orderDate = o.OrderDate,
            status = o.Status.ToString(),
            deliveryType = o.DeliveryType.ToString(),
            total = o.Items.Sum(i => i.Price * i.Quantity) + (o.DeliveryFee ?? 0),
            items = o.Items.Select(i => new
            {
                productName = i.ProductName,
                quantity = i.Quantity,
                price = i.Price,
                notes = (string?)null
            }).ToList()
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Update order status
    /// </summary>
    [HttpPut("{tenantId:guid}/orders/{orderId:guid}/status")]
    public async Task<IActionResult> UpdateOrderStatus(Guid tenantId, Guid orderId, [FromBody] UpdateOrderStatusRequest request, CancellationToken ct)
    {
        var order = await _context.CustomerOrders
            .FirstOrDefaultAsync(o => o.Id == orderId && o.TenantId == tenantId, ct);
        
        if (order == null)
            return NotFound();

        if (!IsValidTransition(order.Status, request.Status))
        {
            return BadRequest(new
            {
                message = $"Invalid status transition from {order.Status} to {request.Status}"
            });
        }

        order.Status = request.Status;
        await _context.SaveChangesAsync(ct);

        return Ok(new { message = "Status updated", status = order.Status.ToString() });
    }

    private static bool IsValidTransition(OrderStatus current, OrderStatus next)
    {
        if (current == next) return true;

        return current switch
        {
            OrderStatus.Created => next is OrderStatus.Started or OrderStatus.Cancelled,
            OrderStatus.Started => next is OrderStatus.Paid or OrderStatus.Completed or OrderStatus.Cancelled,
            OrderStatus.Paid => next is OrderStatus.Completed or OrderStatus.Cancelled,
            OrderStatus.Completed => false,
            OrderStatus.Cancelled => false,
            _ => false
        };
    }
}

public class UpdateOrderStatusRequest
{
    public OrderStatus Status { get; set; }
}
