using MediatR;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.UpdateAddress;

public record UpdateAddressCommand(
    Guid ClientId,
    Guid AddressId,
    string Street,
    string Number,
    string City,
    string ZipCode,
    bool IsDefault
) : IRequest<AddressDto>;

public class UpdateAddressCommandHandler : IRequestHandler<UpdateAddressCommand, AddressDto>
{
    private readonly IClientRepository _clientRepository;
    
    public UpdateAddressCommandHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<AddressDto> Handle(UpdateAddressCommand request, CancellationToken cancellationToken)
    {
        var address = await _clientRepository.GetAddressByIdAsync(request.AddressId, request.ClientId, cancellationToken);
        if (address == null)
        {
            throw new KeyNotFoundException("Dirección no encontrada");
        }
        
        address.Street = request.Street;
        address.Number = request.Number;
        address.City = request.City;
        address.ZipCode = request.ZipCode;
        address.IsDefault = request.IsDefault;
        
        await _clientRepository.UpdateAddressAsync(address, cancellationToken);
        
        return new AddressDto(address.Id, address.Street, address.Number, address.City, address.ZipCode, address.IsDefault);
    }
}
