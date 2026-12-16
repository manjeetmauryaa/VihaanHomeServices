
using System.ComponentModel.DataAnnotations;

namespace Vihaan.API.Contracts.Customers;

public class RequestOtpRequest
{
    [Required]
    [RegularExpression(
        @"^(?:\+91[\s-]?)?[6-9]\d{9}$",
        ErrorMessage = "Enter a valid Indian mobile number."
    )]
    public string PhoneNumber { get; set; } = string.Empty;
}
