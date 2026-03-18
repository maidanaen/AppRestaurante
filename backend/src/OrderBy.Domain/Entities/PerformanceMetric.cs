using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class PerformanceMetric : BaseEntity
{
    public Guid StaffId { get; set; }
    public Staff Staff { get; set; } = null!;
    
    public DateTime RecordDate { get; set; }
    public decimal Punctuality { get; set; }
    public decimal Productivity { get; set; }
    public decimal CustomerRating { get; set; }
    public string? Notes { get; set; }
}
