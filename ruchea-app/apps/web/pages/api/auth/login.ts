import type { NextApiRequest, NextApiResponse } from 'next';
import { neon } from '@neondatabase/serverless';
import { getSql } from '@/app/lib/db';

const sql = neon(process.env.DATABASE_URL!)

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { pin } = req.body;

  if (!pin) {
    return res.status(400).json({ message: 'PIN is required' });
  }

  try {
    const db = getSql();
    const users = await db`
      SELECT id, nombre, "desc", pin
      FROM users
      WHERE pin = ${pin}
      LIMIT 1
    `;

    const rows = Array.isArray(users) ? users : (Array.isArray((users as any).rows) ? (users as any).rows : []);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid PIN' });
    }

    const user = rows[0];
    const { pin: _p, ...userResp } = user as any;
    return res.status(200).json({ message: 'Login successful', user: userResp });
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({ message: 'Internal Server Error', detail: (error as any)?.message || null });
  }
}