namespace Vihaan.Application.DTOs;

public class SaveCustomerAddressRequest
{
    public string AddressType { get; set; } = "Home";
    public string HouseNumber { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public string? Landmark { get; set; }
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string PinCode { get; set; } = string.Empty;
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
}
