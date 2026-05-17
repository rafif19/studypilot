const express = require('express');
const router = express.Router();
const { getUpcomingEvents, getRecentEmailContext, sendEmail } = require('../google');
const { getRelationship } = require('../contacts');
const { generateDraft } = require('../ai');
const { classifyEvent } = require('../scheduler');

function requireAuth(req, res, next) {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

router.get('/events', requireAuth, async (req, res) => {
  try {
    const events = await getUpcomingEvents(req.session.tokens, 168); // next 7 days
    const normalized = events.map(event => ({
      id: event.id,
      title: event.summary || 'No title',
      start: event.start?.dateTime || event.start?.date || null,
      end: event.end?.dateTime || event.end?.date || null,
      attendees: (event.attendees || [])
        .filter(a => !a.self)
        .map(a => ({ email: a.email, name: a.displayName || a.email })),
      location: event.location || '',
      description: event.description || '',
    }));
    res.json(normalized);
  } catch (err) {
    console.error('[calendar] Error fetching events:', err.message);
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

router.post('/generate', requireAuth, async (req, res) => {
  const { eventId } = req.body;
  if (!eventId) return res.status(400).json({ error: 'eventId is required' });

  try {
    const events = await getUpcomingEvents(req.session.tokens, 168);
    const event = events.find(item => item.id === eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const eventType = classifyEvent(event.summary || '');
    if (!eventType) return res.status(400).json({ error: 'This event is not eligible for a generated draft' });

    const attendees = (event.attendees || []).filter(a => !a.self);
    const drafts = [];

    if (attendees.length > 0) {
      // If there are attendees, generate a draft for each
      for (const attendee of attendees) {
        const email = attendee.email;
        const name = attendee.displayName || email.split('@')[0];
        const relationship = getRelationship(email);
        const recentContext = await getRecentEmailContext(req.session.tokens, email);
        const { subject, body } = await generateDraft({
          contactName: name,
          contactEmail: email,
          eventType,
          relationship,
          recentContext,
        });

        drafts.push({
          to: email,
          contactName: name,
          subject,
          body,
          eventId: event.id,
          eventTitle: event.summary || 'No title',
        });
      }
    } else {
      // No attendees: generate a generic draft based on event title/description
      const placeholderEmail = 'recipient@example.com';
      const { subject, body } = await generateDraft({
        contactName: 'Recipient',
        contactEmail: placeholderEmail,
        eventType,
        relationship: 'general',
        recentContext: `Event: ${event.summary || 'No title'}. Description: ${event.description || 'No description provided.'}`,
      });

      drafts.push({
        to: placeholderEmail,
        contactName: 'Recipient',
        subject,
        body,
        eventId: event.id,
        eventTitle: event.summary || 'No title',
      });
    }

    res.json({
      ok: true,
      event: {
        id: event.id,
        title: event.summary || 'No title',
        start: event.start?.dateTime || event.start?.date || null,
        end: event.end?.dateTime || event.end?.date || null,
      },
      drafts,
    });
  } catch (err) {
    console.error('[calendar] Error generating draft:', err.message);
    res.status(500).json({ error: 'Failed to generate draft' });
  }
});

router.post('/send', requireAuth, async (req, res) => {
  const { to, subject, body } = req.body;
  if (!to || !subject || !body) {
    return res.status(400).json({ error: 'to, subject, and body are required' });
  }

  try {
    await sendEmail(req.session.tokens, { to, subject, body });
    res.json({ ok: true });
  } catch (err) {
    console.error('[calendar] Error sending email:', err.message);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

module.exports = router;
