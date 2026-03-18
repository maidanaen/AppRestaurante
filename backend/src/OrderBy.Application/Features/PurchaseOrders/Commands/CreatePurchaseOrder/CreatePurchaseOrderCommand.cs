using MediatR;
using OrderBy.Application.Common.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.PurchaseOrders.Commands.CreatePurchaseOrder;

public record CreatePurchaseOrderCommand(Guid ProductId, decimal Quantity) : IRequest<Guid>;

public class CreatePurchaseOrderCommandHandler : IRequestHandler<CreatePurchaseOrderCommand, Guid>
{
    private readonly IPurchaseOrderRepository _repository;
    private readonly IPredictiveDemandService _demandService;

    public CreatePurchaseOrderCommandHandler(IPurchaseOrderRepository repository, IPredictiveDemandService demandService)
    {
        _repository = repository;
        _demandService = demandService;
    }

    public async Task<Guid> Handle(CreatePurchaseOrderCommand request, CancellationToken cancellationToken)
    {
        var prediction = await _demandService.GetDailyDemandPredictionAsync(request.ProductId.ToString(), DateTime.UtcNow);
        
        // Logic: If predicted quantity is higher than requested, suggest adjusting.
        // For now, simply proceed with request.
        
        var purchaseOrder = new PurchaseOrder
        {
            ProductId = request.ProductId,
            Quantity = request.Quantity,
            OrderDate = DateTime.UtcNow,
            IsApproved = false
        };

        await _repository.AddAsync(purchaseOrder);
        return purchaseOrder.Id;
    }
}
