using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using OrderBy.Application.Interfaces;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Infrastructure.Persistence.Repositories;
using OrderBy.WebApi.Controllers;
using OrderBy.WebApi.Middleware;
using Xunit;

namespace OrderBy.Tests.Integration;

public class OrdersAuthTenantIntegrationTests
{
    private const string TestAuthScheme = "TestAuth";

    [Fact]
    public async Task CreateOrder_IsScopedByUserAndTenantClaims()
    {
        using var app = await BuildTestAppAsync();
        var client = app.GetTestClient();
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();

        var request = CreateAuthenticatedRequest(HttpMethod.Post, "/api/orders", userId, tenantId, new
        {
            items = new[]
            {
                new { productId = Guid.NewGuid().ToString(), productName = "Pizza", quantity = 2, price = 1500m }
            },
            deliveryType = 1,
            paymentMethod = "cash"
        });

        var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        var created = await response.Content.ReadFromJsonAsync<OrderCreateResponse>();
        Assert.NotNull(created);

        var myOrdersRequest = CreateAuthenticatedRequest(HttpMethod.Get, "/api/orders/me", userId, tenantId);
        var myOrdersResponse = await client.SendAsync(myOrdersRequest);
        myOrdersResponse.EnsureSuccessStatusCode();
        var myOrders = await myOrdersResponse.Content.ReadFromJsonAsync<List<OrderHistoryResponse>>();
        Assert.NotNull(myOrders);
        Assert.Contains(myOrders!, o => o.OrderId == created!.OrderId);

        var otherTenantRequest = CreateAuthenticatedRequest(HttpMethod.Get, "/api/orders/me", userId, Guid.NewGuid());
        var otherTenantResponse = await client.SendAsync(otherTenantRequest);
        otherTenantResponse.EnsureSuccessStatusCode();
        var otherTenantOrders = await otherTenantResponse.Content.ReadFromJsonAsync<List<OrderHistoryResponse>>();
        Assert.NotNull(otherTenantOrders);
        Assert.DoesNotContain(otherTenantOrders!, o => o.OrderId == created!.OrderId);
    }

    [Fact]
    public async Task GetOrder_ReturnsNotFound_ForDifferentAuthenticatedUser()
    {
        using var app = await BuildTestAppAsync();
        var client = app.GetTestClient();
        var tenantId = Guid.NewGuid();
        var ownerUser = Guid.NewGuid();

        var createRequest = CreateAuthenticatedRequest(HttpMethod.Post, "/api/orders", ownerUser, tenantId, new
        {
            items = new[]
            {
                new { productId = Guid.NewGuid().ToString(), productName = "Milanesa", quantity = 1, price = 2000m }
            },
            deliveryType = 0,
            paymentMethod = "transfer"
        });

        var createResponse = await client.SendAsync(createRequest);
        createResponse.EnsureSuccessStatusCode();

        var created = await createResponse.Content.ReadFromJsonAsync<OrderCreateResponse>();
        Assert.NotNull(created);

        var otherUserRequest = CreateAuthenticatedRequest(
            HttpMethod.Get,
            $"/api/orders/{created!.OrderId}",
            Guid.NewGuid(),
            tenantId);

        var response = await client.SendAsync(otherUserRequest);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateOrder_ReturnsUnauthorized_WithoutJwt()
    {
        using var app = await BuildTestAppAsync();
        var client = app.GetTestClient();

        var response = await client.PostAsJsonAsync("/api/orders", new
        {
            items = new[]
            {
                new { productId = Guid.NewGuid().ToString(), productName = "Empanada", quantity = 3, price = 600m }
            },
            deliveryType = 1,
            paymentMethod = "cash"
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private static HttpRequestMessage CreateAuthenticatedRequest(
        HttpMethod method,
        string uri,
        Guid userId,
        Guid tenantId,
        object? body = null)
    {
        var request = new HttpRequestMessage(method, uri);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "test-token");
        request.Headers.Add("X-Test-UserId", userId.ToString());
        request.Headers.Add("X-Test-TenantId", tenantId.ToString());

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return request;
    }

    private static async Task<WebApplication> BuildTestAppAsync()
    {
        var builder = WebApplication.CreateBuilder(new WebApplicationOptions
        {
            EnvironmentName = "Development"
        });
        builder.WebHost.UseTestServer();
        var dbRoot = new InMemoryDatabaseRoot();
        var dbName = $"orders-tests-{Guid.NewGuid()}";

        builder.Services.AddAuthentication(TestAuthScheme)
            .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthScheme, _ => { });
        builder.Services.AddAuthorization();
        builder.Services.AddControllers()
            .AddApplicationPart(typeof(OrdersController).Assembly);
        builder.Services.AddDbContext<ApplicationDbContext>(options =>
            options.UseInMemoryDatabase(dbName, dbRoot));
        builder.Services.AddScoped<ICustomerOrderRepository, CustomerOrderRepository>();

        var app = builder.Build();
        app.UseRouting();
        app.UseAuthentication();
        app.UseMiddleware<TenantMiddleware>();
        app.UseAuthorization();
        app.MapControllers();
        await app.StartAsync();

        return app;
    }

    private sealed class OrderCreateResponse
    {
        public Guid OrderId { get; set; }
    }

    private sealed class OrderHistoryResponse
    {
        public Guid OrderId { get; set; }
    }

    private sealed class TestAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
    {
        public TestAuthHandler(
            IOptionsMonitor<AuthenticationSchemeOptions> options,
            ILoggerFactory logger,
            UrlEncoder encoder)
            : base(options, logger, encoder)
        {
        }

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            if (!Request.Headers.ContainsKey("Authorization"))
            {
                return Task.FromResult(AuthenticateResult.NoResult());
            }

            var userId = Request.Headers["X-Test-UserId"].FirstOrDefault();
            var tenantId = Request.Headers["X-Test-TenantId"].FirstOrDefault();

            if (!Guid.TryParse(userId, out var parsedUserId) || !Guid.TryParse(tenantId, out var parsedTenantId))
            {
                return Task.FromResult(AuthenticateResult.Fail("Invalid test auth headers"));
            }

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, parsedUserId.ToString()),
                new("tenantId", parsedTenantId.ToString()),
                new(ClaimTypes.Role, "Client")
            };

            var identity = new ClaimsIdentity(claims, TestAuthScheme);
            var principal = new ClaimsPrincipal(identity);
            var ticket = new AuthenticationTicket(principal, TestAuthScheme);

            return Task.FromResult(AuthenticateResult.Success(ticket));
        }
    }
}
