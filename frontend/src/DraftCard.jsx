const EVENT_LABEL = {
  BIRTHDAY:  'Birthday',
  EXAM:      'Exam / thesis',
  INTERVIEW: 'Job interview',
  EVENT:     'Important event',
};

const EVENT_BG = {
  BIRTHDAY:  '#EEEDFE',
  EXAM:      '#E1F5EE',
  INTERVIEW: '#FAEEDA',
  EVENT:     '#E6F1FB',
};

const EVENT_COLOR = {
  BIRTHDAY:  '#3C3489',
  EXAM:      '#085041',
  INTERVIEW: '#633806',
  EVENT:     '#0C447C',
};

const REL_BG = {
  professor:    '#E6F1FB',
  teammate:     '#E1F5EE',
  friend:       '#FAEEDA',
  acquaintance: '#F1EFE8',
};

const REL_TEXT = {
  professor:    '#0C447C',
  teammate:     '#085041',
  friend:       '#633806',
  acquaintance: '#444441',
};

function Initials({ name }) {
  const parts = name.trim().split(' ');
  const initials = parts.map(p => p[0] || '').join('').slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: 38, height: 38, borderRadius: '50%',
      background: '#EEEDFE', color: '#3C3489',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 500, fontSize: 13, flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

function formatEventDate(eventDate) {
  if (!eventDate) return '';
  const date = new Date(eventDate);
  if (Number.isNaN(date.getTime())) return eventDate;

  const hasTime = eventDate.includes('T');
  return hasTime
    ? date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function DraftCard({ draft, onSend, onDismiss, sending }) {
  return (
    <div style={{
      background: '#fff',
      border: '0.5px solid #e5e5e5',
      borderRadius: 12,
      padding: '1rem 1.25rem',
      marginBottom: 12,
      opacity: sending ? 0.6 : 1,
      transition: 'opacity 0.2s',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Initials name={draft.contactName} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{draft.contactName}</div>
            <div style={{ fontSize: 11, color: '#999', marginTop: 1 }}>{draft.to}</div>
            {draft.eventDate ? (
              <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                {formatEventDate(draft.eventDate)}
              </div>
            ) : null}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span style={{
            fontSize: 11, padding: '2px 8px', borderRadius: 6,
            background: EVENT_BG[draft.eventType] || '#f0f0f0',
            color: EVENT_COLOR[draft.eventType] || '#555',
            fontWeight: 500,
          }}>
            {EVENT_LABEL[draft.eventType] || draft.eventType}
          </span>
          <span style={{
            fontSize: 11, padding: '2px 8px', borderRadius: 6,
            background: REL_BG[draft.relationship] || '#f5f5f5',
            color: REL_TEXT[draft.relationship] || '#555',
          }}>
            {draft.relationship}
          </span>
        </div>
      </div>

      {/* Email preview */}
      <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a', marginBottom: 4 }}>
        {draft.subject}
      </div>
      <div style={{
        fontSize: 13, color: '#555', lineHeight: 1.65,
        whiteSpace: 'pre-wrap', marginBottom: 14,
        borderLeft: '2px solid #eee', paddingLeft: 10,
      }}>
        {draft.body}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => onSend(draft.id)}
          disabled={sending}
          style={{
            background: '#1a73e8', color: '#fff',
            border: 'none', borderRadius: 8,
            padding: '7px 18px', fontSize: 13, fontWeight: 500,
          }}>
          {sending ? 'Sending…' : 'Send'}
        </button>
        <button
          onClick={() => onDismiss(draft.id)}
          disabled={sending}
          style={{
            background: 'none', border: '0.5px solid #ddd',
            borderRadius: 8, padding: '7px 14px', fontSize: 13, color: '#555',
          }}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
