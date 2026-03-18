using MediatR;
using AutoMapper;
using OrderBy.Application.Interfaces;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Application.Features.LaborManagement.Commands;
using OrderBy.Application.Features.LaborManagement.Services;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.LaborManagement.Handlers;

public class CreateStaffHandler : IRequestHandler<CreateStaffCommand, StaffDto>
{
    private readonly IStaffRepository _staffRepository;
    private readonly IMapper _mapper;

    public CreateStaffHandler(IStaffRepository staffRepository, IMapper mapper)
    {
        _staffRepository = staffRepository;
        _mapper = mapper;
    }

    public async Task<StaffDto> Handle(CreateStaffCommand request, CancellationToken cancellationToken)
    {
        var staff = _mapper.Map<Staff>(request.Dto);
        await _staffRepository.AddAsync(staff, cancellationToken);
        return _mapper.Map<StaffDto>(staff);
    }
}

public class AssignShiftHandler : IRequestHandler<AssignShiftCommand, ShiftDto>
{
    private readonly IStaffScheduleService _scheduleService;
    private readonly IMapper _mapper;

    public AssignShiftHandler(IStaffScheduleService scheduleService, IMapper mapper)
    {
        _scheduleService = scheduleService;
        _mapper = mapper;
    }

    public async Task<ShiftDto> Handle(AssignShiftCommand request, CancellationToken cancellationToken)
    {
        var shift = _mapper.Map<Shift>(request.Dto);
        var result = await _scheduleService.AssignShiftAsync(shift, cancellationToken);
        return _mapper.Map<ShiftDto>(result);
    }
}

public class OptimizeScheduleHandler : IRequestHandler<OptimizeScheduleCommand, IEnumerable<ShiftDto>>
{
    private readonly IOptimizationService _optimizationService;
    private readonly IMapper _mapper;

    public OptimizeScheduleHandler(IOptimizationService optimizationService, IMapper mapper)
    {
        _optimizationService = optimizationService;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ShiftDto>> Handle(OptimizeScheduleCommand request, CancellationToken cancellationToken)
    {
        var shifts = await _optimizationService.OptimizeScheduleAsync(request.RestaurantId, request.Date, cancellationToken);
        return _mapper.Map<IEnumerable<ShiftDto>>(shifts);
    }
}

public class RecordPerformanceHandler : IRequestHandler<RecordPerformanceCommand, PerformanceMetricDto>
{
    private readonly IPerformanceTrackingService _performanceService;
    private readonly IMapper _mapper;

    public RecordPerformanceHandler(IPerformanceTrackingService performanceService, IMapper mapper)
    {
        _performanceService = performanceService;
        _mapper = mapper;
    }

    public async Task<PerformanceMetricDto> Handle(RecordPerformanceCommand request, CancellationToken cancellationToken)
    {
        var metric = _mapper.Map<PerformanceMetric>(request.Dto);
        var result = await _performanceService.RecordPerformanceAsync(metric, cancellationToken);
        return _mapper.Map<PerformanceMetricDto>(result);
    }
}
