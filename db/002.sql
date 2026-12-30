BEGIN;
ALTER TABLE revisions ADD COLUMN IF NOT EXISTS media bytea;
ALTER TABLE revisions ADD COLUMN IF NOT EXISTS alt_text text;
ALTER TABLE revisions ADD COLUMN IF NOT EXISTS rights_ref text;
ALTER TABLE revisions ADD COLUMN IF NOT EXISTS testimonial boolean NOT NULL DEFAULT false;
COMMIT;
