import { sql } from '../_db.js';
import { requireAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  if (req.method === 'GET') {
    const productId = req.query.productId;
    const r = await sql`
      SELECT id, product_id, code, is_used, used_at
      FROM codes WHERE product_id=${productId}
      ORDER BY id DESC LIMIT 500
    `;
    return res.status(200).json({ codes: r.rows });
  }

  if (req.method === 'POST') {
    const { productId, codes } = req.body || {};
    if (!productId || !codes || !codes.length) return res.status(400).json({ error: 'Missing fields' });
    let count = 0;
    for (const c of codes) {
      const code = c.trim();
      if (!code) continue;
      await sql`INSERT INTO codes (product_id, code) VALUES (${productId}, ${code})`;
      count++;
    }
    await sql`
      UPDATE products SET stock = (
        SELECT COUNT(*) FROM codes WHERE product_id=${productId} AND is_used=false
      ) WHERE id=${productId}
    `;
    return res.status(201).json({ inserted: count });
  }
}