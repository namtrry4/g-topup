import { sql } from '../_db.js';
import { requireAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  if (req.method === 'GET') {
    const r = await sql`SELECT * FROM products ORDER BY id DESC`;
    return res.status(200).json({ products: r.rows });
  }

  if (req.method === 'POST') {
    const { name, game, price, stock, description } = req.body || {};
    if (!name || !game || !price) return res.status(400).json({ error: 'Missing fields' });
    const r = await sql`
      INSERT INTO products (name, game, price, stock, description)
      VALUES (${name}, ${game}, ${price}, ${stock || 0}, ${description || ''})
      RETURNING *
    `;
    return res.status(201).json(r.rows[0]);
  }

  if (req.method === 'PUT') {
    const { id, name, game, price, stock, is_active } = req.body || {};
    await sql`
      UPDATE products SET name=${name}, game=${game}, price=${price},
        stock=${stock}, is_active=${is_active}
      WHERE id=${id}
    `;
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const id = req.query.id || req.body?.id;
    await sql`DELETE FROM products WHERE id=${id}`;
    return res.status(200).json({ ok: true });
  }
}