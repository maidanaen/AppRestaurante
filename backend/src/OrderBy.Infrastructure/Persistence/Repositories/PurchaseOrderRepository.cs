using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class PurchaseOrderRepository : IPurchaseOrderRepository
{
    private readonly ApplicationDbContext _context;

    public PurchaseOrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PurchaseOrder?> GetByIdAsync(Guid id)
    {
        return await _context.Set<PurchaseOrder>().FindAsync(id);
    }

    public async Task<IEnumerable<PurchaseOrder>> GetAllAsync()
    {
        return await _context.Set<PurchaseOrder>().ToListAsync();
    }

    public async Task AddAsync(PurchaseOrder purchaseOrder)
    {
        await _context.Set<PurchaseOrder>().AddAsync(purchaseOrder);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(PurchaseOrder purchaseOrder)
    {
        _context.Set<PurchaseOrder>().Update(purchaseOrder);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        var purchaseOrder = await GetByIdAsync(id);
        if (purchaseOrder != null)
        {
            _context.Set<PurchaseOrder>().Remove(purchaseOrder);
            await _context.SaveChangesAsync();
        }
    }
}
