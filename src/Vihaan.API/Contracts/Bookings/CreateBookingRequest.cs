
using System.ComponentModel.DataAnnotations;
using Vihaan.Domain.Enums;

namespace Vihaan.API.Contracts.Bookings;

public class CreateBookingRequest
{
    [Range(1, int.MaxValue)]
    public int ServiceId { get; set; }

    public PaymentMethod PaymentMethod { get; set; }
    = PaymentMethod.CashOnDelivery;

    public int? CustomerAddressId { get; set; }

    [Required]
    public DateTime ScheduledAt { get; set; }

    [StringLength(250)]
    public string? AddressLine { get; set; }

    [StringLength(100)]
    public string? City { get; set; }

    [StringLength(10)]
    public string? PostalCode { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }
}
