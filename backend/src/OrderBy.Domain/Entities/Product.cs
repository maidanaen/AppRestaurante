using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class Product : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsAvailable { get; set; } = true;
    
    // Tenant ya está heredado de BaseEntity (TenantId)
    
    public Guid CategoryId { get; set; }
    public Category Category { get; set; } = null!;
}
