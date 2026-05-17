require('dotenv').config();
const { google } = require('googleapis');

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:3001/auth/callback'
  );
}

function buildOAuthUrl() {
  const client = createOAuthClient();
  return client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    prompt: 'consent',
  });
}

async function exchangeCode(code) {
  const client = createOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

function getAuthenticatedClient(tokens) {
  const client = createOAuthClient();
  client.setCredentials(tokens);
  return client;
}

async function getUpcomingEvents(tokens, hoursAhead = 25) {
  const auth = getAuthenticatedClient(tokens);
  const calendar = google.calendar({ version: 'v3', auth });
  const now = new Date();
  const future = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

  const res = await calendar.events.list({
    calendarId: 'primary',
    timeMin: now.toISOString(),
    timeMax: future.toISOString(),
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 50,
  });
  return res.data.items || [];
}

async function getRecentEmailContext(tokens, contactEmail, limit = 3) {
  const auth = getAuthenticatedClient(tokens);
  const gmail = google.gmail({ version: 'v1', auth });

  try {
    const res = await gmail.users.messages.list({
      userId: 'me',
      q: `from:${contactEmail} OR to:${contactEmail}`,
      maxResults: limit,
    });
    const messages = res.data.messages || [];
    const snippets = [];
    for (const msg of messages) {
      const full = await gmail.users.messages.get({
        userId: 'me',
        id: msg.id,
        format: 'metadata',
        metadataHeaders: ['Subject'],
      });
      const subject = full.data.payload.headers.find(h => h.name === 'Subject')?.value || '';
      if (subject) snippets.push(subject);
    }
    return snippets.join('; ');
  } catch {
    return '';
  }
}

async function sendEmail(tokens, { to, subject, body }) {
  const auth = getAuthenticatedClient(tokens);
  const gmail = google.gmail({ version: 'v1', auth });

  const message = [`To: ${to}`, `Subject: ${subject}`, '', body].join('\n');
  const encoded = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encoded },
  });
}

module.exports = { buildOAuthUrl, exchangeCode, getUpcomingEvents, getRecentEmailContext, sendEmail };
