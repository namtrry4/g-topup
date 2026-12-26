import { sql } from '../_db.js';

export default async function handler(req, res) {
  const id = req.query.id;
  try {
    const r = await sql`
      SELECT o.id, o.amount, o.status, o.reject_reason, o.delivered_code,
             o.created_at, p.name AS product_name
      FROM orders o JOIN products p ON o.product_id=p.id
      WHERE o.id=${id}
    `;
    if (r.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const order = r.rows[0];
    if (order.status === 'pending' || order.status === 'rejected') order.delivered_code = null;
    res.status(200).json(order);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}