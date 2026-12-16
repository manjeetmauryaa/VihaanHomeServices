using Vihaan.Domain.Enums;

namespace Vihaan.Application.DTOs;

public class UpdateBookingStatusRequest
{
    public BookingStatus Status { get; set; }
}