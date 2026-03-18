using OrderBy.Application.Common.Tenant;

namespace OrderBy.Application.Common.Tenant;

public class TenantService : ITenantService
{
    public Guid GetCurrentTenantId()
    {
        if (!TenantContext.CurrentTenantId.HasValue)
        {
            throw new InvalidOperationException("No tenant context is set. Ensure request is authenticated.");
        }
        return TenantContext.CurrentTenantId.Value;
    }

    public void SetTenant(Guid tenantId)
    {
        TenantContext.SetTenant(tenantId);
    }

    public void Clear()
    {
        TenantContext.Clear();
    }
}
