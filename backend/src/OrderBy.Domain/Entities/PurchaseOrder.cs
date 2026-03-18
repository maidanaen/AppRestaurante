using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class PurchaseOrder : BaseEntity
{
    public Guid ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public decimal Quantity { get; set; }
    public DateTime OrderDate { get; set; }
    public bool IsApproved { get; set; }
}
