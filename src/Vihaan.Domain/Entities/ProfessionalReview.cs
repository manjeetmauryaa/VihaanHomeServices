namespace Vihaan.Domain.Entities;

public class ProfessionalReview
{
    public int Id { get; set; }

    public int BookingId { get; set; }

    public ServiceBooking? Booking { get; set; }

    public int Rating { get; set; }

    public string? Comment { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}