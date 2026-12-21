
namespace Vihaan.Domain.Entities;

public class WalletTransaction
{
    public int Id { get; set; }

    public int CustomerWalletId { get; set; }

    public CustomerWallet? CustomerWallet { get; set; }

    public int? BookingId { get; set; }

    public ServiceBooking? Booking { get; set; }

    public string TransactionType { get; set; } = string.Empty;

    public decimal Amount { get; set; }

    public decimal BalanceAfterTransaction { get; set; }

    public string? Description { get; set; }

    public string? ReferenceId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
