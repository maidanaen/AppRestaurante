using Microsoft.AspNetCore.Mvc;
using Moq;
using OrderBy.Application.Common.Token;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Interfaces;
using OrderBy.WebApi.Controllers;
using Xunit;

namespace OrderBy.Tests.Auth;

public class AuthControllerTests
{
    [Fact]
    public async Task Login_ReturnsOk_WhenPasswordHashIsValid()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var request = new LoginRequest
        {
            Email = "owner@test.com",
            Password = "Admin123!"
        };

        var userRepository = new Mock<IUserRepository>();
        userRepository
            .Setup(r => r.GetByEmailAsync(request.Email, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new User
            {
                Id = userId,
                TenantId = tenantId,
                Email = request.Email,
                Role = UserRole.Owner,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12)
            });

        var tokenService = new Mock<ITokenService>();
        tokenService
            .Setup(t => t.GenerateToken(userId, request.Email, tenantId, UserRole.Owner.ToString()))
            .Returns("token-123");

        var controller = new AuthController(userRepository.Object, tokenService.Object);

        var result = await controller.Login(request, CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result);
        var payload = Assert.IsType<LoginResponse>(ok.Value);
        Assert.Equal("token-123", payload.Token);
        Assert.Equal(tenantId, payload.TenantId);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenPasswordIsInvalid()
    {
        var request = new LoginRequest
        {
            Email = "owner@test.com",
            Password = "wrong-password"
        };

        var userRepository = new Mock<IUserRepository>();
        userRepository
            .Setup(r => r.GetByEmailAsync(request.Email, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new User
            {
                Email = request.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!", workFactor: 12),
                Role = UserRole.Owner
            });

        var tokenService = new Mock<ITokenService>();
        var controller = new AuthController(userRepository.Object, tokenService.Object);

        var result = await controller.Login(request, CancellationToken.None);

        Assert.IsType<UnauthorizedObjectResult>(result);
    }
}
