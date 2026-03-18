using OrderBy.Domain.Common;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Domain.Entities;

public class Staff : BaseEntity
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    
    public StaffRole Role { get; set; }
    public string Skills { get; set; } = string.Empty;
    public string Availability { get; set; } = string.Empty;
    public decimal HourlyRate { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<Shift> Shifts { get; set; } = new List<Shift>();
    public ICollection<PerformanceMetric> PerformanceMetrics { get; set; } = new List<PerformanceMetric>();
    public ICollection<Badge> Badges { get; set; } = new List<Badge>();
}
