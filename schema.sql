CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  game TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER DEFAULT 0,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS codes (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  is_used BOOLEAN DEFAULT false,
  used_by INTEGER REFERENCES users(id),
  used_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  product_id INTEGER REFERENCES products(id),
  amount INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  payment_screenshot_url TEXT,
  reject_reason TEXT,
  delivered_code TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  verified_at TIMESTAMP,
  delivered_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_codes_product_used ON codes(product_id, is_used);

INSERT INTO products (name, game, price, stock, description) VALUES
('100 Diamonds','freefire',95,50,'Free Fire 100 Diamonds'),
('310 Diamonds','freefire',280,50,'Free Fire 310 Diamonds'),
('520 Diamonds + Skin','freefire',460,30,'Popular bundle'),
('1060 Diamonds','freefire',920,20,'Free Fire 1060 Diamonds'),
('2180 Diamonds','freefire',1850,10,'Free Fire 2180 Diamonds'),
('Booyah Pass + Skins','freefire',650,20,'Winter bundle'),
('60 UC','pubg',95,50,'PUBG 60 UC'),
('325 UC','pubg',480,30,'PUBG 325 UC'),
('660 UC','pubg',920,20,'Best value'),
('1800 UC','pubg',2450,10,'PUBG 1800 UC'),
('3850 UC','pubg',5100,5,'PUBG 3850 UC'),
('Cryoveil Skin Pack','pubg',1200,10,'Ice bundle');