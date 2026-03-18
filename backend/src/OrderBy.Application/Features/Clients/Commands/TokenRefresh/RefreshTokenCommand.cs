using MediatR;
using OrderBy.Application.Common.Token;
using OrderBy.Application.Common.Tenant;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Clients.Commands.RefreshToken;

public record RefreshTokenCommand(string RefreshToken) : IRequest<AuthResponse>;
