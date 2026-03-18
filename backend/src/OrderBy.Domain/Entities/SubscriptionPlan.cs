namespace OrderBy.Domain.Entities;

public class SubscriptionPlan
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public int MaxRestaurants { get; set; }
    public int MaxTables { get; set; }
    public int MaxUsers { get; set; }
    public int MaxProducts { get; set; }
    public decimal Price { get; set; }
    public bool HasAnalytics { get; set; }
    public bool HasAdvancedReporting { get; set; }
    
    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
}
