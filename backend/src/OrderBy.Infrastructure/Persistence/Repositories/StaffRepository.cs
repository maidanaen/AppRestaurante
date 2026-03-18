using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class StaffRepository : IStaffRepository
{
    private readonly ApplicationDbContext _context;

    public StaffRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Staff?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _context.Staff
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, ct);
    }

    public async Task<Staff?> GetByUserIdAsync(Guid userId, CancellationToken ct)
    {
        return await _context.Staff
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.UserId == userId, ct);
    }

    public async Task<IEnumerable<Staff>> GetByRestaurantIdAsync(Guid restaurantId, CancellationToken ct)
    {
        return await _context.Staff
            .Include(s => s.User)
            .Where(s => s.TenantId == restaurantId)
            .ToListAsync(ct);
    }

    public async Task<IEnumerable<Staff>> GetActiveByRoleAsync(Guid restaurantId, StaffRole role, CancellationToken ct)
    {
        return await _context.Staff
            .Include(s => s.User)
            .Where(s => s.TenantId == restaurantId && s.Role == role && s.IsActive)
            .ToListAsync(ct);
    }

    public async Task AddAsync(Staff staff, CancellationToken ct)
    {
        await _context.Staff.AddAsync(staff, ct);
        await _context.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Staff staff, CancellationToken ct)
    {
        _context.Staff.Update(staff);
        await _context.SaveChangesAsync(ct);
    }
}
