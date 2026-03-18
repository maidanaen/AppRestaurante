using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class Schedule : BaseEntity
{
    public DateTime Date { get; set; }
    
    public Guid RestaurantId { get; set; }
    public Restaurant Restaurant { get; set; } = null!;
    
    public ICollection<Shift> Shifts { get; set; } = new List<Shift>();
}
