using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class Category : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    
    // Tenant ya está heredado de BaseEntity (TenantId)
    
    // Relaciones
    public ICollection<Product> Products { get; set; } = new List<Product>();
}
