using MediatR;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using RefreshTokenEntity = OrderBy.Domain.Entities.RefreshToken;

namespace OrderBy.Application.Features.Clients.Commands.Login;

public class LoginCommandHandler : IRequestHandler<LoginCommand, AuthResponse>
{
    private readonly IClientRepository _clientRepository;
    private readonly ITokenService _tokenService;
    
    public LoginCommandHandler(IClientRepository clientRepository, ITokenService tokenService)
    {
        _clientRepository = clientRepository;
        _tokenService = tokenService;
    }
    
    public async Task<AuthResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var tenantId = TenantContext.CurrentTenantId!.Value;
        
        // Find client by email
        var client = await _clientRepository.GetByEmailAsync(request.Email, tenantId, cancellationToken);
        if (client == null)
        {
            throw new UnauthorizedAccessException("Email o contraseña incorrectos");
        }
        
        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(request.Password, client.PasswordHash))
        {
            throw new UnauthorizedAccessException("Email o contraseña incorrectos");
        }
        
        // Check if active
        if (!client.IsActive)
        {
            throw new UnauthorizedAccessException("Tu cuenta está desactivada");
        }
        
        // Generate tokens
        var accessToken = _tokenService.GenerateToken(client.Id, client.Email, tenantId, "Client");
        var refreshToken = await GenerateRefreshTokenAsync(client.Id, cancellationToken);
        
        return new AuthResponse(
            accessToken,
            refreshToken,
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
