using MediatR;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.Login;

public record LoginCommand(string Email, string Password) : IRequest<AuthResponse>;
