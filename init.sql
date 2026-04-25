-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  email      VARCHAR(255) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  name       VARCHAR(255),
  role       VARCHAR(50) NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sessions
CREATE TABLE IF NOT EXISTS sessions (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      VARCHAR(512) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Geographic features (roads, avenues, highways, cities)
CREATE TABLE IF NOT EXISTS features (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  type           VARCHAR(50)  NOT NULL CHECK (type IN ('road','avenue','highway','city','district')),
  geometry       GEOMETRY(GEOMETRY, 4326) NOT NULL,
  region         VARCHAR(100),
  prefecture     VARCHAR(100),
  description    TEXT,
  status         VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_note TEXT,
  submitted_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS features_geometry_idx ON features USING GIST(geometry);
CREATE INDEX IF NOT EXISTS features_status_idx   ON features(status);
CREATE INDEX IF NOT EXISTS features_region_idx   ON features(region);
CREATE INDEX IF NOT EXISTS features_type_idx     ON features(type);

-- Seed admin (password: admin123)
INSERT INTO users (email, password, name, role)
VALUES ('admin@carto.local', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin', 'admin')
ON CONFLICT DO NOTHING;
