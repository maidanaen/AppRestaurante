namespace OrderBy.Application.Interfaces;

using OrderBy.Domain.Entities;

public interface IRecommendationService
{
    Task<IEnumerable<Product>> GetRecommendationsAsync(int dinerId, CancellationToken ct);
}
