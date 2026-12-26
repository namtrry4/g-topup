import { sql } from '../_db.js';
import { put } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { orderId, imageBase64 } = req.body || {};
  if (!orderId || !imageBase64) return res.status(400).json({ error: 'Missing fields' });

  try {
    const o = await sql`SELECT id, status FROM orders WHERE id=${orderId}`;
    if (o.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    if (o.rows[0].status !== 'pending') return res.status(400).json({ error: 'Order already processed' });

    const buf = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const blob = await put(`screenshots/order-${orderId}-${Date.now()}.png`, buf, {
      access: 'public',
      contentType: 'image/png',
      addRandomSuffix: true
    });

    await sql`UPDATE orders SET payment_screenshot_url=${blob.url} WHERE id=${orderId}`;
    res.status(200).json({ url: blob.url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}