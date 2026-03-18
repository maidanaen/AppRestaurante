using MediatR;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Queries.GetProfile;

public record GetProfileQuery(Guid ClientId) : IRequest<ClientDto>;

public class GetProfileQueryHandler : IRequestHandler<GetProfileQuery, ClientDto>
{
    private readonly IClientRepository _clientRepository;
    
    public GetProfileQueryHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<ClientDto> Handle(GetProfileQuery request, CancellationToken cancellationToken)
    {
        var client = await _clientRepository.GetByIdAsync(request.ClientId, cancellationToken);
        if (client == null)
        {
            throw new KeyNotFoundException("Cliente no encontrado");
        }
        
        return new ClientDto(client.Id, client.Name, client.Email, client.Phone);
    }
}
