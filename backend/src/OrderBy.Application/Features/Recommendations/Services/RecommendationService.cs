using OrderBy.Application.Features.Recommendations.Strategies;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.Recommendations.Services;

public class RecommendationService : IRecommendationService
{
    private readonly IEnumerable<IRecommendationStrategy> _strategies;

    public RecommendationService(IEnumerable<IRecommendationStrategy> strategies)
    {
        _strategies = strategies;
    }

    public async Task<IEnumerable<Product>> GetRecommendationsAsync(int dinerId, CancellationToken ct)
    {
        var recommendations = new List<Product>();
        foreach (var strategy in _strategies)
        {
            var result = await strategy.GetRecommendationsAsync(dinerId, ct);
            recommendations.AddRange(result);
        }
        return recommendations.Distinct();
    }
}
