const express = require('express');
const bcrypt = require('bcryptjs');
const { getDbMode } = require('../config/db');
const { User } = require('../models');
const { memoryStore } = require('../store/memoryStore');
const { requireAuth, signToken } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    bio: user.bio || '',
    language: user.language || 'en',
    preferredTheme: user.preferredTheme || 'light',
    notificationsEnabled: user.notificationsEnabled !== false,
    achievements: user.achievements || ['first-step'],
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const passwordHash = await bcrypt.hash(String(password), 8);

    if (getDbMode() === 'mongodb') {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      const created = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash,
      });
      const token = signToken(created);
      return res.status(201).json({ user: sanitizeUser(created), token });
    }

    const exists = memoryStore.users.find((u) => u.email === normalizedEmail);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      bio: 'Discovering world folk dances on Movira.',
      language: 'en',
      preferredTheme: 'light',
      notificationsEnabled: true,
      achievements: ['first-step'],
      createdAt: new Date().toISOString(),
    };
    memoryStore.users.push(newUser);
    const token = signToken(newUser);
    return res.status(201).json({ user: sanitizeUser(newUser), token });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Valid email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user =
      getDbMode() === 'mongodb'
        ? await User.findOne({ email: normalizedEmail })
        : memoryStore.users.find((u) => u.email === normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.', details: err.message });
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  return res.json({
    message: `If an account matches ${String(email).trim().toLowerCase()}, password reset instructions have been prepared.`,
  });
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user =
      getDbMode() === 'mongodb'
        ? await User.findById(req.user.sub)
        : memoryStore.users.find((u) => u.id === req.user.sub);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Could not load profile.', details: err.message });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, bio, language, preferredTheme, notificationsEnabled } = req.body || {};
    if (name !== undefined && String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }

    if (getDbMode() === 'mongodb') {
      const updates = {};
      if (name !== undefined) updates.name = String(name).trim();
      if (bio !== undefined) updates.bio = String(bio).trim();
      if (language !== undefined) updates.language = language;
      if (preferredTheme !== undefined) updates.preferredTheme = preferredTheme;
      if (notificationsEnabled !== undefined) updates.notificationsEnabled = Boolean(notificationsEnabled);
      const updated = await User.findByIdAndUpdate(req.user.sub, updates, { new: true });
      if (!updated) return res.status(404).json({ error: 'User not found.' });
      return res.json({ user: sanitizeUser(updated) });
    }

    const user = memoryStore.users.find((u) => u.id === req.user.sub);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (name !== undefined) user.name = String(name).trim();
    if (bio !== undefined) user.bio = String(bio).trim();
    if (language !== undefined) user.language = language;
    if (preferredTheme !== undefined) user.preferredTheme = preferredTheme;
    if (notificationsEnabled !== undefined) user.notificationsEnabled = Boolean(notificationsEnabled);
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Profile update failed.', details: err.message });
  }
});

module.exports = router;
