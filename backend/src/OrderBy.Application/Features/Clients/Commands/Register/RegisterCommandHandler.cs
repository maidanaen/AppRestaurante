using MediatR;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using RefreshTokenEntity = OrderBy.Domain.Entities.RefreshToken;

namespace OrderBy.Application.Features.Clients.Commands.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, AuthResponse>
{
    private readonly IClientRepository _clientRepository;
    private readonly ITokenService _tokenService;
    
    public RegisterCommandHandler(IClientRepository clientRepository, ITokenService tokenService)
    {
        _clientRepository = clientRepository;
        _tokenService = tokenService;
    }
    
    public async Task<AuthResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // Check if email already exists
        var existingClient = await _clientRepository.GetByEmailAsync(request.Email, TenantContext.CurrentTenantId!.Value, cancellationToken);
        if (existingClient != null)
        {
            throw new InvalidOperationException("El email ya está registrado");
        }
        
        // Get current tenant ID
        var tenantId = TenantContext.CurrentTenantId!.Value;
        
        // Hash password
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12);
        
        // Create client
        var client = new Client
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = passwordHash,
            Phone = request.Phone,
            TenantId = tenantId
        };
        
        await _clientRepository.AddAsync(client, cancellationToken);
        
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
