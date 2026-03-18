using OrderBy.Domain.Common;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Domain.Entities;

public class Badge : BaseEntity
{
    public Guid StaffId { get; set; }
    public Staff Staff { get; set; } = null!;
    
    public BadgeType Type { get; set; }
    public DateTime EarnedAt { get; set; }
    public string? Description { get; set; }
}
