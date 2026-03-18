using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enums;
using OrderBy.Infrastructure.Persistence;
using OrderBy.WebApi.Controllers;
using Xunit;

namespace OrderBy.Tests.Integration;

public class AdminBranchFlowsIntegrationTests
{
    [Fact]
    public async Task BranchSettings_GetAndUpdate_ReturnsAndPersistsRealData()
    {
        using var db = CreateDbContext();
        var ids = await SeedTenantWithOwnerRestaurantAsync(db);
        var controller = new BranchSettingsController(db);

        var getResult = await controller.GetSettings(ids.TenantId, CancellationToken.None);
        var getOk = Assert.IsType<OkObjectResult>(getResult);
        var getPayload = ToJson(getOk.Value);
        Assert.Equal("Tenant A", getPayload.GetProperty("name").GetString());
        Assert.Equal("Address A", getPayload.GetProperty("address").GetString());
        Assert.Equal("1111", getPayload.GetProperty("phone").GetString());
        Assert.Equal("ownerA@test.com", getPayload.GetProperty("email").GetString());

        var updateResult = await controller.UpdateSettings(ids.TenantId, new UpdateSettingsRequest
        {
            Name = "Tenant A Updated",
            Address = "New Address",
            Phone = "9999",
            Email = "ownerA-updated@test.com"
        }, CancellationToken.None);

        Assert.IsType<OkObjectResult>(updateResult);

        var tenant = await db.Tenants
            .Include(t => t.Owner)
            .Include(t => t.Restaurants)
            .FirstAsync(t => t.Id == ids.TenantId);
        var restaurant = tenant.Restaurants.First();

        Assert.Equal("Tenant A Updated", tenant.Name);
        Assert.Equal("New Address", restaurant.Address);
        Assert.Equal("9999", restaurant.Phone);
        Assert.Equal("ownerA-updated@test.com", tenant.Owner!.Email);
    }

    [Fact]
    public async Task DashboardBranch_Endpoints_AreScopedByTenant()
    {
        using var db = CreateDbContext();
        var ids = await SeedDashboardDataAsync(db);
        var controller = new DashboardController(db);

        var statsResult = await controller.GetBranchStats(ids.TenantAId, CancellationToken.None);
        var statsOk = Assert.IsType<OkObjectResult>(statsResult);
        var stats = ToJson(statsOk.Value);
        Assert.Equal(2, stats.GetProperty("totalOrders").GetInt32());

        var ordersResult = await controller.GetBranchOrders(ids.TenantAId, CancellationToken.None);
        var ordersOk = Assert.IsType<OkObjectResult>(ordersResult);
        var orders = ToJson(ordersOk.Value);
        Assert.Equal(2, orders.GetArrayLength());
    }

    [Fact]
    public async Task SubscriptionPlans_CRUD_Works()
    {
        using var db = CreateDbContext();
        var controller = new SubscriptionPlansController(db);

        var createResult = await controller.Create(new UpsertSubscriptionPlanRequest
        {
            Name = "Integration Plan",
            Price = 49,
            MaxRestaurants = 1,
            MaxTables = 15,
            MaxUsers = 3,
            MaxProducts = 80,
            HasAnalytics = true,
            HasAdvancedReporting = false
        }, CancellationToken.None);

        var createOk = Assert.IsType<OkObjectResult>(createResult);
        var created = ToJson(createOk.Value);
        var planId = created.GetProperty("id").GetGuid();

        var updateResult = await controller.Update(planId, new UpsertSubscriptionPlanRequest
        {
            Name = "Integration Plan Updated",
            Price = 59,
            MaxRestaurants = 2,
            MaxTables = 20,
            MaxUsers = 5,
            MaxProducts = 120,
            HasAnalytics = true,
            HasAdvancedReporting = true
        }, CancellationToken.None);
        Assert.IsType<OkObjectResult>(updateResult);

        var listResult = await controller.GetAll(CancellationToken.None);
        var listOk = Assert.IsType<OkObjectResult>(listResult);
        var plans = ToJson(listOk.Value);
        Assert.Contains(plans.EnumerateArray(), p =>
            p.GetProperty("id").GetGuid() == planId &&
            p.GetProperty("name").GetString() == "Integration Plan Updated");

        var deleteResult = await controller.Delete(planId, CancellationToken.None);
        Assert.IsType<NoContentResult>(deleteResult);
    }

    private static ApplicationDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new ApplicationDbContext(options);
    }

    private static async Task<(Guid TenantId, Guid OwnerId)> SeedTenantWithOwnerRestaurantAsync(ApplicationDbContext db)
    {
        var owner = new User
        {
            Id = Guid.NewGuid(),
            Name = "Owner A",
            Email = "ownerA@test.com",
            PasswordHash = "hash",
            Role = UserRole.Owner
        };

        var tenant = new Tenant
        {
            Id = Guid.NewGuid(),
            Name = "Tenant A",
            Subdomain = "tenant-a",
            OwnerId = owner.Id,
            Owner = owner
        };
        owner.TenantId = tenant.Id;

        var restaurant = new Restaurant
        {
            Id = Guid.NewGuid(),
            Name = "Rest A",
            Address = "Address A",
            Phone = "1111",
            OwnerId = owner.Id,
            Owner = owner,
            TenantId = tenant.Id
        };

        db.Users.Add(owner);
        db.Tenants.Add(tenant);
        db.Restaurants.Add(restaurant);
        await db.SaveChangesAsync();
        return (tenant.Id, owner.Id);
    }

    private static async Task<(Guid TenantAId, Guid TenantBId)> SeedDashboardDataAsync(ApplicationDbContext db)
    {
        var tenantA = new Tenant { Id = Guid.NewGuid(), Name = "Tenant A", Subdomain = "a" };
        var tenantB = new Tenant { Id = Guid.NewGuid(), Name = "Tenant B", Subdomain = "b" };
        db.Tenants.AddRange(tenantA, tenantB);

        db.CustomerOrders.Add(new CustomerOrder
        {
            Id = Guid.NewGuid(),
            TenantId = tenantA.Id,
            UserId = Guid.NewGuid(),
            OrderDate = DateTime.UtcNow,
            Status = OrderBy.Domain.Entities.OrderStatus.Created,
            PaymentStatus = PaymentStatus.Pending,
            DeliveryType = DeliveryType.Pickup,
            PaymentMethod = PaymentMethod.Cash,
            Items = new List<OrderItem>
            {
                new() { Id = Guid.NewGuid(), ProductId = Guid.NewGuid(), ProductName = "Burger A1", Quantity = 1, Price = 1000 }
            }
        });

        db.CustomerOrders.Add(new CustomerOrder
        {
            Id = Guid.NewGuid(),
            TenantId = tenantA.Id,
            UserId = Guid.NewGuid(),
            OrderDate = DateTime.UtcNow,
            Status = OrderBy.Domain.Entities.OrderStatus.Completed,
            PaymentStatus = PaymentStatus.Completed,
            DeliveryType = DeliveryType.Delivery,
            PaymentMethod = PaymentMethod.Transfer,
            DeliveryFee = 200,
            Items = new List<OrderItem>
            {
                new() { Id = Guid.NewGuid(), ProductId = Guid.NewGuid(), ProductName = "Burger A2", Quantity = 2, Price = 1200 }
            }
        });

        db.CustomerOrders.Add(new CustomerOrder
        {
            Id = Guid.NewGuid(),
            TenantId = tenantB.Id,
            UserId = Guid.NewGuid(),
            OrderDate = DateTime.UtcNow,
            Status = OrderBy.Domain.Entities.OrderStatus.Completed,
            PaymentStatus = PaymentStatus.Completed,
            DeliveryType = DeliveryType.Pickup,
            PaymentMethod = PaymentMethod.Transfer,
            Items = new List<OrderItem>
            {
                new() { Id = Guid.NewGuid(), ProductId = Guid.NewGuid(), ProductName = "Burger B1", Quantity = 1, Price = 1500 }
            }
        });

        await db.SaveChangesAsync();
        return (tenantA.Id, tenantB.Id);
    }

    private static JsonElement ToJson(object? value)
    {
        var json = JsonSerializer.Serialize(value);
        return JsonSerializer.Deserialize<JsonElement>(json);
    }
}
