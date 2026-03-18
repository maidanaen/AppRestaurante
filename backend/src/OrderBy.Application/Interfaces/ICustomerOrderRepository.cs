using OrderBy.Domain.Entities;

namespace OrderBy.Application.Interfaces;

public interface ICustomerOrderRepository
{
    Task AddAsync(CustomerOrder order, CancellationToken ct);
    Task<CustomerOrder?> GetByIdAsync(Guid orderId, CancellationToken ct);
    Task<IEnumerable<CustomerOrder>> GetByClientIdAsync(Guid clientId, CancellationToken ct);
    Task<IEnumerable<CustomerOrder>> GetAllAsync(CancellationToken ct);
}
