const express = require('express');
const router = express.Router();
const { getDrafts, removeDraft, seedDemoDrafts } = require('../store');
const { saveTag, getAllTags } = require('../contacts');

// Seed demo drafts for local development
router.post('/seed', (req, res) => {
  const drafts = seedDemoDrafts();
  res.json({ ok: true, drafts });
});

router.get('/drafts', (req, res) => {
  res.json(getDrafts());
});

router.post('/drafts/:id/send', (req, res) => {
  const draft = removeDraft(req.params.id);
  if (!draft) return res.status(404).json({ error: 'Draft not found' });
  res.json({ ok: true });
});

router.delete('/drafts/:id', (req, res) => {
  removeDraft(req.params.id);
  res.json({ ok: true });
});

router.post('/drafts/contacts/tag', (req, res) => {
  const { email, type } = req.body;
  if (!email || !type) return res.status(400).json({ error: 'email and type are required' });
  try {
    saveTag(email, type);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/drafts/contacts/tags', (req, res) => {
  res.json(getAllTags());
});

router.get('/calendar/events', (req, res) => {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const events = [
    {
      id: 'demo-birthday',
      title: 'Maya birthday',
      start: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 10, 0).toISOString(),
      end: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 11, 0).toISOString(),
      attendees: [{ email: 'maya.chen@example.com', name: 'Maya Chen' }],
      location: 'Cafe Downtown',
      description: 'Celebrate Maya’s birthday with a quick coffee chat.',
    },
    {
      id: 'demo-meeting',
      title: 'Project sync with Jordan',
      start: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0).toISOString(),
      end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0).toISOString(),
      attendees: [{ email: 'jordan.patel@example.com', name: 'Jordan Patel' }],
      location: 'Zoom',
      description: 'Weekly team sync for the new feature rollout.',
    },
    {
      id: 'demo-event',
      title: 'Hackathon pitch',
      start: nextWeek.toISOString(),
      end: new Date(nextWeek.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      attendees: [{ email: 'alex.rivera@example.com', name: 'Alex Rivera' }],
      location: 'City Hall',
      description: 'Pitch event for the week-long hackathon.',
    },
  ];

  res.json(events);
});

router.post('/calendar/generate', (req, res) => {
  const { eventId } = req.body;
  if (!eventId) return res.status(400).json({ error: 'eventId is required' });

  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const events = [
    {
      id: 'demo-birthday',
      title: 'Maya birthday',
      start: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 10, 0).toISOString(),
      end: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 11, 0).toISOString(),
      attendees: [{ email: 'maya.chen@example.com', name: 'Maya Chen' }],
      location: 'Cafe Downtown',
      description: 'Celebrate Maya’s birthday with a quick coffee chat.',
    },
    {
      id: 'demo-meeting',
      title: 'Project sync with Jordan',
      start: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0).toISOString(),
      end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0).toISOString(),
      attendees: [{ email: 'jordan.patel@example.com', name: 'Jordan Patel' }],
      location: 'Zoom',
      description: 'Weekly team sync for the new feature rollout.',
    },
    {
      id: 'demo-event',
      title: 'Hackathon pitch',
      start: nextWeek.toISOString(),
      end: new Date(nextWeek.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      attendees: [{ email: 'alex.rivera@example.com', name: 'Alex Rivera' }],
      location: 'City Hall',
      description: 'Pitch event for the week-long hackathon.',
    },
  ];

  const event = events.find(item => item.id === eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const attendees = event.attendees || [];
  const drafts = [];

  if (attendees.length > 0) {
    // If there are attendees, generate a draft for each
    attendees.forEach(attendee => {
      drafts.push({
        to: attendee.email,
        contactName: attendee.name,
        subject: `Hello ${attendee.name}, regarding ${event.title}`,
        body: `Hi ${attendee.name},\n\nJust checking in ahead of ${event.title}. I'm looking forward to connecting with you ${event.location ? `at ${event.location}` : ''}. Let me know if anything changes.\n\nBest,`,
        eventId: event.id,
        eventTitle: event.title,
      });
    });
  } else {
    // No attendees: generate a generic draft based on event title/description with placeholder recipient
    const placeholderEmail = 'recipient@example.com';
    drafts.push({
      to: placeholderEmail,
      contactName: 'Recipient',
      subject: `Regarding ${event.title}`,
      body: `Hi,\n\nI wanted to reach out regarding ${event.title}. ${event.description ? `Details: ${event.description}` : 'Looking forward to connecting with you.'} ${event.location ? `Location: ${event.location}.` : ''} Let me know if you have any questions.\n\nBest,`,
      eventId: event.id,
      eventTitle: event.title,
    });
  }

  res.json({ ok: true, event: { id: event.id, title: event.title, start: event.start, end: event.end }, drafts });
});

router.post('/calendar/send', (req, res) => {
  const { to, subject, body } = req.body;
  if (!to || !subject || !body) {
    return res.status(400).json({ error: 'to, subject, and body are required' });
  }

  // Demo mode does not actually send email.
  res.json({ ok: true });
});

module.exports = router;
