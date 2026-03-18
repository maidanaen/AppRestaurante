using MediatR;
using AutoMapper;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Application.Features.LaborManagement.Queries;
using OrderBy.Application.Features.LaborManagement.Services;

namespace OrderBy.Application.Features.LaborManagement.Handlers;

public class GetShiftsByStaffHandler : IRequestHandler<GetShiftsByStaffQuery, IEnumerable<ShiftDto>>
{
    private readonly IStaffScheduleService _scheduleService;
    private readonly IMapper _mapper;

    public GetShiftsByStaffHandler(IStaffScheduleService scheduleService, IMapper mapper)
    {
        _scheduleService = scheduleService;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ShiftDto>> Handle(GetShiftsByStaffQuery request, CancellationToken cancellationToken)
    {
        var shifts = await _scheduleService.GetShiftsByStaffAsync(request.StaffId, request.From, request.To, cancellationToken);
        return _mapper.Map<IEnumerable<ShiftDto>>(shifts);
    }
}

public class GetShiftsByScheduleHandler : IRequestHandler<GetShiftsByScheduleQuery, IEnumerable<ShiftDto>>
{
    private readonly IStaffScheduleService _scheduleService;
    private readonly IMapper _mapper;

    public GetShiftsByScheduleHandler(IStaffScheduleService scheduleService, IMapper mapper)
    {
        _scheduleService = scheduleService;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ShiftDto>> Handle(GetShiftsByScheduleQuery request, CancellationToken cancellationToken)
    {
        var shifts = await _scheduleService.GetShiftsByScheduleAsync(request.ScheduleId, cancellationToken);
        return _mapper.Map<IEnumerable<ShiftDto>>(shifts);
    }
}
