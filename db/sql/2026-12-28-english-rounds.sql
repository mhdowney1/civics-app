-- Reading and writing practice rounds (PR #50). Safe to run more than once.
CREATE TABLE IF NOT EXISTS english_rounds (
  id serial PRIMARY KEY,
  user_id text NOT NULL,
  test text NOT NULL,
  score integer NOT NULL,
  total integer NOT NULL,
  sentence_ids text[] NOT NULL,
  missed_sentence_ids text[] NOT NULL,
  taken_at timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS english_rounds_user_idx ON english_rounds (user_id, taken_at);
