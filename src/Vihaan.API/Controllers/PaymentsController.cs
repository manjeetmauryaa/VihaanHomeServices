using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.API.Contracts.Payments;
using Vihaan.Domain.Enums;
using Vihaan.Infrastructure.Persistence;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/payments")]
[Authorize(Roles = "Customer")]
public sealed class PaymentsController : ControllerBase
{
    private const string RazorpayApiUrl = "https://api.razorpay.com/v1";
    private readonly VihaanDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PaymentsController> _logger;

    public PaymentsController(
        VihaanDbContext context,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<PaymentsController> logger)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpPost("create-order")]
    public async Task<IActionResult> CreateOrder(
        [FromBody] CreatePaymentOrderRequest request,
        CancellationToken cancellationToken)
    {
        if (!TryGetCustomerId(out var customerId))
        {
            return Unauthorized();
        }

        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(
                item => item.Id == request.BookingId &&
                    item.CustomerId == customerId,
                cancellationToken);

        if (booking == null)
        {
            return NotFound("Booking not found.");
        }

        if (booking.PaymentMethod != PaymentMethod.UPI ||
            booking.PaymentStatus != PaymentStatus.Pending)
        {
            return BadRequest("This booking is not awaiting an online payment.");
        }

        var amountPaise = decimal.ToInt64(decimal.Round(
            booking.Price * 100m,
            0,
            MidpointRounding.AwayFromZero));

        if (amountPaise < 100)
        {
            return BadRequest("Payment amount must be at least 100 paise.");
        }

        if (!TryGetCredentials(out var keyId, out var keySecret))
        {
            return StatusCode(500, "Razorpay is not configured.");
        }

        var receiptToken = Guid.NewGuid().ToString("N")[..16];
        var receipt = $"booking-{booking.Id}-{receiptToken}";
        using var client = CreateRazorpayClient(keyId, keySecret);

        HttpResponseMessage response;
        try
        {
            response = await client.PostAsJsonAsync(
                $"{RazorpayApiUrl}/orders",
                new
                {
                    amount = amountPaise,
                    currency = "INR",
                    receipt,
                    notes = new { bookingId = booking.Id.ToString() }
                },
                cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Razorpay order creation request failed.");
            return StatusCode(500, "Unable to create a Razorpay order.");
        }
        catch (OperationCanceledException exception)
            when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogError(exception, "Razorpay order creation request timed out.");
            return StatusCode(500, "Unable to create a Razorpay order.");
        }

        using (response)
        {
            if (!response.IsSuccessStatusCode)
            {
                return await GatewayError(
                    response,
                    "create order",
                    cancellationToken);
            }

            try
            {
                var result = await response.Content.ReadFromJsonAsync<JsonElement>(
                    cancellationToken: cancellationToken);

                if (!result.TryGetProperty("id", out var orderIdElement) ||
                    orderIdElement.GetString() is not { Length: > 0 } orderId)
                {
                    _logger.LogError("Razorpay order response did not contain an order id.");
                    return StatusCode(500, "Razorpay returned an invalid order.");
                }

                return Ok(new
                {
                    order_id = orderId,
                    amount = amountPaise,
                    currency = "INR",
                    key_id = keyId
                });
            }
            catch (JsonException exception)
            {
                _logger.LogError(exception, "Razorpay returned invalid order JSON.");
                return StatusCode(500, "Razorpay returned an invalid order.");
            }
        }
    }

    [HttpPost("verify-payment")]
    public async Task<IActionResult> VerifyPayment(
        [FromBody] VerifyPaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (!TryGetCustomerId(out var customerId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.RazorpayOrderId) ||
            string.IsNullOrWhiteSpace(request.RazorpayPaymentId) ||
            string.IsNullOrWhiteSpace(request.RazorpaySignature))
        {
            return BadRequest("Payment verification fields are required.");
        }

        if (!TryGetCredentials(out var keyId, out var keySecret))
        {
            return StatusCode(500, "Razorpay is not configured.");
        }

        byte[] providedSignature;
        try
        {
            providedSignature = Convert.FromHexString(request.RazorpaySignature);
        }
        catch (FormatException)
        {
            return BadRequest("Payment signature is invalid.");
        }

        var signedPayload = $"{request.RazorpayOrderId}|{request.RazorpayPaymentId}";
        var expectedSignature = HMACSHA256.HashData(
            Encoding.UTF8.GetBytes(keySecret),
            Encoding.UTF8.GetBytes(signedPayload));

        if (!CryptographicOperations.FixedTimeEquals(
                expectedSignature,
                providedSignature))
        {
            return BadRequest("Payment signature is invalid.");
        }

        var booking = await _context.ServiceBookings
            .FirstOrDefaultAsync(
                item => item.Id == request.BookingId &&
                    item.CustomerId == customerId,
                cancellationToken);

        if (booking == null)
        {
            return NotFound("Booking not found.");
        }

        if (booking.PaymentMethod != PaymentMethod.UPI)
        {
            return BadRequest("This booking is not configured for online payment.");
        }

        var amountPaise = decimal.ToInt64(decimal.Round(
            booking.Price * 100m,
            0,
            MidpointRounding.AwayFromZero));
        if (amountPaise < 100)
        {
            return BadRequest("Payment amount must be at least 100 paise.");
        }

        using var client = CreateRazorpayClient(keyId, keySecret);
        HttpResponseMessage response;
        try
        {
            response = await client.GetAsync(
                $"{RazorpayApiUrl}/orders/{Uri.EscapeDataString(request.RazorpayOrderId)}",
                cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Razorpay order verification request failed.");
            return StatusCode(500, "Unable to verify the Razorpay order.");
        }
        catch (OperationCanceledException exception)
            when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogError(exception, "Razorpay order verification request timed out.");
            return StatusCode(500, "Unable to verify the Razorpay order.");
        }

        using (response)
        {
            if (!response.IsSuccessStatusCode)
            {
                return await GatewayError(
                    response,
                    "verify order",
                    cancellationToken,
                    treatClientErrorAsBadRequest: true);
            }

            try
            {
                var order = await response.Content.ReadFromJsonAsync<JsonElement>(
                    cancellationToken: cancellationToken);
                var expectedReceiptPrefix = $"booking-{booking.Id}-";

                if (!order.TryGetProperty("receipt", out var receiptElement) ||
                    receiptElement.GetString() is not { } receipt ||
                    !receipt.StartsWith(expectedReceiptPrefix, StringComparison.Ordinal) ||
                    !order.TryGetProperty("amount", out var amountElement) ||
                    !amountElement.TryGetInt64(out var orderAmount) ||
                    orderAmount != amountPaise ||
                    !order.TryGetProperty("status", out var statusElement) ||
                    statusElement.GetString() != "paid")
                {
                    return BadRequest("Payment does not match this booking or is not captured.");
                }
            }
            catch (JsonException exception)
            {
                _logger.LogError(exception, "Razorpay returned invalid verification JSON.");
                return StatusCode(500, "Razorpay returned an invalid order.");
            }
        }

        if (booking.PaymentStatus != PaymentStatus.Paid)
        {
            booking.PaymentStatus = PaymentStatus.Paid;
            await _context.SaveChangesAsync(cancellationToken);
        }

        return Ok(new
        {
            status = "success",
            booking_id = booking.Id
        });
    }

    private bool TryGetCustomerId(out int customerId) =>
        int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out customerId);

    private bool TryGetCredentials(out string keyId, out string keySecret)
    {
        keyId = _configuration["RAZORPAY_KEY_ID"] ?? string.Empty;
        keySecret = _configuration["RAZORPAY_KEY_SECRET"] ?? string.Empty;

        if (keyId.Length > 0 && keySecret.Length > 0)
        {
            return true;
        }

        _logger.LogError("Razorpay credentials are not configured.");
        return false;
    }

    private HttpClient CreateRazorpayClient(string keyId, string keySecret)
    {
        var client = _httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(
            Encoding.UTF8.GetBytes($"{keyId}:{keySecret}"));
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Basic", credentials);
        return client;
    }

    private async Task<IActionResult> GatewayError(
        HttpResponseMessage response,
        string operation,
        CancellationToken cancellationToken,
        bool treatClientErrorAsBadRequest = false)
    {
        _logger.LogError(
            "Razorpay {Operation} failed with status {StatusCode}.",
            operation,
            (int)response.StatusCode);

        if (response.StatusCode == HttpStatusCode.Unauthorized)
        {
            return Unauthorized("Razorpay authentication failed.");
        }

        if (treatClientErrorAsBadRequest &&
            response.StatusCode is HttpStatusCode.BadRequest or HttpStatusCode.NotFound)
        {
            return BadRequest("Razorpay rejected the payment details.");
        }

        return StatusCode(500, $"Unable to {operation} with Razorpay.");
    }
}
