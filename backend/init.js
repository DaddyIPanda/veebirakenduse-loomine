const pool = require('./db');

// Creates the tables when the server starts, so nobody has to set up
// the database by hand (the homework requires this).
async function initDb() {
  // "IF NOT EXISTS" makes this safe to run on every start:
  // existing tables and their data are left untouched.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,                -- unique id generated automatically
      email VARCHAR(255) UNIQUE NOT NULL,   -- UNIQUE: the database itself blocks duplicate emails
      password_hash TEXT NOT NULL,          -- only the bcrypt hash is stored, never the real password
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),  -- the database sets the post date, the client cannot fake it
      -- user_id links a post to its author; this is what allows "only the owner can edit".
      -- ON DELETE SET NULL: if a user is deleted, their posts stay but lose the author.
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    );
  `);

  console.log('DB tables ready (users, posts)');
}

module.exports = initDb;