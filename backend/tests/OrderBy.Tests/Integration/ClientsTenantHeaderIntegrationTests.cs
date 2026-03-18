using System.Net;
using System.Net.Http.Json;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;
using OrderBy.WebApi.Controllers;
using OrderBy.WebApi.Middleware;
using Xunit;

namespace OrderBy.Tests.Integration;

public class ClientsTenantHeaderIntegrationTests
{
    [Fact]
    public async Task Login_ReturnsOk_WhenTenantIdHeaderIsPresent()
    {
        using var app = await BuildTestAppAsync();
        var tenantId = await SeedTenantAsync(app, "la-estancia", "La Estancia del Asado");
        var client = app.GetTestClient();

        var request = new HttpRequestMessage(HttpMethod.Post, "/api/clients/login")
        {
            Content = JsonContent.Create(new { email = "client@test.com", password = "123456" })
        };
        request.Headers.Add("X-Tenant-Id", tenantId.ToString());

        var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Register_ReturnsOk_WhenTenantIdHeaderIsPresent()
    {
        using var app = await BuildTestAppAsync();
        var tenantId = await SeedTenantAsync(app, "la-estancia", "La Estancia del Asado");
        var client = app.GetTestClient();

        var request = new HttpRequestMessage(HttpMethod.Post, "/api/clients/register")
        {
            Content = JsonContent.Create(new
            {
                email = "newclient@test.com",
                password = "123456",
                name = "Nuevo Cliente",
                phone = "1112345678"
            })
        };
        request.Headers.Add("X-Tenant-Id", tenantId.ToString());

        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Login_ReturnsBadRequest_WhenTenantHeadersAreMissing()
    {
        using var app = await BuildTestAppAsync();
        var client = app.GetTestClient();

        var response = await client.PostAsJsonAsync("/api/clients/login", new
        {
            email = "client@test.com",
            password = "123456"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static async Task<WebApplication> BuildTestAppAsync()
    {
        var mediator = new Mock<IMediator>();
        mediator
            .Setup(m => m.Send(It.IsAny<IRequest<AuthResponse>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new AuthResponse(
                "token",
                "refresh",
                new ClientDto(Guid.NewGuid(), "Client", "client@test.com", null)));

        var builder = WebApplication.CreateBuilder(new WebApplicationOptions
        {
            EnvironmentName = "Development"
        });
        builder.WebHost.UseTestServer();

        builder.Services.AddControllers()
            .AddApplicationPart(typeof(ClientsController).Assembly);
        builder.Services.AddDbContext<ApplicationDbContext>(options =>
            options.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        builder.Services.AddSingleton(mediator.Object);

        var app = builder.Build();
        app.UseRouting();
        app.UseMiddleware<TenantMiddleware>();
        app.MapControllers();
        await app.StartAsync();

        return app;
    }

    private static async Task<Guid> SeedTenantAsync(WebApplication app, string subdomain, string name)
    {
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var tenant = new Tenant
        {
            Id = Guid.NewGuid(),
            Subdomain = subdomain,
            Name = name
        };

        dbContext.Tenants.Add(tenant);
        await dbContext.SaveChangesAsync();

        return tenant.Id;
    }
}
