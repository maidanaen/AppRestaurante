using OrderBy.Domain.Enums;

namespace OrderBy.Application.Interfaces;

public interface IPaymentGateway
{
    Task<PaymentResult> CreatePayment(decimal amount, string description, Guid orderId);
    Task<PaymentStatus> GetPaymentStatus(string paymentId);
    bool ValidateWebhookSignature(string payload, string signature);
}

public class PaymentResult
{
    public bool Success { get; set; }
    public string? PaymentId { get; set; }
    public string? PaymentUrl { get; set; }
    public string? ErrorMessage { get; set; }
}
