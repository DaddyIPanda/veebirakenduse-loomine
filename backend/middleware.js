const jwt = require('jsonwebtoken');

// Guard that runs BEFORE protected route handlers.
// It either lets the request through (next) or stops it with 401.
function auth(req, res, next) {
  // The client sends: Authorization: Bearer <token>
  const header = req.headers.authorization || '';
  // slice(7) removes the "Bearer " prefix (7 characters), leaving only the token.
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'No token' });
  }

  try {
    // verify() checks the signature and the expiry time. It throws if the
    // token was modified, signed with another secret, or has expired.
    // The decoded content {id, email} is stored in req.user so later handlers
    // know WHO is making the request.
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next(); // token is valid: continue to the route handler
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = auth;