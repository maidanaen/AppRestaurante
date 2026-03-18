using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.LaborManagement.Commands;
using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ScheduleController : ControllerBase
{
    private readonly IMediator _mediator;

    public ScheduleController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("optimize")]
    public async Task<ActionResult<IEnumerable<ShiftDto>>> Optimize(
        [FromBody] OptimizeScheduleRequest request)
    {
        var result = await _mediator.Send(new OptimizeScheduleCommand(request.RestaurantId, request.Date));
        return Ok(result);
    }
}

public record OptimizeScheduleRequest(Guid RestaurantId, DateTime Date);
