CREATE TABLE IF NOT EXISTS habits (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '✅',
  color TEXT NOT NULL DEFAULT 'cyan',
  time_of_day TEXT NOT NULL DEFAULT 'morning'
    CHECK (time_of_day IN ('morning','afternoon','evening'))
);

CREATE TABLE IF NOT EXISTS habit_logs (
  habit_id INT REFERENCES habits(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  PRIMARY KEY (habit_id, log_date)
);
