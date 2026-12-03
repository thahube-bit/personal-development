CREATE TABLE IF NOT EXISTS push_key (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  public_key TEXT NOT NULL,
  private_key TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS push_devices (
  endpoint TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS push_deliveries (
  endpoint TEXT NOT NULL,
  scheduled_at INTEGER NOT NULL,
  PRIMARY KEY (endpoint, scheduled_at)
);
CREATE INDEX IF NOT EXISTS push_deliveries_by_time ON push_deliveries (scheduled_at);
