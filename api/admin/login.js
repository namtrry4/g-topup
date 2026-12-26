import { signAdmin } from '../_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { password } = req.body || {};
  if (password && password === (process.env.ADMIN_PASSWORD || 'admin123')) {
    return res.status(200).json({ token: signAdmin() });
  }
  res.status(401).json({ error: 'Wrong password' });
}>