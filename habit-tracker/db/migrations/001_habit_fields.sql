ALTER TABLE habits ADD COLUMN IF NOT EXISTS emoji TEXT NOT NULL DEFAULT '✅';
ALTER TABLE habits ADD COLUMN IF NOT EXISTS color TEXT NOT NULL DEFAULT 'cyan';
ALTER TABLE habits ADD COLUMN IF NOT EXISTS time_of_day TEXT NOT NULL DEFAULT 'morning'
  CHECK (time_of_day IN ('morning','afternoon','evening'));
