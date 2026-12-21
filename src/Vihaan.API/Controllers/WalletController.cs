
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Vihaan.Infrastructure.Persistence;
using System.Security.Claims;

namespace Vihaan.API.Controllers;

[Authorize(Roles = "Customer")]
[ApiController]
[Route("api/wallet")]
public class WalletController : ControllerBase
{
    private readonly VihaanDbContext _dbContext;

    public WalletController(VihaanDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    private int GetCustomerId()
    {
        return int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );
    }

    [HttpGet("summary")]
public async Task<IActionResult> GetSummary()
{
    var customerId = GetCustomerId();

    var wallet = await _dbContext.CustomerWallets
        .FirstOrDefaultAsync(w => w.CustomerId == customerId);

    if (wallet == null)
    {
        wallet = new Vihaan.Domain.Entities.CustomerWallet
        {
            CustomerId = customerId,
            Balance = 0
        };

        _dbContext.CustomerWallets.Add(wallet);
    }

    var reward = await _dbContext.CustomerRewards
        .FirstOrDefaultAsync(r => r.CustomerId == customerId);

    if (reward == null)
    {
        reward = new Vihaan.Domain.Entities.CustomerReward
        {
            CustomerId = customerId,
            PointsBalance = 0
        };

        _dbContext.CustomerRewards.Add(reward);
    }

    await _dbContext.SaveChangesAsync();

    return Ok(new
    {
        walletBalance = wallet.Balance,
        rewardPoints = reward.PointsBalance
    });
}

[HttpGet("transactions")]
public async Task<IActionResult> GetTransactions()
{
    var customerId = GetCustomerId();

    var transactions = await _dbContext.WalletTransactions
        .Where(t => t.CustomerWallet!.CustomerId == customerId)
        .OrderByDescending(t => t.CreatedAt)
        .Select(t => new
        {
            t.Id,
            t.TransactionType,
            t.Amount,
            t.BalanceAfterTransaction,
            t.Description,
            t.CreatedAt
        })
        .ToListAsync();

    return Ok(transactions);
}
[HttpGet("rewards")]
public async Task<IActionResult> GetRewards()
{
    var customerId = GetCustomerId();

    var transactions = await _dbContext.RewardTransactions
        .Where(t => t.CustomerReward!.CustomerId == customerId)
        .OrderByDescending(t => t.CreatedAt)
        .Select(t => new
        {
            t.Id,
            t.TransactionType,
            t.Points,
            t.BalanceAfterTransaction,
            t.Description,
            t.CreatedAt
        })
        .ToListAsync();

    return Ok(transactions);
}
}
