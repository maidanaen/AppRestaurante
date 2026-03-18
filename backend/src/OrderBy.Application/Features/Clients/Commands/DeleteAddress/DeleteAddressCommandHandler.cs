using MediatR;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.DeleteAddress;

public record DeleteAddressCommand(Guid ClientId, Guid AddressId) : IRequest<Unit>;

public class DeleteAddressCommandHandler : IRequestHandler<DeleteAddressCommand, Unit>
{
    private readonly IClientRepository _clientRepository;
    
    public DeleteAddressCommandHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<Unit> Handle(DeleteAddressCommand request, CancellationToken cancellationToken)
    {
        var address = await _clientRepository.GetAddressByIdAsync(request.AddressId, request.ClientId, cancellationToken);
        if (address == null)
        {
            throw new KeyNotFoundException("Dirección no encontrada");
        }
        
        await _clientRepository.DeleteAddressAsync(request.AddressId, cancellationToken);
        
        return Unit.Value;
    }
}
