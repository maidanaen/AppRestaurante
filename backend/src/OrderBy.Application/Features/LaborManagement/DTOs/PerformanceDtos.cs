namespace OrderBy.Application.Features.LaborManagement.DTOs;

public record PerformanceMetricDto(
    Guid Id,
    Guid StaffId,
    DateTime RecordDate,
    decimal Punctuality,
    decimal Productivity,
    decimal CustomerRating,
    string? Notes
);

public record CreatePerformanceMetricDto(
    Guid StaffId,
    decimal Punctuality,
    decimal Productivity,
    decimal CustomerRating,
    string? Notes
);

public record BadgeDto(
    Guid Id,
    Guid StaffId,
    string BadgeType,
    DateTime EarnedAt,
    string? Description
);
