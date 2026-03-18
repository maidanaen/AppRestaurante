using OrderBy.Domain.Common;

namespace OrderBy.Domain.Entities;

public class RefreshToken : BaseEntity
{
    public Guid ClientId { get; set; }
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public bool IsRevoked { get; set; }
    
    // Navigation property
    public Client Client { get; set; } = null!;
}
