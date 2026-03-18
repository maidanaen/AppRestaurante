using MediatR;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.Inventory.Events.InventoryAdjustmentRequested;

public record InventoryAdjustmentRequested(Guid ProductId, decimal AdjustmentQuantity) : INotification;

public class InventoryAdjustmentRequestedHandler : INotificationHandler<InventoryAdjustmentRequested>
{
    public async Task Handle(InventoryAdjustmentRequested notification, CancellationToken cancellationToken)
    {
        // TODO: Update local cache of AI recommendations
        await Task.CompletedTask;
    }
}
