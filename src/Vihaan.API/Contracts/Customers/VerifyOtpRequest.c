
using System.ComponentModel.DataAnnotations;

namespace Vihaan.API.Contracts.Customers;

public class VerifyOtpRequest
{
    [Required]
    [RegularExpression(
        @"^(?:\+91[\s-]?)?[6-9]\d{9}$",
        ErrorMessage = "Enter a valid Indian mobile number."
    )]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required]
    [RegularExpression(
        @"^\d{6}$",
        ErrorMessage = "OTP must contain exactly 6 digits."
    )]
    public string Otp { get; set; } = string.Empty;

    [StringLength(100, MinimumLength = 2)]
    public string? FullName { get; set; }

    [EmailAddress]
    [StringLength(150)]
    public string? Email { get; set; }
}
