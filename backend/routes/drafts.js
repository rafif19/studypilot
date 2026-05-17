const express = require('express');
const router = express.Router();
const { getDrafts, removeDraft } = require('../store');
const { sendEmail } = require('../google');
const { saveTag, getAllTags } = require('../contacts');
const { runScheduler } = require('../scheduler');

function requireAuth(req, res, next) {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// Get all pending drafts
router.get('/', requireAuth, (req, res) => {
  res.json(getDrafts());
});

// Approve and send a draft
router.post('/:id/send', requireAuth, async (req, res) => {
  const draft = removeDraft(req.params.id);
  if (!draft) return res.status(404).json({ error: 'Draft not found' });

  try {
    await sendEmail(req.session.tokens, {
      to: draft.to,
      subject: draft.subject,
      body: draft.body,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Send error:', err.message);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Dismiss a draft without sending
router.delete('/:id', requireAuth, (req, res) => {
  removeDraft(req.params.id);
  res.json({ ok: true });
});

// Manually trigger the scheduler scan (great for demos)
router.post('/trigger', requireAuth, async (req, res) => {
  await runScheduler(req.session.tokens);
  res.json({ ok: true, drafts: getDrafts().length });
});

// Save a contact relationship tag
router.post('/contacts/tag', requireAuth, (req, res) => {
  const { email, type } = req.body;
  if (!email || !type) return res.status(400).json({ error: 'email and type are required' });
  try {
    saveTag(email, type);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all saved tags (for the UI)
router.get('/contacts/tags', requireAuth, (req, res) => {
  res.json(getAllTags());
});

module.exports = router;
