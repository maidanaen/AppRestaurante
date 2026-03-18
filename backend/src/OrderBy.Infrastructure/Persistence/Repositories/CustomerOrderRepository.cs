using Microsoft.EntityFrameworkCore;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class CustomerOrderRepository : ICustomerOrderRepository
{
    private readonly ApplicationDbContext _context;

    public CustomerOrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(CustomerOrder order, CancellationToken ct)
    {
        if (TenantContext.CurrentTenantId.HasValue && order.TenantId == Guid.Empty)
        {
            order.TenantId = TenantContext.CurrentTenantId.Value;
        }

        _context.CustomerOrders.Add(order);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<CustomerOrder?> GetByIdAsync(Guid orderId, CancellationToken ct)
    {
        var query = _context.CustomerOrders
            .Include(o => o.Items)
            .AsQueryable();

        if (TenantContext.CurrentTenantId.HasValue)
        {
            var tenantId = TenantContext.CurrentTenantId.Value;
            query = query.Where(o => o.TenantId == tenantId);
        }

        return await query.FirstOrDefaultAsync(o => o.Id == orderId, ct);
    }

    public async Task<IEnumerable<CustomerOrder>> GetByClientIdAsync(Guid clientId, CancellationToken ct)
    {
        var query = _context.CustomerOrders
            .Where(o => o.UserId == clientId)
            .AsQueryable();

        if (TenantContext.CurrentTenantId.HasValue)
        {
            var tenantId = TenantContext.CurrentTenantId.Value;
            query = query.Where(o => o.TenantId == tenantId);
        }

        return await query
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync(ct);
    }

    public async Task<IEnumerable<CustomerOrder>> GetAllAsync(CancellationToken ct)
    {
        var query = _context.CustomerOrders
            .Include(o => o.Items)
            .AsQueryable();

        if (TenantContext.CurrentTenantId.HasValue)
        {
            var tenantId = TenantContext.CurrentTenantId.Value;
            query = query.Where(o => o.TenantId == tenantId);
        }

        return await query
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync(ct);
    }
}
