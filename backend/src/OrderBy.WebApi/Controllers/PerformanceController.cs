using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.LaborManagement.Commands;
using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PerformanceController : ControllerBase
{
    private readonly IMediator _mediator;

    public PerformanceController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<ActionResult<PerformanceMetricDto>> Record([FromBody] CreatePerformanceMetricDto dto)
    {
        var result = await _mediator.Send(new RecordPerformanceCommand(dto));
        return Created($"/api/performance/{result.Id}", result);
    }
}
