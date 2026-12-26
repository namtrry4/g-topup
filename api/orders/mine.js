import { sql } from '../_db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const rows = await sql`
      SELECT o.id, o.amount, o.status, o.created_at, p.name AS product_name
      FROM orders o
      JOIN users u ON o.user_id=u.id
      JOIN products p ON o.product_id=p.id
      WHERE u.email=${email}
      ORDER BY o.created_at DESC LIMIT 50
    `;
    res.status(200).json({ orders: rows.rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}