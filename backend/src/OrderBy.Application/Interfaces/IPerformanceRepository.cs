using OrderBy.Domain.Entities;

namespace OrderBy.Application.Interfaces;

public interface IPerformanceRepository
{
    Task<PerformanceMetric?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<IEnumerable<PerformanceMetric>> GetByStaffIdAsync(Guid staffId, DateTime? from, DateTime? to, CancellationToken ct);
    Task AddAsync(PerformanceMetric metric, CancellationToken ct);
    Task UpdateAsync(PerformanceMetric metric, CancellationToken ct);
}
