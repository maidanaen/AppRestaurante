using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Domain.Enumerations;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeedController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SeedController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Seed sample data for testing
    /// </summary>
    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> Seed(CancellationToken ct)
    {
        // Use unique IDs to avoid conflicts
        var tenantId = Guid.NewGuid();
        var ownerUserId = Guid.NewGuid();

        // Check if restaurant already exists
        var existingRestaurant = await _context.Restaurants.FirstOrDefaultAsync(ct);
        if (existingRestaurant != null)
            return Ok(new { message = "Data already seeded" });

        // Create Owner User first
        var ownerUser = new OrderBy.Domain.Entities.User
        {
            Id = ownerUserId,
            Email = "admin@laestancia.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123", workFactor: 12),
            Name = "Admin Restaurant",
            Role = OrderBy.Domain.Entities.UserRole.Owner
        };
        _context.Users.Add(ownerUser);

        // Create Tenant
        var tenant = new OrderBy.Domain.Entities.Tenant
        {
            Id = tenantId,
            Name = "La Estancia del Asado",
            Subdomain = "la-estancia"
        };
        _context.Tenants.Add(tenant);

        // Create Restaurant
        var restaurant = new OrderBy.Domain.Entities.Restaurant
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId,
            Name = "La Estancia del Asado",
            Address = "Av. Corrientes 1234, CABA",
            Phone = "+54 11 1234 5678",
            LogoUrl = ""
        };
        _context.Restaurants.Add(restaurant);

        // Create Categories
        var categories = new List<OrderBy.Domain.Entities.Category>
        {
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Populares", Description = "⭐" },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Entradas", Description = "🥗" },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Carnes", Description = "🥩" },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Pizzas", Description = "🍕" },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Bebidas", Description = "🥤" },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Postres", Description = "🍰" }
        };
        _context.Categories.AddRange(categories);

        // Create Products
        var products = new List<OrderBy.Domain.Entities.Product>
        {
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Bife de Chorizo", Description = "Corte premium de 400g", Price = 4500, CategoryId = categories[2].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Hamburguesa Clásica", Description = "Doble carne, cheddar, panceta", Price = 2800, CategoryId = categories[2].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Pizza Margherita", Description = "Salsa, muzzarella, albahaca", Price = 3200, CategoryId = categories[3].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Ensalada César", Description = "Lechuga, crutones, parmesan", Price = 1800, CategoryId = categories[1].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Coca Cola 500ml", Description = "Bebida fría", Price = 500, CategoryId = categories[4].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Tiramisú", Description = "Postre italiano tradicional", Price = 1200, CategoryId = categories[5].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Asado de Tira", Description = "Corte tradicional argentino", Price = 3800, CategoryId = categories[2].Id, IsAvailable = true },
            new() { Id = Guid.NewGuid(), TenantId = tenantId, Name = "Empanadas (x6)", Description = "Carne, pollo, jamón y queso", Price = 2100, CategoryId = categories[1].Id, IsAvailable = true }
        };
        _context.Products.AddRange(products);

        await _context.SaveChangesAsync(ct);

        return Ok(new { 
            message = "Seed completed successfully",
            restaurant = "La Estancia del Asado",
            tenantId = tenantId,
            categories = categories.Count,
            products = products.Count
        });
    }
}
