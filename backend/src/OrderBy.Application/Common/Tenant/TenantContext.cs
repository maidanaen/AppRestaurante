namespace OrderBy.Application.Common.Tenant;

public static class TenantContext
{
    private static readonly AsyncLocal<Guid?> _currentTenantId = new();

    public static Guid? CurrentTenantId
    {
        get => _currentTenantId.Value;
        set => _currentTenantId.Value = value;
    }

    public static void SetTenant(Guid tenantId)
    {
        _currentTenantId.Value = tenantId;
    }

    public static void Clear()
    {
        _currentTenantId.Value = null;
    }
}
