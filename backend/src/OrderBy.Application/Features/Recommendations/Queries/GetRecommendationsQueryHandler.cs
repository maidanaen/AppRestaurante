using MediatR;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.Recommendations.Queries;

public class GetRecommendationsQueryHandler : IRequestHandler<GetRecommendationsQuery, IEnumerable<Product>>
{
    private readonly IRecommendationService _recommendationService;

    public GetRecommendationsQueryHandler(IRecommendationService recommendationService)
    {
        _recommendationService = recommendationService;
    }

    public async Task<IEnumerable<Product>> Handle(GetRecommendationsQuery request, CancellationToken cancellationToken)
    {
        return await _recommendationService.GetRecommendationsAsync(request.DinerId, cancellationToken);
    }
}
