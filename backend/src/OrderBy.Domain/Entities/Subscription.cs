namespace OrderBy.Domain.Entities;

public class Subscription
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    
    public Guid PlanId { get; set; }
    public SubscriptionPlan Plan { get; set; } = null!;
    
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public SubscriptionStatus Status { get; set; }
}

public enum SubscriptionStatus
{
    Active,
    Expired,
    Cancelled,
    Trial
}
