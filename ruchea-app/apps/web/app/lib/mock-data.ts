/* ============================================
   RUCHEA - Mock Data
   Datos de ejemplo hasta que el backend esté listo.
   Cada función simula una respuesta de la API.
   ============================================ */

import type {
    Client,
    Product,
    Sale,
    Payment,
    DashboardStats,
    AppNotification,
} from "@/app/types";

// ─── Clientes Mock ────────────────────────────────────
export const MOCK_CLIENTS: Client[] = [
    {
        id: "cli_001",
        firstName: "María",
        lastName: "Rodríguez",
        initials: "MR",
        phone: "0412-555-0101",
        email: "maria.rodriguez@email.com",
        address: "Av. Francisco de Miranda, Chacao",
        cedula: "V-15.432.101",
        activeSales: 1,
        totalPurchased: 1499.99,
        status: "on-time",
        createdAt: "2025-06-15T10:00:00Z",
        updatedAt: "2026-02-10T14:30:00Z",
    },
    {
        id: "cli_002",
        firstName: "José",
        lastName: "López",
        initials: "JL",
        phone: "0424-555-0102",
        address: "Calle Los Jabillos, La Florida",
        cedula: "V-12.876.543",
        activeSales: 1,
        totalPurchased: 679.99,
        status: "late",
        createdAt: "2025-08-20T09:00:00Z",
        updatedAt: "2026-02-15T11:00:00Z",
    },
    {
        id: "cli_003",
        firstName: "Ana",
        lastName: "García",
        initials: "AG",
        phone: "0414-555-0103",
        email: "ana.garcia@email.com",
        address: "Av. Las Ciencias, Los Chaguaramos",
        cedula: "V-18.123.456",
        activeSales: 1,
        totalPurchased: 899.99,
        status: "on-time",
        createdAt: "2025-09-10T08:30:00Z",
        updatedAt: "2026-02-14T16:00:00Z",
    },
    {
        id: "cli_004",
        firstName: "Pedro",
        lastName: "Hernández",
        initials: "PH",
        phone: "809-555-0104",
        address: "Calle Duarte #12, Villa Mella",
        cedula: "001-0000004-4",
        activeSales: 1,
        totalPurchased: 549.99,
        status: "warning",
        createdAt: "2025-10-05T12:00:00Z",
        updatedAt: "2026-02-18T09:15:00Z",
    },
    {
        id: "cli_005",
        firstName: "Laura",
        lastName: "Méndez",
        initials: "LM",
        phone: "809-555-0105",
        email: "laura.mendez@email.com",
        address: "Av. 27 de Febrero #90, Piantini",
        cedula: "001-0000005-5",
        activeSales: 1,
        totalPurchased: 269.99,
        status: "on-time",
        createdAt: "2025-07-22T14:00:00Z",
        updatedAt: "2026-02-13T10:30:00Z",
    },
    {
        id: "cli_006",
        firstName: "Roberto",
        lastName: "Fernández",
        initials: "RF",
        phone: "809-555-0106",
        address: "Calle José Contreras #56, Bella Vista",
        cedula: "001-0000006-6",
        activeSales: 1,
        totalPurchased: 2099.99,
        status: "late",
        createdAt: "2025-11-01T11:00:00Z",
        updatedAt: "2026-02-12T15:45:00Z",
    },
];

// ─── Productos Mock ───────────────────────────────────
export const MOCK_PRODUCTS: Product[] = [
    {
        id: "prod_001",
        name: "Refrigeradora Samsung 18ft",
        description: "Refrigeradora Samsung de 18 pies cúbicos con dispensador de agua",
        emoji: "🧊",
        price: 1499.99,
        costPrice: 1100,
        category: "refrigeracion",
        maxInstallments: 12,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_002",
        name: "TV Sony 55\" 4K UHD",
        description: "Televisor Sony Bravia 55 pulgadas 4K Ultra HD Smart TV",
        emoji: "📺",
        price: 899.99,
        costPrice: 650,
        category: "entretenimiento",
        maxInstallments: 6,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_003",
        name: "Lavadora LG 40lb",
        description: "Lavadora LG de carga superior 40 libras con TurboDrum",
        emoji: "🫧",
        price: 679.99,
        costPrice: 480,
        category: "lavado",
        maxInstallments: 8,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_004",
        name: "Estufa Whirlpool 6 quemadores",
        description: "Estufa de gas Whirlpool con 6 quemadores y horno",
        emoji: "🔥",
        price: 549.99,
        costPrice: 380,
        category: "cocina",
        maxInstallments: 6,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_005",
        name: "Aire Acondicionado LG 12K BTU",
        description: "Aire acondicionado split inverter LG de 12,000 BTU",
        emoji: "❄️",
        price: 2099.99,
        costPrice: 1500,
        category: "climatizacion",
        maxInstallments: 12,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_006",
        name: "Microondas Panasonic 1.6ft",
        description: "Microondas Panasonic de 1.6 pies cúbicos con inverter",
        emoji: "📱",
        price: 269.99,
        costPrice: 180,
        category: "cocina",
        maxInstallments: 6,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_007",
        name: "Aspiradora Dyson V15",
        description: "Aspiradora inalámbrica Dyson V15 Detect",
        emoji: "🧹",
        price: 799.99,
        costPrice: 550,
        category: "limpieza",
        maxInstallments: 8,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
    {
        id: "prod_008",
        name: "Secadora Samsung 44lb",
        description: "Secadora Samsung de 44 libras con sensor de humedad",
        emoji: "👕",
        price: 599.99,
        costPrice: 420,
        category: "lavado",
        maxInstallments: 6,
        isActive: true,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2026-01-15T00:00:00Z",
    },
];

// ─── Ventas Mock ──────────────────────────────────────
export const MOCK_SALES: Sale[] = [
    {
        id: "sale_001",
        clientId: "cli_001",
        productId: "prod_001",
        totalAmount: 1499.99,
        downPayment: 0,
        financedAmount: 1499.99,
        installments: 12,
        installmentAmount: 125.00,
        paidInstallments: 8,
        remainingBalance: 500.00,
        startDate: "2025-06-15T00:00:00Z",
        nextDueDate: "2026-02-20T00:00:00Z",
        status: "active",
        createdAt: "2025-06-15T10:00:00Z",
        updatedAt: "2026-02-10T14:30:00Z",
    },
    {
        id: "sale_002",
        clientId: "cli_002",
        productId: "prod_003",
        totalAmount: 679.99,
        downPayment: 0,
        financedAmount: 679.99,
        installments: 8,
        installmentAmount: 85.00,
        paidInstallments: 3,
        remainingBalance: 425.00,
        startDate: "2025-08-20T00:00:00Z",
        nextDueDate: "2026-02-15T00:00:00Z",
        status: "active",
        createdAt: "2025-08-20T09:00:00Z",
        updatedAt: "2026-02-15T11:00:00Z",
    },
    {
        id: "sale_003",
        clientId: "cli_003",
        productId: "prod_002",
        totalAmount: 899.99,
        downPayment: 0,
        financedAmount: 899.99,
        installments: 6,
        installmentAmount: 150.00,
        paidInstallments: 5,
        remainingBalance: 150.00,
        startDate: "2025-09-10T00:00:00Z",
        nextDueDate: "2026-02-22T00:00:00Z",
        status: "active",
        createdAt: "2025-09-10T08:30:00Z",
        updatedAt: "2026-02-14T16:00:00Z",
    },
    {
        id: "sale_004",
        clientId: "cli_004",
        productId: "prod_004",
        totalAmount: 549.99,
        downPayment: 0,
        financedAmount: 549.99,
        installments: 6,
        installmentAmount: 95.00,
        paidInstallments: 3,
        remainingBalance: 285.00,
        startDate: "2025-10-05T00:00:00Z",
        nextDueDate: "2026-02-19T00:00:00Z",
        status: "active",
        createdAt: "2025-10-05T12:00:00Z",
        updatedAt: "2026-02-18T09:15:00Z",
    },
    {
        id: "sale_005",
        clientId: "cli_005",
        productId: "prod_006",
        totalAmount: 269.99,
        downPayment: 0,
        financedAmount: 269.99,
        installments: 6,
        installmentAmount: 45.00,
        paidInstallments: 5,
        remainingBalance: 45.00,
        startDate: "2025-07-22T00:00:00Z",
        nextDueDate: "2026-02-25T00:00:00Z",
        status: "active",
        createdAt: "2025-07-22T14:00:00Z",
        updatedAt: "2026-02-13T10:30:00Z",
    },
    {
        id: "sale_006",
        clientId: "cli_006",
        productId: "prod_005",
        totalAmount: 2099.99,
        downPayment: 0,
        financedAmount: 2099.99,
        installments: 12,
        installmentAmount: 175.00,
        paidInstallments: 3,
        remainingBalance: 1575.00,
        startDate: "2025-11-01T00:00:00Z",
        nextDueDate: "2026-02-12T00:00:00Z",
        status: "active",
        createdAt: "2025-11-01T11:00:00Z",
        updatedAt: "2026-02-12T15:45:00Z",
    },
];

// ─── Pagos Mock ───────────────────────────────────────
export const MOCK_PENDING_PAYMENTS: Payment[] = [
    {
        id: "pay_p001",
        saleId: "sale_002",
        clientId: "cli_002",
        amount: 85.00,
        installmentNumber: 4,
        method: "efectivo",
        dueDate: "2026-02-15T00:00:00Z",
        isPaid: false,
        daysLate: 4,
        createdAt: "2025-08-20T09:00:00Z",
    },
    {
        id: "pay_p002",
        saleId: "sale_006",
        clientId: "cli_006",
        amount: 175.00,
        installmentNumber: 4,
        method: "efectivo",
        dueDate: "2026-02-12T00:00:00Z",
        isPaid: false,
        daysLate: 7,
        createdAt: "2025-11-01T11:00:00Z",
    },
    {
        id: "pay_p003",
        saleId: "sale_004",
        clientId: "cli_004",
        amount: 95.00,
        installmentNumber: 4,
        method: "efectivo",
        dueDate: "2026-02-19T00:00:00Z",
        isPaid: false,
        daysLate: 0,
        createdAt: "2025-10-05T12:00:00Z",
    },
    {
        id: "pay_p004",
        saleId: "sale_001",
        clientId: "cli_001",
        amount: 125.00,
        installmentNumber: 9,
        method: "efectivo",
        dueDate: "2026-02-20T00:00:00Z",
        isPaid: false,
        daysLate: 0,
        createdAt: "2025-06-15T10:00:00Z",
    },
    {
        id: "pay_p005",
        saleId: "sale_003",
        clientId: "cli_003",
        amount: 150.00,
        installmentNumber: 6,
        method: "efectivo",
        dueDate: "2026-02-22T00:00:00Z",
        isPaid: false,
        daysLate: 0,
        createdAt: "2025-09-10T08:30:00Z",
    },
];

export const MOCK_COMPLETED_PAYMENTS: Payment[] = [
    {
        id: "pay_c001",
        saleId: "sale_003",
        clientId: "cli_003",
        amount: 150.00,
        installmentNumber: 5,
        method: "efectivo",
        dueDate: "2026-02-14T00:00:00Z",
        paidDate: "2026-02-14T10:30:00Z",
        isPaid: true,
        daysLate: 0,
        receiptNumber: "REC-2026-0214",
        createdAt: "2025-09-10T08:30:00Z",
    },
    {
        id: "pay_c002",
        saleId: "sale_005",
        clientId: "cli_005",
        amount: 45.00,
        installmentNumber: 5,
        method: "transferencia",
        dueDate: "2026-02-13T00:00:00Z",
        paidDate: "2026-02-13T14:00:00Z",
        isPaid: true,
        daysLate: 0,
        receiptNumber: "REC-2026-0213",
        createdAt: "2025-07-22T14:00:00Z",
    },
    {
        id: "pay_c003",
        saleId: "sale_001",
        clientId: "cli_001",
        amount: 125.00,
        installmentNumber: 8,
        method: "efectivo",
        dueDate: "2026-02-10T00:00:00Z",
        paidDate: "2026-02-10T09:00:00Z",
        isPaid: true,
        daysLate: 0,
        receiptNumber: "REC-2026-0210",
        createdAt: "2025-06-15T10:00:00Z",
    },
];

// ─── Dashboard Stats Mock ─────────────────────────────
export const MOCK_DASHBOARD: DashboardStats = {
    totalClients: MOCK_CLIENTS.length,
    pendingPayments: MOCK_PENDING_PAYMENTS.filter(p => !p.isPaid).length,
    totalCollected: 4250.00,
    overdueCount: MOCK_PENDING_PAYMENTS.filter(p => p.daysLate > 0).length,
    overdueAmount: MOCK_PENDING_PAYMENTS.filter(p => p.daysLate > 0).reduce((sum, p) => sum + p.amount, 0),
    weeklyRevenue: [320, 510, 385, 640, 455, 580, 295],
    weeklyLabels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    weeklyTotal: 3185.00,
    weeklyChange: 12.5,
};

// ─── Notificaciones Mock ──────────────────────────────
export const MOCK_NOTIFICATIONS: AppNotification[] = [
    {
        id: "not_1",
        type: "system_update",
        title: "Nueva Versión 1.0.5 — Venezuela & multi-moneda",
        message: "¡Hola Henry! He actualizado la app para que funcione con $ y VES (BCV/Paralelo) y he optimizado el visor de estados de cuenta.",
        date: "2026-02-19T01:00:00Z",
        read: false
    },
    {
        id: "not_2",
        type: "debt_alert",
        title: "Cobro Pendiente: José López",
        message: "José López tiene 4 días de retraso en su cuota de $85.00 correspondientes a su Lavadora LG.",
        date: "2026-02-18T10:30:00Z",
        read: false
    },
    {
        id: "not_3",
        type: "system_update",
        title: "Mejora en Inventario",
        message: "Ahora puedes filtrar productos por categoría y ver el stock en tiempo real desde el catálogo.",
        date: "2026-02-15T09:00:00Z",
        read: true
    }
];

// ─── Helper: Enriquecer datos con relaciones ──────────
export function getClientById(id: string): Client | undefined {
    return MOCK_CLIENTS.find(c => c.id === id);
}

export function getProductById(id: string): Product | undefined {
    return MOCK_PRODUCTS.find(p => p.id === id);
}

export function getSaleWithRelations(sale: Sale): Sale {
    return {
        ...sale,
        client: getClientById(sale.clientId),
        product: getProductById(sale.productId),
    };
}

export function getPaymentWithRelations(payment: Payment): Payment {
    const sale = MOCK_SALES.find(s => s.id === payment.saleId);
    return {
        ...payment,
        client: getClientById(payment.clientId),
        sale: sale ? getSaleWithRelations(sale) : undefined,
    };
}

/**
 * Genera el plan completo de cuotas para una venta.
 * Cruza las cuotas teóricas con los pagos reales ya registrados.
 */
export function getInstallmentsForSale(saleId: string): Payment[] {
    const sale = MOCK_SALES.find(s => s.id === saleId);
    if (!sale) return [];

    const installments: Payment[] = [];
    const startDate = new Date(sale.startDate);

    for (let i = 1; i <= sale.installments; i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(startDate.getMonth() + i);

        // Buscar si ya existe un pago completado para esta cuota
        const completed = MOCK_COMPLETED_PAYMENTS.find(
            p => p.saleId === saleId && p.installmentNumber === i
        );

        // Buscar si ya existe un pago pendiente registrado
        const pending = MOCK_PENDING_PAYMENTS.find(
            p => p.saleId === saleId && p.installmentNumber === i
        );

        if (completed) {
            installments.push(completed);
        } else if (pending) {
            installments.push(pending);
        } else {
            // Cuota futura o pendiente no registrada explícitamente en el mock
            const isFuture = dueDate > new Date();
            installments.push({
                id: `gen_${saleId}_${i}`,
                saleId: sale.id,
                clientId: sale.clientId,
                amount: sale.installmentAmount,
                installmentNumber: i,
                method: "efectivo",
                dueDate: dueDate.toISOString(),
                isPaid: false,
                daysLate: !isFuture ? Math.floor((new Date().getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)) : 0,
                createdAt: sale.createdAt,
            });
        }
    }

    return installments;
}
