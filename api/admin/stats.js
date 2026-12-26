import { sql } from '../_db.js';
import { requireAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    const today = await sql`
      SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue
      FROM orders WHERE status='delivered' AND DATE(created_at)=CURRENT_DATE
    `;
    const week = await sql`
      SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue
      FROM orders WHERE status='delivered' AND created_at >= NOW() - INTERVAL '7 days'
    `;
    const month = await sql`
      SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue
      FROM orders WHERE status='delivered' AND created_at >= NOW() - INTERVAL '30 days'
    `;
    const pending = await sql`SELECT COUNT(*) AS c FROM orders WHERE status='pending'`;
    const top = await sql`
      SELECT p.name, COUNT(o.id) AS sales, COALESCE(SUM(o.amount),0) AS revenue
      FROM orders o JOIN products p ON o.product_id=p.id
      WHERE o.status='delivered'
      GROUP BY p.id, p.name ORDER BY sales DESC LIMIT 5
    `;
    const rates = await sql`
      SELECT
        COUNT(*) FILTER (WHERE status='delivered') AS success,
        COUNT(*) FILTER (WHERE status='rejected') AS rejected
      FROM orders
    `;

    res.status(200).json({
      today: today.rows[0],
      week: week.rows[0],
      month: month.rows[0],
      pending: pending.rows[0].c,
      topProducts: top.rows,
      rates: rates.rows[0]
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}