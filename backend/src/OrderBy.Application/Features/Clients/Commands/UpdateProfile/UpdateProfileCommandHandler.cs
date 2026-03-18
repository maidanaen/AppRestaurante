using MediatR;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.UpdateProfile;

public record UpdateProfileCommand(Guid ClientId, string Name, string? Phone) : IRequest<ClientDto>;

public class UpdateProfileCommandHandler : IRequestHandler<UpdateProfileCommand, ClientDto>
{
    private readonly IClientRepository _clientRepository;
    
    public UpdateProfileCommandHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<ClientDto> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var client = await _clientRepository.GetByIdAsync(request.ClientId, cancellationToken);
        if (client == null)
        {
            throw new KeyNotFoundException("Cliente no encontrado");
        }
        
        client.Name = request.Name;
        client.Phone = request.Phone;
        
        await _clientRepository.UpdateAsync(client, cancellationToken);
        
        return new ClientDto(client.Id, client.Name, client.Email, client.Phone);
    }
}
