using MediatR;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.LaborManagement.Commands;

public record CreateStaffCommand(CreateStaffDto Dto) : IRequest<StaffDto>;

public record AssignShiftCommand(CreateShiftDto Dto) : IRequest<ShiftDto>;

public record OptimizeScheduleCommand(Guid RestaurantId, DateTime Date) : IRequest<IEnumerable<ShiftDto>>;

public record RecordPerformanceCommand(CreatePerformanceMetricDto Dto) : IRequest<PerformanceMetricDto>;
