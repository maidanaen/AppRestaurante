using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public enum TableStatus
{
    Free,
    Occupied,
    Reserved,
    Dirty
}

public class Table : BaseEntity
{
    public int Number { get; set; }
    public int Capacity { get; set; }
    public TableStatus Status { get; set; } = TableStatus.Free;
    public string QrCode { get; set; } = string.Empty;
    public Guid SectionId { get; set; }
}
