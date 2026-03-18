namespace OrderBy.Application.Features.LaborManagement.DTOs;

public record LaborDemandPrediction(
    Guid RestaurantId,
    DateTime Date,
    int PredictedOrders,
    int PredictedCustomers,
    decimal Confidence
);
