using MediatR;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.LaborManagement.Services;

public interface IStaffScheduleService
{
    Task<Shift> AssignShiftAsync(Shift shift, CancellationToken ct);
    Task<IEnumerable<Shift>> GetShiftsByStaffAsync(Guid staffId, DateTime from, DateTime to, CancellationToken ct);
    Task<IEnumerable<Shift>> GetShiftsByScheduleAsync(Guid scheduleId, CancellationToken ct);
    Task UpdateShiftAsync(Shift shift, CancellationToken ct);
}

public class StaffScheduleService : IStaffScheduleService
{
    private readonly IStaffRepository _staffRepository;
    private readonly IScheduleRepository _scheduleRepository;
    private readonly IMediator _mediator;

    public StaffScheduleService(
        IStaffRepository staffRepository,
        IScheduleRepository scheduleRepository,
        IMediator mediator)
    {
        _staffRepository = staffRepository;
        _scheduleRepository = scheduleRepository;
        _mediator = mediator;
    }

    public async Task<Shift> AssignShiftAsync(Shift shift, CancellationToken ct)
    {
        var staff = await _staffRepository.GetByIdAsync(shift.StaffId, ct);
        if (staff == null)
            throw new InvalidOperationException("Staff not found");

        var schedule = await _scheduleRepository.GetByIdAsync(shift.ScheduleId, ct);
        if (schedule == null)
            throw new InvalidOperationException("Schedule not found");

        staff.Shifts.Add(shift);
        await _staffRepository.UpdateAsync(staff, ct);
        
        await _mediator.Publish(new ShiftAssignedEvent(shift), ct);
        
        return shift;
    }

    public async Task<IEnumerable<Shift>> GetShiftsByStaffAsync(Guid staffId, DateTime from, DateTime to, CancellationToken ct)
    {
        var staff = await _staffRepository.GetByIdAsync(staffId, ct);
        return staff?.Shifts.Where(s => s.StartTime >= from && s.EndTime <= to) ?? Enumerable.Empty<Shift>();
    }

    public async Task<IEnumerable<Shift>> GetShiftsByScheduleAsync(Guid scheduleId, CancellationToken ct)
    {
        var schedule = await _scheduleRepository.GetByIdAsync(scheduleId, ct);
        return schedule?.Shifts ?? Enumerable.Empty<Shift>();
    }

    public async Task UpdateShiftAsync(Shift shift, CancellationToken ct)
    {
        await _staffRepository.UpdateAsync(shift.Staff, ct);
    }
}
