using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderBy.Domain.Entities;
using OrderBy.Infrastructure.Persistence;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/subscription-plans")]
public class SubscriptionPlansController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SubscriptionPlansController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var plans = await _context.SubscriptionPlans
            .OrderBy(p => p.Price)
            .Select(p => new
            {
                id = p.Id,
                name = p.Name,
                price = p.Price,
                maxRestaurants = p.MaxRestaurants,
                maxTables = p.MaxTables,
                maxUsers = p.MaxUsers,
                maxProducts = p.MaxProducts,
                hasAnalytics = p.HasAnalytics,
                hasAdvancedReporting = p.HasAdvancedReporting
            })
            .ToListAsync(ct);

        return Ok(plans);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UpsertSubscriptionPlanRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Name is required" });

        var plan = new SubscriptionPlan
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Price = request.Price,
            MaxRestaurants = request.MaxRestaurants,
            MaxTables = request.MaxTables,
            MaxUsers = request.MaxUsers,
            MaxProducts = request.MaxProducts,
            HasAnalytics = request.HasAnalytics,
            HasAdvancedReporting = request.HasAdvancedReporting
        };

        _context.SubscriptionPlans.Add(plan);
        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = plan.Id,
            name = plan.Name,
            price = plan.Price,
            maxRestaurants = plan.MaxRestaurants,
            maxTables = plan.MaxTables,
            maxUsers = plan.MaxUsers,
            maxProducts = plan.MaxProducts,
            hasAnalytics = plan.HasAnalytics,
            hasAdvancedReporting = plan.HasAdvancedReporting
        });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpsertSubscriptionPlanRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Name is required" });

        var plan = await _context.SubscriptionPlans.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (plan == null)
            return NotFound();

        plan.Name = request.Name.Trim();
        plan.Price = request.Price;
        plan.MaxRestaurants = request.MaxRestaurants;
        plan.MaxTables = request.MaxTables;
        plan.MaxUsers = request.MaxUsers;
        plan.MaxProducts = request.MaxProducts;
        plan.HasAnalytics = request.HasAnalytics;
        plan.HasAdvancedReporting = request.HasAdvancedReporting;

        await _context.SaveChangesAsync(ct);

        return Ok(new
        {
            id = plan.Id,
            name = plan.Name,
            price = plan.Price,
            maxRestaurants = plan.MaxRestaurants,
            maxTables = plan.MaxTables,
            maxUsers = plan.MaxUsers,
            maxProducts = plan.MaxProducts,
            hasAnalytics = plan.HasAnalytics,
            hasAdvancedReporting = plan.HasAdvancedReporting
        });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var plan = await _context.SubscriptionPlans.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (plan == null)
            return NotFound();

        var hasActiveSubscriptions = await _context.Subscriptions.AnyAsync(s => s.PlanId == id, ct);
        if (hasActiveSubscriptions)
            return Conflict(new { message = "Cannot delete plan with active subscriptions" });

        _context.SubscriptionPlans.Remove(plan);
        await _context.SaveChangesAsync(ct);

        return NoContent();
    }
}

public class UpsertSubscriptionPlanRequest
{
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int MaxRestaurants { get; set; }
    public int MaxTables { get; set; }
    public int MaxUsers { get; set; }
    public int MaxProducts { get; set; }
    public bool HasAnalytics { get; set; }
    public bool HasAdvancedReporting { get; set; }
}
