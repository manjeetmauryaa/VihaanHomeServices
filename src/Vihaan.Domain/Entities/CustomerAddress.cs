
namespace Vihaan.Domain.Entities;

public class CustomerAddress
{
    public int Id { get; set; }

    public int CustomerId { get; set; }

    public string AddressType { get; set; } = "Home";

    public string HouseNumber { get; set; } = string.Empty;

    public string AddressLine { get; set; } = string.Empty;

    public string? Landmark { get; set; }

    public string City { get; set; } = string.Empty;

    public string State { get; set; } = string.Empty;

    public string PinCode { get; set; } = string.Empty;

    public bool IsDefault { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Customer Customer { get; set; } = null!;

    public double? Latitude { get; set; }
    
    public double? Longitude { get; set; }
}
