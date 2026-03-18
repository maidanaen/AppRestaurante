using OrderBy.Domain.Entities;

namespace OrderBy.Application.Interfaces;

public interface IKitchenCapacityMonitor
{
    Task UpdateCapacityAsync(CustomerOrder order, CancellationToken ct);
    Task<bool> HasCapacityAsync(Guid productId, decimal quantity, CancellationToken ct);
}
