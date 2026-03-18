using MediatR;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Domain.Events;

public record ShiftAssignedEvent(Shift Shift) : IDomainEvent, INotification;
public record PerformanceRecordedEvent(PerformanceMetric Metric) : IDomainEvent, INotification;
public record BadgeEarnedEvent(Badge Badge) : IDomainEvent, INotification;
