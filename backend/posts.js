const express = require('express');
const pool = require('./db');
const auth = require('./middleware');

const router = express.Router();

// Every route in this file requires a valid token.
// Applied once here instead of repeating it on each route.
router.use(auth);

// Authorization check (not the same as login!):
// authentication = "who are you", authorization = "are you allowed to do this".
// Lets the request continue only if the logged-in user wrote the post.
// Done on the SERVER because hiding buttons in the frontend can be bypassed
// by sending the request manually.
async function ownsPost(req, res, next) {
  try {
    const found = await pool.query('SELECT user_id FROM posts WHERE id = $1', [req.params.id]);
    if (found.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    // 403 = "I know who you are, but you may not do this".
    if (found.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your post' });
    }
    next();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

// Home page: list of all posts, newest first. Every logged-in user can read all posts.
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM posts ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// "A post" page: loads one post by the id in the URL.
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM posts WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// "Add post" page: creates a post. The date is set by the database (DEFAULT NOW()).
router.post('/', async (req, res) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ error: 'Body required' });

    // The author comes from the verified token (req.user.id), NOT from the request body.
    // Otherwise a user could create posts in someone else's name.
    const result = await pool.query(
      'INSERT INTO posts (body, user_id) VALUES ($1, $2) RETURNING *',
      [body, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update button: only the owner passes ownsPost.
router.put('/:id', ownsPost, async (req, res) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ error: 'Body required' });

    const result = await pool.query(
      'UPDATE posts SET body = $1 WHERE id = $2 RETURNING *',
      [body, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// "Delete all" button. Must be declared before '/:id', otherwise Express
// could treat the empty path as an id.
// NOTE: this deletes EVERY user's posts (as the homework says). To delete only
// the current user's posts, use: DELETE FROM posts WHERE user_id = $1, [req.user.id]
router.delete('/', async (req, res) => {
  try {
    await pool.query('DELETE FROM posts');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete button on "A post" page: only the owner passes ownsPost.
router.delete('/:id', ownsPost, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM posts WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;