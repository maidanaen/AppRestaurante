using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Common.Tenant;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Middleware;

public class TenantMiddleware
{
    private readonly RequestDelegate _next;
    private const string TenantIdHeader = "X-Tenant-Id";
    private const string RestaurantSlugHeader = "X-Restaurant-Slug";

    public TenantMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ApplicationDbContext dbContext)
    {
        var tenantId = await ResolveTenantIdAsync(context, dbContext);
        if (tenantId.HasValue)
        {
            TenantContext.SetTenant(tenantId.Value);
        }

        try
        {
            await _next(context);
        }
        finally
        {
            TenantContext.Clear();
        }
    }

    private static async Task<Guid?> ResolveTenantIdAsync(HttpContext context, ApplicationDbContext dbContext)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantIdClaim = context.User.FindFirst("tenantId")?.Value;
            if (Guid.TryParse(tenantIdClaim, out var claimTenantId))
            {
                return claimTenantId;
            }
        }

        var tenantIdFromHeader = context.Request.Headers[TenantIdHeader].FirstOrDefault();
        if (Guid.TryParse(tenantIdFromHeader, out var headerTenantId))
        {
            return headerTenantId;
        }

        var restaurantSlug = context.Request.Headers[RestaurantSlugHeader].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(restaurantSlug))
        {
            return null;
        }

        var normalizedSlug = restaurantSlug.Trim().ToLowerInvariant();

        var tenantId = await dbContext.Tenants
            .AsNoTracking()
            .Where(t => t.Subdomain.ToLower() == normalizedSlug || t.Name.ToLower() == normalizedSlug)
            .Select(t => (Guid?)t.Id)
            .FirstOrDefaultAsync();

        if (tenantId.HasValue)
        {
            return tenantId.Value;
        }

        var tenantIdFromRestaurant = await dbContext.Restaurants
            .AsNoTracking()
            .Where(r => r.Name.ToLower().Replace(" ", "-") == normalizedSlug || r.Name.ToLower() == normalizedSlug)
            .Select(r => (Guid?)r.TenantId)
            .FirstOrDefaultAsync();

        return tenantIdFromRestaurant;
    }
}
