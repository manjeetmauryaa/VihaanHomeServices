namespace Vihaan.Domain.Entities;

public class BookingStatusHistory
{
    public int Id { get; set; }

    public int BookingId { get; set; }

    public ServiceBooking? Booking { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    public string? ChangedByRole { get; set; }
}
