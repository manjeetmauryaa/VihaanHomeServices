
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Domain.Entities;
using Vihaan.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Vihaan.Domain.Enums;

namespace Vihaan.API.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class ProfessionalsController : ControllerBase
{
    private readonly VihaanDbContext _dbContext;

    public ProfessionalsController(VihaanDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // GET: api/professionals
    [HttpGet]
    public async Task<IActionResult> GetProfessionals()
    {
        var professionals = await _dbContext.Professionals
    .OrderByDescending(p => p.IsActive)
    .ThenBy(p => p.FullName)
    .Select(p => new
    {
        p.Id,
        p.FullName,
        p.PhoneNumber,
        p.Email,
        p.ProfileImageUrl,
        p.ExperienceYears,
        p.IsActive
    })
    .ToListAsync();

        return Ok(professionals);
    }

    
// GET: api/professionals/1
[AllowAnonymous]
[HttpGet("{id:int}")]
public async Task<IActionResult> GetProfessional(int id)
{
    var professional = await _dbContext.Professionals
        .Where(p => p.Id == id && p.IsActive)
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
                .ToList()
        })
        .FirstOrDefaultAsync();

    if (professional == null)
    {
        return NotFound(new
        {
            message = "Professional not found."
        });
    }

    return Ok(professional);
}

  
  
    // POST: api/professionals
    [HttpPost]
    public async Task<IActionResult> CreateProfessional(
        [FromBody] Professional request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.PhoneNumber))
        {
            return BadRequest(new
            {
                message = "Full name and phone number are required."
            });
        }

        if (request.ExperienceYears < 0)
        {
            return BadRequest(new
            {
                message = "Experience years cannot be negative."
            });
        }

        var phoneExists = await _dbContext.Professionals
            .AnyAsync(p => p.PhoneNumber == request.PhoneNumber);

        if (phoneExists)
        {
            return Conflict(new
            {
                message = "A professional with this phone number already exists."
            });
        }

        var professional = new Professional
        {
            FullName = request.FullName.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            Email = request.Email?.Trim(),
            ProfileImageUrl = request.ProfileImageUrl,
            ExperienceYears = request.ExperienceYears,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Professionals.Add(professional);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProfessional),
            new { id = professional.Id },
            new
            {
                professional.Id,
                professional.FullName,
                professional.PhoneNumber,
                professional.ExperienceYears
            });
    }

    // PUT: api/professionals/1
[HttpPut("{id:int}")]
public async Task<IActionResult> UpdateProfessional(
    int id,
    [FromBody] Professional request)
{
    var professional = await _dbContext.Professionals
        .FirstOrDefaultAsync(p => p.Id == id);

    if (professional == null)
        return NotFound(new { message = "Professional not found." });

    if (string.IsNullOrWhiteSpace(request.FullName) ||
        string.IsNullOrWhiteSpace(request.PhoneNumber))
    {
        return BadRequest(new
        {
            message = "Full name and phone number are required."
        });
    }

    if (request.ExperienceYears < 0)
    {
        return BadRequest(new
        {
            message = "Experience years cannot be negative."
        });
    }

    var phoneExists = await _dbContext.Professionals
        .AnyAsync(p =>
            p.Id != id &&
            p.PhoneNumber == request.PhoneNumber.Trim());

    if (phoneExists)
    {
        return Conflict(new
        {
            message = "This phone number is already used."
        });
    }

    professional.FullName = request.FullName.Trim();
    professional.PhoneNumber = request.PhoneNumber.Trim();
    professional.Email = request.Email?.Trim();
    professional.ProfileImageUrl = request.ProfileImageUrl;
    professional.ExperienceYears = request.ExperienceYears;

    await _dbContext.SaveChangesAsync();

    return Ok(new
    {
        message = "Professional updated successfully.",
        professional.Id,
        professional.FullName,
        professional.PhoneNumber,
        professional.Email,
        professional.ExperienceYears
    });
}

// PUT: api/professionals/1/active-status
[HttpPut("{id:int}/active-status")]
public async Task<IActionResult> UpdateProfessionalActiveStatus(
    int id,
    [FromBody] bool isActive)
{
    var professional = await _dbContext.Professionals
        .FirstOrDefaultAsync(p => p.Id == id);

    if (professional == null)
    {
        return NotFound(new
        {
            message = "Professional not found."
        });
    }

    professional.IsActive = isActive;

    await _dbContext.SaveChangesAsync();

    return Ok(new
    {
        message = isActive
            ? "Professional activated successfully."
            : "Professional deactivated successfully.",
        professional.Id,
        professional.FullName,
        professional.IsActive
    });
}


// POST: api/professionals/1/services/2
[HttpPost("{id:int}/services/{serviceId:int}")]
public async Task<IActionResult> AssignService(
    int id,
    int serviceId)
{
    var professional = await _dbContext.Professionals
        .FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

    if (professional == null)
        return NotFound(new { message = "Active professional not found." });

    var service = await _dbContext.Services
        .FirstOrDefaultAsync(s => s.Id == serviceId && s.IsActive);

    if (service == null)
        return NotFound(new { message = "Active service not found." });

    var existingAssignment = await _dbContext.ProfessionalServices
        .FirstOrDefaultAsync(ps =>
            ps.ProfessionalId == id &&
            ps.ServiceId == serviceId);

    if (existingAssignment != null)
    {
        if (existingAssignment.IsActive)
            return Conflict(new { message = "Service is already assigned." });

        existingAssignment.IsActive = true;
    }
    else
    {
        _dbContext.ProfessionalServices.Add(new ProfessionalService
        {
            ProfessionalId = id,
            ServiceId = serviceId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        });
    }

    await _dbContext.SaveChangesAsync();

    return Ok(new
    {
        message = "Service assigned successfully.",
        ProfessionalId = id,
        ServiceId = serviceId
    });
}
// GET: api/professionals/1/services
[HttpGet("{id:int}/services")]
public async Task<IActionResult> GetProfessionalServices(int id)
{
    var professionalExists = await _dbContext.Professionals
        .AnyAsync(p => p.Id == id);

    if (!professionalExists)
        return NotFound(new { message = "Professional not found." });

    var services = await _dbContext.ProfessionalServices
        .Where(ps => ps.ProfessionalId == id)
        .Select(ps => new
        {
            ps.ServiceId,
            ServiceName = ps.Service!.Name,
            ps.IsActive
        })
        .ToListAsync();

    return Ok(services);
}

// PUT: api/professionals/1/services/2/active-status
[HttpPut("{id:int}/services/{serviceId:int}/active-status")]
public async Task<IActionResult> UpdateProfessionalServiceStatus(
    int id,
    int serviceId,
    [FromBody] bool isActive)
{
    var assignment = await _dbContext.ProfessionalServices
        .FirstOrDefaultAsync(ps =>
            ps.ProfessionalId == id &&
            ps.ServiceId == serviceId);

    if (assignment == null)
    {
        return NotFound(new
        {
            message = "Professional service assignment not found."
        });
    }

    assignment.IsActive = isActive;

    await _dbContext.SaveChangesAsync();

    return Ok(new
    {
        message = isActive
            ? "Service activated successfully."
            : "Service deactivated successfully.",
        ProfessionalId = id,
        ServiceId = serviceId,
        assignment.IsActive
    });
}

// GET: api/professionals/1/performance
[HttpGet("{id:int}/performance")]
public async Task<IActionResult> GetProfessionalPerformance(int id)
{
    var professional = await _dbContext.Professionals
        .AsNoTracking()
        .Where(p => p.Id == id)
        .Select(p => new
        {
            p.Id,
            p.FullName
        })
        .FirstOrDefaultAsync();

    if (professional == null)
    {
        return NotFound(new { message = "Professional not found." });
    }

    var bookings = _dbContext.ServiceBookings
        .AsNoTracking()
        .Where(b => b.ProfessionalId == id);

    var totalBookings = await bookings.CountAsync();

    var completedBookings = await bookings
        .CountAsync(b => b.Status == BookingStatus.Completed);

    var cancelledBookings = await bookings
        .CountAsync(b => b.Status == BookingStatus.Cancelled);

    var pendingBookings = await bookings
        .CountAsync(b =>
            b.Status == BookingStatus.Pending ||
            b.Status == BookingStatus.Confirmed);

    var totalEarnings = await bookings
        .Where(b => b.Status == BookingStatus.Completed)
        .SumAsync(b => (decimal?)b.Price) ?? 0m;

    return Ok(new
    {
        professional.Id,
        professional.FullName,
        TotalBookings = totalBookings,
        CompletedBookings = completedBookings,
        CancelledBookings = cancelledBookings,
        PendingBookings = pendingBookings,
        TotalEarnings = totalEarnings
    });
}

}
