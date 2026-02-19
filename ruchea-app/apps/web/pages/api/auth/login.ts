import type { NextApiRequest, NextApiResponse } from 'next';
import { neon } from '@netlify/neon';
// Update the import path if the db file is located elsewhere, for example:
// import { connectToDatabase } from 'lib/db';
// Or, if the file does not exist, create it at the specified path with the following content:

const sql = neon(); // automatically uses env NETLIFY_DATABASE_URL


// File: ruchea-app/lib/db.ts
// export async function connectToDatabase() {
//   // Your database connection logic here
// }    

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { pin } = req.body;

  if (!pin) {
    return res.status(400).json({ message: 'PIN is required' });
  }

  try {
    const users = await sql`
      SELECT id, nombre, "desc", pin
      FROM users
      WHERE pin = ${pin}
      LIMIT 1
    `;

    if (!users || users.length === 0) {
      return res.status(401).json({ message: 'Invalid PIN' });
    }

    const user = users[0];
    // Return user data (do not include the pin in response)
    const { pin: _p, ...userResp } = user as any;
    return res.status(200).json({ message: 'Login successful', user: userResp });
  } catch (error) {
    console.error('Error during login:', error);
    // Provide a little more context to help debugging in Netlify logs
    return res.status(500).json({ message: 'Internal Server Error', detail: (error as any)?.message || null });
  }
}