using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.PredictiveDashboard.Services;
using OrderBy.Domain.DTOs;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PredictiveVisibilityController : ControllerBase
{
    private readonly PredictiveDashboardService _dashboardService;

    public PredictiveVisibilityController(PredictiveDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("{restaurantId}")]
    public async Task<ActionResult<IEnumerable<DemandPrediction>>> Get(string restaurantId)
    {
        return Ok(await _dashboardService.GetDashboardDataAsync(restaurantId));
    }
}
