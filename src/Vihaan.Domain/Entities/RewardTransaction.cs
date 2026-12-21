
namespace Vihaan.Domain.Entities;

public class RewardTransaction
{
    public int Id { get; set; }

    public int CustomerRewardId { get; set; }

    public CustomerReward? CustomerReward { get; set; }

    public int? BookingId { get; set; }

    public ServiceBooking? Booking { get; set; }

    public string TransactionType { get; set; } = string.Empty;

    public int Points { get; set; }

    public int BalanceAfterTransaction { get; set; }

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
