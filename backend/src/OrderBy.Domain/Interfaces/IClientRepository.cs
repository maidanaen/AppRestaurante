using OrderBy.Domain.Entities;

namespace OrderBy.Domain.Interfaces;

public interface IClientRepository
{
    // Client operations
    Task<Client?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Client?> GetByEmailAsync(string email, Guid tenantId, CancellationToken ct);
    Task AddAsync(Client client, CancellationToken ct);
    Task UpdateAsync(Client client, CancellationToken ct);
    
    // Address operations
    Task<ClientAddress?> GetAddressByIdAsync(Guid addressId, Guid clientId, CancellationToken ct);
    Task<List<ClientAddress>> GetAddressesAsync(Guid clientId, CancellationToken ct);
    Task AddAddressAsync(ClientAddress address, CancellationToken ct);
    Task UpdateAddressAsync(ClientAddress address, CancellationToken ct);
    Task DeleteAddressAsync(Guid addressId, CancellationToken ct);
    Task SetDefaultAddressAsync(Guid addressId, Guid clientId, CancellationToken ct);
    
    // Refresh token operations
    Task<RefreshToken?> GetRefreshTokenAsync(string token, CancellationToken ct);
    Task AddRefreshTokenAsync(RefreshToken refreshToken, CancellationToken ct);
    Task RevokeRefreshTokenAsync(string token, CancellationToken ct);
    Task<List<RefreshToken>> GetActiveRefreshTokensAsync(Guid clientId, CancellationToken ct);
}
