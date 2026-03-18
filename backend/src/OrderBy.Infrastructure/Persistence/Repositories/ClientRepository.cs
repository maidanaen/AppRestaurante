using Microsoft.EntityFrameworkCore;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class ClientRepository : IClientRepository
{
    private readonly ApplicationDbContext _context;

    public ClientRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Client operations
    public async Task<Client?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _context.Clients
            .FirstOrDefaultAsync(c => c.Id == id, ct);
    }

    public async Task<Client?> GetByEmailAsync(string email, Guid tenantId, CancellationToken ct)
    {
        return await _context.Clients
            .FirstOrDefaultAsync(c => c.Email == email && c.TenantId == tenantId, ct);
    }

    public async Task AddAsync(Client client, CancellationToken ct)
    {
        await _context.Clients.AddAsync(client, ct);
        await _context.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Client client, CancellationToken ct)
    {
        _context.Clients.Update(client);
        await _context.SaveChangesAsync(ct);
    }

    // Address operations
    public async Task<ClientAddress?> GetAddressByIdAsync(Guid addressId, Guid clientId, CancellationToken ct)
    {
        return await _context.ClientAddresses
            .FirstOrDefaultAsync(a => a.Id == addressId && a.ClientId == clientId && !a.IsDeleted, ct);
    }

    public async Task<List<ClientAddress>> GetAddressesAsync(Guid clientId, CancellationToken ct)
    {
        return await _context.ClientAddresses
            .Where(a => a.ClientId == clientId && !a.IsDeleted)
            .OrderByDescending(a => a.IsDefault)
            .ToListAsync(ct);
    }

    public async Task AddAddressAsync(ClientAddress address, CancellationToken ct)
    {
        await _context.ClientAddresses.AddAsync(address, ct);
        
        // If this is set as default, unset other defaults
        if (address.IsDefault)
        {
            var otherAddresses = await _context.ClientAddresses
                .Where(a => a.ClientId == address.ClientId && a.Id != address.Id && !a.IsDeleted)
                .ToListAsync(ct);
            foreach (var addr in otherAddresses)
            {
                addr.IsDefault = false;
            }
        }
        
        await _context.SaveChangesAsync(ct);
    }

    public async Task UpdateAddressAsync(ClientAddress address, CancellationToken ct)
    {
        _context.ClientAddresses.Update(address);
        
        // If this is set as default, unset other defaults
        if (address.IsDefault)
        {
            var otherAddresses = await _context.ClientAddresses
                .Where(a => a.ClientId == address.ClientId && a.Id != address.Id && !a.IsDeleted)
                .ToListAsync(ct);
            foreach (var addr in otherAddresses)
            {
                addr.IsDefault = false;
            }
        }
        
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteAddressAsync(Guid addressId, CancellationToken ct)
    {
        var address = await _context.ClientAddresses.FindAsync(new object[] { addressId }, ct);
        if (address != null)
        {
            address.IsDeleted = true;
            await _context.SaveChangesAsync(ct);
        }
    }

    public async Task SetDefaultAddressAsync(Guid addressId, Guid clientId, CancellationToken ct)
    {
        // Unset all defaults
        var addresses = await _context.ClientAddresses
            .Where(a => a.ClientId == clientId && !a.IsDeleted)
            .ToListAsync(ct);
        
        foreach (var addr in addresses)
        {
            addr.IsDefault = addr.Id == addressId;
        }
        
        await _context.SaveChangesAsync(ct);
    }

    // Refresh token operations
    public async Task<RefreshToken?> GetRefreshTokenAsync(string token, CancellationToken ct)
    {
        return await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == token && !rt.IsRevoked, ct);
    }

    public async Task AddRefreshTokenAsync(RefreshToken refreshToken, CancellationToken ct)
    {
        await _context.RefreshTokens.AddAsync(refreshToken, ct);
        await _context.SaveChangesAsync(ct);
    }

    public async Task RevokeRefreshTokenAsync(string token, CancellationToken ct)
    {
        var refreshToken = await _context.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.Token == token, ct);
        
        if (refreshToken != null)
        {
            refreshToken.IsRevoked = true;
            await _context.SaveChangesAsync(ct);
        }
    }

    public async Task<List<RefreshToken>> GetActiveRefreshTokensAsync(Guid clientId, CancellationToken ct)
    {
        return await _context.RefreshTokens
            .Where(rt => rt.ClientId == clientId && !rt.IsRevoked && rt.ExpiresAt > DateTime.UtcNow)
            .ToListAsync(ct);
    }
}
