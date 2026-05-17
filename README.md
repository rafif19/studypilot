# Social Wish Engine

AI-powered relationship-aware email draft engine. Scans your Google Calendar for birthdays, exams, interviews, and other important events — then uses Claude to draft personalised emails based on your relationship with the contact. You approve every draft before it sends.

---

## Quick Start

### 1. Google Cloud Setup (one-time)

1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable these APIs:
   - Google Calendar API
   - Gmail API
4. Configure OAuth consent screen:
   - Go to APIs & Services → OAuth consent screen
   - Choose `External` if you are not in a Google Workspace domain
   - Add app name, support email, and any required details
   - Add test users (your Google account) if the app is in Testing mode
   - Save and continue
5. Go to APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
   - Application type: Web application
   - Authorized redirect URI: `http://localhost:3001/auth/callback`
6. Download the client ID and secret

### 2. Anthropic API Key

Get your key at https://console.anthropic.com

> If you just want to test the app locally without connecting Google, use the new **Try demo data** button on the login page.

### 3. Backend Setup

```bash
# From the root social-wish-engine/ folder:
cp .env.example .env
# Fill in your keys in .env

npm install
node backend/server.js
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the app

Visit http://localhost:5173 and click "Connect Google Account".

---

## How to test it

1. Add a calendar event with "birthday", "exam", "interview", or "thesis" in the title
2. Add yourself + another email as attendees
3. Click **Scan now** in the app
4. Watch the draft appear in the inbox
5. Tag that contact (Tag contacts button) to see the tone change

---

## Project Structure

```
social-wish-engine/
├── .env.example          ← copy to .env, fill in keys
├── package.json
├── backend/
│   ├── server.js         ← Express entry point
│   ├── scheduler.js      ← Hourly cron + event classifier
│   ├── ai.js             ← Claude draft generator
│   ├── google.js         ← Calendar + Gmail API wrapper
│   ├── contacts.js       ← Relationship tag store
│   ├── store.js          ← Draft inbox (in-memory)
│   └── routes/
│       ├── auth.js       ← OAuth login/callback
│       └── drafts.js     ← Draft CRUD + send
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx           ← Auth gate + router
        ├── api.js            ← All fetch() calls
        ├── DraftInbox.jsx    ← Main inbox screen
        ├── DraftCard.jsx     ← Individual draft card
        └── ContactTagger.jsx ← Tag contacts form
```

---

## Relationship Types

| Tag         | Tone Claude uses                          |
|-------------|-------------------------------------------|
| professor   | Formal, respectful, "Dear Professor..."   |
| teammate    | Warm, references shared work if context   |
| friend      | Casual, fun, short                        |
| acquaintance| Polite but brief                          |

---

## Event Triggers

| Keywords in event title               | Draft type       |
|---------------------------------------|------------------|
| birthday, bday                        | Birthday wish    |
| exam, thesis, defense, viva, finals   | Good luck (exam) |
| interview, job interview              | Good luck (interview) |
| competition, demo day, pitch, hackathon | Good luck (event) |

Time-sensitive events (exam/interview) only trigger within 2 hours of the event start.

---

## Production Notes

- Replace the in-memory `store.js` with SQLite or Postgres
- Store OAuth tokens per user in the database (not in global memory)
- Set `cookie.secure: true` in server.js when using HTTPS
- Use a proper session store (connect-pg-simple or similar)
