using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace OrderBy.Infrastructure.Persistence.Repositories;

public class RestaurantRepository : IRestaurantRepository
{
    private readonly ApplicationDbContext _context;
    public RestaurantRepository(ApplicationDbContext context) => _context = context;

    public async Task<Restaurant> CreateAsync(Restaurant restaurant, CancellationToken cancellationToken)
    {
        await _context.Restaurants.AddAsync(restaurant, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
        return restaurant;
    }

    public async Task<bool> ExistsByNameAsync(string name, CancellationToken cancellationToken)
    {
        return await _context.Restaurants.AnyAsync(r => r.Name == name, cancellationToken);
    }
}
