namespace Vihaan.Domain.Entities;

public class CustomerPushToken
{
    public int Id { get; set; }

    public int CustomerId { get; set; }

    public string ExpoPushToken { get; set; } = string.Empty;

    public string Platform { get; set; } = "Android";

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Customer Customer { get; set; } = null!;
}
