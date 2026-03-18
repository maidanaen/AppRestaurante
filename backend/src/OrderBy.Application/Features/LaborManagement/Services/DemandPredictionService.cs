using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.Application.Features.LaborManagement.Services;

public interface IDemandPredictionService
{
    Task<LaborDemandPrediction> PredictDemandAsync(Guid restaurantId, DateTime date, CancellationToken ct);
}

public class DemandPredictionService : IDemandPredictionService
{
    public Task<LaborDemandPrediction> PredictDemandAsync(Guid restaurantId, DateTime date, CancellationToken ct)
    {
        var dayOfWeek = date.DayOfWeek;
        var isWeekend = dayOfWeek is DayOfWeek.Friday or DayOfWeek.Saturday or DayOfWeek.Sunday;
        var isLunchHour = date.Hour is >= 11 and <= 14;
        var isDinnerHour = date.Hour is >= 18 and <= 21;

        var baseOrders = isWeekend ? 40 : 25;
        var hourMultiplier = (isLunchHour || isDinnerHour) ? 1.5m : 0.6m;

        var predictedOrders = (int)(baseOrders * hourMultiplier);
        var predictedCustomers = (int)(predictedOrders * 1.8m);
        
        var confidence = CalculateConfidence(date);

        return Task.FromResult(new LaborDemandPrediction(
            restaurantId,
            date,
            predictedOrders,
            predictedCustomers,
            confidence
        ));
    }

    private decimal CalculateConfidence(DateTime date)
    {
        var daysFromNow = (date.Date - DateTime.UtcNow.Date).Days;
        
        if (daysFromNow < 7) return 0.9m;
        if (daysFromNow < 14) return 0.7m;
        if (daysFromNow < 30) return 0.5m;
        return 0.3m;
    }
}
