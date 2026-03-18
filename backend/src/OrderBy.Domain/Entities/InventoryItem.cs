using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class InventoryItem : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty; // kg, ud, litros, etc.
    public decimal MinQuantity { get; set; }
    public decimal Price { get; set; }
    
    // Tenant ya está heredado de BaseEntity (TenantId)
}
