const { getUpcomingEvents, getRecentEmailContext } = require('./google');
const { getRelationship } = require('./contacts');
const { generateDraft } = require('./ai');
const { addDraft, getDrafts } = require('./store');

const TRIGGER_KEYWORDS = {
  BIRTHDAY:  ['birthday', 'bday'],
  EXAM:      ['exam', 'thesis', 'defense', 'viva', 'finals', 'test'],
  INTERVIEW: ['interview', 'job interview'],
  EVENT:     ['competition', 'presentation', 'demo day', 'pitch', 'hackathon'],
};

function classifyEvent(eventTitle = '') {
  const lower = eventTitle.toLowerCase();
  for (const [type, keywords] of Object.entries(TRIGGER_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return type;
  }
  return null;
}

function isDuplicateDraft(contactEmail, eventType) {
  return getDrafts().some(d => d.to === contactEmail && d.eventType === eventType);
}

async function runScheduler(tokens) {
  if (!tokens) return;

  console.log('[scheduler] Running scan...');

  try {
    const events = await getUpcomingEvents(tokens);

    for (const event of events) {
      const eventType = classifyEvent(event.summary);
      if (!eventType) continue;

      // For time-sensitive events (not birthdays), only trigger within 2 hours
      if (eventType !== 'BIRTHDAY') {
        const eventStart = new Date(event.start?.dateTime || event.start?.date);
        const hoursUntil = (eventStart - new Date()) / 3600000;
        if (hoursUntil > 2 || hoursUntil < 0) continue;
      }

      const attendees = event.attendees || [];
      for (const attendee of attendees) {
        if (attendee.self) continue;

        const email = attendee.email;
        const name = attendee.displayName || email.split('@')[0];

        if (isDuplicateDraft(email, eventType)) {
          console.log(`[scheduler] Skipping duplicate for ${name}`);
          continue;
        }

        const relationship = getRelationship(email);
        const recentContext = await getRecentEmailContext(tokens, email);

        const { subject, body } = await generateDraft({
          contactName: name,
          contactEmail: email,
          eventType,
          relationship,
          recentContext,
          eventTitle: event.summary || 'No title',
          eventDescription: event.description || '',
        });

        const eventDate = event.start?.dateTime || event.start?.date;
        addDraft({
          to: email,
          contactName: name,
          subject,
          body,
          eventType,
          relationship,
          eventDate,
        });
        console.log(`[scheduler] Draft created: ${name} (${relationship}) — ${eventType} @ ${eventDate}`);
      }
    }
  } catch (err) {
    console.error('[scheduler] Error:', err.message);
  }
}

module.exports = { runScheduler, classifyEvent };
