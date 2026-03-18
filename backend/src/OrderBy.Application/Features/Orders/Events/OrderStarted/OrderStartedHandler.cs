using MediatR;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.Orders.Events.OrderStarted;

public class OrderStartedHandler : INotificationHandler<OrderStartedEvent>
{
    public async Task Handle(OrderStartedEvent notification, CancellationToken cancellationToken)
    {
        // TODO: Update order status in DB
        await Task.CompletedTask;
    }
}
