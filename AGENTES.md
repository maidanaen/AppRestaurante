# 🍽️ OrderBy App - Documentación del Sistema (v1.0)

Este sistema es una plataforma integral para la gestión de restaurantes, enfocada en la facilidad de uso para el dueño y una experiencia fluida para el cliente (reservas, pedidos y delivery).

## 🏗️ 1. Arquitectura General
El sistema mantiene la robustez de Clean Architecture en el backend y la agilidad de Next.js 16 en el frontend.

**Nuevos Componentes:**
- **Customer Web:** Página pública para que los clientes vean el menú, eventos y hagan pedidos/reservas sin loguearse (o con login social).
- **Kitchen Display System (KDS):** Interfaz simplificada para la cocina.
- **Admin Panel (OrderBy App):** Dashboard para el dueño con control total de ventas, stock y personal.

## 💻 2. Stack Tecnológico
- **Backend:** ASP.NET Core 10, EF Core (Npgsql), JWT, SignalR (para actualizaciones de pedidos en tiempo real en las mesas).
- **Frontend:** Next.js 16, Tailwind CSS 4, Lucide React, SWR.
- **Pagos:** Mercado Pago API (para pedidos de delivery y reservas pagas).

## 📂 3. Estructura del Dominio (Backend)
Adaptamos las entidades principales para el rubro gastronómico:
- **Restaurante:** Configuración general (nombre, logo, ubicación).
- **Sección:** Salon, Terraza, Barra, Patio.
- **Mesa:** Estado (Libre, Ocupada, Reservada, Sucia), Capacidad, Código QR asociado.
- **Producto:** Categorías, precios, ingredientes (para manejo de stock).
- **Pedido (Comanda):** Lista de productos, estado (En preparación, Listo, Entregado, Pagado).
- **Caja:** Movimientos diarios, cierres de turno.

## 🔑 4. Flujo de Negocio: El "Plus" sobre la competencia
- **Pedidos vía QR:** El cliente escanea el QR de la mesa, accede al menú web y realiza el pedido directamente a la cocina.
- **Gestión Visual de Mesas:** Interfaz "drag & drop" para organizar el salón y ver de un vistazo el tiempo que lleva cada mesa ocupada.
- **Notificaciones Inteligentes:** El mozo recibe alertas cuando un pedido está listo para ser entregado a la mesa X.
