using OrderBy.Domain.DTOs;

namespace OrderBy.Application.Common.Interfaces;

public interface IPredictiveDemandService
{
    Task<DemandPrediction> GetDailyDemandPredictionAsync(string itemId, DateTime date);
}
