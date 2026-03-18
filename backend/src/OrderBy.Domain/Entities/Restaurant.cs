using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class Restaurant : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? LogoUrl { get; set; }
    
    public Guid OwnerId { get; set; }
    public User Owner { get; set; } = null!;
    
    // Relaciones (se llenarán a medida que se creen las entidades)
    // public ICollection<Section> Sections { get; set; } = new List<Section>();
}
