-- ============================================
-- SCRIPT PARA CREAR DATOS DE PRUEBA (CORREGIDO)
-- ============================================

USE AppRestauranteDb;
GO

-- 1. Crear Tenant
DECLARE @TenantId UNIQUEIDENTIFIER = NEWID();
INSERT INTO Tenants (Id, Name, Subdomain, CreatedAt, IsActive)
VALUES (@TenantId, 'La Estancia del Asado', 'la-estancia', GETUTCDATE(), 1);

-- 2. Crear Restaurant
DECLARE @RestaurantId UNIQUEIDENTIFIER = NEWID();
INSERT INTO Restaurants (Id, TenantId, Name, Address, Phone, LogoUrl)
VALUES (@RestaurantId, @TenantId, 'La Estancia del Asado', 'Av. Corrientes 1234, CABA', '+54 11 1234 5678', '');

-- 3. Crear Categorías
DECLARE @Cat1 UNIQUEIDENTIFIER = NEWID();
DECLARE @Cat2 UNIQUEIDENTIFIER = NEWID();
DECLARE @Cat3 UNIQUEIDENTIFIER = NEWID();
DECLARE @Cat4 UNIQUEIDENTIFIER = NEWID();
DECLARE @Cat5 UNIQUEIDENTIFIER = NEWID();
DECLARE @Cat6 UNIQUEIDENTIFIER = NEWID();

INSERT INTO Categories (Id, TenantId, Name, Description)
VALUES 
(@Cat1, @TenantId, 'Populares', '⭐'),
(@Cat2, @TenantId, 'Entradas', '🥗'),
(@Cat3, @TenantId, 'Carnes', '🥩'),
(@Cat4, @TenantId, 'Pizzas', '🍕'),
(@Cat5, @TenantId, 'Bebidas', '🥤'),
(@Cat6, @TenantId, 'Postres', '🍰');

-- 4. Crear Productos
INSERT INTO Products (Id, TenantId, Name, Description, Price, CategoryId, IsAvailable)
VALUES 
(NEWID(), @TenantId, 'Bife de Chorizo', 'Corte premium de 400g', 4500.00, @Cat3, 1),
(NEWID(), @TenantId, 'Hamburguesa Clásica', 'Doble carne, cheddar, panceta', 2800.00, @Cat3, 1),
(NEWID(), @TenantId, 'Pizza Margherita', 'Salsa, muzzarella, albahaca', 3200.00, @Cat4, 1),
(NEWID(), @TenantId, 'Ensalada César', 'Lechuga, crutones, parmesan', 1800.00, @Cat2, 1),
(NEWID(), @TenantId, 'Coca Cola 500ml', 'Bebida fría', 500.00, @Cat5, 1),
(NEWID(), @TenantId, 'Tiramisú', 'Postre italiano tradicional', 1200.00, @Cat6, 1),
(NEWID(), @TenantId, 'Asado de Tira', 'Corte tradicional argentino', 3800.00, @Cat3, 1),
(NEWID(), @TenantId, 'Empanadas (x6)', 'Carne, pollo, jamón y queso', 2100.00, @Cat2, 1);

PRINT 'Datos insertados correctamente!';
GO
