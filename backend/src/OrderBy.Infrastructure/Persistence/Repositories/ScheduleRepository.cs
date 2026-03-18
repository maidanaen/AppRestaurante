using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class ScheduleRepository : IScheduleRepository
{
    private readonly ApplicationDbContext _context;

    public ScheduleRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Schedule?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _context.Schedules
            .Include(s => s.Shifts)
            .FirstOrDefaultAsync(s => s.Id == id, ct);
    }

    public async Task<Schedule?> GetByDateAndRestaurantAsync(DateTime date, Guid restaurantId, CancellationToken ct)
    {
        return await _context.Schedules
            .Include(s => s.Shifts)
            .FirstOrDefaultAsync(s => s.Date.Date == date.Date && s.TenantId == restaurantId, ct);
    }

    public async Task<IEnumerable<Schedule>> GetByRestaurantIdAsync(Guid restaurantId, DateTime startDate, DateTime endDate, CancellationToken ct)
    {
        return await _context.Schedules
            .Include(s => s.Shifts)
            .Where(s => s.TenantId == restaurantId && s.Date >= startDate && s.Date <= endDate)
            .OrderBy(s => s.Date)
            .ToListAsync(ct);
    }

    public async Task AddAsync(Schedule schedule, CancellationToken ct)
    {
        await _context.Schedules.AddAsync(schedule, ct);
        await _context.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Schedule schedule, CancellationToken ct)
    {
        _context.Schedules.Update(schedule);
        await _context.SaveChangesAsync(ct);
    }
}
