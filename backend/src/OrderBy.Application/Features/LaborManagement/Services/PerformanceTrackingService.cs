using MediatR;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.LaborManagement.Services;

public interface IPerformanceTrackingService
{
    Task<PerformanceMetric> RecordPerformanceAsync(PerformanceMetric metric, CancellationToken ct);
    Task<IEnumerable<PerformanceMetric>> GetPerformanceHistoryAsync(Guid staffId, DateTime? from, DateTime? to, CancellationToken ct);
    Task<decimal> CalculateAveragePerformanceAsync(Guid staffId, CancellationToken ct);
}

public class PerformanceTrackingService : IPerformanceTrackingService
{
    private readonly IPerformanceRepository _performanceRepository;
    private readonly IMediator _mediator;

    public PerformanceTrackingService(
        IPerformanceRepository performanceRepository,
        IMediator mediator)
    {
        _performanceRepository = performanceRepository;
        _mediator = mediator;
    }

    public async Task<PerformanceMetric> RecordPerformanceAsync(PerformanceMetric metric, CancellationToken ct)
    {
        metric.RecordDate = DateTime.UtcNow;
        await _performanceRepository.AddAsync(metric, ct);
        
        await _mediator.Publish(new PerformanceRecordedEvent(metric), ct);
        
        return metric;
    }

    public async Task<IEnumerable<PerformanceMetric>> GetPerformanceHistoryAsync(
        Guid staffId, DateTime? from, DateTime? to, CancellationToken ct)
    {
        return await _performanceRepository.GetByStaffIdAsync(staffId, from, to, ct);
    }

    public async Task<decimal> CalculateAveragePerformanceAsync(Guid staffId, CancellationToken ct)
    {
        var metrics = await _performanceRepository.GetByStaffIdAsync(staffId, null, null, ct);
        var metricList = metrics.ToList();
        
        if (!metricList.Any())
            return 0;

        return metricList.Average(m => (m.Punctuality + m.Productivity + m.CustomerRating) / 3);
    }
}
