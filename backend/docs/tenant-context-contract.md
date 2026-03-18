# Tenant Context Contract

## Goal

Define how tenant context is resolved for request handling in client-facing endpoints.

## Resolution Order

Tenant resolution is performed by `TenantMiddleware` with this priority:

1. JWT claim `tenantId` (authenticated requests).
2. Header `X-Tenant-Id` with a valid GUID.
3. Header `X-Restaurant-Slug`, resolved against:
   - `Tenant.Subdomain`
   - `Tenant.Name`
   - `Restaurant.Name` (including kebab-case normalization)

If a value is resolved, it is stored in `TenantContext` for the lifetime of the request and cleared at the end of the pipeline.

## Required Tenant Headers (Anonymous Client Auth)

Endpoints:

- `POST /api/clients/register`
- `POST /api/clients/login`
- `POST /api/clients/refresh`

For these endpoints, when no authenticated JWT exists, clients must send either:

- `X-Restaurant-Slug`, or
- `X-Tenant-Id`

If tenant context is missing, API returns:

- `400 Bad Request`
- Message: `Missing tenant context. Provide X-Restaurant-Slug or X-Tenant-Id header.`

## Frontend Convention

Frontend service layer sends `X-Restaurant-Slug` derived from route slug (`/[restaurant]`) for:

- Client auth calls
- Profile/address calls
- Order calls

This ensures consistent tenant scoping across anonymous and authenticated flows.
