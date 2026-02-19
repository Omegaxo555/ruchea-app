import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyUserPin } from 'app/actions/auth'; // Asegúrate de que esta ruta sea correcta
// Update the import path if the db file is located elsewhere, for example:
// import { connectToDatabase } from 'lib/db';
// Or, if the file does not exist, create it at the specified path with the following content:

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
    //const db = await connectToDatabase();
    const isValid = await verifyUserPin(pin);

    if (!isValid) {
      return res.status(401).json({ message: 'Invalid PIN' });
    }

    return res.status(200).json({ message: 'Login successful' });
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}