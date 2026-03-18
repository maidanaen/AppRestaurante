using Microsoft.AspNetCore.Mvc;
using MediatR;
using OrderBy.Application.Features.PurchaseOrders.Commands.CreatePurchaseOrder;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PurchaseOrdersController : ControllerBase
{
    private readonly IMediator _mediator;

    public PurchaseOrdersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreatePurchaseOrderCommand command)
    {
        return await _mediator.Send(command);
    }
}
