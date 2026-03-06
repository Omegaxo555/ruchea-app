'use server';

import { sql } from '@/app/lib/db';
import { cookies } from 'next/headers';
import { Client, CreateClientDto } from '@/app/types';
import { revalidatePath } from 'next/cache';
import { logActivity } from './activity';

export async function loginClient(cedula: string) {
    try {
        const result = await sql`
      SELECT 
        id::text, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone, 
        email, 
        address, 
        cedula, 
        notes,
        status,
        created_at as "createdAt", 
        updated_at as "updatedAt"
      FROM clients 
      WHERE cedula = ${cedula}
      LIMIT 1
    `;

        const rows = Array.isArray(result) ? result : (Array.isArray((result as any).rows) ? (result as any).rows : []);

        if (rows.length > 0) {
            const client = rows[0];

            // Establecer cookie por 7 días para clientes
            const cookieStore = await cookies();
            cookieStore.set('ruchea_client_session', JSON.stringify({ id: client.id, cedula: client.cedula }), {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 60 * 60 * 24 * 7, // 7 días
                path: '/',
            });

            // Registrar acceso del cliente al portal
            await logActivity({
                actor: 'client',
                actorId: String(client.id),
                actorName: `${client.firstName} ${client.lastName}`,
                category: 'auth',
                action: 'client_login',
                description: `${client.firstName} ${client.lastName} accedió a su portal de cliente`,
                entityId: String(client.id),
                entityType: 'client',
                metadata: { cedula: client.cedula },
            });

            return { success: true, client };
        }

        return { success: false, error: 'Cédula no encontrada. Por favor, regístrese.' };
    } catch (error) {
        console.error('Error en login de cliente:', error);
        return { success: false, error: 'Error del servidor al intentar ingresar' };
    }
}

export async function registerClient(data: CreateClientDto) {
    try {
        // Verificar si ya existe
        const existing = await sql`SELECT id FROM clients WHERE cedula = ${data.cedula} LIMIT 1`;
        const existingRows = Array.isArray(existing) ? existing : (Array.isArray((existing as any).rows) ? (existing as any).rows : []);

        if (existingRows.length > 0) {
            return { success: false, error: 'Esta cédula ya se encuentra registrada. Intente iniciar sesión.' };
        }

        const result = await sql`
      INSERT INTO clients (
        first_name, last_name, phone, email, address, cedula, notes
      ) VALUES (
        ${data.firstName}, 
        ${data.lastName}, 
        ${data.phone}, 
        ${data.email || null}, 
        ${data.address}, 
        ${data.cedula}, 
        ${data.notes || null}
      )
      RETURNING 
        id::text, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone, 
        email, 
        address, 
        cedula, 
        notes,
        status,
        created_at as "createdAt", 
        updated_at as "updatedAt"
    `;

        const rows = Array.isArray(result) ? result : (Array.isArray((result as any).rows) ? (result as any).rows : []);
        const client = rows[0];

        // Establecer cookie
        const cookieStore = await cookies();
        cookieStore.set('ruchea_client_session', JSON.stringify({ id: client.id, cedula: client.cedula }), {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24 * 7,
            path: '/',
        });

        revalidatePath('/');
        return { success: true, client };
    } catch (error) {
        console.error('Error registrando cliente:', error);
        return { success: false, error: 'Error al registrar los datos' };
    }
}

export async function getClientSession() {
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get('ruchea_client_session');
        if (session) {
            const { id } = JSON.parse(session.value);

            const result = await sql`
        SELECT 
          id::text, 
          first_name as "firstName", 
          last_name as "lastName", 
          phone, 
          email, 
          address, 
          cedula, 
          notes,
          status,
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM clients 
        WHERE id = ${id}
        LIMIT 1
      `;

            const rows = Array.isArray(result) ? result : (Array.isArray((result as any).rows) ? (result as any).rows : []);
            if (rows.length > 0) {
                return { success: true, client: rows[0] };
            }
        }
        return { success: false };
    } catch (error) {
        return { success: false };
    }
}

export async function logoutClientAction() {
    const cookieStore = await cookies();
    cookieStore.delete('ruchea_client_session');
}
