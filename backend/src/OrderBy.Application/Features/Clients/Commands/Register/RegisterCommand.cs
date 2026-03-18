using MediatR;
using OrderBy.Application.Features.Clients.DTOs;

namespace OrderBy.Application.Features.Clients.Commands.Register;

public record RegisterCommand(
    string Email, 
    string Password, 
    string Name, 
    string? Phone
) : IRequest<AuthResponse>;
