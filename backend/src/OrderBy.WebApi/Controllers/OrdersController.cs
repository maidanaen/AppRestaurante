using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enums;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly ICustomerOrderRepository _orderRepository;

    public OrdersController(ICustomerOrderRepository orderRepository)
    {
        _orderRepository = orderRepository;
    }

    [HttpPost]
    public async Task<ActionResult<OrderResponse>> Create([FromBody] CreateOrderRequest request, CancellationToken ct)
    {
        var clientId = GetClientId();
        
        // Calculate total
        var items = request.Items.Select(i => new OrderItem
        {
            ProductId = Guid.Parse(i.ProductId),
            ProductName = i.ProductName,
            Quantity = i.Quantity,
            Price = i.Price
        }).ToList();

        var deliveryFee = request.DeliveryType == DeliveryType.Delivery ? 500m : 0m;
        var subtotal = items.Sum(i => i.Subtotal);
        var total = subtotal + deliveryFee;

        // Create order with payment
        var paymentMethod = request.PaymentMethod switch
        {
            "transfer" => PaymentMethod.Transfer,
            _ => PaymentMethod.Cash
        };

        Guid? deliveryAddressId = null;
        if (!string.IsNullOrEmpty(request.DeliveryAddressId) && Guid.TryParse(request.DeliveryAddressId, out var addrId))
        {
            deliveryAddressId = addrId;
        }

        var order = new CustomerOrder
        {
            UserId = clientId,
            OrderDate = DateTime.UtcNow,
            Items = items,
            DeliveryType = request.DeliveryType,
            DeliveryAddressId = deliveryAddressId,
            DeliveryFee = deliveryFee,
            Status = OrderStatus.Paid, // Already paid - cash or transfer verification
            PaymentStatus = PaymentStatus.Completed,
            PaymentMethod = paymentMethod,
            PaidAt = DateTime.UtcNow
        };

        await _orderRepository.AddAsync(order, ct);

        return Ok(new OrderResponse
        {
            OrderId = order.Id,
            Status = order.Status.ToString(),
            PaymentMethod = order.PaymentMethod.ToString(),
            Total = total,
            Items = items.Select(i => new OrderItemResponse
            {
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                Price = i.Price,
                Subtotal = i.Subtotal
            }).ToList()
        });
    }

    [HttpGet("me")]
    public async Task<ActionResult<List<OrderHistoryResponse>>> GetMyOrders(CancellationToken ct)
    {
        var clientId = GetClientId();
        var orders = await _orderRepository.GetByClientIdAsync(clientId, ct);
        
        var response = orders.Select(o => new OrderHistoryResponse
        {
            OrderId = o.Id,
            OrderDate = o.OrderDate,
            Status = o.Status.ToString(),
            Total = o.Items.Sum(i => i.Subtotal) + (o.DeliveryFee ?? 0),
            ItemCount = o.Items.Sum(i => (int)i.Quantity),
            PaymentMethod = o.PaymentMethod.ToString(),
            DeliveryType = o.DeliveryType.ToString()
        }).ToList();

        return Ok(response);
    }

    [HttpGet("{orderId:guid}")]
    public async Task<ActionResult<OrderResponse>> GetOrder(Guid orderId, CancellationToken ct)
    {
        var clientId = GetClientId();
        var order = await _orderRepository.GetByIdAsync(orderId, ct);

        if (order == null || order.UserId != clientId)
        {
            return NotFound();
        }

        return Ok(new OrderResponse
        {
            OrderId = order.Id,
            Status = order.Status.ToString(),
            PaymentMethod = order.PaymentMethod.ToString(),
            Total = order.Items.Sum(i => i.Subtotal) + (order.DeliveryFee ?? 0),
            Items = order.Items.Select(i => new OrderItemResponse
            {
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                Price = i.Price,
                Subtotal = i.Subtotal
            }).ToList()
        });
    }

    private Guid GetClientId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var clientId))
        {
            throw new UnauthorizedAccessException("Token inválido");
        }
        return clientId;
    }
}

public class CreateOrderRequest
{
    public List<OrderItemRequest> Items { get; set; } = new();
    public DeliveryType DeliveryType { get; set; }
    public string? DeliveryAddressId { get; set; }
    public string PaymentMethod { get; set; } = "cash"; // cash or transfer
}

public class OrderItemRequest
{
    public string ProductId { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
}

public class OrderResponse
{
    public Guid OrderId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public decimal Total { get; set; }
    public List<OrderItemResponse>? Items { get; set; }
}

public class OrderItemResponse
{
    public string ProductName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal Subtotal { get; set; }
}

public class OrderHistoryResponse
{
    public Guid OrderId { get; set; }
    public DateTime OrderDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal Total { get; set; }
    public int ItemCount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string DeliveryType { get; set; } = string.Empty;
}
