
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Vihaan.Domain.Entities;
using Vihaan.Domain.Enums;
using Vihaan.Infrastructure.Persistence;
using Vihaan.Application.DTOs;
using Vihaan.API.Contracts.Bookings;
using Vihaan.API.Services;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/bookings")]
public class BookingsController : ControllerBase
{
    private readonly VihaanDbContext _context;
    private readonly ExpoPushNotificationService _pushService;

    public BookingsController(VihaanDbContext context,ExpoPushNotificationService pushService)
    {
        _context = context;
        _pushService = pushService;
    }

    
[Authorize(Roles = "Customer")]
[HttpPost]
public async Task<IActionResult> CreateBooking(
    [FromBody] CreateBookingRequest request)
{
    if (!Enum.IsDefined(request.PaymentMethod))
    {
        return BadRequest("Invalid payment method.");
    }
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var customer = await _context.Customers
        .FirstOrDefaultAsync(c =>
            c.Id == customerId && c.IsActive);

    if (customer == null)
        return NotFound("Customer not found.");

    var service = await _context.Services
        .FirstOrDefaultAsync(s =>
            s.Id == request.ServiceId && s.IsActive);

    if (service == null)
        return NotFound("Service not found.");

    if (request.ScheduledAt <= DateTime.UtcNow)
        return BadRequest("Booking date must be in the future.");

    CustomerAddress? savedAddress = null;

    if (request.CustomerAddressId.HasValue)
    {
        savedAddress = await _context.CustomerAddresses
            .FirstOrDefaultAsync(a =>
                a.Id == request.CustomerAddressId.Value &&
                a.CustomerId == customer.Id);

        if (savedAddress == null)
            return BadRequest("Invalid saved address.");
    }
    else
    {
        if (string.IsNullOrWhiteSpace(request.AddressLine) ||
            string.IsNullOrWhiteSpace(request.City) ||
            string.IsNullOrWhiteSpace(request.PostalCode))
        {
            return BadRequest("Complete address is required.");
        }
    }

    var addressLine = savedAddress != null
        ? $"{savedAddress.HouseNumber}, {savedAddress.AddressLine}"
        : request.AddressLine!.Trim();

    var city = savedAddress?.City ?? request.City!.Trim();

    var postalCode = savedAddress?.PinCode ?? request.PostalCode!.Trim();

    var newBooking = new ServiceBooking
    {
        CustomerId = customer.Id,
        CustomerAddressId = savedAddress?.Id,
        ServiceId = service.Id,
        ScheduledAt = request.ScheduledAt,

        AddressLine = addressLine,
        City = city,
        PostalCode = postalCode,

        Latitude = savedAddress?.Latitude,
        Longitude = savedAddress?.Longitude,

        Notes = request.Notes,
        Price = service.Price,
        Status = BookingStatus.Pending,
        PaymentMethod = request.PaymentMethod,
        PaymentStatus = PaymentStatus.Pending,
    };

    await _context.ServiceBookings.AddAsync(newBooking);
    await _context.SaveChangesAsync();
    await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = newBooking.Id,
        Status = newBooking.Status.ToString(),
        ChangedAt = newBooking.CreatedAt,
        ChangedByRole = "Customer"
    }
);

await _context.SaveChangesAsync();

    await CreateNotificationAsync(
        customer.Id,
        newBooking.Id,
        "Booking Received",
        $"Your booking for {service.Name} has been received successfully."
    );

    return Created(
        $"/api/bookings/{newBooking.Id}",
        new
        {
            newBooking.Id,
            newBooking.CustomerId,
            CustomerName = customer.FullName,
            newBooking.ServiceId,
            ServiceName = service.Name,
            newBooking.CustomerAddressId,
            newBooking.ScheduledAt,
            newBooking.AddressLine,
            newBooking.City,
            newBooking.PostalCode,
            newBooking.Latitude,
            newBooking.Longitude,
            newBooking.Notes,
            newBooking.Price,
            Status = newBooking.Status.ToString(),
            newBooking.CreatedAt
        });
}


    // GET: api/bookings/1
    // Customer can view only their own booking.

    [Authorize(Roles = "Customer")]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetBooking(int id)
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(customerIdClaim, out var customerId))
            return Unauthorized();

        var booking = await _context.ServiceBookings
            .AsNoTracking()
            .Where(b =>
                b.Id == id &&
                b.CustomerId == customerId)
            .Select(b => new
            {
                b.Id,
                b.CustomerId,
                CustomerName = b.Customer!.FullName,
                b.ServiceId,
                ServiceName = b.Service!.Name,
                b.ScheduledAt,
                b.AddressLine,
                b.City,
                b.PostalCode,
                b.Price,
                Status = b.Status.ToString(),
                b.ProfessionalId,
                ProfessionalName = b.Professional != null
    ? b.Professional.FullName
    : null,

ProfessionalPhoneNumber = b.Professional != null
    ? b.Professional.PhoneNumber
    : null,

ProfessionalExperienceYears = b.Professional != null
    ? (int?)b.Professional.ExperienceYears
    : null,

ProfessionalProfileImageUrl = b.Professional != null
    ? b.Professional.ProfileImageUrl
    : null,
                b.AssignedAt,
                b.CreatedAt
            })
            .FirstOrDefaultAsync();

        if (booking == null)
            return NotFound("Booking not found.");

        return Ok(booking);
    }

    // GET: api/bookings/1/status-history
// Customer can view history of their own booking.

[Authorize(Roles = "Customer")]
[HttpGet("{id:int}/status-history")]
public async Task<IActionResult> GetBookingStatusHistory(int id)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var bookingExists = await _context.ServiceBookings
        .AnyAsync(b =>
            b.Id == id &&
            b.CustomerId == customerId);

    if (!bookingExists)
        return NotFound("Booking not found.");

    var history = await _context.BookingStatusHistories
        .AsNoTracking()
        .Where(h => h.BookingId == id)
        .OrderBy(h => h.ChangedAt)
        .Select(h => new
        {
            h.Status,
            h.ChangedAt,
            h.ChangedByRole
        })
        .ToListAsync();

    return Ok(history);
}

    // GET: api/bookings/customer/1
    // Customer can view only their own booking history.

    [Authorize(Roles = "Customer")]
    [HttpGet("customer/{customerId:int}")]
    public async Task<IActionResult> GetCustomerBookings(
        int customerId)
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(customerIdClaim, out var authenticatedCustomerId))
            return Unauthorized();

        if (customerId != authenticatedCustomerId)
            return Forbid();

        var customerExists = await _context.Customers
            .AnyAsync(c =>
                c.Id == authenticatedCustomerId &&
                c.IsActive);

        if (!customerExists)
            return NotFound("Customer not found.");

        var bookings = await _context.ServiceBookings
            .AsNoTracking()
            .Where(b => b.CustomerId == authenticatedCustomerId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new
            {
                b.Id,
                b.CustomerId,
                CustomerName = b.Customer!.FullName,
                b.ServiceId,
                b.CustomerAddressId,
                ServiceName = b.Service!.Name,
                b.ScheduledAt,
                b.AddressLine,
                b.City,
                b.PostalCode,
                b.Price,
                Status = b.Status.ToString(),
                b.ProfessionalId,
                ProfessionalName = b.Professional != null
                    ? b.Professional.FullName
                    : null,
                b.AssignedAt,
                b.CreatedAt
            })
            .ToListAsync();

        return Ok(bookings);
    }

    // GET: api/bookings/admin
// Admin can view all bookings.

[Authorize(Roles = "Admin")]
[HttpGet("admin")]
public async Task<IActionResult> GetAllBookings()
{
    var bookings = await _context.ServiceBookings
        .AsNoTracking()
        .OrderByDescending(b => b.CreatedAt)
        .Select(b => new
        {
            b.Id,
            b.CustomerId,
            CustomerName = b.Customer!.FullName,
            CustomerPhoneNumber = b.Customer!.PhoneNumber,
            b.ServiceId,
            ServiceName = b.Service!.Name,
            b.ScheduledAt,
            b.AddressLine,
            b.City,
            b.PostalCode,
            b.Price,
            Status = b.Status.ToString(),
            b.ProfessionalId,
            ProfessionalName = b.Professional != null
                ? b.Professional.FullName
                : null,
            b.AssignedAt,
            b.CreatedAt
        })
        .ToListAsync();

    return Ok(bookings);
}

    // PUT: api/bookings/1/status
    // Only Admin can update booking status.

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateBookingStatus(
        int id,
        [FromBody] UpdateBookingStatusRequest request)
    {
        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
            return NotFound("Booking not found.");

        if (!Enum.IsDefined(typeof(BookingStatus), request.Status))
            return BadRequest("Invalid booking status.");

        if (!IsValidStatusTransition(booking.Status, request.Status))
        {
            return BadRequest(new
            {
                Message = $"Cannot change booking status from {booking.Status} to {request.Status}."
            });
        }

       booking.Status = request.Status;

await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = booking.Id,
        Status = booking.Status.ToString(),
        ChangedAt = DateTime.UtcNow,
        ChangedByRole = "Admin"
    }
);

await _context.SaveChangesAsync();

        if (booking.Status == BookingStatus.Confirmed)
{
    await CreateNotificationAsync(
        booking.CustomerId,
        booking.Id,
        "Booking Confirmed",
        "Your booking has been confirmed successfully."
    );
}
else if (booking.Status == BookingStatus.Cancelled)
{
    await CreateNotificationAsync(
        booking.CustomerId,
        booking.Id,
        "Booking Cancelled",
        "Your booking has been cancelled."
    );
}

        return Ok(new
        {
            booking.Id,
            Status = booking.Status.ToString(),
            Message = "Booking status updated successfully."
        });
    }

    // PUT: api/bookings/1/assign-professional
    // Only Admin can assign professionals.

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/assign-professional")]
    public async Task<IActionResult> AssignProfessional(
        int id,
        [FromBody] AssignBookingProfessionalRequest request)
    {
        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
        {
            return NotFound(new
            {
                message = "Booking not found."
            });
        }

        if (booking.Status != BookingStatus.Confirmed)
        {
            return BadRequest(new
            {
                message = "Only confirmed bookings can be assigned."
            });
        }

        var professional = await _context.Professionals
            .FirstOrDefaultAsync(p =>
                p.Id == request.ProfessionalId &&
                p.IsActive);

        if (professional == null)
        {
            return NotFound(new
            {
                message = "Active professional not found."
            });
        }

        var canPerformService =
            await _context.ProfessionalServices.AnyAsync(ps =>
                ps.ProfessionalId == request.ProfessionalId &&
                ps.ServiceId == booking.ServiceId &&
                ps.IsActive);

        if (!canPerformService)
        {
            return BadRequest(new
            {
                message = "Professional is not assigned to this service."
            });
        }

        booking.ProfessionalId = professional.Id;
booking.AssignedAt = DateTime.UtcNow;
booking.Status = BookingStatus.Assigned;

await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = booking.Id,
        Status = booking.Status.ToString(),
        ChangedAt = booking.AssignedAt.Value,
        ChangedByRole = "Admin"
    }
);

await _context.SaveChangesAsync();
        await CreateNotificationAsync(
    booking.CustomerId,
    booking.Id,
    "Professional Assigned",
    $"{professional.FullName} has been assigned to your booking."
);

        return Ok(new
        {
            message = "Professional assigned successfully.",
            BookingId = booking.Id,
            ProfessionalId = professional.Id,
            ProfessionalName = professional.FullName,
            booking.ServiceId,
            Status = booking.Status.ToString(),
            booking.AssignedAt
        });
    }

    // PUT: api/bookings/3/start-job
    // Only the assigned professional can start the job.

    [Authorize(Roles = "Professional")]
    [HttpPut("{id:int}/start-job")]
    public async Task<IActionResult> StartJob(int id)
    {
        var professionalIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(professionalIdClaim, out var professionalId))
            return Unauthorized();

        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
            return NotFound("Booking not found.");

        if (booking.ProfessionalId != professionalId)
            return Forbid();

        if (booking.Status != BookingStatus.Assigned)
            return BadRequest("Only assigned bookings can be started.");

       booking.Status = BookingStatus.InProgress;

await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = booking.Id,
        Status = booking.Status.ToString(),
        ChangedAt = DateTime.UtcNow,
        ChangedByRole = "Professional"
    }
);

await _context.SaveChangesAsync();

        await CreateNotificationAsync(
    booking.CustomerId,
    booking.Id,
    "Service Started",
    "Your professional has started the service."
);

        return Ok(new
        {
            booking.Id,
            Status = booking.Status.ToString(),
            Message = "Job started successfully."
        });
    }

    // PUT: api/bookings/3/complete-job
    // Only the assigned professional can complete the job.

    [Authorize(Roles = "Professional")]
    [HttpPut("{id:int}/complete-job")]
    public async Task<IActionResult> CompleteJob(int id)
    {
        var professionalIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(professionalIdClaim, out var professionalId))
            return Unauthorized();

        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
            return NotFound("Booking not found.");

        if (booking.ProfessionalId != professionalId)
            return Forbid();

        if (booking.Status != BookingStatus.InProgress)
            return BadRequest("Only in-progress bookings can be completed.");

        booking.Status = BookingStatus.Completed;

await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = booking.Id,
        Status = booking.Status.ToString(),
        ChangedAt = DateTime.UtcNow,
        ChangedByRole = "Professional"
    }
);

await _context.SaveChangesAsync();

        await CreateNotificationAsync(
    booking.CustomerId,
    booking.Id,
    "Service Completed",
    "Your service has been completed. Please share your review."
);

        return Ok(new
        {
            booking.Id,
            Status = booking.Status.ToString(),
            Message = "Job completed successfully."
        });
    }

    // Booking status transition rules.

    private bool IsValidStatusTransition(
        BookingStatus currentStatus,
        BookingStatus newStatus)
    {
        return currentStatus switch
        {
            BookingStatus.Pending =>
                newStatus == BookingStatus.Confirmed ||
                newStatus == BookingStatus.Cancelled,

            BookingStatus.Confirmed =>
                newStatus == BookingStatus.Assigned ||
                newStatus == BookingStatus.Cancelled,

            BookingStatus.Assigned =>
                newStatus == BookingStatus.InProgress ||
                newStatus == BookingStatus.Cancelled,

            BookingStatus.InProgress =>
                newStatus == BookingStatus.Completed,

            BookingStatus.Completed => false,

            BookingStatus.Cancelled => false,

            _ => false
        };
    }

    // GET: api/bookings/professional/1
    // Professional can view only their own assigned bookings.



    // GET: api/bookings/admin/professional/1
    // Admin can view booking history of any professional.

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/professional/{professionalId:int}")]
    public async Task<IActionResult> GetProfessionalBookingHistory(
        int professionalId)
    {
        var professionalExists = await _context.Professionals
            .AnyAsync(p => p.Id == professionalId);

        if (!professionalExists)
            return NotFound("Professional not found.");

        var bookings = await _context.ServiceBookings
            .AsNoTracking()
            .Where(b => b.ProfessionalId == professionalId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new
            {
                b.Id,
                b.CustomerId,
                CustomerName = b.Customer!.FullName,
                CustomerPhoneNumber = b.Customer!.PhoneNumber,
                b.ServiceId,
                ServiceName = b.Service!.Name,
                b.ScheduledAt,
                b.AddressLine,
                b.City,
                b.PostalCode,
                b.Price,
                Status = b.Status.ToString(),
                b.AssignedAt,
                b.CreatedAt
            })
            .ToListAsync();

        return Ok(bookings);
    }


    [Authorize(Roles = "Professional")]
    [HttpGet("professional/{professionalId:int}")]
    public async Task<IActionResult> GetProfessionalBookings(
        int professionalId)
    {
        var professionalIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(professionalIdClaim, out var authenticatedProfessionalId))
            return Unauthorized();

        if (professionalId != authenticatedProfessionalId)
            return Forbid();

        var professionalExists = await _context.Professionals
            .AnyAsync(p =>
                p.Id == authenticatedProfessionalId &&
                p.IsActive);

        if (!professionalExists)
            return NotFound("Professional not found.");

        var bookings = await _context.ServiceBookings
            .AsNoTracking()
            .Where(b => b.ProfessionalId == authenticatedProfessionalId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new
            {
                b.Id,
                b.CustomerId,
                CustomerName = b.Customer!.FullName,
                b.ServiceId,
                ServiceName = b.Service!.Name,
                b.ScheduledAt,
                b.AddressLine,
                b.City,
                b.PostalCode,
                b.Price,
                Status = b.Status.ToString(),
                b.AssignedAt,
                b.CreatedAt
            })
            .ToListAsync();

        return Ok(bookings);
    }
// PUT: api/bookings/{id}/cancel
// Customer can cancel only their own eligible booking.

[Authorize(Roles = "Customer")]
[HttpPut("{id:int}/cancel")]
public async Task<IActionResult> CancelBooking(int id)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var booking = await _context.ServiceBookings
        .FirstOrDefaultAsync(b =>
            b.Id == id &&
            b.CustomerId == customerId);

    if (booking == null)
        return NotFound("Booking not found.");

    if (booking.Status != BookingStatus.Pending &&
        booking.Status != BookingStatus.Confirmed)
    {
        return BadRequest(
            "Only Pending or Confirmed bookings can be cancelled."
        );
    }

    booking.Status = BookingStatus.Cancelled;

await _context.BookingStatusHistories.AddAsync(
    new BookingStatusHistory
    {
        BookingId = booking.Id,
        Status = booking.Status.ToString(),
        ChangedAt = DateTime.UtcNow,
        ChangedByRole = "Customer"
    }
);

await _context.SaveChangesAsync();

    await CreateNotificationAsync(
    booking.CustomerId,
    booking.Id,
    "Booking Cancelled",
    "Your booking has been cancelled successfully."
);

    return Ok(new
    {
        message = "Booking cancelled successfully.",
        bookingId = booking.Id,
        status = booking.Status.ToString()
    });
}
private async Task CreateNotificationAsync(
    int customerId,
    int bookingId,
    string title,
    string message)
{
    var notification = new CustomerNotification
    {
        CustomerId = customerId,
        BookingId = bookingId,
        Title = title,
        Message = message,
        Type = "Booking",
        IsRead = false,
        CreatedAt = DateTime.UtcNow
    };

    await _context.CustomerNotifications.AddAsync(notification);
    await _context.SaveChangesAsync();
    await _pushService.SendToCustomerAsync(
    customerId,
    bookingId,
    title,
    message
);
}
}
