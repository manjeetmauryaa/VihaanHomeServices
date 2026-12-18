
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;
using Vihaan.Domain.Entities;
using Vihaan.API.Contracts.Notifications;
using Vihaan.API.Services;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize(Roles = "Customer")]
public class NotificationsController : ControllerBase
{
    private readonly VihaanDbContext _context;
    private readonly ExpoPushNotificationService _pushService;

    public NotificationsController(VihaanDbContext context, ExpoPushNotificationService pushService)
    {
        _context = context;
        _pushService = pushService;
    }

    // GET: api/notifications
    [HttpGet]
    public async Task<IActionResult> GetNotifications()
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(customerIdClaim, out var customerId))
            return Unauthorized();

        var notifications = await _context.CustomerNotifications
            .AsNoTracking()
            .Where(n => n.CustomerId == customerId)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new
            {
                n.Id,
                n.BookingId,
                n.Title,
                n.Message,
                n.Type,
                n.IsRead,
                n.CreatedAt
            })
            .ToListAsync();

        return Ok(notifications);
    }

    // GET: api/notifications/unread-count
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(customerIdClaim, out var customerId))
            return Unauthorized();

        var count = await _context.CustomerNotifications
            .CountAsync(n =>
                n.CustomerId == customerId && !n.IsRead);

        return Ok(new { unreadCount = count });
    }

    // PUT: api/notifications/{id}/read
    [HttpPut("{id:int}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var customerIdClaim = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(customerIdClaim, out var customerId))
            return Unauthorized();

        var notification = await _context.CustomerNotifications
            .FirstOrDefaultAsync(n =>
                n.Id == id && n.CustomerId == customerId);

        if (notification == null)
            return NotFound(new
            {
                message = "Notification not found."
            });

        notification.IsRead = true;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Notification marked as read."
        });
    }

    // PUT: api/notifications/read-all
[HttpPut("read-all")]
public async Task<IActionResult> MarkAllAsRead()
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var unreadNotifications = await _context.CustomerNotifications
        .Where(n =>
            n.CustomerId == customerId &&
            !n.IsRead)
        .ToListAsync();

    foreach (var notification in unreadNotifications)
    {
        notification.IsRead = true;
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "All notifications marked as read.",
        updatedCount = unreadNotifications.Count
    });
}

    // POST: api/notifications/push-token
[HttpPost("push-token")]
public async Task<IActionResult> RegisterPushToken(
    [FromBody] RegisterPushTokenRequest request)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    if (string.IsNullOrWhiteSpace(request.ExpoPushToken) ||
        request.ExpoPushToken.Length > 255)
    {
        return BadRequest(new
        {
            message = "A valid Expo push token is required."
        });
    }

    var token = request.ExpoPushToken.Trim();

    if (!token.StartsWith("ExpoPushToken[") &&
        !token.StartsWith("ExponentPushToken["))
    {
        return BadRequest(new
        {
            message = "Invalid Expo push token format."
        });
    }

    var existingToken = await _context.CustomerPushTokens
        .FirstOrDefaultAsync(t => t.ExpoPushToken == token);

    if (existingToken == null)
    {
        existingToken = new CustomerPushToken
        {
            CustomerId = customerId,
            ExpoPushToken = token,
            Platform = "Android",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.CustomerPushTokens.Add(existingToken);
    }
    else
    {
        existingToken.CustomerId = customerId;
        existingToken.Platform = "Android";
        existingToken.IsActive = true;
        existingToken.UpdatedAt = DateTime.UtcNow;
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Push token registered successfully."
    });
}

// POST: api/notifications/test-push
[HttpPost("test-push")]
public async Task<IActionResult> TestPushNotification()
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    await _pushService.SendToCustomerAsync(
        customerId,
        0,
        "Vihaan Test Notification",
        "Great! Your Android push notifications are working."
    );

    return Ok(new
    {
        message = "Test push notification sent."
    });
}
}
