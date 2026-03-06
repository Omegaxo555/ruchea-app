# RUCHEA - Sistema de Gestión de Ventas y Cobranzas

RUCHEA es una aplicación web moderna diseñada para la gestión eficiente de ventas a crédito (financiamientos), control de inventario de productos y seguimiento detallado de cobranzas. Construida con tecnologías de vanguardia, ofrece una experiencia de usuario premium con un enfoque en la simplicidad y el control financiero.

## 🚀 Tecnologías Principales

- **Frontend**: [Next.js 16 (App Router)](https://nextjs.org/) con React 19.
- **Estilos**: Tailwind CSS 4 con arquitectura táctil y estética "Glassmorphism".
- **Backend**: Next.js Server Actions para una comunicación segura y rápida entre cliente y servidor.
- **Base de Datos**: [Neon Serverless Postgres](https://neon.tech/) para almacenamiento relacional escalable.
- **Runtime**: [Bun](https://bun.sh/) para un rendimiento óptimo en desarrollo y ejecución.
- **Monorepo**: Gestionado con [Turbo](https://turbo.build/repo).

---

## 🏗️ Estructura del Proyecto

El proyecto sigue una arquitectura modular y limpia para facilitar el mantenimiento:

- `apps/web`: Contiene la aplicación principal de Next.js.
  - `app/actions/`: Lógica de servidor (Server Actions) para Auth, Clientes, Productos y Ventas.
  - `components/views/`: Vistas modulares de la aplicación (Home, Clientes, Catálogo, Métricas, etc.).
  - `components/Icons.tsx`: Biblioteca centralizada de iconos SVG.
  - `components/SharedComponents.tsx`: Componentes reutilizables (Barras de progreso, valores monetarios).
- `packages/`: Configuraciones compartidas de ESLint y TypeScript.

---

## 🔐 Lógica de Negocio y Métodos Importantes

### Backend (Server Actions)

#### 1. Gestión de Ventas (`sales.ts`)
- **`createSale(data: CreateSaleDto)`**: Es el núcleo financiero de la app. Recibe los datos de la venta, calcula automáticamente el monto financiado y genera todo el cronograma de cuotas (payments) basado en la frecuencia seleccionada (semanal, quincenal o mensual).
- **`togglePaymentStatus(paymentId, isPaid)`**: No solo marca una cuota como pagada; también recalcula en tiempo real el saldo restante de la venta (`remaining_balance`), el número de cuotas pagadas y actualiza el estado del contrato a 'completed' si el pago es total.
- **`getSaleDetails(saleId)`**: Obtiene la información completa de un contrato, incluyendo la ganancia proyectada vs. la ganancia tomada hasta el momento.

#### 2. Autenticación y Sistema (`auth.ts`)
- **`verifyUserPin(pin)`**: Sistema de acceso simple y seguro mediante PIN de 6 dígitos. Gestiona sesiones seguras mediante cookies HTTP-only.
- **`initDatabase()`**: Método encargado de la creación automática del esquema de la base de datos (tablas de usuarios, clientes, productos, ventas y pagos) al iniciar la aplicación.

#### 3. Clientes y Productos (`clients.ts`, `products.ts`)
- Métodos CRUD completos para gestionar el catálogo de productos (con soporte para categorías y emojis) y la base de datos de clientes (incluyendo validación de cédulas y estados de mora).

---

### Frontend (User Interface)

#### 1. Visualización de Divisas
- **`CurrencyValue`**: Un componente inteligente que muestra montos en Dólares ($) o Bolívares (VES) utilizando tasas de cambio dinámicas (BCV o Paralelo).

#### 2. Seguimiento de Pagos
- **`SegmentedProgressBar`**: Visualiza de forma gráfica el progreso de un contrato, diferenciando entre cuotas pagadas (verde), cuotas en mora (dorado) y cuotas pendientes (gris).

#### 3. Dashboard Interactivo
- El `HomePage` integra métricas rápidas de clientes activos, cuotas pendientes y total recaudado, junto con un banner dinámico que resalta las cuotas vencidas que requieren atención inmediata.

---

## 🛠️ Instalación y Desarrollo

1. **Clonar el repositorio**:
   ```bash
   git clone <url-del-repo>
   cd ruchea-app
   ```

2. **Instalar dependencias**:
   ```bash
   bun install
   ```

3. **Configurar variables de entorno**:
   Crea un archivo `.env.local` en `apps/web/` con:
   ```env
   DATABASE_URL=tu_conexion_de_neon_postgres
   ```

4. **Ejecutar en desarrollo**:
   ```bash
   bun run dev
   ```

5. **Acceso al sistema**:
   El PIN por defecto para el administrador inicial es `010806`.

---

## 📊 Métricas de Negocio
La aplicación incluye una sección de métricas que permite al dueño del negocio visualizar:
- **Dinero en la calle**: El saldo total pendiente por cobrar.
- **Ganancia Tomada**: Basada en el costo de los productos vs. lo recaudado actualmente.
- **Ganancia Proyectada**: El beneficio total esperado al finalizar los contratos.

---
*RUCHEA - Elevando el control financiero de tu negocio.*
