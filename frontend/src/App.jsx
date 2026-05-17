import { useState, useEffect } from 'react';
import { getAuthStatus } from './api';
import CalendarView from './CalendarView';

function LoginPage({ onDemo }) {
  return (
    <div style={{
      maxWidth: 460, margin: '8rem auto',
      textAlign: 'center', padding: '0 1.5rem',
    }}>
      <div style={{ fontSize: 44, marginBottom: 18 }}>📅</div>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 12 }}>Social Wish Engine</h1>
      <p style={{
        color: '#4b4f57', fontSize: 15, marginBottom: 28,
        lineHeight: 1.75, maxWidth: 360, margin: '0 auto 28px',
      }}>
        Connect your Google account to view calendar events and generate an AI email draft for a selected day.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <a
          href="/auth/google"
          style={{
            display: 'inline-block',
            background: '#1a73e8', color: '#fff',
            padding: '12px 28px', borderRadius: 10,
            textDecoration: 'none', fontSize: 15, fontWeight: 600,
            minWidth: 240,
          }}
        >
          Connect Google Account
        </a>
        <button
          onClick={onDemo}
          style={{
            borderRadius: 10,
            border: '1px solid #dadce0',
            background: '#fff',
            color: '#202124',
            padding: '12px 28px',
            fontSize: 15,
            fontWeight: 600,
            minWidth: 240,
            cursor: 'pointer',
          }}
        >
          Use demo calendar data
        </button>
      </div>
      <p style={{ fontSize: 12, color: '#8a8f98', marginTop: 18, lineHeight: 1.6 }}>
        Demo mode shows a sample calendar without Google. If you connect, the app will use your real events.
      </p>
    </div>
  );
}

export default function App() {
  const [connected, setConnected] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    getAuthStatus().then(d => setConnected(d.connected)).catch(() => setConnected(false));
  }, []);

  if (connected === null && !demoMode) {
    return (
      <div style={{ textAlign: 'center', paddingTop: '10rem', color: '#bbb', fontSize: 14 }}>
        Loading…
      </div>
    );
  }

  if (!connected && !demoMode) {
    return <LoginPage onDemo={() => setDemoMode(true)} />;
  }

  return <CalendarView demoMode={demoMode} />;
}
