using Xunit;
using OrderBy.Application.Features.LaborManagement.Services;
using OrderBy.Application.Features.LaborManagement.DTOs;

namespace OrderBy.Tests.LaborManagement;

public class DemandPredictionServiceTests
{
    private readonly DemandPredictionService _service;

    public DemandPredictionServiceTests()
    {
        _service = new DemandPredictionService();
    }

    [Theory]
    [InlineData(DayOfWeek.Saturday, 11, 60)]
    [InlineData(DayOfWeek.Saturday, 19, 60)]
    [InlineData(DayOfWeek.Monday, 12, 37)]
    [InlineData(DayOfWeek.Monday, 9, 15)]
    public async Task PredictDemandAsync_ReturnsCorrectPrediction(DayOfWeek dayOfWeek, int hour, int expectedMinCustomers)
    {
        var restaurantId = Guid.NewGuid();
        var date = DateTime.SpecifyKind(DateTime.Now.Date.AddDays(7).AddHours(hour), DateTimeKind.Unspecified);
        if (date.DayOfWeek != dayOfWeek)
        {
            var diff = ((int)dayOfWeek - (int)date.DayOfWeek + 7) % 7;
            date = date.AddDays(diff);
        }

        var result = await _service.PredictDemandAsync(restaurantId, date, CancellationToken.None);

        Assert.NotNull(result);
        Assert.Equal(restaurantId, result.RestaurantId);
        Assert.True(result.PredictedCustomers >= expectedMinCustomers);
    }

    [Fact]
    public async Task PredictDemandAsync_Weekend_HigherPrediction()
    {
        var restaurantId = Guid.NewGuid();
        var saturday = GetNextDayOfWeek(DayOfWeek.Saturday).AddHours(12);
        var monday = GetNextDayOfWeek(DayOfWeek.Monday).AddHours(12);

        var weekendResult = await _service.PredictDemandAsync(restaurantId, saturday, CancellationToken.None);
        var weekdayResult = await _service.PredictDemandAsync(restaurantId, monday, CancellationToken.None);

        Assert.True(weekendResult.PredictedCustomers > weekdayResult.PredictedCustomers);
    }

    [Fact]
    public async Task PredictDemandAsync_PeakHours_HigherPrediction()
    {
        var restaurantId = Guid.NewGuid();
        var peakDate = GetNextDayOfWeek(DayOfWeek.Friday).AddHours(19);
        var offPeakDate = GetNextDayOfWeek(DayOfWeek.Friday).AddHours(9);

        var peakResult = await _service.PredictDemandAsync(restaurantId, peakDate, CancellationToken.None);
        var offPeakResult = await _service.PredictDemandAsync(restaurantId, offPeakDate, CancellationToken.None);

        Assert.True(peakResult.PredictedCustomers > offPeakResult.PredictedCustomers);
    }

    private static DateTime GetNextDayOfWeek(DayOfWeek dayOfWeek)
    {
        var result = DateTime.Now.Date;
        while (result.DayOfWeek != dayOfWeek)
            result = result.AddDays(1);
        return result;
    }
}
