'use server';

import { sql } from '@/app/lib/db';
import { CreateSaleDto, Sale, Payment } from '@/app/types';
import { revalidatePath } from 'next/cache';
import { logActivity } from './activity';

export async function createSale(data: CreateSaleDto) {
    try {
        // 1. Obtener precio del producto
        // 1. Obtener precio del producto (opcional como validación)
        const productRes = await sql`SELECT id FROM products WHERE id = ${data.productId}` as any[];
        if (!productRes || productRes.length === 0) {
            throw new Error("Producto no encontrado");
        }
        const totalAmount = data.totalAmount;

        // El usuario define las cuotas en el form
        const installmentsCount = data.installments;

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

        // Registrar actividad de nueva venta
        try {
            const clientInfo = await sql`SELECT first_name, last_name FROM clients WHERE id = ${data.clientId}` as any[];
            const productInfo = await sql`SELECT name FROM products WHERE id = ${data.productId}` as any[];
            const clientName = clientInfo[0] ? `${clientInfo[0].first_name} ${clientInfo[0].last_name}` : 'Cliente';
            const productName = productInfo[0]?.name || 'Producto';
            await logActivity({
                actor: 'admin',
                actorName: 'Admin',
                category: 'sale',
                action: 'sale_created',
                description: `Nueva venta creada: ${productName} para ${clientName} por $${totalAmount.toFixed(2)} (${installmentsCount} cuotas)`,
                entityId: saleId,
                entityType: 'sale',
                metadata: { totalAmount, financedAmount, installments: installmentsCount, clientId: data.clientId },
            });
        } catch (_) { /* non-critical */ }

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
                p.price::float as "productPrice",
                p.cost_price::float as "productCostPrice",
                p.category as "productCategory",
                p.emoji as "productEmoji",
                (SELECT COUNT(*) FROM payments WHERE sale_id = s.id AND is_paid = false AND due_date < CURRENT_DATE) as "lateCount"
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
            lateCount: parseInt(r.lateCount || 0),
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
                price: r.productPrice,
                costPrice: r.productCostPrice,
                category: r.productCategory,
                emoji: r.productEmoji,
            } as any
        }));

        return { success: true, data: mappedSales as unknown as Sale[] };
    } catch (error) {
        console.error('Error fetching sales:', error);
        return { success: false, error: 'Failed to fetch sales' };
    }
}

export async function getClientPurchases(clientId: string) {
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
                p.price::float as "productPrice",
                p.emoji as "productEmoji",
                p.description as "productDescription",
                (SELECT COUNT(*) FROM payments WHERE sale_id = s.id AND is_paid = false AND due_date < CURRENT_DATE) as "lateCount"
            FROM sales s
            JOIN clients c ON s.client_id = c.id
            JOIN products p ON s.product_id = p.id
            WHERE s.client_id = ${clientId}
            ORDER BY s.created_at DESC
        ` as any[];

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
            lateCount: parseInt(r.lateCount || 0),
            createdAt: r.createdAt,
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
                price: r.productPrice,
                emoji: r.productEmoji,
                description: r.productDescription
            } as any
        }));

        return { success: true, data: mappedSales as unknown as Sale[] };
    } catch (error) {
        console.error('Error fetching client purchases:', error);
        return { success: false, error: 'Error al obtener tus compras' };
    }
}

export async function getSaleDetails(saleId: string) {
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
                s.updated_at::text as "updatedAt",
                c.first_name as "clientFirstName",
                c.last_name as "clientLastName",
                c.status as "clientStatus",
                p.name as "productName",
                p.price::float as "productPrice",
                p.cost_price::float as "productCostPrice",
                p.emoji as "productEmoji",
                p.description as "productDescription"
            FROM sales s
            JOIN clients c ON s.client_id = c.id
            JOIN products p ON s.product_id = p.id
            WHERE s.id = ${saleId}
            LIMIT 1
        ` as any[];

        if (!sales || sales.length === 0) return { success: false, error: 'Sale not found' };

        const r = sales[0];
        const saleData = {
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
            updatedAt: r.updatedAt,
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
                price: r.productPrice,
                costPrice: r.productCostPrice,
                emoji: r.productEmoji,
                description: r.productDescription
            } as any
        };

        const payments = await sql`
            SELECT
                id::text,
                sale_id::text as "saleId",
                client_id::text as "clientId",
                amount::float,
                installment_number as "installmentNumber",
                method,
                due_date::text as "dueDate",
                paid_date::text as "paidDate",
                is_paid as "isPaid",
                days_late as "daysLate",
                receipt_number as "receiptNumber",
                notes,
                created_at::text as "createdAt"
            FROM payments
            WHERE sale_id = ${saleId}
            ORDER BY installment_number ASC
        ` as any[];

        return {
            success: true, data: {
                sale: saleData, payments: payments.map(p => ({
                    ...p,
                    daysLate: calculateDaysLate(p.dueDate, p.isPaid ? p.paidDate : null)
                }))
            }
        };
    } catch (error) {
        console.error('Error fetching sale details:', error);
        return { success: false, error: 'Failed to fetch sale details' };
    }
}

function calculateDaysLate(dueDateStr: string, paidDateStr: string | null) {
    if (paidDateStr) return 0;
    const due = new Date(dueDateStr);
    const now = new Date();
    const diffTime = now.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
}

export async function getPayments() {
    try {
        const payments = await sql`
            SELECT
                p.id::text,
                p.sale_id::text as "saleId",
                p.client_id::text as "clientId",
                p.amount::float,
                p.installment_number as "installmentNumber",
                p.method,
                p.due_date::text as "dueDate",
                p.paid_date::text as "paidDate",
                p.is_paid as "isPaid",
                p.receipt_number as "receiptNumber",
                p.notes,
                c.first_name as "clientFirstName",
                c.last_name as "clientLastName"
            FROM payments p
            JOIN clients c ON p.client_id = c.id
            ORDER BY p.due_date ASC
        ` as any[];

        const mapped = payments.map(p => {
            const daysLate = calculateDaysLate(p.dueDate, p.isPaid ? p.paidDate : null);
            return {
                id: p.id,
                saleId: p.saleId,
                clientId: p.clientId,
                amount: p.amount,
                installmentNumber: p.installmentNumber,
                method: p.method,
                dueDate: p.dueDate,
                paidDate: p.paidDate,
                isPaid: p.isPaid,
                daysLate,
                receiptNumber: p.receiptNumber,
                notes: p.notes,
                status: p.isPaid ? 'paid' : (daysLate > 0 ? 'late' : 'pending'),
                client: {
                    id: p.clientId,
                    firstName: p.clientFirstName,
                    lastName: p.clientLastName,
                    initials: (p.clientFirstName[0] || "") + (p.clientLastName[0] || "")
                }
            };
        });

        return { success: true, data: mapped };
    } catch (error) {
        console.error('Error fetching payments:', error);
        return { success: false, error: 'Failed to fetch payments' };
    }
}

export async function deleteSale(id: string) {
    try {
        // Get sale info before deleting for the log
        const saleInfo = await sql`
            SELECT s.total_amount::float as amount, c.first_name, c.last_name, p.name as product_name
            FROM sales s
            JOIN clients c ON s.client_id = c.id
            JOIN products p ON s.product_id = p.id
            WHERE s.id = ${id}
        ` as any[];

        await sql`DELETE FROM payments WHERE sale_id = ${id}`;
        await sql`DELETE FROM sales WHERE id = ${id}`;

        // Log deletion
        if (saleInfo[0]) {
            const s = saleInfo[0];
            await logActivity({
                actor: 'admin',
                actorName: 'Admin',
                category: 'sale',
                action: 'sale_deleted',
                description: `Venta eliminada: ${s.product_name} de ${s.first_name} ${s.last_name} ($${Number(s.amount).toFixed(2)})`,
                entityId: id,
                entityType: 'sale',
            });
        }

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Error deleting sale:', error);
        return { success: false, error: 'Failed to delete sale' };
    }
}

export async function togglePaymentStatus(paymentId: string, isPaid: boolean) {
    try {
        const paidDate = isPaid ? new Date().toISOString() : null;

        // 1. Update payment
        const paymentRes = await sql`
            UPDATE payments 
            SET is_paid = ${isPaid}, paid_date = ${paidDate} 
            WHERE id = ${paymentId} 
            RETURNING sale_id::text as "saleId"
        ` as any[];

        if (!paymentRes || paymentRes.length === 0) throw new Error("Pago no encontrado");
        const saleId = paymentRes[0].saleId;

        // 2. Recalculate sale stats
        const payments = await sql`
            SELECT amount::float, is_paid 
            FROM payments 
            WHERE sale_id = ${saleId}
        ` as any[];

        const paidInstallments = payments.filter(p => p.is_paid).length;
        const totalPaidAmount = payments.filter(p => p.is_paid).reduce((sum, p) => sum + p.amount, 0);

        const saleInfo = await sql`SELECT financed_amount::float FROM sales WHERE id = ${saleId}` as any[];
        const financedAmount = saleInfo[0].financed_amount;
        const remainingBalance = financedAmount - totalPaidAmount;

        const status = paidInstallments === payments.length ? 'completed' : 'active';

        await sql`
            UPDATE sales 
            SET paid_installments = ${paidInstallments}, 
                remaining_balance = ${remainingBalance},
                status = ${status}
            WHERE id = ${saleId}
        `;

        // Auto-update client status based on their overdue payments
        await updateClientStatus(saleId);

        // Log payment action
        try {
            const payInfo = await sql`
                SELECT p.amount::float, p.installment_number,
                       c.first_name, c.last_name, c.id::text as client_id
                FROM payments p
                JOIN sales s ON p.sale_id = s.id
                JOIN clients c ON s.client_id = c.id
                WHERE p.id = ${paymentId}
            ` as any[];
            if (payInfo[0]) {
                const pi = payInfo[0];
                await logActivity({
                    actor: 'admin',
                    actorName: 'Admin',
                    category: 'payment',
                    action: isPaid ? 'payment_marked_paid' : 'payment_marked_unpaid',
                    description: `Cuota #${pi.installment_number} ${isPaid ? 'marcada como PAGADA' : 'revertida a PENDIENTE'} — ${pi.first_name} ${pi.last_name} ($${Number(pi.amount).toFixed(2)})`,
                    entityId: paymentId,
                    entityType: 'payment',
                    metadata: { saleId, clientId: pi.client_id, amount: pi.amount, isPaid },
                });
            }
        } catch (_) { /* non-critical */ }

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Error toggling payment status:', error);
        return { success: false, error: 'Failed to update payment' };
    }
}

// ─── Auto-update client status based on overdue payments ──────────────────────
async function updateClientStatus(saleId: string) {
    try {
        // Get the clientId from the sale
        const saleRes = await sql`SELECT client_id FROM sales WHERE id = ${saleId}` as any[];
        if (!saleRes[0]) return;
        const clientId = saleRes[0].client_id;

        // Check all sales for this client
        const allSales = await sql`
            SELECT status FROM sales WHERE client_id = ${clientId}
        ` as any[];

        // Count overdue payments across all client sales
        const overdueRes = await sql`
            SELECT COUNT(*) as count
            FROM payments p
            JOIN sales s ON p.sale_id = s.id
            WHERE s.client_id = ${clientId}
              AND p.is_paid = false
              AND p.due_date < CURRENT_DATE
        ` as any[];

        const overdueCount = parseInt(overdueRes[0]?.count || '0');

        // All sales completed?
        const allCompleted = allSales.length > 0 && allSales.every((s: any) => s.status === 'completed');

        let newStatus: string;
        if (allCompleted) {
            newStatus = 'completed';
        } else if (overdueCount >= 3) {
            newStatus = 'late';
        } else if (overdueCount >= 1) {
            newStatus = 'warning';
        } else {
            newStatus = 'on-time';
        }

        await sql`
            UPDATE clients SET status = ${newStatus}, updated_at = NOW()
            WHERE id = ${clientId}
        `;
    } catch (err) {
        console.error('[updateClientStatus] error:', err);
    }
}
