CREATE TABLE paid_avatar_outfits (
  uid TEXT PRIMARY KEY NOT NULL,
  equipped_orders TEXT NOT NULL CHECK (json_valid(equipped_orders) AND json_type(equipped_orders) = 'object')
);
