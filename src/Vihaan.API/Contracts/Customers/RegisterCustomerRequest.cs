
using System.ComponentModel.DataAnnotations;

namespace Vihaan.API.Contracts.Customers;

public class RegisterCustomerRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [RegularExpression(
        @"^(?:\+91[\s-]?)?[6-9]\d{9}$",
        ErrorMessage = "Enter a valid Indian mobile number."
    )]
    public string PhoneNumber { get; set; } = string.Empty;

    [EmailAddress]
    [StringLength(150)]
    public string? Email { get; set; }
}
