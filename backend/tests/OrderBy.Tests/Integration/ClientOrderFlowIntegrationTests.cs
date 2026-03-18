using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using OrderBy.Application;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Infrastructure.Persistence.Repositories;
using OrderBy.Infrastructure.Services;
using OrderBy.WebApi.Controllers;
using OrderBy.WebApi.Middleware;
using Xunit;

namespace OrderBy.Tests.Integration;

public class ClientOrderFlowIntegrationTests
{
    [Fact]
    public async Task RegisterLoginAndOrderFlow_WorksEndToEnd_WithRestaurantSlugHeader()
    {
        using var app = await BuildTestAppAsync();
        await SeedTenantAsync(app, "la-estancia", "La Estancia del Asado");
        var client = app.GetTestClient();

        var registerRequest = new HttpRequestMessage(HttpMethod.Post, "/api/clients/register")
        {
            Content = JsonContent.Create(new
            {
                email = "flow@test.com",
                password = "Pass12345!",
                name = "Flow Client",
                phone = "1123456789"
            })
        };
        registerRequest.Headers.Add("X-Restaurant-Slug", "la-estancia");

        var registerResponse = await client.SendAsync(registerRequest);
        registerResponse.EnsureSuccessStatusCode();
        var registerPayload = await registerResponse.Content.ReadFromJsonAsync<AuthPayload>();
        Assert.NotNull(registerPayload);
        Assert.False(string.IsNullOrWhiteSpace(registerPayload!.AccessToken));

        var loginRequest = new HttpRequestMessage(HttpMethod.Post, "/api/clients/login")
        {
            Content = JsonContent.Create(new
            {
                email = "flow@test.com",
                password = "Pass12345!"
            })
        };
        loginRequest.Headers.Add("X-Restaurant-Slug", "la-estancia");

        var loginResponse = await client.SendAsync(loginRequest);
        loginResponse.EnsureSuccessStatusCode();
        var loginPayload = await loginResponse.Content.ReadFromJsonAsync<AuthPayload>();
        Assert.NotNull(loginPayload);
        Assert.False(string.IsNullOrWhiteSpace(loginPayload!.AccessToken));

        var createOrderRequest = new HttpRequestMessage(HttpMethod.Post, "/api/orders")
        {
            Content = JsonContent.Create(new
            {
                items = new[]
                {
                    new { productId = Guid.NewGuid().ToString(), productName = "Pizza Muzzarella", quantity = 2, price = 5000m }
                },
                deliveryType = 1,
                paymentMethod = "cash"
            })
        };
        createOrderRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", loginPayload.AccessToken);
        createOrderRequest.Headers.Add("X-Restaurant-Slug", "la-estancia");

        var createOrderResponse = await client.SendAsync(createOrderRequest);
        createOrderResponse.EnsureSuccessStatusCode();
        var createdOrder = await createOrderResponse.Content.ReadFromJsonAsync<OrderResponsePayload>();
        Assert.NotNull(createdOrder);

        var getOrdersRequest = new HttpRequestMessage(HttpMethod.Get, "/api/orders/me");
        getOrdersRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", loginPayload.AccessToken);
        getOrdersRequest.Headers.Add("X-Restaurant-Slug", "la-estancia");

        var myOrdersResponse = await client.SendAsync(getOrdersRequest);
        myOrdersResponse.EnsureSuccessStatusCode();
        var myOrders = await myOrdersResponse.Content.ReadFromJsonAsync<List<OrderHistoryPayload>>();

        Assert.NotNull(myOrders);
        Assert.Contains(myOrders!, o => o.OrderId == createdOrder!.OrderId);
    }

    private static async Task<WebApplication> BuildTestAppAsync()
    {
        var builder = WebApplication.CreateBuilder(new WebApplicationOptions
        {
            EnvironmentName = "Production"
        });
        builder.WebHost.UseTestServer();
        builder.WebHost.UseDefaultServiceProvider(options =>
        {
            options.ValidateOnBuild = false;
            options.ValidateScopes = false;
        });

        var dbRoot = new InMemoryDatabaseRoot();
        var dbName = $"client-order-flow-{Guid.NewGuid()}";
        builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Jwt:Key"] = "ThisIsATestJwtKeyThatHasAtLeast32Chars!",
            ["Jwt:Issuer"] = "OrderByTest",
            ["Jwt:Audience"] = "OrderByTestApi",
            ["Jwt:ExpiryMinutes"] = "60"
        });

        builder.Services.AddApplication();
        builder.Services.AddControllers()
            .AddApplicationPart(typeof(ClientsController).Assembly)
            .AddApplicationPart(typeof(OrdersController).Assembly);

        builder.Services.AddDbContext<ApplicationDbContext>(options =>
            options.UseInMemoryDatabase(dbName, dbRoot));

        builder.Services.AddScoped<IClientRepository, ClientRepository>();
        builder.Services.AddScoped<ICustomerOrderRepository, CustomerOrderRepository>();
        builder.Services.AddScoped<ITokenService, TokenService>();

        var jwtKey = builder.Configuration["Jwt:Key"]!;
        var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
        var jwtAudience = builder.Configuration["Jwt:Audience"]!;

        builder.Services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        }).AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtIssuer,
                ValidAudience = jwtAudience,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
            };
        });
        builder.Services.AddAuthorization();

        var app = builder.Build();
        app.UseRouting();
        app.UseAuthentication();
        app.UseMiddleware<TenantMiddleware>();
        app.UseAuthorization();
        app.MapControllers();
        await app.StartAsync();

        return app;
    }

    private static async Task SeedTenantAsync(WebApplication app, string subdomain, string name)
    {
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        dbContext.Tenants.Add(new Tenant
        {
            Id = Guid.NewGuid(),
            Subdomain = subdomain,
            Name = name
        });
        await dbContext.SaveChangesAsync();
    }

    private sealed class AuthPayload
    {
        public string AccessToken { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
    }

    private sealed class OrderResponsePayload
    {
        public Guid OrderId { get; set; }
    }

    private sealed class OrderHistoryPayload
    {
        public Guid OrderId { get; set; }
    }
}
