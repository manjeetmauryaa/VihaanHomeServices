
using Microsoft.EntityFrameworkCore;
using Vihaan.Domain.Entities;

namespace Vihaan.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(VihaanDbContext context)
    {
        // Seed categories if they do not exist.
        if (!await context.ServiceCategories.AnyAsync())
        {
            var categories = new List<ServiceCategory>
            {
                new()
                {
                    Name = "Plumbing",
                    Description = "Plumbing installation and repair services"
                },
                new()
                {
                    Name = "Electrical",
                    Description = "Electrical installation and repair services"
                },
                new()
                {
                    Name = "Home Cleaning",
                    Description = "Professional home cleaning services"
                },
                new()
                {
                    Name = "AC Repair",
                    Description = "Air conditioner repair and maintenance"
                }
            };

            await context.ServiceCategories.AddRangeAsync(categories);
            await context.SaveChangesAsync();
        }

        // Seed services if they do not exist.
        if (!await context.Services.AnyAsync())
        {
            var categories = await context.ServiceCategories
                .ToDictionaryAsync(c => c.Name, c => c.Id);

            var services = new List<Service>
            {
                new()
                {
                    Name = "Tap Repair",
                    Description = "Repair leaking and damaged taps",
                    Price = 199,
                    CategoryId = categories["Plumbing"]
                },
                new()
                {
                    Name = "Pipe Installation",
                    Description = "Installation and replacement of water pipes",
                    Price = 499,
                    CategoryId = categories["Plumbing"]
                },
                new()
                {
                    Name = "Fan Installation",
                    Description = "Installation of ceiling fans",
                    Price = 299,
                    CategoryId = categories["Electrical"]
                },
                new()
                {
                    Name = "Switch Repair",
                    Description = "Repair and replacement of electrical switches",
                    Price = 149,
                    CategoryId = categories["Electrical"]
                },
                new()
                {
                    Name = "Bathroom Cleaning",
                    Description = "Deep cleaning of bathroom",
                    Price = 399,
                    CategoryId = categories["Home Cleaning"]
                },
                new()
                {
                    Name = "Full Home Cleaning",
                    Description = "Complete home deep cleaning",
                    Price = 1499,
                    CategoryId = categories["Home Cleaning"]
                },
                new()
                {
                    Name = "AC General Service",
                    Description = "General air conditioner servicing",
                    Price = 599,
                    CategoryId = categories["AC Repair"]
                },
                new()
                {
                    Name = "AC Repair",
                    Description = "Air conditioner inspection and repair",
                    Price = 799,
                    CategoryId = categories["AC Repair"]
                }
            };

            await context.Services.AddRangeAsync(services);
            await context.SaveChangesAsync();
        }
    }
}
