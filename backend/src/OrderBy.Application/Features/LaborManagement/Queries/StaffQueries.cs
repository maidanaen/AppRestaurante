using MediatR;
using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.Application.Features.LaborManagement.Queries;

public record GetStaffByIdQuery(Guid StaffId) : IRequest<StaffDto?>;

public record GetStaffByRestaurantQuery(Guid RestaurantId) : IRequest<IEnumerable<StaffDto>>;

public record GetStaffByRoleQuery(Guid RestaurantId, Domain.Enumerations.StaffRole Role) : IRequest<IEnumerable<StaffDto>>;
