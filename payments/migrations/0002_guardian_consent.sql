CREATE TABLE qa_guardian_pairs (
  recipient_uid TEXT PRIMARY KEY,
  guardian_uid TEXT NOT NULL CHECK (guardian_uid <> recipient_uid),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE INDEX qa_guardian_pairs_guardian ON qa_guardian_pairs (guardian_uid, active);

CREATE TABLE guardian_consents (
  consent_id TEXT PRIMARY KEY,
  recipient_uid TEXT NOT NULL,
  guardian_uid TEXT NOT NULL,
  sku TEXT NOT NULL,
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0),
  terms_version TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  approved_at INTEGER,
  revoked_at INTEGER,
  CHECK (guardian_uid <> recipient_uid)
);
CREATE INDEX guardian_consents_recipient ON guardian_consents (recipient_uid, expires_at DESC);
CREATE INDEX guardian_consents_guardian ON guardian_consents (guardian_uid, expires_at DESC);

ALTER TABLE orders ADD COLUMN consent_id TEXT REFERENCES guardian_consents (consent_id);
CREATE UNIQUE INDEX one_order_per_consent ON orders (consent_id) WHERE consent_id IS NOT NULL;
