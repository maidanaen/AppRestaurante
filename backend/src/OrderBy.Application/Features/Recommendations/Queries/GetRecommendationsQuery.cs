using MediatR;
using OrderBy.Domain.Entities;

namespace OrderBy.Application.Features.Recommendations.Queries;

public record GetRecommendationsQuery(int DinerId) : IRequest<IEnumerable<Product>>;
