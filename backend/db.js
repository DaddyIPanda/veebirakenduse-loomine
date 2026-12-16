// Loads variables from .env (DB password, JWT secret) into process.env,
// so secrets stay out of the source code and out of the repository.
require('dotenv').config();
const { Pool } = require('pg');

// Debug output: confirms the .env values were actually read.
// Only the password LENGTH is printed, never the password itself.
// (Can be removed once the connection works.)
console.log('DB config:', {
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  user: process.env.PGUSER,
  database: process.env.PGDATABASE,
  passwordLength: (process.env.PGPASSWORD || '').length,
});

// A pool keeps several database connections open and reuses them,
// which is faster than opening a new connection for every request.
const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT), // env values are strings, pg expects a number
  user: process.env.PGUSER,
  password: String(process.env.PGPASSWORD), // pg requires the password to be a string
  database: process.env.PGDATABASE,
});

// Shared by every other backend file so they all use the same connections.
module.exports = pool;