using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Application.Features.LaborManagement.Services;

public interface IGamificationService
{
    Task<Badge> AwardBadgeAsync(Guid staffId, BadgeType badgeType, string? description = null, CancellationToken ct = default);
    Task<int> AddPointsAsync(Guid staffId, int points, CancellationToken ct = default);
    Task<IEnumerable<Staff>> GetLeaderboardAsync(Guid restaurantId, int top = 10, CancellationToken ct = default);
    Task<int> GetPointsAsync(Guid staffId, CancellationToken ct = default);
}

public class GamificationService : IGamificationService
{
    private readonly IStaffRepository _staffRepository;
    private readonly Dictionary<Guid, int> _staffPoints = new();

    private static readonly Dictionary<BadgeType, int> BadgePoints = new()
    {
        { BadgeType.OnTimePro, 50 },
        { BadgeType.TeamPlayer, 75 },
        { BadgeType.HighPerformer, 100 },
        { BadgeType.PerfectWeek, 150 },
        { BadgeType.GoldenShift, 200 }
    };

    public GamificationService(IStaffRepository staffRepository)
    {
        _staffRepository = staffRepository;
    }

    public async Task<Badge> AwardBadgeAsync(Guid staffId, BadgeType badgeType, string? description = null, CancellationToken ct = default)
    {
        var staff = await _staffRepository.GetByIdAsync(staffId, ct);
        if (staff == null)
            throw new InvalidOperationException("Staff not found");

        var badge = new Badge
        {
            StaffId = staffId,
            Type = badgeType,
            Description = description ?? GetBadgeDescription(badgeType),
            EarnedAt = DateTime.UtcNow
        };

        staff.Badges.Add(badge);
        
        var points = BadgePoints.GetValueOrDefault(badgeType, 25);
        AddPointsInternal(staffId, points);
        
        await _staffRepository.UpdateAsync(staff, ct);
        
        return badge;
    }

    public Task<int> AddPointsAsync(Guid staffId, int points, CancellationToken ct = default)
    {
        var currentPoints = AddPointsInternal(staffId, points);
        return Task.FromResult(currentPoints);
    }

    public async Task<IEnumerable<Staff>> GetLeaderboardAsync(Guid restaurantId, int top = 10, CancellationToken ct = default)
    {
        var staff = await _staffRepository.GetByRestaurantIdAsync(restaurantId, ct);
        
        return staff
            .OrderByDescending(s => GetTotalPoints(s.Id))
            .ThenByDescending(s => s.Badges.Count)
            .Take(top)
            .ToList();
    }

    public Task<int> GetPointsAsync(Guid staffId, CancellationToken ct = default)
    {
        return Task.FromResult(GetTotalPoints(staffId));
    }

    private int AddPointsInternal(Guid staffId, int points)
    {
        if (!_staffPoints.ContainsKey(staffId))
            _staffPoints[staffId] = 0;
        
        _staffPoints[staffId] += points;
        return _staffPoints[staffId];
    }

    private int GetTotalPoints(Guid staffId)
    {
        return _staffPoints.GetValueOrDefault(staffId, 0);
    }

    private static string GetBadgeDescription(BadgeType badgeType)
    {
        return badgeType switch
        {
            BadgeType.OnTimePro => "Awarded for consistently arriving on time",
            BadgeType.TeamPlayer => "Recognized for exceptional teamwork",
            BadgeType.HighPerformer => "Achieved outstanding performance metrics",
            BadgeType.PerfectWeek => "Completed a perfect week with zero issues",
            BadgeType.GoldenShift => "Worked a highly profitable peak shift",
            _ => "Achievement unlocked"
        };
    }
}
