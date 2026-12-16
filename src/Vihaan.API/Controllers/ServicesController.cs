
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/services")]
public class ServicesController : ControllerBase
{
    private readonly VihaanDbContext _context;

    public ServicesController(VihaanDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetServices()
    {
        var services = await _context.Services
            .Where(s => s.IsActive)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Description,
                s.Price,
                s.ImageUrl,
                s.CategoryId,
                CategoryName = s.Category!.Name
            })
            .ToListAsync();

        return Ok(services);
    }

    [HttpGet("category/{categoryId:int}")]
    public async Task<IActionResult> GetServicesByCategory(int categoryId)
    {
        var services = await _context.Services
            .Where(s => s.IsActive && s.CategoryId == categoryId)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Description,
                s.Price,
                s.ImageUrl,
                s.CategoryId,
                CategoryName = s.Category!.Name
            })
            .ToListAsync();

        return Ok(services);
    }
}
