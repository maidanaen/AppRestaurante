using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class User : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    
    // Un usuario puede ser dueño de varios restaurantes o trabajar en uno
    public ICollection<Restaurant> Restaurants { get; set; } = new List<Restaurant>();
}
