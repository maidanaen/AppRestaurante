using MediatR;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Queries.GetAddresses;

public record GetAddressesQuery(Guid ClientId) : IRequest<List<AddressDto>>;

public class GetAddressesQueryHandler : IRequestHandler<GetAddressesQuery, List<AddressDto>>
{
    private readonly IClientRepository _clientRepository;
    
    public GetAddressesQueryHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<List<AddressDto>> Handle(GetAddressesQuery request, CancellationToken cancellationToken)
    {
        var addresses = await _clientRepository.GetAddressesAsync(request.ClientId, cancellationToken);
        
        return addresses.Select(a => new AddressDto(
            a.Id,
            a.Street,
            a.Number,
            a.City,
            a.ZipCode,
            a.IsDefault
        )).ToList();
    }
}
