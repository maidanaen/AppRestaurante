using OrderBy.Application.Common.Interfaces;
using OrderBy.Domain.DTOs;

namespace OrderBy.Infrastructure.Services;

public class MovingAverageDemandService : IPredictiveDemandService
{
    public async Task<DemandPrediction> GetDailyDemandPredictionAsync(string itemId, DateTime date)
    {
        // TODO: Implement moving average logic
        await Task.CompletedTask;
        return new DemandPrediction(itemId, 10, date);
    }
}
