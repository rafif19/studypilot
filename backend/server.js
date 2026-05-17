require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const cron = require('node-cron');
const { runScheduler } = require('./scheduler');

const requiredEnv = ['SESSION_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'ANTHROPIC_API_KEY', 'FRONTEND_URL'];
for (const name of requiredEnv) {
  if (!process.env[name]) {
    console.error(`Missing required environment variable: ${name}`);
    console.error('Copy .env.example to .env and add the missing values before starting the server.');
    process.exit(1);
  }
}

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,
    sameSite: 'none',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/api/drafts', require('./routes/drafts'));
app.use('/api/calendar', require('./routes/calendar'));
app.use('/api/demo', require('./routes/demo'));

// Keep track of the latest tokens for the cron job
// In production: persist tokens in a database per user
let globalTokens = null;
app.use((req, res, next) => {
  if (req.session.tokens) globalTokens = req.session.tokens;
  next();
});

// Run scheduler every hour
cron.schedule('0 * * * *', () => {
  if (globalTokens) {
    console.log('[cron] Hourly scan triggered');
    runScheduler(globalTokens);
  }
});

const PORT = process.env.PORT || 3001;

app.use((err, req, res, next) => {
  console.error('[server] Unexpected error:', err.stack || err);
  res.status(500).json({ error: 'Internal server error', details: err.message || 'Unexpected failure' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Frontend expected at ${process.env.FRONTEND_URL}`);
});
