using Hangfire;
using OrderBy.Application.Common.Interfaces;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Interfaces;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Infrastructure.Persistence.Repositories;
using OrderBy.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace OrderBy.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(connectionString,
                builder => builder.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName)));

        services.AddHangfire(config => config.UseSqlServerStorage(connectionString));
        services.AddHangfireServer();

        // Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRestaurantRepository, RestaurantRepository>();
        services.AddScoped<IPurchaseOrderRepository, PurchaseOrderRepository>();
        services.AddScoped<IScheduleRepository, ScheduleRepository>();
        
        // Repositories for MediatR
        services.AddScoped<IStaffRepository, StaffRepository>();
        services.AddScoped<ICustomerOrderRepository, CustomerOrderRepository>();
        services.AddScoped<IPerformanceRepository, PerformanceRepository>();
        services.AddScoped<IClientRepository, ClientRepository>();
        
        // Services
        services.AddScoped<IKitchenCapacityMonitor, KitchenCapacityMonitor>();
        services.AddScoped<IPredictiveDemandService, MovingAverageDemandService>();

        return services;
    }
}
