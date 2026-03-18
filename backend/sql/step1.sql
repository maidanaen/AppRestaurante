-- Step 1: Insert Tenant
INSERT INTO Tenants (Id, Name, Subdomain, CreatedAt, IsActive)
VALUES (NEWID(), 'La Estancia del Asado', 'la-estancia', GETUTCDATE(), 1);
