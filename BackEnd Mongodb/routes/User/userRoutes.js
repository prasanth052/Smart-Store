const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const User = require('../../models/User');
const { requireAuth, requireAdmin } = require('../../middleware/auth');

const TOKEN_TTL = '8h';

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );
}

function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/users — sign up.
// Fields are picked out by hand rather than passing req.body to create(),
// which previously let a caller set any field on the document, `role`
// included. Signups are always customers; admins are made deliberately with
// create-admin.js.
router.post('/', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email and password are all required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'That email is already registered.' });
    }

    const user = await User.create({ name, email, password, role: 'customer' });
    res.status(201).json(publicUser(user));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'That email is already registered.' });
    }
    res.status(400).json({ error: err.message });
  }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

    // Same message either way, so this cannot be used to discover which
    // addresses have accounts.
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Could not sign in', message: err.message });
  }
});

// GET /api/users/me — who the current token belongs to.
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(publicUser(user));
});

// GET /api/users — admins only. This used to be public and returned every
// user's password along with their email.
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const users = await User.find();
  res.json(users.map(publicUser));
});

module.exports = router;
