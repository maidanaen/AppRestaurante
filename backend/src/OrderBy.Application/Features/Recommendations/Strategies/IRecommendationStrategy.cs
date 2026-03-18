using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.Recommendations.Strategies;

public interface IRecommendationStrategy
{
    Task<IEnumerable<Product>> GetRecommendationsAsync(int dinerId, CancellationToken ct);
}
