using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Controllers;

[Authorize(Roles = "Customer")]
[ApiController]
[Route("api/professionals")]
public class CustomerProfessionalsController : ControllerBase
{
    private readonly VihaanDbContext _dbContext;

    public CustomerProfessionalsController(VihaanDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // GET: api/professionals/customer
    [HttpGet("customer")]
    public async Task<IActionResult> GetCustomerProfessionals()
    {
        var professionals = await _dbContext.Professionals
            .Where(p => p.IsActive)
            .OrderBy(p => p.FullName)
            .Select(p => new
            {
                p.Id,
                p.FullName,
                p.ProfileImageUrl,
                p.ExperienceYears,

                Services = _dbContext.ProfessionalServices
                    .Where(ps =>
                        ps.ProfessionalId == p.Id &&
                        ps.IsActive &&
                        ps.Service!.IsActive)
                    .Select(ps => new
                    {
                        ps.ServiceId,
                        ServiceName = ps.Service!.Name
                    })
                    .ToList(),

                AverageRating = _dbContext.ProfessionalReviews
                    .Where(r => r.Booking!.ProfessionalId == p.Id)
                    .Select(r => (double?)r.Rating)
                    .Average() ?? 0,

                TotalReviews = _dbContext.ProfessionalReviews
                    .Count(r => r.Booking!.ProfessionalId == p.Id)
            })
            .ToListAsync();

        return Ok(professionals);
    }
}