namespace OrderBy.Application.Features.Clients.DTOs;

public record ClientDto(
    Guid Id,
    string Name,
    string Email,
    string? Phone
);

public record AddressDto(
    Guid Id,
    string Street,
    string Number,
    string City,
    string ZipCode,
    bool IsDefault
);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    ClientDto Client
);
