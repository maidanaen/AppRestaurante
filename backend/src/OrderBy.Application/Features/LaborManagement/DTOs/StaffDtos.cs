using OrderBy.Domain.Enumerations;

namespace OrderBy.Application.Features.LaborManagement.DTOs;

public record StaffDto(
    Guid Id,
    Guid UserId,
    string UserName,
    StaffRole Role,
    string Skills,
    string Availability,
    decimal HourlyRate,
    bool IsActive
);

public record CreateStaffDto(
    Guid UserId,
    StaffRole Role,
    string Skills,
    string Availability,
    decimal HourlyRate
);

public record UpdateStaffDto(
    StaffRole Role,
    string Skills,
    string Availability,
    decimal HourlyRate,
    bool IsActive
);
