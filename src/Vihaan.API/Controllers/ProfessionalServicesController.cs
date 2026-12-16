
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Application.DTOs;
using Vihaan.Domain.Entities;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/professional-services")]
public class ProfessionalServicesController : ControllerBase
{
    private readonly VihaanDbContext _dbContext;

    public ProfessionalServicesController(VihaanDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // POST: api/professional-services/assign
    [HttpPost("assign")]
    public async Task<IActionResult> AssignService(
        [FromBody] AssignProfessionalServiceRequest request)
    {
        var professional = await _dbContext.Professionals
            .FirstOrDefaultAsync(p =>
                p.Id == request.ProfessionalId && p.IsActive);

        if (professional == null)
        {
            return NotFound(new
            {
                message = "Active professional not found."
            });
        }

        var service = await _dbContext.Services
            .FirstOrDefaultAsync(s =>
                s.Id == request.ServiceId && s.IsActive);

        if (service == null)
        {
            return NotFound(new
            {
                message = "Active service not found."
            });
        }

        var alreadyAssigned = await _dbContext.ProfessionalServices
            .AnyAsync(ps =>
                ps.ProfessionalId == request.ProfessionalId &&
                ps.ServiceId == request.ServiceId);

        if (alreadyAssigned)
        {
            return Conflict(new
            {
                message = "This service is already assigned to the professional."
            });
        }

        var assignment = new ProfessionalService
        {
            ProfessionalId = request.ProfessionalId,
            ServiceId = request.ServiceId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.ProfessionalServices.Add(assignment);
        await _dbContext.SaveChangesAsync();

        return Ok(new
        {
            message = "Service assigned successfully.",
            assignment.Id,
            assignment.ProfessionalId,
            ProfessionalName = professional.FullName,
            assignment.ServiceId,
            ServiceName = service.Name
        });
    }

    // GET: api/professional-services/professional/1
    [HttpGet("professional/{professionalId:int}")]
    public async Task<IActionResult> GetProfessionalServices(
        int professionalId)
    {
        var professionalExists = await _dbContext.Professionals
            .AnyAsync(p => p.Id == professionalId && p.IsActive);

        if (!professionalExists)
        {
            return NotFound(new
            {
                message = "Active professional not found."
            });
        }

        var services = await _dbContext.ProfessionalServices
            .Where(ps =>
                ps.ProfessionalId == professionalId &&
                ps.IsActive &&
                ps.Service != null &&
                ps.Service.IsActive)
            .Select(ps => new
            {
                ps.Id,
                ps.ProfessionalId,
                ProfessionalName = ps.Professional!.FullName,
                ps.ServiceId,
                ServiceName = ps.Service!.Name,
                ps.CreatedAt
            })
            .ToListAsync();

        return Ok(services);
    }
}
