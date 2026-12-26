import { sql } from './_db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 50);
    const offset = (page - 1) * limit;
    const game = req.query.game;

    let rows;
    if (game) {
      rows = await sql`
        SELECT id, name, game, price, stock, description, image_url
        FROM products WHERE is_active = true AND game = ${game}
        ORDER BY id LIMIT ${limit} OFFSET ${offset}
      `;
    } else {
      rows = await sql`
        SELECT id, name, game, price, stock, description, image_url
        FROM products WHERE is_active = true
        ORDER BY id LIMIT ${limit} OFFSET ${offset}
      `;
    }
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    res.status(200).json({ products: rows.rows, page, limit });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}