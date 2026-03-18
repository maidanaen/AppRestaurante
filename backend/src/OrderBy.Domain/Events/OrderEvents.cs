using MediatR;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Domain.Events;

public record OrderCreatedEvent(CustomerOrder Order) : IDomainEvent, INotification;
public record OrderStartedEvent(CustomerOrder Order) : IDomainEvent, INotification;
public record OrderCompletedEvent(CustomerOrder Order) : IDomainEvent, INotification;
