using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Vihaan.Application.DTOs;

namespace Vihaan.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AdminAuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public AdminAuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [AllowAnonymous]
    [HttpPost("admin-login")]
    public IActionResult AdminLogin([FromBody] AdminLoginRequest request)
    {
        var adminUsername = _configuration["Admin:Username"];
        var adminPassword = _configuration["Admin:Password"];

        if (string.IsNullOrWhiteSpace(adminUsername) ||
            string.IsNullOrEmpty(adminPassword))
        {
            return StatusCode(500, new
            {
                message = "Admin credentials are not configured."
            });
        }

        var passwordMatches = CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(request.Password ?? string.Empty),
            Encoding.UTF8.GetBytes(adminPassword)
        );

        if (!string.Equals(request.Username, adminUsername, StringComparison.Ordinal) ||
            !passwordMatches)
        {
            return Unauthorized(new
            {
                message = "Invalid username or password."
            });
        }

        var secret = _configuration["Jwt:Secret"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, adminUsername),
            new Claim(ClaimTypes.Role, "Admin")
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(60),
            signingCredentials: credentials
        );

        return Ok(new
        {
            message = "Admin login successful.",
            accessToken = new JwtSecurityTokenHandler().WriteToken(token),
            expiresInSeconds = 3600
        });
    }
}
