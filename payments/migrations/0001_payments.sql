CREATE TABLE IF NOT EXISTS orders (
  order_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  sku TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0),
  state TEXT NOT NULL DEFAULT 'creating'
    CHECK (state IN ('creating', 'pending', 'settled', 'failed', 'expired', 'refunded')),
  provider_id TEXT UNIQUE,
  qr_url TEXT,
  charge_after INTEGER NOT NULL DEFAULT 0,
  sync_after INTEGER NOT NULL DEFAULT 0,
  UNIQUE (uid, idempotency_key)
);

CREATE UNIQUE INDEX IF NOT EXISTS one_open_order
ON orders (uid, sku) WHERE state IN ('creating', 'pending');

CREATE TABLE IF NOT EXISTS entitlements (
  uid TEXT NOT NULL,
  sku TEXT NOT NULL,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders (order_id),
  PRIMARY KEY (uid, sku)
);

CREATE TRIGGER IF NOT EXISTS grant_on_settlement
AFTER UPDATE OF state ON orders
WHEN NEW.state = 'settled' AND OLD.state <> 'settled'
BEGIN
  INSERT INTO entitlements (uid, sku, order_id) VALUES (NEW.uid, NEW.sku, NEW.order_id)
  ON CONFLICT(uid, sku) DO NOTHING;
END;

CREATE TRIGGER IF NOT EXISTS revoke_on_refund
AFTER UPDATE OF state ON orders
WHEN NEW.state = 'refunded' AND OLD.state = 'settled'
BEGIN
  DELETE FROM entitlements WHERE order_id = NEW.order_id;
END;
