using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Infrastructure.Persistence;
using OrderBy.Domain.Entities;
using OrderBy.Domain.Enumerations;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/branch-staff")]
public class BranchStaffController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BranchStaffController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all staff for a branch
    /// </summary>
    [HttpGet("{tenantId:guid}")]
    public async Task<IActionResult> GetStaff(Guid tenantId, CancellationToken ct)
    {
        var staff = await _context.Staff
            .Include(s => s.User)
            .Where(s => s.TenantId == tenantId)
            .OrderBy(s => s.User.Name)
            .ToListAsync(ct);

        var response = staff.Select(s => new
        {
            id = s.Id,
            name = s.User?.Name ?? "Sin nombre",
            role = s.Role.ToString(),
            email = s.User?.Email ?? "",
            skills = s.Skills,
            hourlyRate = s.HourlyRate,
            isActive = s.IsActive
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Get staff by role
    /// </summary>
    [HttpGet("{tenantId:guid}/role/{role}")]
    public async Task<IActionResult> GetStaffByRole(Guid tenantId, string role, CancellationToken ct)
    {
        var staffRole = Enum.Parse<StaffRole>(role, true);
        
        var staff = await _context.Staff
            .Include(s => s.User)
            .Where(s => s.TenantId == tenantId && s.Role == staffRole)
            .OrderBy(s => s.User.Name)
            .ToListAsync(ct);

        var response = staff.Select(s => new
        {
            id = s.Id,
            name = s.User?.Name ?? "Sin nombre",
            role = s.Role.ToString(),
            email = s.User?.Email ?? "",
            skills = s.Skills,
            hourlyRate = s.HourlyRate,
            isActive = s.IsActive
        }).ToList();

        return Ok(response);
    }

    /// <summary>
    /// Create a new staff member
    /// </summary>
    [HttpPost("{tenantId:guid}")]
    public async Task<IActionResult> CreateStaff(Guid tenantId, [FromBody] CreateStaffRequest request, CancellationToken ct)
    {
        var tenantExists = await _context.Tenants.AnyAsync(t => t.Id == tenantId, ct);
        if (!tenantExists)
            return NotFound(new { message = "Tenant not found" });

        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest(new { message = "Email is required" });

        // First, create or get the user scoped to tenant
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail, ct);
        
        if (user == null)
        {
            user = new User
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Email = normalizedEmail,
                PasswordHash = "", // Would need proper hashing
                Role = MapStaffRoleToUserRole(request.Role),
                TenantId = tenantId,
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync(ct);
        }
        else if (user.TenantId != tenantId)
        {
            return Conflict(new { message = "Email already belongs to another tenant" });
        }

        var existingStaff = await _context.Staff
            .AnyAsync(s => s.TenantId == tenantId && s.UserId == user.Id, ct);
        if (existingStaff)
        {
            return Conflict(new { message = "Staff member already exists for this tenant" });
        }

        var staff = new Staff
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Role = request.Role,
            Skills = request.Skills ?? "",
            Availability = "",
            HourlyRate = request.HourlyRate,
            IsActive = true,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Staff.Add(staff);
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = staff.Id,
            name = user.Name,
            role = staff.Role.ToString(),
            email = user.Email,
            isActive = staff.IsActive
        });
    }

    /// <summary>
    /// Update a staff member
    /// </summary>
    [HttpPut("{tenantId:guid}/{staffId:guid}")]
    public async Task<IActionResult> UpdateStaff(Guid tenantId, Guid staffId, [FromBody] UpdateStaffRequest request, CancellationToken ct)
    {
        var staff = await _context.Staff
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == staffId && s.TenantId == tenantId, ct);
        
        if (staff == null)
            return NotFound();

        if (request.Role.HasValue) staff.Role = request.Role.Value;
        if (request.Skills != null) staff.Skills = request.Skills;
        if (request.HourlyRate.HasValue) staff.HourlyRate = request.HourlyRate.Value;
        if (request.IsActive.HasValue) staff.IsActive = request.IsActive.Value;
        
        if (request.Name != null && staff.User != null) staff.User.Name = request.Name;
        
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = staff.Id,
            name = staff.User?.Name,
            role = staff.Role.ToString(),
            isActive = staff.IsActive
        });
    }

    /// <summary>
    /// Delete a staff member
    /// </summary>
    [HttpDelete("{tenantId:guid}/{staffId:guid}")]
    public async Task<IActionResult> DeleteStaff(Guid tenantId, Guid staffId, CancellationToken ct)
    {
        var staff = await _context.Staff
            .FirstOrDefaultAsync(s => s.Id == staffId && s.TenantId == tenantId, ct);
        
        if (staff == null)
            return NotFound();

        _context.Staff.Remove(staff);
        await _context.SaveChangesAsync(ct);

        return Ok(new { message = "Staff deleted" });
    }

    private static UserRole MapStaffRoleToUserRole(StaffRole role) =>
        role switch
        {
            StaffRole.Manager => UserRole.Manager,
            StaffRole.Waiter => UserRole.Waiter,
            StaffRole.Host => UserRole.Waiter,
            StaffRole.Chef => UserRole.Kitchen,
            StaffRole.Bartender => UserRole.Kitchen,
            StaffRole.Dishwasher => UserRole.Kitchen,
            _ => UserRole.Manager
        };
}

public class CreateStaffRequest
{
    public string Name { get; set; } = string.Empty;
    public StaffRole Role { get; set; }
    public string? Email { get; set; }
    public string? Skills { get; set; }
    public decimal HourlyRate { get; set; }
}

public class UpdateStaffRequest
{
    public string? Name { get; set; }
    public StaffRole? Role { get; set; }
    public string? Skills { get; set; }
    public decimal? HourlyRate { get; set; }
    public bool? IsActive { get; set; }
}
