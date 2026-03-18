using OrderBy.Domain.Enumerations;

namespace OrderBy.Application.Features.LaborManagement.DTOs;

public record ShiftDto(
    Guid Id,
    DateTime StartTime,
    DateTime EndTime,
    StaffRole Role,
    Guid StaffId,
    Guid ScheduleId,
    bool IsCompleted,
    string? Notes
);

public record CreateShiftDto(
    DateTime StartTime,
    DateTime EndTime,
    StaffRole Role,
    Guid StaffId,
    Guid ScheduleId,
    string? Notes
);

public record UpdateShiftDto(
    DateTime? StartTime,
    DateTime? EndTime,
    StaffRole? Role,
    bool? IsCompleted,
    string? Notes
);
