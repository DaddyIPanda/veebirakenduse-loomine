// Load .env first so every file required below can read process.env.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const initDb = require('./init');

const app = express();

// CORS: the Vue app runs on port 5173 and the API on 3000.
// Without this, the browser blocks the frontend's requests to the backend.
app.use(cors());

// Parses JSON request bodies so route handlers can read req.body.
app.use(express.json());

// Public routes: signup and login (no token needed, they create the token).
app.use('/auth', require('./auth'));
// Protected routes: all post operations (the token check lives inside posts.js).
app.use('/posts', require('./posts'));

// Health check: quick way to see that the server and the database are alive.
app.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Startup order matters: create the tables FIRST, and only then
// start accepting requests, so no request hits a missing table.
(async () => {
  try {
    await initDb();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Backend on http://localhost:${PORT}`));
  } catch (e) {
    // If the database is unreachable, stop immediately instead of
    // running a server that cannot work.
    console.error('Startup failed:', e);
    process.exit(1);
  }
})();