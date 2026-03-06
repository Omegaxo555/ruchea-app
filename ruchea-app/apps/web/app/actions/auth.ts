'use server';

import { sql } from '@/app/lib/db';
import { cookies } from 'next/headers';
import { ensureActivityLogTable, logActivity } from './activity';

export async function verifyUserPin(pin: string) {
  try {
    const users = await sql`
          SELECT id, nombre, "desc" FROM users WHERE pin = ${pin} LIMIT 1
        `;

    const rows = Array.isArray(users) ? users : (Array.isArray((users as any).rows) ? (users as any).rows : []);

    if (rows.length > 0) {
      const user = rows[0];

      // Establecer cookie por 1 día
      const cookieStore = await cookies();
      cookieStore.set('ruchea_session', JSON.stringify(user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 1 día
        path: '/',
      });

      // Registrar login del admin
      await logActivity({
        actor: 'admin',
        actorId: String(user.id),
        actorName: user.nombre,
        category: 'auth',
        action: 'admin_login',
        description: `${user.nombre} inició sesión en el panel administrativo`,
      });

      return { success: true, user };
    }

    return { success: false, error: 'PIN incorrecto' };
  } catch (error) {
    console.error('Error verificando PIN:', error);
    return { success: false, error: 'Error de servidor' };
  }
}

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('ruchea_session');
    if (session) {
      return { success: true, user: JSON.parse(session.value) };
    }
    return { success: false };
  } catch (error) {
    return { success: false };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('ruchea_session');
}


export async function initDatabase() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        nombre TEXT NOT NULL,
        "desc" TEXT,
        pin TEXT NOT NULL UNIQUE
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        emoji TEXT,
        price NUMERIC NOT NULL,
        cost_price NUMERIC,
        category TEXT,
        max_installments INTEGER DEFAULT 12,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        address TEXT NOT NULL,
        cedula TEXT NOT NULL UNIQUE,
        notes TEXT,
        status TEXT DEFAULT 'on-time',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS sales (
        id SERIAL PRIMARY KEY,
        client_id INTEGER REFERENCES clients(id),
        product_id INTEGER REFERENCES products(id),
        total_amount NUMERIC NOT NULL,
        down_payment NUMERIC DEFAULT 0,
        financed_amount NUMERIC NOT NULL,
        installments INTEGER NOT NULL,
        installment_amount NUMERIC NOT NULL,
        paid_installments INTEGER DEFAULT 0,
        remaining_balance NUMERIC NOT NULL,
        start_date DATE NOT NULL,
        next_due_date DATE,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        sale_id INTEGER REFERENCES sales(id),
        client_id INTEGER REFERENCES clients(id),
        amount NUMERIC NOT NULL,
        installment_number INTEGER NOT NULL,
        method TEXT,
        due_date DATE NOT NULL,
        paid_date TIMESTAMP WITH TIME ZONE,
        is_paid BOOLEAN DEFAULT FALSE,
        days_late INTEGER DEFAULT 0,
        receipt_number TEXT,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Insertar un usuario de prueba si no hay ninguno
    const countResult = await sql`SELECT COUNT(*) FROM users`;
    const countRows = Array.isArray(countResult) ? countResult : (Array.isArray((countResult as any).rows) ? (countResult as any).rows : []);
    const count = parseInt(countRows[0]?.count || "0");

    if (count === 0) {
      await sql`
        INSERT INTO users (nombre, "desc", pin) 
        VALUES ('Admin Ruchea', 'Socio Fundador • CEO', '010806')
      `;
    }

    // Crear tabla de logs de actividad
    await ensureActivityLogTable();

    return { success: true };
  } catch (error) {
    console.error('Error inicializando DB:', error);
    return { success: false, error };
  }
}
