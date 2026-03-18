using MediatR;

namespace OrderBy.Application.Features.Restaurants.Commands.CreateRestaurant;

public record CreateRestaurantCommand(string Name, string Address, string Phone) : IRequest<Guid>;
