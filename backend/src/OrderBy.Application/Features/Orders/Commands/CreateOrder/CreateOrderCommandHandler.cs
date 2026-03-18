using MediatR;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Events;

namespace OrderBy.Application.Features.Orders.Commands.CreateOrder;

public record CreateOrderCommand(Guid UserId, List<OrderItem> Items) : IRequest<Guid>;

public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, Guid>
{
    private readonly IMediator _mediator;
    private readonly ICustomerOrderRepository _repository;

    public CreateOrderCommandHandler(IMediator mediator, ICustomerOrderRepository repository)
    {
        _mediator = mediator;
        _repository = repository;
    }

    public async Task<Guid> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        var order = new CustomerOrder
        {
            UserId = request.UserId,
            OrderDate = DateTime.UtcNow,
            Items = request.Items,
            Status = OrderStatus.Created
        };
        
        await _repository.AddAsync(order, cancellationToken);

        await _mediator.Publish(new OrderCreatedEvent(order), cancellationToken);

        return order.Id;
    }
}
