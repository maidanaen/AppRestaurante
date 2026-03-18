using OrderBy.Domain.Entities;

namespace OrderBy.Application.Interfaces;

public interface IScheduleRepository
{
    Task<Schedule?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Schedule?> GetByDateAndRestaurantAsync(DateTime date, Guid restaurantId, CancellationToken ct);
    Task<IEnumerable<Schedule>> GetByRestaurantIdAsync(Guid restaurantId, DateTime startDate, DateTime endDate, CancellationToken ct);
    Task AddAsync(Schedule schedule, CancellationToken ct);
    Task UpdateAsync(Schedule schedule, CancellationToken ct);
}
