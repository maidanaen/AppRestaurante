using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Common.Tenant;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;
using OrderBy.WebApi.Middleware;
using Xunit;

namespace OrderBy.Tests.Multitenancy;

public class TenantMiddlewareTests
{
    [Fact]
    public async Task InvokeAsync_SetsTenantFromRestaurantSlugHeader()
    {
        TenantContext.Clear();
        var tenantId = Guid.NewGuid();

        await using var dbContext = CreateDbContext();
        dbContext.Tenants.Add(new Tenant
        {
            Id = tenantId,
            Name = "La Estancia del Asado",
            Subdomain = "la-estancia"
        });
        await dbContext.SaveChangesAsync();

        var httpContext = new DefaultHttpContext();
        httpContext.Request.Headers["X-Restaurant-Slug"] = "la-estancia";

        Guid? tenantInsidePipeline = null;
        var middleware = new TenantMiddleware(_ =>
        {
            tenantInsidePipeline = TenantContext.CurrentTenantId;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(httpContext, dbContext);

        Assert.Equal(tenantId, tenantInsidePipeline);
        Assert.Null(TenantContext.CurrentTenantId);
    }

    [Fact]
    public async Task InvokeAsync_PrioritizesTenantFromClaim()
    {
        TenantContext.Clear();
        var claimTenantId = Guid.NewGuid();

        await using var dbContext = CreateDbContext();
        dbContext.Tenants.Add(new Tenant
        {
            Id = Guid.NewGuid(),
            Name = "Other",
            Subdomain = "other"
        });
        await dbContext.SaveChangesAsync();

        var httpContext = new DefaultHttpContext();
        httpContext.Request.Headers["X-Restaurant-Slug"] = "other";
        httpContext.User = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim("tenantId", claimTenantId.ToString())
        ], "Bearer"));

        Guid? tenantInsidePipeline = null;
        var middleware = new TenantMiddleware(_ =>
        {
            tenantInsidePipeline = TenantContext.CurrentTenantId;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(httpContext, dbContext);

        Assert.Equal(claimTenantId, tenantInsidePipeline);
        Assert.Null(TenantContext.CurrentTenantId);
    }

    private static ApplicationDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new ApplicationDbContext(options);
    }
}
