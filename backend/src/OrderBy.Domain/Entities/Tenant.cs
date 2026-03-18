namespace OrderBy.Domain.Entities;

public class Tenant
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Subdomain { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    
    public Guid? OwnerId { get; set; }
    public User? Owner { get; set; }
    
    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
    public ICollection<Restaurant> Restaurants { get; set; } = new List<Restaurant>();
    public ICollection<User> Users { get; set; } = new List<User>();
}
