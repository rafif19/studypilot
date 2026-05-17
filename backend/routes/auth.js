const express = require('express');
const router = express.Router();
const { buildOAuthUrl, exchangeCode } = require('../google');

// Step 1: Redirect user to Google consent screen
router.get('/google', (req, res) => {
  res.redirect(buildOAuthUrl());
});

// Step 2: Google redirects back here with ?code=...
router.get('/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send('Missing code');

  try {
    const tokens = await exchangeCode(code);
    req.session.tokens = tokens;
    res.redirect(process.env.FRONTEND_URL + '/?connected=true');
  } catch (err) {
    console.error('OAuth error:', err.message);
    res.status(500).send('Authentication failed. Please try again.');
  }
});

// Frontend polls this to check login state
router.get('/status', (req, res) => {
  res.json({ connected: !!req.session.tokens });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

module.exports = router;
