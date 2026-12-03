const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const COLORS = ['cyan', 'purple', 'orange', 'green', 'pink'];
const TIMES = ['morning', 'afternoon', 'evening'];

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.sendStatus(500);
  });

const bad = (res, msg) => res.status(400).json({ error: msg });
const isId = (v) => /^\d{1,9}$/.test(String(v));
const isDate = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

app.get('/health', (req, res) => res.send('ok'));

app.get('/api/habits', wrap(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT h.id, h.name, h.emoji, h.color, h.time_of_day,
      COALESCE(array_agg(to_char(l.log_date, 'YYYY-MM-DD'))
               FILTER (WHERE l.log_date IS NOT NULL), '{}') AS dates
    FROM habits h
    LEFT JOIN habit_logs l
      ON l.habit_id = h.id AND l.log_date > CURRENT_DATE - 70
    GROUP BY h.id
    ORDER BY h.id`);
  res.json(rows);
}));

app.get('/api/stats', wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM habit_logs');
  res.json(rows[0]);
}));

app.post('/api/habits', wrap(async (req, res) => {
  const b = req.body || {};
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const emoji = b.emoji === undefined ? '✅' : b.emoji;
  const color = b.color === undefined ? 'cyan' : b.color;
  const time = b.time_of_day === undefined ? 'morning' : b.time_of_day;

  if (!name || name.length > 60) return bad(res, 'name must be 1-60 characters');
  if (typeof emoji !== 'string' || !emoji || emoji.length > 16) return bad(res, 'invalid emoji');
  if (!COLORS.includes(color)) return bad(res, 'invalid color');
  if (!TIMES.includes(time)) return bad(res, 'invalid time_of_day');

  const { rows } = await pool.query(
    'INSERT INTO habits (name, emoji, color, time_of_day) VALUES ($1, $2, $3, $4) RETURNING *',
    [name, emoji, color, time]
  );
  res.status(201).json(rows[0]);
}));

app.delete('/api/habits/:id', wrap(async (req, res) => {
  if (!isId(req.params.id)) return bad(res, 'invalid id');
  const del = await pool.query('DELETE FROM habits WHERE id = $1', [req.params.id]);
  if (del.rowCount === 0) return res.status(404).json({ error: 'habit not found' });
  res.sendStatus(204);
}));

app.post('/api/habits/:id/toggle', wrap(async (req, res) => {
  const { id } = req.params;
  const date = (req.body || {}).date;
  if (!isId(id)) return bad(res, 'invalid id');
  if (!isDate(date)) return bad(res, 'date must be YYYY-MM-DD');

  const exists = await pool.query('SELECT 1 FROM habits WHERE id = $1', [id]);
  if (exists.rowCount === 0) return res.status(404).json({ error: 'habit not found' });

  const del = await pool.query(
    'DELETE FROM habit_logs WHERE habit_id = $1 AND log_date = $2',
    [id, date]
  );
  if (del.rowCount === 0) {
    await pool.query(
      'INSERT INTO habit_logs (habit_id, log_date) VALUES ($1, $2)',
      [id, date]
    );
  }
  res.json({ done: del.rowCount === 0 });
}));

app.listen(3000, () => console.log('API running on port 3000'));
