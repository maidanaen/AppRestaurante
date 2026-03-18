using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Common.Tenant;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Middleware;

public class SubscriptionValidationMiddleware
{
    private readonly RequestDelegate _next;

    public SubscriptionValidationMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ApplicationDbContext dbContext)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantIdClaim = context.User.FindFirst("tenantId")?.Value;
            
            if (Guid.TryParse(tenantIdClaim, out var tenantId))
            {
                var subscription = await dbContext.Subscriptions
                    .Include(s => s.Plan)
                    .FirstOrDefaultAsync(s => s.TenantId == tenantId);

                if (subscription == null)
                {
                    context.Response.StatusCode = 403;
                    await context.Response.WriteAsJsonAsync(new { message = "No active subscription found" });
                    return;
                }

                if (subscription.Status == SubscriptionStatus.Cancelled || subscription.Status == SubscriptionStatus.Expired)
                {
                    context.Response.StatusCode = 403;
                    await context.Response.WriteAsJsonAsync(new { message = "Subscription is not active" });
                    return;
                }

                if (subscription.EndDate.HasValue && subscription.EndDate.Value < DateTime.UtcNow)
                {
                    subscription.Status = SubscriptionStatus.Expired;
                    await dbContext.SaveChangesAsync();
                    
                    context.Response.StatusCode = 403;
                    await context.Response.WriteAsJsonAsync(new { message = "Subscription has expired" });
                    return;
                }
            }
        }

        await _next(context);
    }
}
