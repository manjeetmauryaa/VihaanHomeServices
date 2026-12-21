using System.ComponentModel.DataAnnotations;

namespace Vihaan.API.Contracts.Payments;

public sealed class CreatePaymentOrderRequest
{
    [Range(1, int.MaxValue)]
    public int BookingId { get; set; }
}
