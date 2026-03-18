using OrderBy.Domain.Common;
using OrderBy.Domain.Enums;

namespace OrderBy.Domain.Entities;

public class Payment : BaseEntity
{
    public Guid OrderId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "ARS";
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public string? GatewayPaymentId { get; set; }
    public string? GatewayResponse { get; set; }
    public string? PaymentUrl { get; set; }
    public DateTime? CompletedAt { get; set; }
    
    // Navigation property
    public CustomerOrder Order { get; set; } = null!;
}
