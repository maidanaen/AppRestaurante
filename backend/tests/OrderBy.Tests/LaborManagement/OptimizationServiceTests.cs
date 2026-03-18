using Moq;
using Xunit;
using OrderBy.Application.Features.LaborManagement.Services;
using OrderBy.Application.Interfaces;
using OrderBy.Application.Features.LaborManagement.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Tests.LaborManagement;

public class OptimizationServiceTests
{
    private readonly Mock<IStaffRepository> _staffRepoMock;
    private readonly Mock<IScheduleRepository> _scheduleRepoMock;
    private readonly Mock<IDemandPredictionService> _demandServiceMock;
    private readonly OptimizationService _service;

    public OptimizationServiceTests()
    {
        _staffRepoMock = new Mock<IStaffRepository>();
        _scheduleRepoMock = new Mock<IScheduleRepository>();
        _demandServiceMock = new Mock<IDemandPredictionService>();
        _service = new OptimizationService(
            _staffRepoMock.Object,
            _scheduleRepoMock.Object,
            _demandServiceMock.Object);
    }

    [Fact]
    public async Task OptimizeScheduleAsync_ValidRequest_ReturnsShifts()
    {
        var restaurantId = Guid.NewGuid();
        var date = DateTime.Now.Date;
        
        _demandServiceMock.Setup(d => d.PredictDemandAsync(restaurantId, date, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new LaborDemandPrediction(restaurantId, date, 30, 54, 0.9m));

        var staff = new List<Staff>
        {
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Chef, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Chef, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Waiter, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Waiter, IsActive = true }
        };

        _staffRepoMock.Setup(r => r.GetByRestaurantIdAsync(restaurantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);

        var result = await _service.OptimizeScheduleAsync(restaurantId, date, CancellationToken.None);

        Assert.NotNull(result);
        Assert.NotEmpty(result);
    }

    [Fact]
    public async Task OptimizeScheduleAsync_HighDemand_IncludesMoreRoles()
    {
        var restaurantId = Guid.NewGuid();
        var date = DateTime.Now.Date;

        _demandServiceMock.Setup(d => d.PredictDemandAsync(restaurantId, date, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new LaborDemandPrediction(restaurantId, date, 50, 90, 0.9m));

        var staff = new List<Staff>
        {
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Chef, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Waiter, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Host, IsActive = true },
            new Staff { Id = Guid.NewGuid(), Role = StaffRole.Bartender, IsActive = true }
        };

        _staffRepoMock.Setup(r => r.GetByRestaurantIdAsync(restaurantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);

        var result = (await _service.OptimizeScheduleAsync(restaurantId, date, CancellationToken.None)).ToList();

        var roles = result.Select(s => s.Role).Distinct().ToList();
        Assert.Contains(StaffRole.Host, roles);
        Assert.Contains(StaffRole.Bartender, roles);
    }
}
