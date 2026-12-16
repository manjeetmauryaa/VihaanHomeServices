using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

using Vihaan.Domain.Entities;
using Vihaan.Domain.Enums;
using Vihaan.Infrastructure.Persistence;
using Vihaan.API.Contracts.Reviews;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly VihaanDbContext _context;

    public ReviewsController(VihaanDbContext context)
    {
        _context = context;
    }

    // POST: api/reviews
    // Customer can review only their own completed booking.

    [Authorize(Roles = "Customer")]
    [HttpPost]
    public async Task<IActionResult> CreateReview(
        [FromBody] CreateProfessionalReviewRequest request)
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(customerIdClaim, out var customerId))
            return Unauthorized();

        if (request.Rating < 1 || request.Rating > 5)
            return BadRequest("Rating must be between 1 and 5.");

        if (request.Comment?.Length > 1000)
            return BadRequest("Review comment cannot exceed 1000 characters.");

        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(b =>
                b.Id == request.BookingId &&
                b.CustomerId == customerId);

        if (booking == null)
            return NotFound("Booking not found.");

        if (booking.Status != BookingStatus.Completed)
            return BadRequest("Only completed bookings can be reviewed.");

        if (booking.ProfessionalId == null)
            return BadRequest("No professional is assigned to this booking.");

        var existingReview = await _context.ProfessionalReviews
            .AnyAsync(r => r.BookingId == booking.Id);

        if (existingReview)
            return BadRequest("This booking has already been reviewed.");

        var review = new ProfessionalReview
        {
            BookingId = booking.Id,
            Rating = request.Rating,
            Comment = request.Comment?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _context.ProfessionalReviews.Add(review);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            review.Id,
            review.BookingId,
            review.Rating,
            review.Comment,
            review.CreatedAt,
            Message = "Review submitted successfully."
        });
    }

// GET: api/reviews/booking/1
// Customer can check their own booking review.

[Authorize(Roles = "Customer")]
[HttpGet("booking/{bookingId:int}")]
public async Task<IActionResult> GetBookingReview(int bookingId)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var booking = await _context.ServiceBookings
        .FirstOrDefaultAsync(b =>
            b.Id == bookingId &&
            b.CustomerId == customerId);

    if (booking == null)
        return NotFound("Booking not found.");

    var review = await _context.ProfessionalReviews
        .AsNoTracking()
        .Where(r => r.BookingId == bookingId)
        .Select(r => new
        {
            r.Id,
            r.BookingId,
            r.Rating,
            r.Comment,
            r.CreatedAt
        })
        .FirstOrDefaultAsync();

    return Ok(new
    {
        HasReview = review != null,
        Review = review
    });
}


    // GET: api/reviews/admin
    // Admin can view all customer reviews.

    [Authorize(Roles = "Admin")]
    [HttpGet("admin")]
    public async Task<IActionResult> GetAllReviews()
    {
        var reviews = await _context.ProfessionalReviews
            .AsNoTracking()
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.BookingId,
                CustomerName = r.Booking!.Customer!.FullName,
                ProfessionalId = r.Booking.ProfessionalId,
                ProfessionalName = r.Booking.Professional!.FullName,
                ServiceName = r.Booking.Service!.Name,
                r.Rating,
                r.Comment,
                r.CreatedAt
            })
            .ToListAsync();

        return Ok(reviews);
    }

    // GET: api/reviews/professional/1
    // Admin can view a professional's average rating and reviews.

    [Authorize(Roles = "Customer,Admin")]
    [HttpGet("professional/{professionalId:int}")]
    public async Task<IActionResult> GetProfessionalReviews(
        int professionalId)
    {
        var professionalExists = await _context.Professionals
            .AnyAsync(p => p.Id == professionalId);

        if (!professionalExists)
            return NotFound("Professional not found.");

        var reviews = await _context.ProfessionalReviews
            .AsNoTracking()
            .Where(r =>
                r.Booking!.ProfessionalId == professionalId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.BookingId,
                CustomerName = r.Booking!.Customer!.FullName,
                ServiceName = r.Booking.Service!.Name,
                r.Rating,
                r.Comment,
                r.CreatedAt
            })
            .ToListAsync();

        var averageRating = reviews.Count > 0
            ? Math.Round(reviews.Average(r => r.Rating), 1)
            : 0;

        return Ok(new
        {
            ProfessionalId = professionalId,
            TotalReviews = reviews.Count,
            AverageRating = averageRating,
            Reviews = reviews
        });
    }
}