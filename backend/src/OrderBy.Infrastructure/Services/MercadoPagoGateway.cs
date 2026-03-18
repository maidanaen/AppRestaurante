using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Enums;

namespace OrderBy.Infrastructure.Services;

public class MercadoPagoGateway : IPaymentGateway
{
    private readonly HttpClient _httpClient;
    private readonly string _accessToken;
    private readonly string _webhookSecret;

    public MercadoPagoGateway(IConfiguration configuration)
    {
        _httpClient = new HttpClient();
        _accessToken = configuration["MercadoPago:AccessToken"] ?? "";
        _webhookSecret = configuration["MercadoPago:WebhookSecret"] ?? "";
        _httpClient.BaseAddress = new Uri("https://api.mercadopago.com/");
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_accessToken}");
    }

    public async Task<PaymentResult> CreatePayment(decimal amount, string description, Guid orderId)
    {
        try
        {
            var request = new
            {
                transaction_amount = (double)amount,
                description = description,
                payment_method_id = "credit_card",
                external_reference = orderId.ToString(),
                notification_url = "https://your-domain.com/api/payments/webhook",
                additional_info = new
                {
                    items = new[]
                    {
                        new
                        {
                            title = description,
                            quantity = 1,
                            unit_price = (double)amount
                        }
                    }
                }
            };

            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            
            var response = await _httpClient.PostAsync("v1/payments", content);
            var result = await response.Content.ReadFromJsonAsync<JsonElement>();

            if (response.IsSuccessStatusCode)
            {
                return new PaymentResult
                {
                    Success = true,
                    PaymentId = result.GetProperty("id").GetInt64().ToString(),
                    PaymentUrl = result.TryGetProperty("transaction_details", out var details) 
                        && details.TryGetProperty("ticket_url", out var url) 
                        ? url.GetString() 
                        : null
                };
            }

            return new PaymentResult
            {
                Success = false,
                ErrorMessage = result.GetProperty("error").GetString()
            };
        }
        catch (Exception ex)
        {
            return new PaymentResult
            {
                Success = false,
                ErrorMessage = ex.Message
            };
        }
    }

    public async Task<PaymentStatus> GetPaymentStatus(string paymentId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"v1/payments/{paymentId}");
            var result = await response.Content.ReadFromJsonAsync<JsonElement>();

            if (response.IsSuccessStatusCode)
            {
                var status = result.GetProperty("status").GetString();
                return status switch
                {
                    "approved" => PaymentStatus.Completed,
                    "rejected" or "cancelled" => PaymentStatus.Failed,
                    "pending" => PaymentStatus.Pending,
                    _ => PaymentStatus.Pending
                };
            }

            return PaymentStatus.Failed;
        }
        catch
        {
            return PaymentStatus.Failed;
        }
    }

    public bool ValidateWebhookSignature(string payload, string signature)
    {
        // Implementar validación de firma de MercadoPago
        // Por ahora retornamos true para desarrollo
        return true;
    }
}
