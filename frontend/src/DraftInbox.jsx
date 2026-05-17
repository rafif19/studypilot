import { useState, useEffect } from 'react';
import { getDrafts, sendDraft, dismissDraft, triggerScheduler } from './api';
import DraftCard from './DraftCard';
import ContactTagger from './ContactTagger';
import CalendarView from './CalendarView';

export default function DraftInbox({ demoMode = false }) {
  const [view, setView] = useState('drafts');
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [showTagger, setShowTagger] = useState(false);
  const [sendingId, setSendingId] = useState(null);

  const fetchDrafts = async () => {
    const data = await getDrafts(demoMode);
    setDrafts(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDrafts();
    const interval = setInterval(fetchDrafts, 60_000);
    return () => clearInterval(interval);
  }, [demoMode]);

  const handleSend = async (id) => {
    setSendingId(id);
    await sendDraft(id, demoMode);
    setDrafts(d => d.filter(x => x.id !== id));
    setSendingId(null);
  };

  const handleDismiss = async (id) => {
    await dismissDraft(id, demoMode);
    setDrafts(d => d.filter(x => x.id !== id));
  };

  const handleScan = async () => {
    setScanning(true);
    await triggerScheduler(demoMode);
    await fetchDrafts();
    setScanning(false);
  };

  const statusText = view === 'calendar'
    ? 'View your Google Calendar events in a clean month layout.'
    : loading
      ? 'Loading your drafts…'
      : `${drafts.length} draft${drafts.length !== 1 ? 's' : ''} ready for review.`;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div style={{ flex: '1 1 320px', minWidth: 320 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 10 }}>Social Wish Engine</h1>
          <p style={{ fontSize: 15, color: '#5f6368', lineHeight: 1.7, maxWidth: 680 }}>
            Connect your Google account to scan calendar events and generate polished email drafts for each occasion. Review, edit, and send with confidence.
          </p>
          <div style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: '#f1f3f4', color: '#3c4043', fontSize: 13 }}>
            <span style={{ fontWeight: 600 }}>{view === 'calendar' ? 'Calendar mode' : 'Drafts mode'}</span>
            <span>{statusText}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => setView('drafts')}
            style={{
              fontSize: 13, padding: '10px 18px', borderRadius: 10,
              border: view === 'drafts' ? '1px solid #1a73e8' : '1px solid #dfe1e5',
              background: view === 'drafts' ? '#e8f0fe' : '#fff',
              color: view === 'drafts' ? '#1a73e8' : '#3c4043',
              minWidth: 110,
            }}
          >
            Drafts
          </button>
          <button
            onClick={() => setView('calendar')}
            style={{
              fontSize: 13, padding: '10px 18px', borderRadius: 10,
              border: view === 'calendar' ? '1px solid #1a73e8' : '1px solid #dfe1e5',
              background: view === 'calendar' ? '#e8f0fe' : '#fff',
              color: view === 'calendar' ? '#1a73e8' : '#3c4043',
              minWidth: 110,
            }}
          >
            Calendar
          </button>
          {view === 'drafts' && (
            <button
              onClick={() => setShowTagger(v => !v)}
              style={{
                fontSize: 13, padding: '10px 18px', borderRadius: 10,
                border: '1px solid #dfe1e5', background: '#fff', color: '#3c4043',
                minWidth: 120,
              }}
            >
              {showTagger ? 'Hide tags' : 'Tag contacts'}
            </button>
          )}
          {view === 'drafts' && (
            <button
              onClick={handleScan}
              disabled={scanning}
              style={{
                fontSize: 13, padding: '10px 18px', borderRadius: 10,
                border: '1px solid #1a73e8', background: '#1a73e8', color: '#fff',
                minWidth: 120,
              }}
            >
              {scanning ? 'Scanning…' : 'Scan now'}
            </button>
          )}
        </div>
      </div>

      {view === 'calendar' ? (
        <CalendarView demoMode={demoMode} />
      ) : (
        <>
          {showTagger && (
            <div style={{ marginBottom: 20, background: '#ffffff', border: '1px solid #e8eaed', borderRadius: 18, padding: 18, boxShadow: '0 1px 4px rgba(60,64,67,0.08)' }}>
              <ContactTagger demoMode={demoMode} onDone={() => setShowTagger(false)} />
            </div>
          )}

          {loading ? (
            <p style={{ color: '#606770', textAlign: 'center', padding: '3.5rem 0' }}>Loading drafts…</p>
          ) : drafts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: '#5f6368' }}>
              <div style={{ fontSize: 40, marginBottom: 12, color: '#1a73e8' }}>✓</div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Nice work — nothing waiting</p>
              <p style={{ fontSize: 14, color: '#5f6368', margin: 0, lineHeight: 1.7 }}>Your calendar is clear of new draft triggers. Use Scan now to search for upcoming events again.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {drafts.map(d => (
                <DraftCard
                  key={d.id}
                  draft={d}
                  onSend={handleSend}
                  onDismiss={handleDismiss}
                  sending={sendingId === d.id}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
