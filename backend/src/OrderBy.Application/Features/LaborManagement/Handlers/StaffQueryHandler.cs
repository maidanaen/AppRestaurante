using MediatR;
using AutoMapper;
using OrderBy.Application.Interfaces;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Application.Features.LaborManagement.Queries;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.LaborManagement.Handlers;

public class GetStaffByIdHandler : IRequestHandler<GetStaffByIdQuery, StaffDto?>
{
    private readonly IStaffRepository _staffRepository;
    private readonly IMapper _mapper;

    public GetStaffByIdHandler(IStaffRepository staffRepository, IMapper mapper)
    {
        _staffRepository = staffRepository;
        _mapper = mapper;
    }

    public async Task<StaffDto?> Handle(GetStaffByIdQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.StaffId, cancellationToken);
        return staff == null ? null : _mapper.Map<StaffDto>(staff);
    }
}

public class GetStaffByRestaurantHandler : IRequestHandler<GetStaffByRestaurantQuery, IEnumerable<StaffDto>>
{
    private readonly IStaffRepository _staffRepository;
    private readonly IMapper _mapper;

    public GetStaffByRestaurantHandler(IStaffRepository staffRepository, IMapper mapper)
    {
        _staffRepository = staffRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<StaffDto>> Handle(GetStaffByRestaurantQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByRestaurantIdAsync(request.RestaurantId, cancellationToken);
        return _mapper.Map<IEnumerable<StaffDto>>(staff);
    }
}

public class GetStaffByRoleHandler : IRequestHandler<GetStaffByRoleQuery, IEnumerable<StaffDto>>
{
    private readonly IStaffRepository _staffRepository;
    private readonly IMapper _mapper;

    public GetStaffByRoleHandler(IStaffRepository staffRepository, IMapper mapper)
    {
        _staffRepository = staffRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<StaffDto>> Handle(GetStaffByRoleQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetActiveByRoleAsync(request.RestaurantId, request.Role, cancellationToken);
        return _mapper.Map<IEnumerable<StaffDto>>(staff);
    }
}
