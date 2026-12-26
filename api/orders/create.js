import { sql } from '../_db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { name, phone, email, productId } = req.body || {};
  if (!name || !productId) return res.status(400).json({ error: 'Missing fields' });

  try {
    const p = await sql`SELECT id, price, stock FROM products WHERE id=${productId} AND is_active=true`;
    if (p.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    if (p.rows[0].stock <= 0) return res.status(400).json({ error: 'Out of stock' });

    const u = await sql`
      INSERT INTO users (name, phone, email) VALUES (${name}, ${phone || null}, ${email || null})
      RETURNING id
    `;

    const o = await sql`
      INSERT INTO orders (user_id, product_id, amount, status)
      VALUES (${u.rows[0].id}, ${productId}, ${p.rows[0].price}, 'pending')
      RETURNING id, amount, created_at
    `;

    res.status(201).json({
      orderId: o.rows[0].id,
      amount: o.rows[0].amount,
      status: 'pending',
      qrUrl: '/esewa-qr.png'
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}