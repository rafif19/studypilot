import { useState } from 'react';
import { tagContact } from './api';

const TYPES = ['professor', 'teammate', 'friend', 'acquaintance'];

export default function ContactTagger({ demoMode = false, onDone }) {
  const [email, setEmail] = useState('');
  const [type, setType] = useState('friend');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!email.trim()) return;
    setLoading(true);
    await tagContact(email.trim(), type, demoMode);
    setLoading(false);
    setSaved(true);
    setEmail('');
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{
      background: '#f7f7f7',
      border: '0.5px solid #e0e0e0',
      borderRadius: 10,
      padding: '1rem',
      marginBottom: '1rem',
    }}>
      <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 10, color: '#333' }}>
        Tag a contact's relationship type
      </p>
      <p style={{ fontSize: 12, color: '#888', marginBottom: 12, lineHeight: 1.5 }}>
        This tells the AI how to write emails to them — formal for professors, casual for friends.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="email"
          placeholder="contact@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          style={{
            flex: 1, minWidth: 200,
            padding: '7px 10px', borderRadius: 7,
            border: '0.5px solid #ddd', fontSize: 13,
            background: '#fff',
          }}
        />
        <select
          value={type}
          onChange={e => setType(e.target.value)}
          style={{
            padding: '7px 10px', borderRadius: 7,
            border: '0.5px solid #ddd', fontSize: 13,
            background: '#fff',
          }}
        >
          {TYPES.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button
          onClick={handleSave}
          disabled={loading || !email.trim()}
          style={{
            background: saved ? '#1D9E75' : '#1a73e8',
            color: '#fff', border: 'none',
            borderRadius: 7, padding: '7px 14px', fontSize: 13,
            transition: 'background 0.2s',
          }}
        >
          {saved ? 'Saved!' : loading ? '…' : 'Save tag'}
        </button>
        <button
          onClick={onDone}
          style={{
            background: 'none', border: '0.5px solid #ddd',
            borderRadius: 7, padding: '7px 12px',
            fontSize: 13, color: '#666',
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
