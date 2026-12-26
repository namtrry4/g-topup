import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret';

export function signAdmin() {
  return jwt.sign({ admin: true }, SECRET, { expiresIn: '7d' });
}

export function requireAdmin(req, res) {
  const h = req.headers.authorization || '';
  const token = h.replace('Bearer ', '');
  try {
    jwt.verify(token, SECRET);
    return true;
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return false;
  }
}