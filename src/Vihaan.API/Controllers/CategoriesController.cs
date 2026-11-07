
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController : ControllerBase
{
    private readonly VihaanDbContext _context;

    public CategoriesController(VihaanDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.ServiceCategories
            .Where(c => c.IsActive)
            .ToListAsync();

        return Ok(categories);
    }
}
