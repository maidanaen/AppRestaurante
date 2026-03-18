using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderBy.Application.Features.Clients.Commands.CreateAddress;
using OrderBy.Application.Features.Clients.Commands.DeleteAddress;
using OrderBy.Application.Features.Clients.Commands.Login;
using OrderBy.Application.Features.Clients.Commands.Register;
using OrderBy.Application.Features.Clients.Commands.SetDefaultAddress;
using OrderBy.Application.Features.Clients.Commands.TokenRefresh;
using OrderBy.Application.Features.Clients.Commands.UpdateAddress;
using OrderBy.Application.Features.Clients.Commands.UpdateProfile;
using OrderBy.Application.Features.Clients.DTOs;
using OrderBy.Application.Features.Clients.Queries.GetAddresses;
using OrderBy.Application.Features.Clients.Queries.GetProfile;
using OrderBy.Application.Common.Tenant;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ClientsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] ClientRegisterRequest request, CancellationToken ct)
    {
        if (!TenantContext.CurrentTenantId.HasValue)
        {
            return BadRequest(new { message = "Missing tenant context. Provide X-Restaurant-Slug or X-Tenant-Id header." });
        }

        try
        {
            var response = await _mediator.Send(new RegisterCommand(request.Email, request.Password, request.Name, request.Phone), ct);
            return Ok(response);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] ClientLoginRequest request, CancellationToken ct)
    {
        if (!TenantContext.CurrentTenantId.HasValue)
        {
            return BadRequest(new { message = "Missing tenant context. Provide X-Restaurant-Slug or X-Tenant-Id header." });
        }

        try
        {
            var response = await _mediator.Send(new LoginCommand(request.Email, request.Password), ct);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<AuthResponse>> Refresh([FromBody] RefreshTokenRequest request, CancellationToken ct)
    {
        if (!TenantContext.CurrentTenantId.HasValue)
        {
            return BadRequest(new { message = "Missing tenant context. Provide X-Restaurant-Slug or X-Tenant-Id header." });
        }

        try
        {
            var response = await _mediator.Send(new TokenRefreshCommand(request.RefreshToken), ct);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<ClientDto>> GetProfile(CancellationToken ct)
    {
        try
        {
            var clientId = GetClientId();
            var response = await _mediator.Send(new GetProfileQuery(clientId), ct);
            return Ok(response);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<ActionResult<ClientDto>> UpdateProfile([FromBody] UpdateProfileRequest request, CancellationToken ct)
    {
        try
        {
            var clientId = GetClientId();
            var response = await _mediator.Send(new UpdateProfileCommand(clientId, request.Name, request.Phone), ct);
            return Ok(response);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("me/addresses")]
    public async Task<ActionResult<List<AddressDto>>> GetAddresses(CancellationToken ct)
    {
        var clientId = GetClientId();
        var response = await _mediator.Send(new GetAddressesQuery(clientId), ct);
        return Ok(response);
    }

    [Authorize]
    [HttpPost("me/addresses")]
    public async Task<ActionResult<AddressDto>> CreateAddress([FromBody] CreateAddressRequest request, CancellationToken ct)
    {
        var clientId = GetClientId();
        var response = await _mediator.Send(new CreateAddressCommand(
            clientId, request.Street, request.Number, request.City, request.ZipCode, request.IsDefault), ct);
        return Ok(response);
    }

    [Authorize]
    [HttpPut("me/addresses/{addressId}")]
    public async Task<ActionResult<AddressDto>> UpdateAddress(Guid addressId, [FromBody] UpdateAddressRequest request, CancellationToken ct)
    {
        try
        {
            var clientId = GetClientId();
            var response = await _mediator.Send(new UpdateAddressCommand(
                clientId, addressId, request.Street, request.Number, request.City, request.ZipCode, request.IsDefault), ct);
            return Ok(response);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPut("me/addresses/{addressId}/default")]
    public async Task<ActionResult> SetDefaultAddress(Guid addressId, CancellationToken ct)
    {
        try
        {
            var clientId = GetClientId();
            await _mediator.Send(new SetDefaultAddressCommand(clientId, addressId), ct);
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpDelete("me/addresses/{addressId}")]
    public async Task<ActionResult> DeleteAddress(Guid addressId, CancellationToken ct)
    {
        try
        {
            var clientId = GetClientId();
            await _mediator.Send(new DeleteAddressCommand(clientId, addressId), ct);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    private Guid GetClientId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var clientId))
        {
            throw new UnauthorizedAccessException("Token inválido");
        }
        return clientId;
    }
}

// Request DTOs
public class ClientRegisterRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
}

public class ClientLoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RefreshTokenRequest
{
    public string RefreshToken { get; set; } = string.Empty;
}

public class UpdateProfileRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
}

public class CreateAddressRequest
{
    public string Street { get; set; } = string.Empty;
    public string Number { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
}

public class UpdateAddressRequest
{
    public string Street { get; set; } = string.Empty;
    public string Number { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
}
