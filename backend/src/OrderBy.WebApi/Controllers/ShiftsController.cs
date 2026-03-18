using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.LaborManagement.Commands;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Application.Features.LaborManagement.Queries;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShiftsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ShiftsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("staff/{staffId:guid}")]
    public async Task<ActionResult<IEnumerable<ShiftDto>>> GetByStaff(
        Guid staffId, 
        [FromQuery] DateTime from, 
        [FromQuery] DateTime to)
    {
        var result = await _mediator.Send(new GetShiftsByStaffQuery(staffId, from, to));
        return Ok(result);
    }

    [HttpGet("schedule/{scheduleId:guid}")]
    public async Task<ActionResult<IEnumerable<ShiftDto>>> GetBySchedule(Guid scheduleId)
    {
        var result = await _mediator.Send(new GetShiftsByScheduleQuery(scheduleId));
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<ShiftDto>> Assign([FromBody] CreateShiftDto dto)
    {
        var result = await _mediator.Send(new AssignShiftCommand(dto));
        return CreatedAtAction(nameof(GetByStaff), new { staffId = dto.StaffId }, result);
    }
}
