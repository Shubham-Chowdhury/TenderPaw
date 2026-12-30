BEGIN;
CREATE TABLE IF NOT EXISTS staff (
  id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  roles text[] NOT NULL CHECK (roles <@ ARRAY['admin','reception','editor','veterinarian','translator','publisher']),
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS schedule (
  weekday smallint PRIMARY KEY CHECK (weekday BETWEEN 0 AND 6),
  opens time, closes time,
  CHECK ((opens IS NULL AND closes IS NULL) OR (opens IS NOT NULL AND closes IS NOT NULL AND opens<closes))
);
INSERT INTO schedule SELECT n,'10:00','20:00' FROM generate_series(0,6) n ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS exceptions (
  day date PRIMARY KEY, opens time, closes time,
  CHECK ((opens IS NULL AND closes IS NULL) OR (opens IS NOT NULL AND closes IS NOT NULL AND opens<closes))
);
CREATE TABLE IF NOT EXISTS requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), retry_key uuid UNIQUE NOT NULL, fingerprint text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('appointment','contact')), name text NOT NULL, phone text NOT NULL,
  pet text, animal text, service text, preferred timestamptz, confirmed timestamptz, message text,
  state text NOT NULL DEFAULT 'received' CHECK (state IN ('received','contacted','declined','confirmed','cancelled','completed')),
  version integer NOT NULL DEFAULT 1, consented_at timestamptz NOT NULL DEFAULT now(),
  notice text NOT NULL DEFAULT 'v1', expires_at timestamptz NOT NULL,
  CHECK (kind='contact' OR (preferred IS NOT NULL AND pet IS NOT NULL AND animal IS NOT NULL)),
  CHECK (state<>'confirmed' OR confirmed IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS request_queue ON requests(kind,state,consented_at DESC);
CREATE INDEX IF NOT EXISTS request_expiry ON requests(expires_at);
CREATE TABLE IF NOT EXISTS audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor text, action text NOT NULL,
  target text, at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS limits (
  bucket text PRIMARY KEY, count integer NOT NULL, until_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), section text NOT NULL, slug text NOT NULL,
  locale text NOT NULL CHECK(locale IN ('en','as')), title text NOT NULL, body text NOT NULL,
  author text NOT NULL REFERENCES staff(id), created timestamptz NOT NULL DEFAULT now(),
  medical boolean NOT NULL, clinical_by text REFERENCES staff(id), language_by text REFERENCES staff(id),
  published boolean DEFAULT false NOT NULL, withdrawn boolean DEFAULT false NOT NULL,
  CHECK (NOT published OR (NOT withdrawn AND (NOT medical OR clinical_by IS NOT NULL) AND (locale='en' OR language_by IS NOT NULL)))
);
CREATE UNIQUE INDEX IF NOT EXISTS published_revision ON revisions(section,slug,locale) WHERE published;
COMMIT;
