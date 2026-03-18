using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class ClientAddress : BaseEntity
{
    public Guid ClientId { get; set; }
    public string Street { get; set; } = string.Empty;
    public string Number { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
    public bool IsDeleted { get; set; }
    
    // Navigation property
    public Client Client { get; set; } = null!;
}
