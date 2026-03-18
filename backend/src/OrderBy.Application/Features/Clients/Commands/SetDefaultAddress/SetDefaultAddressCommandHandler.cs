using MediatR;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.SetDefaultAddress;

public record SetDefaultAddressCommand(Guid ClientId, Guid AddressId) : IRequest<Unit>;

public class SetDefaultAddressCommandHandler : IRequestHandler<SetDefaultAddressCommand, Unit>
{
    private readonly IClientRepository _clientRepository;
    
    public SetDefaultAddressCommandHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<Unit> Handle(SetDefaultAddressCommand request, CancellationToken cancellationToken)
    {
        var address = await _clientRepository.GetAddressByIdAsync(request.AddressId, request.ClientId, cancellationToken);
        if (address == null)
        {
            throw new KeyNotFoundException("Dirección no encontrada");
        }
        
        await _clientRepository.SetDefaultAddressAsync(request.AddressId, request.ClientId, cancellationToken);
        
        return Unit.Value;
    }
}
