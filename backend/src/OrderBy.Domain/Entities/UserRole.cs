namespace OrderBy.Domain.Entities;

public enum UserRole
{
    Admin,    // Nosotros (Soporte/Dueños del Sistema)
    Owner,    // El que contrata el servicio para su restaurante
    Manager,  // Encargado de sucursal
    Waiter,   // Mozo
    Kitchen,  // Cocina
    Customer  // Cliente (si decide loguearse)
}
