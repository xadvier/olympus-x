CREATE TABLE IF NOT EXISTS device (
  id INTEGER PRIMARY KEY CHECK(id=1),
  invite TEXT,
  expires INTEGER,
  owner TEXT,
  subscription TEXT,
  config TEXT,
  revision INTEGER NOT NULL DEFAULT 0,
  touched INTEGER NOT NULL DEFAULT 0,
  history TEXT NOT NULL DEFAULT '{}',
  test_at INTEGER,
  test_state TEXT,
  last_test INTEGER NOT NULL DEFAULT 0,
  last_error INTEGER,
  last_reason TEXT,
  tick INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO device(id) VALUES (1);
