using MediatR;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.Orders.Events.OrderCreated;

public class OrderCreatedHandler : INotificationHandler<OrderCreatedEvent>
{
    private readonly IKitchenCapacityMonitor _capacityMonitor;

    public OrderCreatedHandler(IKitchenCapacityMonitor capacityMonitor)
    {
        _capacityMonitor = capacityMonitor;
    }

    public async Task Handle(OrderCreatedEvent notification, CancellationToken cancellationToken)
    {
        await _capacityMonitor.UpdateCapacityAsync(notification.Order, cancellationToken);
    }
}
