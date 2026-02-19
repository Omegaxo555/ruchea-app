/* ============================================
   RUCHEA - API Service Layer
   
   Capa de abstracción para las llamadas a la API.
   Actualmente usa datos mock. Cuando el backend esté
   listo, solo hay que cambiar las implementaciones
   aquí sin tocar los componentes.
   ============================================ */

import type {
    Client,
    Product,
    Sale,
    Payment,
    DashboardStats,
    ApiResponse,
    PaginatedResponse,
    ClientFilters,
    ProductFilters,
    PaymentFilters,
    CreateClientDto,
    CreateProductDto,
    CreateSaleDto,
    RecordPaymentDto,
} from "@/app/types";

import {
    MOCK_CLIENTS,
    MOCK_PRODUCTS,
    MOCK_SALES,
    MOCK_PENDING_PAYMENTS,
    MOCK_COMPLETED_PAYMENTS,
    MOCK_DASHBOARD,
    getClientById,
    getProductById,
    getPaymentWithRelations,
    getSaleWithRelations,
} from "@/app/lib/mock-data";

// import { API_BASE_URL } from "@/app/lib/constants";

/* ─── Simulador de latencia (quitar en producción) ──── */
const simulateDelay = (ms = 300) => new Promise(r => setTimeout(r, ms));

/* ====================================================
   Dashboard
   ==================================================== */

export async function fetchDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    await simulateDelay();
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/dashboard`)
    return { success: true, data: MOCK_DASHBOARD };
}

/* ====================================================
   Clientes
   ==================================================== */

export async function fetchClients(filters?: ClientFilters): Promise<PaginatedResponse<Client>> {
    await simulateDelay();
    let results = [...MOCK_CLIENTS];

    // Filtro de búsqueda
    if (filters?.search) {
        const q = filters.search.toLowerCase();
        results = results.filter(
            c =>
                `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
                c.phone.includes(q) ||
                c.cedula.includes(q)
        );
    }

    // Filtro de estado
    if (filters?.status) {
        results = results.filter(c => c.status === filters.status);
    }

    // Ordenamiento
    if (filters?.sortBy) {
        results.sort((a, b) => {
            const order = filters.sortOrder === "desc" ? -1 : 1;
            if (filters.sortBy === "name") {
                return order * `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
            }
            if (filters.sortBy === "totalPurchased") {
                return order * (a.totalPurchased - b.totalPurchased);
            }
            return order * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        });
    }

    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/clients?${queryString}`)
    return {
        success: true,
        data: results,
        total: results.length,
        page: filters?.page || 1,
        pageSize: filters?.pageSize || 20,
        totalPages: 1,
    };
}

export async function fetchClientById(id: string): Promise<ApiResponse<Client | undefined>> {
    await simulateDelay();
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/clients/${id}`)
    return { success: true, data: getClientById(id) };
}

export async function createClient(data: CreateClientDto): Promise<ApiResponse<Client>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/clients`, { method: 'POST', body: JSON.stringify(data) })
    const newClient: Client = {
        id: `cli_${Date.now()}`,
        firstName: data.firstName,
        lastName: data.lastName,
        initials: `${data.firstName[0]}${data.lastName[0]}`.toUpperCase(),
        phone: data.phone,
        email: data.email,
        address: data.address,
        cedula: data.cedula,
        activeSales: 0,
        totalPurchased: 0,
        status: "on-time",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: data.notes,
    };
    return { success: true, data: newClient, message: "Cliente creado exitosamente" };
}

export async function updateClient(id: string, data: Partial<CreateClientDto>): Promise<ApiResponse<Client>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/clients/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
    const existing = getClientById(id);
    if (!existing) {
        return { success: false, data: {} as Client, error: "Cliente no encontrado" };
    }
    return { success: true, data: { ...existing, ...data } as Client, message: "Cliente actualizado" };
}

export async function deleteClient(id: string): Promise<ApiResponse<null>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/clients/${id}`, { method: 'DELETE' })
    return { success: true, data: null, message: "Cliente eliminado" };
}

/* ====================================================
   Productos
   ==================================================== */

export async function fetchProducts(filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    await simulateDelay();
    let results = [...MOCK_PRODUCTS];

    if (filters?.search) {
        const q = filters.search.toLowerCase();
        results = results.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }

    if (filters?.category) {
        results = results.filter(p => p.category === filters.category);
    }

    if (filters?.isActive !== undefined) {
        results = results.filter(p => p.isActive === filters.isActive);
    }

    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/products?${queryString}`)
    return {
        success: true,
        data: results,
        total: results.length,
        page: filters?.page || 1,
        pageSize: filters?.pageSize || 20,
        totalPages: 1,
    };
}

export async function fetchProductById(id: string): Promise<ApiResponse<Product | undefined>> {
    await simulateDelay();
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/products/${id}`)
    return { success: true, data: getProductById(id) };
}

export async function createProduct(data: CreateProductDto): Promise<ApiResponse<Product>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/products`, { method: 'POST', body: JSON.stringify(data) })
    const newProduct: Product = {
        id: `prod_${Date.now()}`,
        ...data,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    return { success: true, data: newProduct, message: "Producto creado exitosamente" };
}

export async function updateProduct(id: string, data: Partial<CreateProductDto>): Promise<ApiResponse<Product>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
    const existing = getProductById(id);
    if (!existing) {
        return { success: false, data: {} as Product, error: "Producto no encontrado" };
    }
    return { success: true, data: { ...existing, ...data } as Product, message: "Producto actualizado" };
}

/* ====================================================
   Ventas
   ==================================================== */

export async function fetchSales(): Promise<PaginatedResponse<Sale>> {
    await simulateDelay();
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/sales`)
    const enriched = MOCK_SALES.map(getSaleWithRelations);
    return {
        success: true,
        data: enriched,
        total: enriched.length,
        page: 1,
        pageSize: 20,
        totalPages: 1,
    };
}

export async function createSale(data: CreateSaleDto): Promise<ApiResponse<Sale>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/sales`, { method: 'POST', body: JSON.stringify(data) })
    const installmentAmount = (data.totalAmount - data.downPayment) / data.installments;
    const newSale: Sale = {
        id: `sale_${Date.now()}`,
        clientId: data.clientId,
        productId: data.productId,
        totalAmount: data.totalAmount,
        downPayment: data.downPayment,
        financedAmount: data.totalAmount - data.downPayment,
        installments: data.installments,
        installmentAmount,
        paidInstallments: 0,
        remainingBalance: data.totalAmount - data.downPayment,
        startDate: data.startDate,
        nextDueDate: data.startDate, // El backend calculará la fecha correcta
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: data.notes,
    };
    return { success: true, data: newSale, message: "Venta registrada exitosamente" };
}

/* ====================================================
   Pagos
   ==================================================== */

export async function fetchPayments(filters?: PaymentFilters): Promise<PaginatedResponse<Payment>> {
    await simulateDelay();

    const allPayments = filters?.isPaid === true
        ? MOCK_COMPLETED_PAYMENTS
        : filters?.isPaid === false
            ? MOCK_PENDING_PAYMENTS
            : [...MOCK_PENDING_PAYMENTS, ...MOCK_COMPLETED_PAYMENTS];

    let results = allPayments.map(getPaymentWithRelations);

    if (filters?.clientId) {
        results = results.filter((p: Payment) => p.clientId === filters.clientId);
    }

    if (filters?.saleId) {
        results = results.filter((p: Payment) => p.saleId === filters.saleId);
    }

    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/payments?${queryString}`)
    return {
        success: true,
        data: results,
        total: results.length,
        page: filters?.page || 1,
        pageSize: filters?.pageSize || 20,
        totalPages: 1,
    };
}

export async function recordPayment(data: RecordPaymentDto): Promise<ApiResponse<Payment>> {
    await simulateDelay(500);
    // TODO: Reemplazar con: fetch(`${API_BASE_URL}/payments`, { method: 'POST', body: JSON.stringify(data) })
    const payment: Payment = {
        id: `pay_${Date.now()}`,
        saleId: data.saleId,
        clientId: "", // El backend llena esto
        amount: data.amount,
        installmentNumber: 0, // El backend calcula esto
        method: data.method,
        dueDate: new Date().toISOString(),
        paidDate: new Date().toISOString(),
        isPaid: true,
        daysLate: 0,
        receiptNumber: `REC-${Date.now()}`,
        notes: data.notes,
        createdAt: new Date().toISOString(),
    };
    return { success: true, data: payment, message: "Pago registrado exitosamente" };
}
