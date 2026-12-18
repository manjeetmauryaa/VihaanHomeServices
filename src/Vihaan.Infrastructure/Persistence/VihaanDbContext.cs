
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

    public DbSet<Service> Services =>
        Set<Service>();

    public DbSet<Customer> Customers =>
        Set<Customer>();

    public DbSet<ServiceBooking> ServiceBookings =>
        Set<ServiceBooking>();

        public DbSet<BookingStatusHistory> BookingStatusHistories =>
    Set<BookingStatusHistory>();

        public DbSet<Professional> Professionals =>
    Set<Professional>();

    public DbSet<ProfessionalService> ProfessionalServices =>
    Set<ProfessionalService>();

    public DbSet<CustomerOtp> CustomerOtps => Set<CustomerOtp>();
    public DbSet<ProfessionalReview> ProfessionalReviews =>
    Set<ProfessionalReview>();
    public DbSet<CustomerNotification> CustomerNotifications =>
    Set<CustomerNotification>();

    public DbSet<CustomerPushToken> CustomerPushTokens =>
    Set<CustomerPushToken>();
public DbSet<CustomerAddress> CustomerAddresses =>
    Set<CustomerAddress>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Service and Category relationship
        modelBuilder.Entity<Service>()
            .HasOne(s => s.Category)
            .WithMany(c => c.Services)
            .HasForeignKey(s => s.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Service>()
            .Property(s => s.Price)
            .HasPrecision(10, 2);

        // Booking and Customer relationship
        modelBuilder.Entity<ServiceBooking>()
            .HasOne(b => b.Customer)
            .WithMany(c => c.Bookings)
            .HasForeignKey(b => b.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Booking and Service relationship
        modelBuilder.Entity<ServiceBooking>()
            .HasOne(b => b.Service)
            .WithMany()
            .HasForeignKey(b => b.ServiceId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ServiceBooking>()
            .Property(b => b.Price)
            .HasPrecision(10, 2);

            // Professional and ProfessionalService relationship
modelBuilder.Entity<ProfessionalService>()
    .HasOne(ps => ps.Professional)
    .WithMany()
    .HasForeignKey(ps => ps.ProfessionalId)
    .OnDelete(DeleteBehavior.Restrict);

// Service and ProfessionalService relationship
modelBuilder.Entity<ProfessionalService>()
    .HasOne(ps => ps.Service)
    .WithMany()
    .HasForeignKey(ps => ps.ServiceId)
    .OnDelete(DeleteBehavior.Restrict);

// Prevent duplicate professional-service assignments
modelBuilder.Entity<ProfessionalService>()
    .HasIndex(ps => new { ps.ProfessionalId, ps.ServiceId })
    .IsUnique();

    // Booking and Professional relationship
modelBuilder.Entity<ServiceBooking>()
    .HasOne(b => b.Professional)
    .WithMany()
    .HasForeignKey(b => b.ProfessionalId)
    .OnDelete(DeleteBehavior.Restrict);

    // Booking and ProfessionalReview relationship
modelBuilder.Entity<ProfessionalReview>()
    .HasOne(r => r.Booking)
    .WithOne()
    .HasForeignKey<ProfessionalReview>(r => r.BookingId)
    .OnDelete(DeleteBehavior.Restrict);

// One review per booking
modelBuilder.Entity<ProfessionalReview>()
    .HasIndex(r => r.BookingId)
    .IsUnique();

    // Notification and Customer relationship
modelBuilder.Entity<CustomerNotification>()
    .HasOne(n => n.Customer)
    .WithMany()
    .HasForeignKey(n => n.CustomerId)
    .OnDelete(DeleteBehavior.Restrict);

// Notification and Booking relationship
modelBuilder.Entity<CustomerNotification>()
    .HasOne(n => n.Booking)
    .WithMany()
    .HasForeignKey(n => n.BookingId)
    .OnDelete(DeleteBehavior.Restrict);

    modelBuilder.Entity<CustomerPushToken>()
    .HasOne(t => t.Customer)
    .WithMany(c => c.PushTokens)
    .HasForeignKey(t => t.CustomerId)
    .OnDelete(DeleteBehavior.Cascade);

modelBuilder.Entity<CustomerPushToken>()
    .HasIndex(t => t.ExpoPushToken)
    .IsUnique();

modelBuilder.Entity<CustomerPushToken>()
    .Property(t => t.ExpoPushToken)
    .HasMaxLength(255);

modelBuilder.Entity<CustomerPushToken>()
    .Property(t => t.Platform)
    .HasMaxLength(20);

    // Customer and CustomerAddress relationship
modelBuilder.Entity<CustomerAddress>()
    .HasOne(a => a.Customer)
    .WithMany(c => c.Addresses)
    .HasForeignKey(a => a.CustomerId)
    .OnDelete(DeleteBehavior.Cascade);

// CustomerAddress field lengths
modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.AddressType)
    .HasMaxLength(20);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.HouseNumber)
    .HasMaxLength(100);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.AddressLine)
    .HasMaxLength(250);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.Landmark)
    .HasMaxLength(150);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.City)
    .HasMaxLength(100);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.State)
    .HasMaxLength(100);

modelBuilder.Entity<CustomerAddress>()
    .Property(a => a.PinCode)
    .HasMaxLength(10);

    // Booking and CustomerAddress relationship
modelBuilder.Entity<ServiceBooking>()
    .HasOne(b => b.CustomerAddress)
    .WithMany()
    .HasForeignKey(b => b.CustomerAddressId)
    .OnDelete(DeleteBehavior.Restrict);


    // Booking and CustomerAddress relationship
modelBuilder.Entity<ServiceBooking>()
    .HasOne(b => b.CustomerAddress)
    .WithMany()
    .HasForeignKey(b => b.CustomerAddressId)
    .OnDelete(DeleteBehavior.Restrict);

    // Booking and BookingStatusHistory relationship
modelBuilder.Entity<BookingStatusHistory>()
    .HasOne(h => h.Booking)
    .WithMany()
    .HasForeignKey(h => h.BookingId)
    .OnDelete(DeleteBehavior.Cascade);

modelBuilder.Entity<BookingStatusHistory>()
    .Property(h => h.Status)
    .HasMaxLength(30);

modelBuilder.Entity<BookingStatusHistory>()
    .Property(h => h.ChangedByRole)
    .HasMaxLength(30);

modelBuilder.Entity<BookingStatusHistory>()
    .HasIndex(h => new { h.BookingId, h.ChangedAt });
    }

    
}
