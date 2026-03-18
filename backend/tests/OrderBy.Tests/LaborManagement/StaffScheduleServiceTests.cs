using Moq;
using Xunit;
using OrderBy.Application.Features.LaborManagement.Services;
using OrderBy.Application.Interfaces;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.Tests.LaborManagement;

public class StaffScheduleServiceTests
{
    private readonly Mock<IStaffRepository> _staffRepoMock;
    private readonly Mock<IScheduleRepository> _scheduleRepoMock;
    private readonly Mock<MediatR.IMediator> _mediatorMock;
    private readonly StaffScheduleService _service;

    public StaffScheduleServiceTests()
    {
        _staffRepoMock = new Mock<IStaffRepository>();
        _scheduleRepoMock = new Mock<IScheduleRepository>();
        _mediatorMock = new Mock<MediatR.IMediator>();
        _service = new StaffScheduleService(
            _staffRepoMock.Object,
            _scheduleRepoMock.Object,
            _mediatorMock.Object);
    }

    [Fact]
    public async Task AssignShiftAsync_ValidShift_ReturnsShift()
    {
        var staffId = Guid.NewGuid();
        var scheduleId = Guid.NewGuid();
        var staff = new Staff { Id = staffId, Role = StaffRole.Chef };
        var schedule = new Schedule { Id = scheduleId };
        var shift = new Shift { StaffId = staffId, ScheduleId = scheduleId, Role = StaffRole.Chef };

        _staffRepoMock.Setup(r => r.GetByIdAsync(staffId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);
        _scheduleRepoMock.Setup(r => r.GetByIdAsync(scheduleId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(schedule);
        _staffRepoMock.Setup(r => r.UpdateAsync(It.IsAny<Staff>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var result = await _service.AssignShiftAsync(shift, CancellationToken.None);

        Assert.NotNull(result);
        Assert.Equal(staffId, result.StaffId);
    }

    [Fact]
    public async Task AssignShiftAsync_StaffNotFound_ThrowsException()
    {
        var shift = new Shift { StaffId = Guid.NewGuid(), ScheduleId = Guid.NewGuid() };
        
        _staffRepoMock.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Staff?)null);

        await Assert.ThrowsAsync<InvalidOperationException>(() => 
            _service.AssignShiftAsync(shift, CancellationToken.None));
    }

    [Fact]
    public async Task GetShiftsByStaffAsync_WithShifts_ReturnsShifts()
    {
        var staffId = Guid.NewGuid();
        var shifts = new List<Shift>
        {
            new Shift { StaffId = staffId, StartTime = DateTime.Now.AddDays(-1), EndTime = DateTime.Now },
            new Shift { StaffId = staffId, StartTime = DateTime.Now, EndTime = DateTime.Now.AddDays(1) }
        };
        var staff = new Staff { Id = staffId, Shifts = shifts };

        _staffRepoMock.Setup(r => r.GetByIdAsync(staffId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(staff);

        var result = await _service.GetShiftsByStaffAsync(staffId, DateTime.MinValue, DateTime.MaxValue, CancellationToken.None);

        Assert.Equal(2, result.Count());
    }
}
