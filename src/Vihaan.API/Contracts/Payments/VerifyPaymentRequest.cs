using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Vihaan.API.Contracts.Payments;

public sealed class VerifyPaymentRequest
{
    [Range(1, int.MaxValue)]
    public int BookingId { get; set; }

    [Required]
    [JsonPropertyName("razorpay_order_id")]
    public string RazorpayOrderId { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("razorpay_payment_id")]
    public string RazorpayPaymentId { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("razorpay_signature")]
    public string RazorpaySignature { get; set; } = string.Empty;
}
