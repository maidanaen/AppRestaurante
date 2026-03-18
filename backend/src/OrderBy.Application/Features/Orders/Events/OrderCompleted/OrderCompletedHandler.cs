using MediatR;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.Orders.Events.OrderCompleted;

public class OrderCompletedHandler : INotificationHandler<OrderCompletedEvent>
{
    public async Task Handle(OrderCompletedEvent notification, CancellationToken cancellationToken)
    {
        // TODO: Update order status in DB
        await Task.CompletedTask;
    }
}
