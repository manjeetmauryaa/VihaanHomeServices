
namespace Vihaan.Domain.Entities;

public class ProfessionalService
{
    public int Id { get; set; }

    public int ProfessionalId { get; set; }
    public Professional? Professional { get; set; }

    public int ServiceId { get; set; }
    public Service? Service { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
