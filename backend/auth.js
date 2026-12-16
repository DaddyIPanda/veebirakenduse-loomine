const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const router = express.Router();

// Creates the "pass" the client shows on every later request.
// It contains id and email (never the password) and is signed with
// JWT_SECRET, so the server can detect if anyone changes it.
function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' } // limits the damage if a token is stolen
  );
}

// Registers a new user and logs them in immediately.
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    // Reject incomplete requests early with a clear message.
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Check for an existing user first, to give a friendly 409 error
    // instead of a raw database "duplicate key" error.
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash the password (one-way). 10 = how much work the hashing does;
    // higher is safer against brute force but slower.
    const hash = await bcrypt.hash(password, 10);

    // $1, $2 are placeholders: values are sent separately from the SQL,
    // which prevents SQL injection.
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hash]
    );

    // Return a token so the user does not have to log in again after signing up.
    res.status(201).json({ token: makeToken(result.rows[0]) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Checks credentials and returns a token.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // Same error for "no such email" and "wrong password", so an attacker
    // cannot use the response to find out which emails are registered.
    // bcrypt.compare hashes the typed password and compares it to the stored hash
    // (a hash cannot be decrypted, only compared).
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({ token: makeToken(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;