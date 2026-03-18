using OrderBy.Application.Common.Interfaces;
using OrderBy.Domain.DTOs;

namespace OrderBy.Application.Features.PredictiveDashboard.Services;

public class PredictiveDashboardService
{
    private readonly IPredictiveDemandService _demandService;

    public PredictiveDashboardService(IPredictiveDemandService demandService)
    {
        _demandService = demandService;
    }

    public async Task<IEnumerable<DemandPrediction>> GetDashboardDataAsync(string restaurantId)
    {
        // TODO: Fetch predictive usage for next 7 days per item
        return new List<DemandPrediction>();
    }
}
