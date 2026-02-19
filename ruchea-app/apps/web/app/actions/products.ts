'use server';

import { sql } from '@/app/lib/db';
import { Product, CreateProductDto } from '@/app/types';
import { revalidatePath } from 'next/cache';

export async function getProducts() {
    try {
        const products = await sql`
      SELECT 
        id::text, 
        name, 
        description, 
        emoji, 
        price::float, 
        cost_price::float as "costPrice", 
        category, 
        max_installments as "maxInstallments", 
        is_active as "isActive", 
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM products 
      WHERE is_active = TRUE
      ORDER BY created_at DESC
    `;
        return { success: true, data: products as Product[] };
    } catch (error) {
        console.error('Error fetching products:', error);
        return { success: false, error: 'Failed to fetch products' };
    }
}

export async function createProduct(data: CreateProductDto) {
    try {
        const result = await sql`
      INSERT INTO products (
        name, description, emoji, price, cost_price, category, max_installments
      ) VALUES (
        ${data.name}, 
        ${data.description}, 
        ${data.emoji}, 
        ${data.price}, 
        ${data.costPrice || null}, 
        ${data.category}, 
        ${data.maxInstallments}
      )
      RETURNING id::text
    `;

        revalidatePath('/');
        const resultRows = Array.isArray(result) ? result : (Array.isArray((result as any).rows) ? (result as any).rows : []);
        return { success: true, id: resultRows[0]?.id || "" };
    } catch (error) {
        console.error('Error creating product:', error);
        return { success: false, error: 'Failed to create product' };
    }
}

export async function updateProduct(id: string, data: Partial<CreateProductDto>) {
    try {
        await sql`
      UPDATE products SET
        name = COALESCE(${data.name}, name),
        description = COALESCE(${data.description}, description),
        emoji = COALESCE(${data.emoji}, emoji),
        price = COALESCE(${data.price}, price),
        cost_price = COALESCE(${data.costPrice}, cost_price),
        category = COALESCE(${data.category}, category),
        max_installments = COALESCE(${data.maxInstallments}, max_installments),
        updated_at = NOW()
      WHERE id = ${id}
    `;

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Error updating product:', error);
        return { success: false, error: 'Failed to update product' };
    }
}

export async function deleteProduct(id: string) {
    try {
        // Borrado lógico para mantener integridad referencial
        await sql`
      UPDATE products SET is_active = FALSE, updated_at = NOW() WHERE id = ${id}
    `;
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Error deleting product:', error);
        return { success: false, error: 'Failed to delete product' };
    }
}
