
using Vihaan.Domain.Enums;

namespace Vihaan.Domain.Entities;

public class ServiceBooking
{
    public int Id { get; set; }

    public int CustomerId { get; set; }

    public int? CustomerAddressId { get; set; }
public CustomerAddress? CustomerAddress { get; set; }
    public Customer? Customer { get; set; }

    public int ServiceId { get; set; }
    public Service? Service { get; set; }

    public DateTime ScheduledAt { get; set; }

    public string AddressLine { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string PostalCode { get; set; } = string.Empty;

    public double? Latitude { get; set; }
public double? Longitude { get; set; }

    public string? Notes { get; set; }

    // Price captured when the booking is created.
    public decimal Price { get; set; }

    public PaymentMethod PaymentMethod { get; set; }
    = PaymentMethod.CashOnDelivery;

public PaymentStatus PaymentStatus { get; set; }
    = PaymentStatus.Pending;

    public BookingStatus Status { get; set; }
        = BookingStatus.Pending;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int? ProfessionalId { get; set; }

public Professional? Professional { get; set; }

public DateTime? AssignedAt { get; set; }
}
