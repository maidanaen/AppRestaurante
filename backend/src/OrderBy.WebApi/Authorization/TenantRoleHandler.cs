using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace OrderBy.WebApi.Authorization;

public class TenantRoleHandler : AuthorizationHandler<TenantRoleRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        TenantRoleRequirement requirement)
    {
        if (context.User == null || context.User.Identity?.IsAuthenticated != true)
        {
            return Task.CompletedTask;
        }

        var roleClaim = context.User.FindFirst(ClaimTypes.Role)?.Value;
        
        if (roleClaim != null && requirement.AllowedRoles.Contains(roleClaim))
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }
}

public class TenantRoleRequirement : IAuthorizationRequirement
{
    public IReadOnlyList<string> AllowedRoles { get; }

    public TenantRoleRequirement(params string[] allowedRoles)
    {
        AllowedRoles = allowedRoles.ToList().AsReadOnly();
    }
}
