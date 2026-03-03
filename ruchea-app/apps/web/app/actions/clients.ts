'use server';

import { sql } from '@/app/lib/db';
import { Client, CreateClientDto } from '@/app/types';
import { revalidatePath } from 'next/cache';

export async function getClients() {
  try {
    const clients = await sql`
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
      ORDER BY created_at DESC
    `;

    // En una app real, aquí calcularíamos activeSales y totalPurchased
    // Por ahora devolvemos los datos básicos mapeados a la interfaz
    const clientsRows = Array.isArray(clients) ? clients : (Array.isArray((clients as any).rows) ? (clients as any).rows : []);
    const mappedClients = clientsRows.map((c: any) => ({
      ...c,
      initials: ((c.firstName && c.firstName[0]) || "") + ((c.lastName && c.lastName[0]) || ""),
      activeSales: 0,
      totalPurchased: 0
    }));

    return { success: true, data: mappedClients as Client[] };
  } catch (error) {
    console.error('Error fetching clients:', error);
    return { success: false, error: 'Failed to fetch clients' };
  }
}

export async function createClient(data: CreateClientDto) {
  try {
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
      RETURNING id::text
    `;

    revalidatePath('/');
    const resultRows = Array.isArray(result) ? result : (Array.isArray((result as any).rows) ? (result as any).rows : []);
    return { success: true, id: resultRows[0]?.id || "" };
  } catch (error) {
    console.error('Error creating client:', error);
    return { success: false, error: 'Failed to create client' };
  }
}

export async function updateClient(id: string, data: Partial<CreateClientDto>) {
  try {
    await sql`
      UPDATE clients SET
        first_name = COALESCE(${data.firstName}, first_name),
        last_name = COALESCE(${data.lastName}, last_name),
        phone = COALESCE(${data.phone}, phone),
        email = COALESCE(${data.email}, email),
        address = COALESCE(${data.address}, address),
        cedula = COALESCE(${data.cedula}, cedula),
        notes = COALESCE(${data.notes}, notes),
        updated_at = NOW()
      WHERE id = ${id}
    `;

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating client:', error);
    return { success: false, error: 'Failed to update client' };
  }
}

export async function deleteClient(id: string) {
  try {
    await sql`DELETE FROM clients WHERE id = ${id}`;
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error deleting client:', error);
    return { success: false, error: 'Failed to delete client. Check if has associated sales.' };
  }
}
