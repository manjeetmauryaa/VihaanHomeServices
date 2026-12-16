namespace Vihaan.API.Contracts.Notifications;

public class RegisterPushTokenRequest
{
    public string ExpoPushToken { get; set; } = string.Empty;

    public string Platform { get; set; } = "Android";
}