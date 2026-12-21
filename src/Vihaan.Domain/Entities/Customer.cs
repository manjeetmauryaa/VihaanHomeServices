
namespace Vihaan.Domain.Entities;

public class Customer
{
    public int Id { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string? Email { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<ServiceBooking> Bookings { get; set; }
        = new List<ServiceBooking>();

        public ICollection<CustomerPushToken> PushTokens { get; set; }
    = new List<CustomerPushToken>();
    
    public ICollection<CustomerAddress> Addresses { get; set; }
    = new List<CustomerAddress>();

 public CustomerWallet? Wallet { get; set; }

public CustomerReward? Reward { get; set; }

    
}
