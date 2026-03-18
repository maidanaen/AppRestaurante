using OrderBy.Application.Interfaces;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Application.Features.LaborManagement.Services;

public interface IOptimizationService
{
    Task<IEnumerable<Shift>> OptimizeScheduleAsync(Guid restaurantId, DateTime date, CancellationToken ct);
}

public class OptimizationService : IOptimizationService
{
    private readonly IStaffRepository _staffRepository;
    private readonly IScheduleRepository _scheduleRepository;
    private readonly IDemandPredictionService _demandPredictionService;

    public OptimizationService(
        IStaffRepository staffRepository,
        IScheduleRepository scheduleRepository,
        IDemandPredictionService demandPredictionService)
    {
        _staffRepository = staffRepository;
        _scheduleRepository = scheduleRepository;
        _demandPredictionService = demandPredictionService;
    }

    public async Task<IEnumerable<Shift>> OptimizeScheduleAsync(Guid restaurantId, DateTime date, CancellationToken ct)
    {
        var demand = await _demandPredictionService.PredictDemandAsync(restaurantId, date, ct);
        var availableStaff = await _staffRepository.GetByRestaurantIdAsync(restaurantId, ct);
        
        var shifts = new List<Shift>();
        var staffList = availableStaff.ToList();
        
        var requiredRoles = CalculateRequiredRoles(demand.PredictedCustomers);
        
        foreach (var (role, count) in requiredRoles)
        {
            var roleStaff = staffList
                .Where(s => s.Role == role && s.IsActive)
                .OrderByDescending(s => GetAveragePerformance(s.Id, ct).Result)
                .Take(count)
                .ToList();

            foreach (var staff in roleStaff)
            {
                shifts.Add(CreateShift(staff, date, role));
            }
        }

        return shifts;
    }

    private Dictionary<StaffRole, int> CalculateRequiredRoles(int predictedCustomers)
    {
        return new Dictionary<StaffRole, int>
        {
            { StaffRole.Chef, Math.Max(1, predictedCustomers / 20) },
            { StaffRole.Waiter, Math.Max(1, predictedCustomers / 10) },
            { StaffRole.Host, predictedCustomers > 30 ? 1 : 0 },
            { StaffRole.Bartender, predictedCustomers > 20 ? 1 : 0 },
            { StaffRole.Dishwasher, Math.Max(1, predictedCustomers / 30) }
        };
    }

    private async Task<decimal> GetAveragePerformance(Guid staffId, CancellationToken ct)
    {
        return 0.8m;
    }

    private Shift CreateShift(Staff staff, DateTime date, StaffRole role)
    {
        var (startHour, endHour) = GetShiftHours(role);
        
        return new Shift
        {
            StaffId = staff.Id,
            Role = role,
            StartTime = date.Date.AddHours(startHour),
            EndTime = date.Date.AddHours(endHour),
            IsCompleted = false
        };
    }

    private (int startHour, int endHour) GetShiftHours(StaffRole role)
    {
        return role switch
        {
            StaffRole.Chef => (10, 18),
            StaffRole.Waiter => (11, 19),
            StaffRole.Host => (11, 20),
            StaffRole.Bartender => (16, 23),
            StaffRole.Dishwasher => (12, 20),
            _ => (9, 17)
        };
    }
}
