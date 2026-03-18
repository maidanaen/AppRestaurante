using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.LaborManagement.Commands;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Application.Features.LaborManagement.Queries;
using OrderBy.Domain.Enumerations;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StaffController : ControllerBase
{
    private readonly IMediator _mediator;

    public StaffController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{staffId:guid}")]
    public async Task<ActionResult<StaffDto>> GetById(Guid staffId)
    {
        var result = await _mediator.Send(new GetStaffByIdQuery(staffId));
        return Ok(result);
    }

    [HttpGet("restaurant/{restaurantId:guid}")]
    public async Task<ActionResult<IEnumerable<StaffDto>>> GetByRestaurant(Guid restaurantId)
    {
        var result = await _mediator.Send(new GetStaffByRestaurantQuery(restaurantId));
        return Ok(result);
    }

    [HttpGet("role/{restaurantId:guid}")]
    public async Task<ActionResult<IEnumerable<StaffDto>>> GetByRole(Guid restaurantId, [FromQuery] StaffRole role)
    {
        var result = await _mediator.Send(new GetStaffByRoleQuery(restaurantId, role));
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<StaffDto>> Create([FromBody] CreateStaffDto dto)
    {
        var result = await _mediator.Send(new CreateStaffCommand(dto));
        return CreatedAtAction(nameof(GetById), new { staffId = result.Id }, result);
    }
}
