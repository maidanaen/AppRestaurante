using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Application.Interfaces;

public interface IStaffRepository
{
    Task<Staff?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Staff?> GetByUserIdAsync(Guid userId, CancellationToken ct);
    Task<IEnumerable<Staff>> GetByRestaurantIdAsync(Guid restaurantId, CancellationToken ct);
    Task<IEnumerable<Staff>> GetActiveByRoleAsync(Guid restaurantId, StaffRole role, CancellationToken ct);
    Task AddAsync(Staff staff, CancellationToken ct);
    Task UpdateAsync(Staff staff, CancellationToken ct);
}
