using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class Section : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public Guid RestaurantId { get; set; }
    
    // Relaciones
    public ICollection<Table> Tables { get; set; } = new List<Table>();
}
