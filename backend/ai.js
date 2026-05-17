require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const TONE_GUIDE = {
  professor:    'Formal, respectful, and professional. Use "Dear Professor [Name]". No slang or casual language.',
  teammate:     'Warm and collegial. You can reference shared work or a running project if the context hints at one.',
  friend:       'Casual, fun, and personal. Keep it short and genuine.',
  acquaintance: 'Polite and warm, but brief. Keep it professional yet human.',
};

const EVENT_GUIDE = {
  BIRTHDAY:  'Write a warm birthday greeting.',
  EXAM:      'Write a sincere "Good luck" message for their upcoming exam or thesis defense.',
  INTERVIEW: 'Write an encouraging "Good luck" message for their job interview.',
  EVENT:     'Write a supportive message for their upcoming important event.',
};

async function generateDraft({ contactName, contactEmail, eventType, relationship, recentContext, eventTitle, eventDescription }) {
  const prompt = `You are writing a short personal email on behalf of the user.

Contact name: ${contactName}
Contact email: ${contactEmail}
Relationship type: ${relationship}
Tone guidance: ${TONE_GUIDE[relationship] || TONE_GUIDE.acquaintance}
Occasion: ${EVENT_GUIDE[eventType] || EVENT_GUIDE.EVENT}
Event title: ${eventTitle || 'No title provided.'}
Event details: ${eventDescription || 'No description provided.'}
Recent email context (subtly incorporate if natural, ignore if not relevant): "${recentContext || 'none'}"

Write a genuine, concise email. Max 60 words for the body. Never sound generic or templated.

Respond in this exact format with no extra text:
Subject: <subject line here>
Body: <email body here>`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].text;
  const subjectMatch = text.match(/^Subject:\s*(.+)$/m);
  const bodyMatch = text.match(/^Body:\s*([\s\S]+)$/m);

  return {
    subject: subjectMatch ? subjectMatch[1].trim() : `Thinking of you — ${contactName}`,
    body: bodyMatch ? bodyMatch[1].trim() : text.trim(),
  };
}

module.exports = { generateDraft };
