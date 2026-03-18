using System.Reflection;
using Microsoft.Extensions.DependencyInjection;
using MediatR;
using FluentValidation;
using OrderBy.Application.Common.Behaviours;
using OrderBy.Application.Interfaces;
using OrderBy.Application.Features.Recommendations.Services;
using OrderBy.Application.Features.Recommendations.Strategies;
using OrderBy.Application.Features.LaborManagement.Services;

namespace OrderBy.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(DependencyInjection).Assembly));
        services.AddAutoMapper(cfg => cfg.AddMaps(typeof(DependencyInjection).Assembly));
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        services.AddScoped<IRecommendationService, RecommendationService>();
        services.AddScoped<IRecommendationStrategy, PopularityStrategy>();
        services.AddScoped<IRecommendationStrategy, ProfitMarginStrategy>();
        services.AddScoped<IRecommendationStrategy, DinerHistoryStrategy>();

        services.AddScoped<IStaffScheduleService, StaffScheduleService>();
        services.AddScoped<IDemandPredictionService, DemandPredictionService>();
        services.AddScoped<IOptimizationService, OptimizationService>();
        services.AddScoped<IPerformanceTrackingService, PerformanceTrackingService>();

        return services;
    }
}
