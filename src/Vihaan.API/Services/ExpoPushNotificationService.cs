
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Services;

public class ExpoPushNotificationService
{
    private readonly VihaanDbContext _context;
    private readonly HttpClient _httpClient;
    private readonly ILogger<ExpoPushNotificationService> _logger;

    public ExpoPushNotificationService(
        VihaanDbContext context,
        HttpClient httpClient,
        ILogger<ExpoPushNotificationService> logger)
    {
        _context = context;
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task SendToCustomerAsync(
        int customerId,
        int bookingId,
        string title,
        string body)
    {
        try
        {
            var tokens = await _context.CustomerPushTokens
                .Where(t => t.CustomerId == customerId && t.IsActive)
                .Select(t => t.ExpoPushToken)
                .ToListAsync();

            if (tokens.Count == 0)
            {
                _logger.LogWarning(
                    "No active Expo push tokens found for customer {CustomerId}",
                    customerId);
                return;
            }

            foreach (var token in tokens)
            {
                try
                {
                    var payload = new
                    {
                        to = token,
                        title,
                        body,
                        sound = "default",
                        channelId = "default",
                        priority = "high",
                        data = new
                        {
                            bookingId,
                            type = "Booking"
                        }
                    };

                    var response = await _httpClient.PostAsJsonAsync(
                        "https://exp.host/--/api/v2/push/send",
                        payload);

                    var responseBody =
                        await response.Content.ReadAsStringAsync();

                    _logger.LogInformation(
                        "Expo push HTTP status: {StatusCode}",
                        response.StatusCode);

                    if (!response.IsSuccessStatusCode)
                    {
                        _logger.LogError(
                            "Expo push HTTP error: {Response}",
                            responseBody);
                        continue;
                    }

                    using var document =
                        JsonDocument.Parse(responseBody);

                    if (document.RootElement.TryGetProperty(
                        "data", out var data))
                    {
                       if (data.ValueKind == JsonValueKind.Array)
{
    foreach (var ticket in data.EnumerateArray())
    {
        LogTicket(ticket);
    }
}
else if (data.ValueKind == JsonValueKind.Object)
{
    LogTicket(data);
}
                    }
                    else
                    {
                        _logger.LogWarning(
                            "Unexpected Expo response: {Response}",
                            responseBody);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Failed to send push for booking {BookingId}",
                        bookingId);
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Push notification processing failed for customer {CustomerId}",
                customerId);
        }
    }

    private void LogTicket(JsonElement ticket)
{
    var status = ticket.TryGetProperty(
        "status", out var statusElement)
        ? statusElement.GetString()
        : "Unknown";

    if (status == "error")
    {
        _logger.LogError(
            "Expo push ticket error: {Ticket}",
            ticket.GetRawText());
    }
    else
    {
        _logger.LogInformation(
            "Expo push ticket: {Ticket}",
            ticket.GetRawText());
    }
}
}
