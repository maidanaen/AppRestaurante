namespace OrderBy.Application.Common.Tenant;

public interface ITenantService
{
    Guid GetCurrentTenantId();
    void SetTenant(Guid tenantId);
    void Clear();
}
