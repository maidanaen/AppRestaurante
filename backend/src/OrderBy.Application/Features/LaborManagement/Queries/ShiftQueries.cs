using MediatR;
using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.Application.Features.LaborManagement.Queries;

public record GetShiftsByStaffQuery(Guid StaffId, DateTime From, DateTime To) : IRequest<IEnumerable<ShiftDto>>;

public record GetShiftsByScheduleQuery(Guid ScheduleId) : IRequest<IEnumerable<ShiftDto>>;
