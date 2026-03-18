using Microsoft.AspNetCore.Mvc;

namespace OrderBy.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthCheckController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new { status = "Healthy", timestamp = DateTime.UtcNow, version = "1.0.0" });
    }
}
