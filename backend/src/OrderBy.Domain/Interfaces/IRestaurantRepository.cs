using OrderBy.Domain.Entities;

namespace OrderBy.Domain.Interfaces;

public interface IRestaurantRepository
{
    Task<Restaurant> CreateAsync(Restaurant restaurant, CancellationToken cancellationToken);
    Task<bool> ExistsByNameAsync(string name, CancellationToken cancellationToken);
}
