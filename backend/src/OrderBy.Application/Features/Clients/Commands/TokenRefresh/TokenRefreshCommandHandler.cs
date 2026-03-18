using MediatR;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using RefreshTokenEntity = OrderBy.Domain.Entities.RefreshToken;

namespace OrderBy.Application.Features.Clients.Commands.TokenRefresh;

public record TokenRefreshCommand(string RefreshToken) : IRequest<AuthResponse>;

public class TokenRefreshCommandHandler : IRequestHandler<TokenRefreshCommand, AuthResponse>
{
    private readonly IClientRepository _clientRepository;
    private readonly ITokenService _tokenService;
    
    public TokenRefreshCommandHandler(IClientRepository clientRepository, ITokenService tokenService)
    {
        _clientRepository = clientRepository;
        _tokenService = tokenService;
    }
    
    public async Task<AuthResponse> Handle(TokenRefreshCommand request, CancellationToken cancellationToken)
    {
        var tenantId = TenantContext.CurrentTenantId!.Value;
        
        // Find and validate refresh token
        var storedToken = await _clientRepository.GetRefreshTokenAsync(request.RefreshToken, cancellationToken);
        if (storedToken == null)
        {
            throw new UnauthorizedAccessException("Token inválido");
        }
        
        if (storedToken.ExpiresAt < DateTime.UtcNow)
        {
            throw new UnauthorizedAccessException("Token expirado");
        }
        
        // Get client
        var client = await _clientRepository.GetByIdAsync(storedToken.ClientId, cancellationToken);
        if (client == null || !client.IsActive)
        {
            throw new UnauthorizedAccessException("Cliente no encontrado");
        }
        
        // Revoke old token (rotation)
        await _clientRepository.RevokeRefreshTokenAsync(request.RefreshToken, cancellationToken);
        
        // Generate new tokens
        var accessToken = _tokenService.GenerateToken(client.Id, client.Email, tenantId, "Client");
        var newRefreshToken = await GenerateRefreshTokenAsync(client.Id, cancellationToken);
        
        return new AuthResponse(
            accessToken,
            newRefreshToken,
            new ClientDto(client.Id, client.Name, client.Email, client.Phone)
        );
    }
    
    private async Task<string> GenerateRefreshTokenAsync(Guid clientId, CancellationToken ct)
    {
        var refreshTokenEntity = new RefreshTokenEntity
        {
            ClientId = clientId,
            Token = Guid.NewGuid().ToString() + "-" + Guid.NewGuid().ToString(),
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            TenantId = TenantContext.CurrentTenantId!.Value
        };
        
        await _clientRepository.AddRefreshTokenAsync(refreshTokenEntity, ct);
        return refreshTokenEntity.Token;
    }
}
