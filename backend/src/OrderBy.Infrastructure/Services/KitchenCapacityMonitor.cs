using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;

namespace OrderBy.Infrastructure.Services;

public class KitchenCapacityMonitor : IKitchenCapacityMonitor
{
    // Mock implementation for now
    public async Task UpdateCapacityAsync(CustomerOrder order, CancellationToken ct)
    {
        // TODO: Implement actual logic
        await Task.CompletedTask;
    }

    public async Task<bool> HasCapacityAsync(Guid productId, decimal quantity, CancellationToken ct)
    {
        // TODO: Implement actual logic
        return await Task.FromResult(true);
    }
}
