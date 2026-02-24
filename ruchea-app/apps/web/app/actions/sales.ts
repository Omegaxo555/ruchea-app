'use server';

import { sql } from '@/app/lib/db';
import { CreateSaleDto, Sale, Payment } from '@/app/types';
import { revalidatePath } from 'next/cache';

export async function createSale(data: CreateSaleDto) {
    try {
        // 1. Obtener precio del producto
        // 1. Obtener precio del producto
        const productRes = await sql`SELECT price, max_installments FROM products WHERE id = ${data.productId}` as any[];
        if (!productRes || productRes.length === 0) {
            throw new Error("Producto no encontrado");
        }
        const product = productRes[0];
        const totalAmount = parseFloat(product.price);

        // El usuario define las cuotas en el form, validamos que no pase el máximo
        const installmentsCount = Math.min(data.installments, product.max_installments);

        // 2. Calcular montos
        const downPayment = data.downPayment || 0; // Inicial aportada
        const financedAmount = totalAmount - downPayment;
        const installmentAmount = financedAmount / installmentsCount;

        // 3. Crear cabecera de la venta
        const saleResult = await sql`
      INSERT INTO sales (
        client_id, 
        product_id, 
        total_amount, 
        down_payment, 
        financed_amount, 
        installments, 
        installment_amount,
        paid_installments,
        remaining_balance,
        start_date,
        next_due_date,
        status
      ) VALUES (
        ${data.clientId}, 
        ${data.productId}, 
        ${totalAmount}, 
        ${downPayment}, 
        ${financedAmount}, 
        ${installmentsCount}, 
        ${installmentAmount},
        ${data.initialPaidInstallments || 0},
        ${financedAmount - (installmentAmount * (data.initialPaidInstallments || 0))},
        ${data.startDate},
        ${calculateNextDueDate(data.startDate as string, data.frequency, data.initialPaidInstallments || 0)},
        'active'
      )
      RETURNING id::text
    ` as any[];

        const saleId = saleResult[0].id;

        // 4. Generar el cronograma de cuotas (payments)
        let currentDueDate = new Date((data.startDate ? data.startDate : new Date().toISOString().split('T')[0]) as string);

        for (let i = 1; i <= installmentsCount; i++) {
            const currentDateStr = currentDueDate.toISOString().split('T')[0] as string;
            currentDueDate = new Date(calculateNextDueDate(currentDateStr, data.frequency, 1));

            const isPaid = i <= (data.initialPaidInstallments || 0);

            await sql`
            INSERT INTO payments (
                sale_id,
                client_id,
                amount,
                installment_number,
                due_date,
                is_paid,
                paid_date
            ) VALUES (
                ${saleId},
                ${data.clientId},
                ${installmentAmount},
                ${i},
                ${currentDueDate.toISOString().split('T')[0]},
                ${isPaid},
                ${isPaid ? new Date().toISOString() : null}
            )
        `;
        }

        revalidatePath('/');
        return { success: true, id: saleId };
    } catch (error: any) {
        console.error('Error creating sale:', error);
        return { success: false, error: error.message || 'Failed to create sale' };
    }
}

// Función auxiliar para calcular fechas (simple para MVP)
function calculateNextDueDate(startDateStr: string, frequency: string, stepsFunc: number): string {
    const sDate: string = startDateStr ? startDateStr : new Date().toISOString().split('T')[0] as string;
    const sDateOnly = sDate.split('T')[0] as string;
    const d = new Date(sDateOnly);
    if (stepsFunc === 0) return sDateOnly;

    for (let i = 0; i < stepsFunc; i++) {
        switch (frequency) {
            case 'weekly':
                d.setDate(d.getDate() + 7);
                break;
            case 'biweekly':
                d.setDate(d.getDate() + 15);
                break;
            case 'monthly':
            default:
                d.setMonth(d.getMonth() + 1);
                break;
        }
    }
    return d.toISOString().split('T')[0] as string;
}

export async function getSales() {
    try {
        const sales = await sql`
            SELECT 
                s.id::text,
                s.client_id::text as "clientId",
                s.product_id::text as "productId",
                s.total_amount::float as "totalAmount",
                s.down_payment::float as "downPayment",
                s.financed_amount::float as "financedAmount",
                s.installments,
                s.installment_amount::float as "installmentAmount",
                s.paid_installments as "paidInstallments",
                s.remaining_balance::float as "remainingBalance",
                s.start_date::text as "startDate",
                s.next_due_date::text as "nextDueDate",
                s.status,
                s.created_at::text as "createdAt",
                c.first_name as "clientFirstName",
                c.last_name as "clientLastName",
                c.status as "clientStatus",
                p.name as "productName",
                p.price::float as "productPrice"
            FROM sales s
            JOIN clients c ON s.client_id = c.id
            JOIN products p ON s.product_id = p.id
            ORDER BY s.created_at DESC
        ` as any[];

        // Transformar los datos planos a la estructura anidada que espera el frontend
        const mappedSales = sales.map((r: any) => ({
            id: r.id,
            clientId: r.clientId,
            productId: r.productId,
            totalAmount: r.totalAmount,
            downPayment: r.downPayment,
            financedAmount: r.financedAmount,
            installments: r.installments,
            installmentAmount: r.installmentAmount,
            paidInstallments: r.paidInstallments,
            remainingBalance: r.remainingBalance,
            startDate: r.startDate,
            nextDueDate: r.nextDueDate,
            status: r.status,
            createdAt: r.createdAt,
            // Construimos objetos anidados simulados para el renderizado rápido
            client: {
                id: r.clientId,
                firstName: r.clientFirstName,
                lastName: r.clientLastName,
                initials: (r.clientFirstName[0] || "") + (r.clientLastName[0] || ""),
                status: r.clientStatus
            } as any,
            product: {
                id: r.productId,
                name: r.productName,
                price: r.productPrice
            } as any
        }));

        return { success: true, data: mappedSales as unknown as Sale[] };
    } catch (error) {
        console.error('Error fetching sales:', error);
        return { success: false, error: 'Failed to fetch sales' };
    }
}
