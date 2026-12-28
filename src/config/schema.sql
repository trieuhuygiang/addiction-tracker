CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  username VARCHAR(100) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255),
  reset_token_expiry TIMESTAMP,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS clock_start TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS language VARCHAR(2) NOT NULL DEFAULT 'vi'
  CHECK (language IN ('vi','en'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS site_theme VARCHAR(32) NOT NULL DEFAULT 'classic';
ALTER TABLE users ADD COLUMN IF NOT EXISTS counter_theme VARCHAR(50) DEFAULT 'ancient';
ALTER TABLE users ADD COLUMN IF NOT EXISTS counter_font VARCHAR(32) NOT NULL DEFAULT 'be-vietnam';
ALTER TABLE users ADD COLUMN IF NOT EXISTS counter_face VARCHAR(10) NOT NULL DEFAULT 'kiln';
ALTER TABLE users ADD COLUMN IF NOT EXISTS counter_kiln VARCHAR(32) NOT NULL DEFAULT 'chu-tuoc';
-- v7.1 replaces the retired furnace without changing the clock face or start time.
UPDATE users SET counter_kiln='thanh-long' WHERE counter_kiln='thai-cuc';
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

CREATE TABLE IF NOT EXISTS login_history (
  id BIGSERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  via_signup BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_login_history_user_time
  ON login_history(user_id, logged_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS entries (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  had_leakage BOOLEAN NOT NULL,
  failure_level INT DEFAULT 0,
  note TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, date)
);

ALTER TABLE entries ADD COLUMN IF NOT EXISTS failure_level INT DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_entries_user_date
ON entries(user_id, date DESC);


CREATE TABLE IF NOT EXISTS streak_history (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  streak_days INT NOT NULL,
  start_date DATE,
  end_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS clock_history (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  duration_seconds INT NOT NULL,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS session (
  sid VARCHAR NOT NULL PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL
);

-- Migration: Tạo bảng công pháp
CREATE TABLE IF NOT EXISTS cong_phap (
    id SERIAL PRIMARY KEY,
    ten VARCHAR(200) NOT NULL,
    mo_ta TEXT,
    noi_dung TEXT,
    cap_do VARCHAR(50) DEFAULT 'Nhập môn',
    loai VARCHAR(100) DEFAULT 'Tổng hợp',
    thu_tu INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for ordering
CREATE INDEX IF NOT EXISTS idx_cong_phap_thu_tu ON cong_phap(thu_tu ASC);

-- Create global settings table
CREATE TABLE IF NOT EXISTS global_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- Reuse the existing preference for animated particles.
INSERT INTO global_settings (setting_key, setting_value)
VALUES ('background_video_enabled', 'true')
ON CONFLICT (setting_key) DO NOTHING;

-- Keep legacy values on upgrade, but stop assigning a value to new entries.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema=current_schema() AND table_name='entries'
             AND column_name='has_morning_wood' AND column_default IS NOT NULL) THEN
    ALTER TABLE entries ALTER COLUMN has_morning_wood DROP DEFAULT;
  END IF;
END $$;

ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_version int NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS time_zone text DEFAULT 'America/Los_Angeles';
ALTER TABLE cong_phap ADD COLUMN IF NOT EXISTS cap_do varchar(50) DEFAULT 'Nhập môn';

-- v7. One shared mountain, independent inventories and an idempotent reward ledger.
CREATE TABLE IF NOT EXISTS mountain (
  id INTEGER PRIMARY KEY CHECK (id=1),
  data JSONB NOT NULL DEFAULT '{}'
);
INSERT INTO mountain(id) VALUES(1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS disciples (
  uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  office INTEGER CHECK (office BETWEEN 0 AND 8),
  guardian BOOLEAN NOT NULL DEFAULT false,
  listed BOOLEAN NOT NULL DEFAULT false,
  data JSONB NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS cultivation_awards (
  uid INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(48) NOT NULL,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(uid,token)
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS real_clock_start TIMESTAMPTZ;
UPDATE users SET real_clock_start=GREATEST(clock_start,created_at) AT TIME ZONE 'UTC'
 WHERE real_clock_start IS NULL AND clock_start IS NOT NULL;

-- V8. Zero represents the original panorama. Version 7 data remains intact.
ALTER TABLE users ADD COLUMN IF NOT EXISTS gallery_home INTEGER NOT NULL DEFAULT 0;

-- A new sanctuary does not touch the retired game's tables.
ALTER TABLE users ADD COLUMN IF NOT EXISTS retreat JSONB NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS retreat_rev INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS sanctuary_defaults (
 id INTEGER PRIMARY KEY CHECK (id=1), settings JSONB NOT NULL DEFAULT '{}',
 revision INTEGER NOT NULL DEFAULT 0
);
INSERT INTO sanctuary_defaults(id) VALUES(1) ON CONFLICT DO NOTHING;
