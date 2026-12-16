using System.ComponentModel.DataAnnotations;

namespace Vihaan.API.Contracts.Customers;

public class UpdateCustomerProfileRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [EmailAddress]
    [StringLength(150)]
    public string? Email { get; set; }
}