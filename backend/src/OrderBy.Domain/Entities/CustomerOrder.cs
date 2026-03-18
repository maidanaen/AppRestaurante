using OrderBy.Domain.Common;
using OrderBy.Domain.Enums;

namespace OrderBy.Domain.Entities;

public class CustomerOrder : BaseEntity
{
    public Guid UserId { get; set; }
    public DateTime OrderDate { get; set; }
    public List<OrderItem> Items { get; set; } = new();
    public OrderStatus Status { get; set; }
    
    // Delivery
    public DeliveryType DeliveryType { get; set; }
    public Guid? DeliveryAddressId { get; set; }
    public decimal? DeliveryFee { get; set; }
    
    // Payment
    public PaymentMethod PaymentMethod { get; set; }
    public PaymentStatus PaymentStatus { get; set; }
    public Guid? PaymentId { get; set; }
    public DateTime? PaidAt { get; set; }
}

public class OrderItem
{
    public Guid Id { get; set; }
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal Subtotal => Quantity * Price;
}

public enum OrderStatus
{
    Created,
    Started,
    Paid,
    Completed,
    Cancelled
}
