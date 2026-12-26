import { sql } from '../_db.js';
import { requireAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    const status = req.query.status;
    let rows;
    if (status) {
      rows = await sql`
        SELECT o.id, o.amount, o.status, o.payment_screenshot_url, o.created_at,
               u.name, u.phone, u.email, p.name AS product_name, p.id AS product_id
        FROM orders o
        JOIN users u ON o.user_id=u.id
        JOIN products p ON o.product_id=p.id
        WHERE o.status=${status}
        ORDER BY o.created_at DESC LIMIT 200
      `;
    } else {
      rows = await sql`
        SELECT o.id, o.amount, o.status, o.payment_screenshot_url, o.created_at,
               u.name, u.phone, u.email, p.name AS product_name, p.id AS product_id
        FROM orders o
        JOIN users u ON o.user_id=u.id
        JOIN products p ON o.product_id=p.id
        ORDER BY o.created_at DESC LIMIT 200
      `;
    }
    res.status(200).json({ orders: rows.rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}