using FluentValidation;
using OrderBy.Application.Features.Restaurants.Commands.CreateRestaurant;
using OrderBy.Domain.Interfaces;

namespace OrderBy.Application.Features.Restaurants.Commands.CreateRestaurant;

public class CreateRestaurantCommandValidator : AbstractValidator<CreateRestaurantCommand>
{
    private readonly IRestaurantRepository _restaurantRepository;

    public CreateRestaurantCommandValidator(IRestaurantRepository restaurantRepository)
    {
        _restaurantRepository = restaurantRepository;

        RuleFor(r => r.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MustAsync(BeUniqueName).WithMessage("Name must be unique.");
            
        RuleFor(r => r.Phone)
            .NotEmpty().WithMessage("Phone is required.")
            .Matches(@"^\+?\d{7,15}$").WithMessage("Invalid phone number format.");
    }

    private async Task<bool> BeUniqueName(string name, CancellationToken cancellationToken)
    {
        return !await _restaurantRepository.ExistsByNameAsync(name, cancellationToken);
    }
}
