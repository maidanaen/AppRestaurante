using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class PerformanceRepository : IPerformanceRepository
{
    private readonly ApplicationDbContext _context;

    public PerformanceRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PerformanceMetric?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _context.PerformanceMetrics
            .Include(p => p.Staff)
            .FirstOrDefaultAsync(p => p.Id == id, ct);
    }

    public async Task<IEnumerable<PerformanceMetric>> GetByStaffIdAsync(Guid staffId, DateTime? from, DateTime? to, CancellationToken ct)
    {
        var query = _context.PerformanceMetrics
            .Include(p => p.Staff)
            .Where(p => p.StaffId == staffId);

        if (from.HasValue)
            query = query.Where(p => p.RecordDate >= from.Value);
        
        if (to.HasValue)
            query = query.Where(p => p.RecordDate <= to.Value);

        return await query.OrderByDescending(p => p.RecordDate).ToListAsync(ct);
    }

    public async Task AddAsync(PerformanceMetric metric, CancellationToken ct)
    {
        await _context.PerformanceMetrics.AddAsync(metric, ct);
        await _context.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(PerformanceMetric metric, CancellationToken ct)
    {
        _context.PerformanceMetrics.Update(metric);
        await _context.SaveChangesAsync(ct);
    }
}
