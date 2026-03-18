using Moq;
using Xunit;
using OrderBy.Application.Features.LaborManagement.Services;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Tests.LaborManagement;

public class GamificationServiceTests
{
    private readonly Mock<IStaffRepository> _staffRepoMock;
    private readonly GamificationService _service;

    public GamificationServiceTests()
    {
        _staffRepoMock = new Mock<IStaffRepository>();
        _service = new GamificationService(_staffRepoMock.Object);
    }

    [Fact]
    public async Task AwardBadgeAsync_ValidStaff_ReturnsBadge()
    {
        var staffId = Guid.NewGuid();
        var staff = new Staff { Id = staffId, Badges = new List<Badge>() };

        _staffRepoMock.Setup(r => r.GetByIdAsync(staffId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);
        _staffRepoMock.Setup(r => r.UpdateAsync(It.IsAny<Staff>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var result = await _service.AwardBadgeAsync(staffId, BadgeType.OnTimePro, "Test badge", CancellationToken.None);

        Assert.NotNull(result);
        Assert.Equal(BadgeType.OnTimePro, result.Type);
        Assert.Equal(staffId, result.StaffId);
    }

    [Fact]
    public async Task AwardBadgeAsync_StaffNotFound_ThrowsException()
    {
        _staffRepoMock.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Staff?)null);

        await Assert.ThrowsAsync<InvalidOperationException>(() => 
            _service.AwardBadgeAsync(Guid.NewGuid(), BadgeType.HighPerformer, null, CancellationToken.None));
    }

    [Fact]
    public async Task AddPointsAsync_ValidStaff_ReturnsUpdatedPoints()
    {
        var staffId = Guid.NewGuid();

        var result = await _service.AddPointsAsync(staffId, 100, CancellationToken.None);

        Assert.Equal(100, result);
    }

    [Fact]
    public async Task AddPointsAsync_MultipleAdds_AccumulatesPoints()
    {
        var staffId = Guid.NewGuid();

        await _service.AddPointsAsync(staffId, 50, CancellationToken.None);
        await _service.AddPointsAsync(staffId, 75, CancellationToken.None);
        
        var result = await _service.GetPointsAsync(staffId, CancellationToken.None);

        Assert.Equal(125, result);
    }

    [Fact]
    public async Task GetLeaderboardAsync_ReturnsOrderedByPoints()
    {
        var restaurantId = Guid.NewGuid();
        var staff1 = new Staff { Id = Guid.NewGuid(), Badges = new List<Badge>() };
        var staff2 = new Staff { Id = Guid.NewGuid(), Badges = new List<Badge>() };
        var staff3 = new Staff { Id = Guid.NewGuid(), Badges = new List<Badge>() };

        _staffRepoMock.Setup(r => r.GetByRestaurantIdAsync(restaurantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Staff> { staff1, staff2, staff3 });

        await _service.AddPointsAsync(staff1.Id, 50, CancellationToken.None);
        await _service.AddPointsAsync(staff2.Id, 100, CancellationToken.None);
        await _service.AddPointsAsync(staff3.Id, 25, CancellationToken.None);

        var result = await _service.GetLeaderboardAsync(restaurantId, 3, CancellationToken.None);
        var resultList = result.ToList();

        Assert.Equal(3, resultList.Count);
        Assert.Equal(staff2.Id, resultList[0].Id);
    }

    [Fact]
    public async Task GetLeaderboardAsync_TopParameter_LimitsResults()
    {
        var restaurantId = Guid.NewGuid();
        var staff = Enumerable.Range(1, 20)
            .Select(i => new Staff { Id = Guid.NewGuid(), Badges = new List<Badge>() })
            .ToList();

        _staffRepoMock.Setup(r => r.GetByRestaurantIdAsync(restaurantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);

        var result = await _service.GetLeaderboardAsync(restaurantId, 5, CancellationToken.None);

        Assert.Equal(5, result.Count());
    }

    [Theory]
    [InlineData(BadgeType.OnTimePro, 50)]
    [InlineData(BadgeType.TeamPlayer, 75)]
    [InlineData(BadgeType.HighPerformer, 100)]
    [InlineData(BadgeType.PerfectWeek, 150)]
    [InlineData(BadgeType.GoldenShift, 200)]
    public async Task AwardBadgeAsync_AwardsCorrectPoints(BadgeType badgeType, int expectedPoints)
    {
        var staffId = Guid.NewGuid();
        var staff = new Staff { Id = staffId, Badges = new List<Badge>() };

        _staffRepoMock.Setup(r => r.GetByIdAsync(staffId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);
        _staffRepoMock.Setup(r => r.UpdateAsync(It.IsAny<Staff>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        await _service.AwardBadgeAsync(staffId, badgeType, null, CancellationToken.None);

        var points = await _service.GetPointsAsync(staffId, CancellationToken.None);
        Assert.Equal(expectedPoints, points);
    }
}
