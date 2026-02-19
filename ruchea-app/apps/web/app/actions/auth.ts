'use server';

import { sql } from '@/app/lib/db';
import { cookies } from 'next/headers';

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



        // Seed de productos si está vacío
        const productsCount = await sql`SELECT COUNT(*) FROM products`;
        const productsRows = Array.isArray(productsCount) ? productsCount : (Array.isArray((productsCount as any).rows) ? (productsCount as any).rows : []);
        if (parseInt(productsRows[0]?.count || "0") === 0) {
            const mockProducts = [
                { name: "Refrigeradora Samsung 18ft", desc: "Samsung de 18 pies cúbicos con dispensador", emoji: "🧊", price: 1499.99, cost: 1100, cat: "refrigeracion", inst: 12 },
                { name: "TV Sony 55\" 4K UHD", desc: "Bravia 55 pulgadas 4K Ultra HD Smart TV", emoji: "📺", price: 899.99, cost: 650, cat: "entretenimiento", inst: 6 },
                { name: "Lavadora LG 40lb", desc: "Carga superior 40 libras con TurboDrum", emoji: "🫧", price: 679.99, cost: 480, cat: "lavado", inst: 8 },
                { name: "Estufa Whirlpool 6", desc: "Gas Whirlpool con 6 quemadores y horno", emoji: "🔥", price: 549.99, cost: 380, cat: "cocina", inst: 6 },
                { name: "Aire Inverter LG 12K", desc: "Split inverter LG de 12,000 BTU", emoji: "❄️", price: 2099.99, cost: 1500, cat: "climatizacion", inst: 12 }
            ];

            for (const p of mockProducts) {
                await sql`
          INSERT INTO products (name, description, emoji, price, cost_price, category, max_installments)
          VALUES (${p.name}, ${p.desc}, ${p.emoji}, ${p.price}, ${p.cost}, ${p.cat}, ${p.inst})
        `;
            }
        }

        // Seed de clientes si está vacío
        const clientsCount = await sql`SELECT COUNT(*) FROM clients`;
        const clientsRows = Array.isArray(clientsCount) ? clientsCount : (Array.isArray((clientsCount as any).rows) ? (clientsCount as any).rows : []);
        if (parseInt(clientsRows[0]?.count || "0") === 0) {
            const mockClients = [
                { first: 'María', last: 'Rodríguez', phone: '0412-555-0101', email: 'maria.rodriguez@email.com', address: 'Av. Francisco de Miranda, Chacao', cedula: 'V-15.432.101', status: 'on-time' },
                { first: 'José', last: 'López', phone: '0424-555-0102', email: null, address: 'Calle Los Jabillos, La Florida', cedula: 'V-12.876.543', status: 'late' },
                { first: 'Ana', last: 'García', phone: '0414-555-0103', email: 'ana.garcia@email.com', address: 'Av. Las Ciencias, Los Chaguaramos', cedula: 'V-18.123.456', status: 'on-time' }
            ];

            for (const c of mockClients) {
                await sql`
          INSERT INTO clients (first_name, last_name, phone, email, address, cedula, status)
          VALUES (${c.first}, ${c.last}, ${c.phone}, ${c.email}, ${c.address}, ${c.cedula}, ${c.status})
        `;
            }
        }

        // Insertar un usuario de prueba si no hay ninguno
        const countResult = await sql`SELECT COUNT(*) FROM users`;
        const countRows = Array.isArray(countResult) ? countResult : (Array.isArray((countResult as any).rows) ? (countResult as any).rows : []);
        const count = parseInt(countRows[0]?.count || "0");

        if (count === 0) {
            await sql`
        INSERT INTO users (nombre, "desc", pin) 
        VALUES ('Admin Ruchea', 'Socio Fundador • CEO', '123456')
      `;
        }

        return { success: true };
    } catch (error) {
        console.error('Error inicializando DB:', error);
        return { success: false, error };
    }
}
