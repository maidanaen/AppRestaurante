using MediatR;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.Recommendations.Queries;
using OrderBy.Domain.Entities;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecommendationsController : ControllerBase
{
    private readonly IMediator _mediator;

    public RecommendationsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<ActionResult<IEnumerable<Product>>> GetRecommendations([FromBody] GetRecommendationsRequest request)
    {
        var result = await _mediator.Send(new GetRecommendationsQuery(request.DinerId));
        return Ok(result);
    }
}

public record GetRecommendationsRequest(int DinerId);
