using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.API.Contracts.Customers;
using Vihaan.Domain.Entities;
using Vihaan.Infrastructure.Persistence;
using System.Security.Cryptography;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using Vihaan.Application.DTOs;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/customers")]
public class CustomersController : ControllerBase
{
    private readonly VihaanDbContext _context;
    private readonly ILogger<CustomersController> _logger;
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;

    public CustomersController(
    VihaanDbContext context,
    ILogger<CustomersController> logger,
    IWebHostEnvironment environment,
     IConfiguration configuration)
{
    _context = context;
    _logger = logger;
    _environment = environment;
    _configuration = configuration;
}

    // [HttpPost("register")]
    // public async Task<IActionResult> RegisterCustomer([FromBody] RegisterCustomerRequest request)
    // {
    //     var phoneNumber = request.PhoneNumber
    //         .Replace("+91", "")
    //         .Replace(" ", "")
    //         .Replace("-", "");

    //     var existingCustomer = await _context.Customers
    //         .AnyAsync(c => c.PhoneNumber == phoneNumber);

    //     if (existingCustomer)
    //     {
    //         return Conflict(new
    //         {
    //             message = "This phone number is already registered."
    //         });
    //     }

    //     var newCustomer = new Customer
    //     {
    //         FullName = request.FullName.Trim(),
    //         PhoneNumber = phoneNumber,
    //         Email = request.Email?.Trim(),
    //         IsActive = true,
    //         CreatedAt = DateTime.UtcNow
    //     };

    //     await _context.Customers.AddAsync(newCustomer);
    //     await _context.SaveChangesAsync();

    //     return Created(
    //         $"/api/customers/{newCustomer.Id}",
    //         new
    //         {
    //             newCustomer.Id,
    //             newCustomer.FullName,
    //             newCustomer.PhoneNumber,
    //             newCustomer.Email,
    //             newCustomer.CreatedAt
    //         });
    // }

[HttpPost("register")]
public IActionResult RegisterCustomer()
{
    return StatusCode(410, new
    {
        message = "Direct registration is disabled. Please use OTP verification."
    });
}
    [Authorize]
[HttpGet("{id:int}")]
public async Task<IActionResult> GetCustomer(int id)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var authenticatedCustomerId))
    {
        return Unauthorized();
    }

    // Customers can access only their own profile.
    if (id != authenticatedCustomerId)
    {
        return Forbid();
    }

    var customer = await _context.Customers
        .AsNoTracking()
        .Where(c => c.Id == authenticatedCustomerId)
        .Select(c => new
        {
            c.Id,
            c.FullName,
            c.PhoneNumber,
            c.Email
        })
        .FirstOrDefaultAsync();

    if (customer == null)
    {
        return NotFound(new
        {
            message = "Customer not found."
        });
    }

    return Ok(customer);
}
    [EnableRateLimiting("OtpPolicy")]
    [HttpPost("request-otp")]
    public async Task<IActionResult> RequestOtp([FromBody] RequestOtpRequest request)
    {
    var phoneNumber = request.PhoneNumber
        .Replace("+91", "")
        .Replace(" ", "")
        .Replace("-", "");

    // Invalidate previous unused OTPs.
    var previousOtps = await _context.CustomerOtps
        .Where(x => x.PhoneNumber == phoneNumber && !x.IsUsed)
        .ToListAsync();

    foreach (var previousOtp in previousOtps)
    {
        previousOtp.IsUsed = true;
    }

    // Generate a cryptographically secure 6-digit OTP.
    var otp = RandomNumberGenerator
        .GetInt32(0, 1_000_000)
        .ToString("D6");

    // Store only the SHA-256 hash.
    var hash = Convert.ToHexString(
        SHA256.HashData(
            Encoding.UTF8.GetBytes($"{phoneNumber}:{otp}")
        )
    );

    var customerOtp = new CustomerOtp
    {
        PhoneNumber = phoneNumber,
        CodeHash = hash,
        ExpiresAt = DateTime.UtcNow.AddMinutes(5),
        Attempts = 0,
        IsUsed = false,
        CreatedAt = DateTime.UtcNow
    };

    await _context.CustomerOtps.AddAsync(customerOtp);
    await _context.SaveChangesAsync();

    // Development-only OTP delivery.
    if (_environment.IsDevelopment())
    {
        _logger.LogInformation(
            "Development OTP for {PhoneNumber}: {Otp}",
            phoneNumber,
            otp
        );
    }

    return Ok(new
    {
        message = "If the number is valid, an OTP has been generated.",
        expiresInSeconds = 300
    });
}

[EnableRateLimiting("OtpPolicy")]
[HttpPost("verify-otp")]
public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpRequest request)
{
    var phoneNumber = request.PhoneNumber
        .Replace("+91", "")
        .Replace(" ", "")
        .Replace("-", "");

    // Find the latest unused OTP.
    var customerOtp = await _context.CustomerOtps
        .Where(x => x.PhoneNumber == phoneNumber && !x.IsUsed)
        .OrderByDescending(x => x.CreatedAt)
        .FirstOrDefaultAsync();

    if (customerOtp == null)
    {
        return BadRequest(new
        {
            message = "OTP not found. Please request a new OTP."
        });
    }

    if (customerOtp.ExpiresAt <= DateTime.UtcNow)
    {
        return BadRequest(new
        {
            message = "OTP has expired. Please request a new OTP."
        });
    }

    if (customerOtp.Attempts >= 5)
    {
        return BadRequest(new
        {
            message = "Maximum OTP attempts reached. Please request a new OTP."
        });
    }

    customerOtp.Attempts++;

    var hash = Convert.ToHexString(
        SHA256.HashData(
            Encoding.UTF8.GetBytes($"{phoneNumber}:{request.Otp}")
        )
    );

    var isValid = CryptographicOperations.FixedTimeEquals(
        Convert.FromHexString(customerOtp.CodeHash),
        Convert.FromHexString(hash)
    );

    if (!isValid)
    {
        await _context.SaveChangesAsync();

        return BadRequest(new
        {
            message = "Invalid OTP."
        });
    }

    var customer = await _context.Customers
        .FirstOrDefaultAsync(c => c.PhoneNumber == phoneNumber);

    if (customer == null)
    {
        if (string.IsNullOrWhiteSpace(request.FullName))
        {
            await _context.SaveChangesAsync();

            return BadRequest(new
            {
                message = "Full name is required for new customers."
            });
        }

        customer = new Customer
        {
            FullName = request.FullName.Trim(),
            PhoneNumber = phoneNumber,
            Email = request.Email?.Trim(),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _context.Customers.AddAsync(customer);
    }

    if (!customer.IsActive)
    {
        return StatusCode(403, new
        {
            message = "This customer account is inactive."
        });
    }

    customerOtp.IsUsed = true;

    await _context.SaveChangesAsync();

    var accessToken = GenerateJwtToken(customer);

return Ok(new
{
    message = "OTP verified successfully.",

    accessToken = accessToken,

    tokenType = "Bearer",

    expiresIn = 3600,

    customer = new
    {
        customer.Id,
        customer.FullName,
        customer.PhoneNumber,
        customer.Email
    }
});
}

private string GenerateJwtToken(Customer customer)
{
    var secret = _configuration["Jwt:Secret"]!;

    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(secret));

    var credentials = new SigningCredentials(
        key,
        SecurityAlgorithms.HmacSha256);

    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, customer.Id.ToString()),
        new Claim(ClaimTypes.Name, customer.FullName),
        new Claim(ClaimTypes.MobilePhone, customer.PhoneNumber),
        new Claim(ClaimTypes.Role, "Customer")
    };

    var token = new JwtSecurityToken(
        issuer: _configuration["Jwt:Issuer"],
        audience: _configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(60),
        signingCredentials: credentials
    );

    return new JwtSecurityTokenHandler().WriteToken(token);
}
[Authorize]
[HttpGet("me")]
public async Task<IActionResult> GetCurrentCustomer()
{
    var customerId = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (customerId == null)
    {
        return Unauthorized();
    }

    var customer = await _context.Customers
        .Where(c => c.Id == int.Parse(customerId))
        .Select(c => new
        {
            c.Id,
            c.FullName,
            c.PhoneNumber,
            c.Email
        })
        .FirstOrDefaultAsync();

    if (customer == null)
    {
        return NotFound();
    }

    return Ok(customer);
}
// PUT: api/customers/me
// Customer can update only their own name and email.

[Authorize(Roles = "Customer")]
[HttpPut("me")]
public async Task<IActionResult> UpdateCurrentCustomer(
    [FromBody] UpdateCustomerProfileRequest request)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier
    );

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var customer = await _context.Customers
        .FirstOrDefaultAsync(c =>
            c.Id == customerId && c.IsActive);

    if (customer == null)
        return NotFound("Customer not found.");

    customer.FullName = request.FullName.Trim();
    customer.Email = request.Email?.Trim();

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Profile updated successfully.",
        customer = new
        {
            customer.Id,
            customer.FullName,
            customer.PhoneNumber,
            customer.Email
        }
    });
}
// GET: api/customers/me/addresses
[Authorize(Roles = "Customer")]
[HttpGet("me/addresses")]
public async Task<IActionResult> GetMyAddresses()
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var addresses = await _context.CustomerAddresses
        .AsNoTracking()
        .Where(a => a.CustomerId == customerId)
        .OrderByDescending(a => a.IsDefault)
        .ThenByDescending(a => a.CreatedAt)
        .Select(a => new CustomerAddressDto
        {
            Id = a.Id,
            AddressType = a.AddressType,
            HouseNumber = a.HouseNumber,
            AddressLine = a.AddressLine,
            Landmark = a.Landmark,
            City = a.City,
            State = a.State,
            PinCode = a.PinCode,
Latitude = a.Latitude,
Longitude = a.Longitude,
IsDefault = a.IsDefault
        })
        .ToListAsync();

    return Ok(addresses);
}

// POST: api/customers/me/addresses
[Authorize(Roles = "Customer")]
[HttpPost("me/addresses")]
public async Task<IActionResult> AddMyAddress(
    [FromBody] SaveCustomerAddressRequest request)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    if (string.IsNullOrWhiteSpace(request.HouseNumber) ||
        string.IsNullOrWhiteSpace(request.AddressLine) ||
        string.IsNullOrWhiteSpace(request.City) ||
        string.IsNullOrWhiteSpace(request.State) ||
        string.IsNullOrWhiteSpace(request.PinCode))
    {
        return BadRequest(new
        {
            message = "Please provide all required address fields."
        });
    }

    var customerExists = await _context.Customers
        .AnyAsync(c => c.Id == customerId && c.IsActive);

    if (!customerExists)
        return NotFound("Customer not found.");

    var hasAddresses = await _context.CustomerAddresses
        .AnyAsync(a => a.CustomerId == customerId);

    var addressType = request.AddressType.Trim();

    if (!new[] { "Home", "Office", "Other" }
        .Contains(addressType, StringComparer.OrdinalIgnoreCase))
    {
        return BadRequest(new
        {
            message = "Address type must be Home, Office, or Other."
        });
    }
    Console.WriteLine(
    $"Received address coordinates: Latitude={request.Latitude}, Longitude={request.Longitude}"
);

    var address = new CustomerAddress
    {
        CustomerId = customerId,
        AddressType = addressType,
        HouseNumber = request.HouseNumber.Trim(),
        AddressLine = request.AddressLine.Trim(),
        Landmark = request.Landmark?.Trim(),
        City = request.City.Trim(),
        State = request.State.Trim(),
        PinCode = request.PinCode.Trim(),
        Latitude = request.Latitude,
Longitude = request.Longitude,
        IsDefault = !hasAddresses,
        CreatedAt = DateTime.UtcNow
    };

    await _context.CustomerAddresses.AddAsync(address);
    await _context.SaveChangesAsync();

    return Created(
        $"/api/customers/me/addresses/{address.Id}",
        new CustomerAddressDto
        {
            Id = address.Id,
            AddressType = address.AddressType,
            HouseNumber = address.HouseNumber,
            AddressLine = address.AddressLine,
            Landmark = address.Landmark,
            City = address.City,
            State = address.State,
            PinCode = address.PinCode,
            IsDefault = address.IsDefault,
            Latitude = address.Latitude,
            Longitude = address.Longitude,
        });
}
// PUT: api/customers/me/addresses/{id}
[Authorize(Roles = "Customer")]
[HttpPut("me/addresses/{id:int}")]
public async Task<IActionResult> UpdateMyAddress(
    int id,
    [FromBody] SaveCustomerAddressRequest request)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var address = await _context.CustomerAddresses
        .FirstOrDefaultAsync(a =>
            a.Id == id && a.CustomerId == customerId);

    if (address == null)
        return NotFound(new { message = "Address not found." });

    if (string.IsNullOrWhiteSpace(request.HouseNumber) ||
        string.IsNullOrWhiteSpace(request.AddressLine) ||
        string.IsNullOrWhiteSpace(request.City) ||
        string.IsNullOrWhiteSpace(request.State) ||
        string.IsNullOrWhiteSpace(request.PinCode))
    {
        return BadRequest(new
        {
            message = "Please provide all required address fields."
        });
    }

    var addressType = request.AddressType.Trim();

    if (!new[] { "Home", "Office", "Other" }
        .Contains(addressType, StringComparer.OrdinalIgnoreCase))
    {
        return BadRequest(new
        {
            message = "Address type must be Home, Office, or Other."
        });
    }

    address.AddressType = addressType;
    address.HouseNumber = request.HouseNumber.Trim();
    address.AddressLine = request.AddressLine.Trim();
    address.Landmark = request.Landmark?.Trim();
    address.City = request.City.Trim();
    address.State = request.State.Trim();
    address.PinCode = request.PinCode.Trim();
    address.Latitude = request.Latitude;
address.Longitude = request.Longitude;

    await _context.SaveChangesAsync();

    return Ok(new { message = "Address updated successfully." });
}
// DELETE: api/customers/me/addresses/{id}
[Authorize(Roles = "Customer")]
[HttpDelete("me/addresses/{id:int}")]
public async Task<IActionResult> DeleteMyAddress(int id)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var address = await _context.CustomerAddresses
        .FirstOrDefaultAsync(a =>
            a.Id == id && a.CustomerId == customerId);

    if (address == null)
        return NotFound(new { message = "Address not found." });

    _context.CustomerAddresses.Remove(address);
    await _context.SaveChangesAsync();

    return Ok(new { message = "Address deleted successfully." });
}
// PUT: api/customers/me/addresses/{id}/default
[Authorize(Roles = "Customer")]
[HttpPut("me/addresses/{id:int}/default")]
public async Task<IActionResult> SetDefaultAddress(int id)
{
    var customerIdClaim = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(customerIdClaim, out var customerId))
        return Unauthorized();

    var addresses = await _context.CustomerAddresses
        .Where(a => a.CustomerId == customerId)
        .ToListAsync();

    var selectedAddress = addresses
        .FirstOrDefault(a => a.Id == id);

    if (selectedAddress == null)
        return NotFound(new { message = "Address not found." });

    foreach (var address in addresses)
    {
        address.IsDefault = address.Id == id;
    }

    await _context.SaveChangesAsync();

    return Ok(new { message = "Default address updated successfully." });
}
}
