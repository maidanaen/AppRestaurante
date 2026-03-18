namespace OrderBy.Application.Common.Token;

public interface ITokenService
{
    string GenerateToken(Guid userId, string email, Guid tenantId, string role);
}
