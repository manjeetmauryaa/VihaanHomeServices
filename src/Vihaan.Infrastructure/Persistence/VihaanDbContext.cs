
using Microsoft.EntityFrameworkCore;
using Vihaan.Domain.Entities;

namespace Vihaan.Infrastructure.Persistence;

public class VihaanDbContext : DbContext
{
    public VihaanDbContext(
        DbContextOptions<VihaanDbContext> options)
        : base(options)
    {
    }

    public DbSet<ServiceCategory> ServiceCategories =>
        Set<ServiceCategory>();
}
