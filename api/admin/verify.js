import { sql } from '../_db.js';
import { requireAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { orderId, action, reason } = req.body || {};
  if (!orderId || !action) return res.status(400).json({ error: 'Missing fields' });

  try {
    if (action === 'reject') {
      await sql`
        UPDATE orders SET status='rejected', reject_reason=${reason || 'Not specified'}
        WHERE id=${orderId} AND status='pending'
      `;
      return res.status(200).json({ status: 'rejected' });
    }

    if (action === 'verify') {
      const o = await sql`
        SELECT product_id, user_id, status, amount FROM orders WHERE id=${orderId}
      `;
      if (o.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
      if (o.rows[0].status !== 'pending') return res.status(400).json({ error: 'Order already processed' });

      const c = await sql`
        SELECT id, code FROM codes
        WHERE product_id=${o.rows[0].product_id} AND is_used=false
        LIMIT 1
      `;
      if (c.rows.length === 0) return res.status(400).json({ error: 'No stock codes' });

      const code = c.rows[0].code;

      await sql`
        UPDATE codes SET is_used=true, used_by=${o.rows[0].user_id}, used_at=NOW()
        WHERE id=${c.rows[0].id}
      `;

      await sql`
        UPDATE orders SET status='delivered', verified_at=NOW(), delivered_at=NOW(), delivered_code=${code}
        WHERE id=${orderId}
      `;

      await sql`
        UPDATE products SET stock = GREATEST(stock - 1, 0) WHERE id=${o.rows[0].product_id}
      `;

      return res.status(200).json({ status: 'delivered', code });
    }

    res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}