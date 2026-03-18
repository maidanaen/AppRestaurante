using OrderBy.Domain.Entities;
using OrderBy.Application.Features.Recommendations.Strategies;

namespace OrderBy.Application.Features.Recommendations.Strategies;

public class PopularityStrategy : IRecommendationStrategy
{
    public async Task<IEnumerable<Product>> GetRecommendationsAsync(int dinerId, CancellationToken ct)
    {
        // TODO: Implement logic
        return await Task.FromResult(new List<Product>());
    }
}
