namespace Vihaan.API.Contracts.Reviews;

public class CreateProfessionalReviewRequest
{
    public int BookingId { get; set; }

    public int Rating { get; set; }

    public string? Comment { get; set; }
}