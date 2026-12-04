CREATE TABLE IF NOT EXISTS workspace_pin (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL
);
