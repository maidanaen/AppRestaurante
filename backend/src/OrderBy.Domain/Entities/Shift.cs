using OrderBy.Domain.Common;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Domain.Entities;

public class Shift : BaseEntity
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public StaffRole Role { get; set; }
    
    public Guid StaffId { get; set; }
    public Staff Staff { get; set; } = null!;
    
    public Guid ScheduleId { get; set; }
    public Schedule Schedule { get; set; } = null!;
    
    public bool IsCompleted { get; set; }
    public string? Notes { get; set; }
}
