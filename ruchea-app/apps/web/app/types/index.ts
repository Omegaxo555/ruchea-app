/* ============================================
   RUCHEA - Type Definitions
   Modelos de datos para la app de gestión de cuotas
   ============================================ */

// ─── Roles de la App ──────────────────────────────────
export type UserRole = "admin" | "developer";

// ─── Usuario ──────────────────────────────────────────
export interface User {
    id: string;
    name: string;
    initials: string;
    email: string;
    phone: string;
    role: UserRole;
    location: string;
    avatarUrl?: string;
    createdAt: string;
}

// ─── Cliente (comprador de electrodomésticos) ─────────
export type PaymentStatus = "on-time" | "late" | "warning" | "completed";

export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    initials: string;
    phone: string;
    email?: string;
    address: string;
    cedula: string; // Documento de identidad
    activeSales: number;
    totalPurchased: number;
    status: PaymentStatus;
    createdAt: string;
    updatedAt: string;
    notes?: string;
}

// ─── Producto (electrodomésticos) ─────────────────────
export interface Product {
    id: string;
    name: string;
    description: string;
    emoji: string;         // Placeholder visual, luego se reemplaza con imagenUrl
    imageUrl?: string;
    price: number;         // Precio estimado de venta
    costPrice?: number;    // Precio de compra original
    category: ProductCategory;
    maxInstallments?: number; // Obsoleto/opcional
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export type ProductCategory =
    | "refrigeracion"
    | "lavado"
    | "cocina"
    | "entretenimiento"
    | "climatizacion"
    | "sonido"
    | "computacion"
    | "telefonia"
    | "hogar"
    | "herramientas"
    | "limpieza"
    | "otros";

// ─── Venta / Contrato ────────────────────────────────
export type SaleStatus = "active" | "completed" | "defaulted" | "cancelled";
export type PaymentFrequency = "monthly" | "biweekly" | "weekly";

export interface Sale {
    id: string;
    clientId: string;
    client?: Client;       // Populated en frontend
    productId: string;
    product?: Product;     // Populated en frontend
    totalAmount: number;   // Precio total de venta
    downPayment: number;   // Inicial / prima
    financedAmount: number; // Monto financiado (total - prima)
    installments: number;  // Número de cuotas
    installmentAmount: number; // Monto de cada cuota
    paidInstallments: number;  // Cuotas pagadas
    remainingBalance: number;  // Saldo pendiente
    startDate: string;     // Fecha de inicio del contrato
    nextDueDate: string;   // Próxima fecha de pago
    lateCount?: number;    // Cuotas en mora
    status: SaleStatus;
    createdAt: string;
    updatedAt: string;
    notes?: string;
}

// ─── Pago / Cuota ─────────────────────────────────────
export type PaymentMethod = "efectivo" | "transferencia" | "tarjeta" | "otro";

export interface Payment {
    id: string;
    saleId: string;
    sale?: Sale;           // Populated en frontend
    clientId: string;
    client?: Client;       // Populated en frontend
    amount: number;
    installmentNumber: number; // Cuota # de N
    method: PaymentMethod;
    dueDate: string;       // Fecha esperada de pago
    paidDate?: string;     // Fecha real de pago (null si no pagado)
    isPaid: boolean;
    daysLate: number;      // 0 si a tiempo, >0 si atrasado
    receiptNumber?: string;
    notes?: string;
    createdAt: string;
}

// ─── Dashboard Stats ──────────────────────────────────
export interface DashboardStats {
    totalClients: number;
    pendingPayments: number;
    totalCollected: number;
    overdueCount: number;
    overdueAmount: number;
    weeklyRevenue: number[];
    weeklyLabels: string[];
    weeklyTotal: number;
    weeklyChange: number; // Porcentaje de cambio vs semana anterior
}

// ─── Notificaciones ───────────────────────────────────
export type NotificationType = "system_update" | "debt_alert" | "info";

export interface AppNotification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    date: string;
    read: boolean;
}

// ─── API Response Wrapper ─────────────────────────────
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

// ─── Filtros y Búsqueda ───────────────────────────────
export interface ClientFilters {
    search?: string;
    status?: PaymentStatus;
    sortBy?: "name" | "createdAt" | "totalPurchased";
    sortOrder?: "asc" | "desc";
    page?: number;
    pageSize?: number;
}

export interface PaymentFilters {
    search?: string;
    isPaid?: boolean;
    clientId?: string;
    saleId?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    pageSize?: number;
}

export interface ProductFilters {
    search?: string;
    category?: ProductCategory;
    isActive?: boolean;
    sortBy?: "name" | "price" | "stock";
    sortOrder?: "asc" | "desc";
    page?: number;
    pageSize?: number;
}

// ─── Formularios (Create/Update) ──────────────────────
export interface CreateClientDto {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    address: string;
    cedula: string;
    notes?: string;
}

export interface CreateProductDto {
    name: string;
    description: string;
    emoji: string;
    price: number;
    costPrice?: number;
    category: ProductCategory;
    maxInstallments?: number;
}

export interface CreateSaleDto {
    clientId: string;
    productId: string;
    totalAmount: number;
    downPayment: number;
    installments: number;
    frequency: PaymentFrequency;
    initialPaidInstallments: number;
    startDate: string;
    notes?: string;
}

export interface RecordPaymentDto {
    saleId: string;
    amount: number;
    method: PaymentMethod;
    notes?: string;
}

// ─── Tipo de Cambio (Venezuela) ───────────────────────
export type CurrencyDisplayMode = "usd" | "ves-bcv" | "ves-paralelo";

export interface DolarApiRate {
    fuente: "oficial" | "paralelo" | string;
    nombre: string;
    promedio: number;
    fechaActualizacion: string;
}

export interface ExchangeRates {
    bcv: number;
    paralelo: number;
    lastUpdate: string;
}

// ─── App Config ───────────────────────────────────────
export interface AppConfig {
    appName: string;
    version: string;
    owner: User;
    developer: User;
    currency: string;
    locale: string;
    timezone: string;
    displayMode: CurrencyDisplayMode;
}
