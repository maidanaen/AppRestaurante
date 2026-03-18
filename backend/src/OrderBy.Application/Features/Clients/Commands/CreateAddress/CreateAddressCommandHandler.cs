using MediatR;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.CreateAddress;

public record CreateAddressCommand(
    Guid ClientId,
    string Street,
    string Number,
    string City,
    string ZipCode,
    bool IsDefault
) : IRequest<AddressDto>;

public class CreateAddressCommandHandler : IRequestHandler<CreateAddressCommand, AddressDto>
{
    private readonly IClientRepository _clientRepository;
    
    public CreateAddressCommandHandler(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }
    
    public async Task<AddressDto> Handle(CreateAddressCommand request, CancellationToken cancellationToken)
    {
        var address = new ClientAddress
        {
            ClientId = request.ClientId,
            Street = request.Street,
            Number = request.Number,
            City = request.City,
            ZipCode = request.ZipCode,
            IsDefault = request.IsDefault,
            TenantId = TenantContext.CurrentTenantId!.Value
        };
        
        await _clientRepository.AddAddressAsync(address, cancellationToken);
        
        return new AddressDto(address.Id, address.Street, address.Number, address.City, address.ZipCode, address.IsDefault);
    }
}
