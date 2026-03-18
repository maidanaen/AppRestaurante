using MediatR;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.Application.Features.Restaurants.Commands.CreateRestaurant;

namespace OrderBy.Application.Features.Restaurants.Commands.CreateRestaurant;

public class CreateRestaurantCommandHandler : IRequestHandler<CreateRestaurantCommand, Guid>
{
    private readonly IRestaurantRepository _repository;
    
    public CreateRestaurantCommandHandler(IRestaurantRepository repository)
    {
        _repository = repository;
    }

    public async Task<Guid> Handle(CreateRestaurantCommand request, CancellationToken cancellationToken)
    {
        var restaurant = new Restaurant
        {
            Name = request.Name,
            Address = request.Address,
            Phone = request.Phone
        };
        
        await _repository.CreateAsync(restaurant, cancellationToken);
        return restaurant.Id;
    }
}
