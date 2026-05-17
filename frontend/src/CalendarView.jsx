import { useEffect, useMemo, useState } from 'react';
import { getCalendarEvents, generateDraftForEvent, sendDraftEmail } from './api';

function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: 42 }, (_, index) => {
    const day = index - firstDay + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });
}

function formatDayTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function CalendarView({ demoMode = false }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [generatedDrafts, setGeneratedDrafts] = useState([]);
  const [editedDrafts, setEditedDrafts] = useState([]);
  const [draftEditMode, setDraftEditMode] = useState({});
  const [sendStatuses, setSendStatuses] = useState({});
  const [message, setMessage] = useState('');
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await getCalendarEvents(demoMode);
      setEvents(Array.isArray(data) ? data : []);
      setLoading(false);
    };
    load();
  }, [demoMode]);

  const eventMap = useMemo(() => {
    const map = {};
    events.forEach(event => {
      const dateValue = new Date(event.start);
      if (Number.isNaN(dateValue.getTime())) return;
      const key = `${dateValue.getFullYear()}-${dateValue.getMonth()}-${dateValue.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(event);
    });
    Object.values(map).forEach(dayEvents => {
      dayEvents.sort((a, b) => new Date(a.start) - new Date(b.start));
    });
    return map;
  }, [events]);

  useEffect(() => {
    if (!selectedDay) {
      setSelectedEvents([]);
      setSelectedEvent(null);
      setGeneratedDrafts([]);
      setMessage('');
      return;
    }

    const key = `${selectedDay.getFullYear()}-${selectedDay.getMonth()}-${selectedDay.getDate()}`;
    setSelectedEvents(eventMap[key] || []);
    setSelectedEvent(null);
    setGeneratedDrafts([]);
    setMessage('');
  }, [selectedDay, eventMap]);

  const monthLabel = currentMonth.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const cells = getMonthGrid(currentMonth.getFullYear(), currentMonth.getMonth());

  const goToToday = () => {
    const next = new Date(today.getFullYear(), today.getMonth(), 1);
    setCurrentMonth(next);
    setSelectedDay(today);
  };

  const handleSelectDay = (date) => {
    setSelectedDay(date);
  };

  const handleGenerateDraft = async (event) => {
    setSelectedEvent(event);
    setGeneratedDrafts([]);
    setEditedDrafts([]);
    setDraftEditMode({});
    setSendStatuses({});
    setMessage('');
    setGenerating(true);

    try {
      const result = await generateDraftForEvent(event.id, demoMode);
      if (!result.ok) {
        setMessage(result.error || 'Failed to generate a draft.');
      } else {
        const drafts = result.drafts || [];
        setGeneratedDrafts(drafts);
        setEditedDrafts(drafts.map(draft => ({ ...draft })));
        setMessage(drafts.length > 0 ? 'Draft generated successfully.' : 'No draft was generated.');
      }
    } catch (err) {
      setMessage('Unable to generate a draft. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDraftEditToggle = (index) => {
    setDraftEditMode(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleDraftFieldChange = (index, field, value) => {
    setEditedDrafts(prev => prev.map((draft, idx) => idx === index ? { ...draft, [field]: value } : draft));
  };

  const handleSendDraft = async (index) => {
    const draft = editedDrafts[index];
    if (!draft) return;
    if (!draft.to || !draft.to.trim()) {
      setMessage('Please enter a recipient email before sending.');
      return;
    }

    setSending(true);
    setMessage('');
    setSendStatuses(prev => ({ ...prev, [index]: 'sending' }));

    try {
      const result = await sendDraftEmail(draft, demoMode);
      if (!result.ok) {
        setSendStatuses(prev => ({ ...prev, [index]: 'error' }));
        setMessage(result.error || `Failed to send email to ${draft.to}.`);
      } else {
        setSendStatuses(prev => ({ ...prev, [index]: 'sent' }));
        setMessage(`Email sent to ${draft.to}.`);
      }
    } catch (err) {
      setSendStatuses(prev => ({ ...prev, [index]: 'error' }));
      setMessage(`Unable to send email to ${draft.to}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em' }}>{monthLabel}</div>
          <div style={{ marginTop: 6, color: '#5f6368', fontSize: 14 }}>Tap a day with events to generate an AI email draft.</div>
          {demoMode && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#1a73e8' }}>Demo calendar data active</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
            style={{
              border: '1px solid #dadce0', borderRadius: 8,
              background: '#fff', color: '#3c4043', padding: '10px 14px', fontSize: 13,
              minWidth: 90,
            }}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={goToToday}
            style={{
              border: '1px solid #dadce0', borderRadius: 8,
              background: '#fff', color: '#3c4043', padding: '10px 14px', fontSize: 13,
              minWidth: 90,
            }}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
            style={{
              border: '1px solid #dadce0', borderRadius: 8,
              background: '#fff', color: '#3c4043', padding: '10px 14px', fontSize: 13,
              minWidth: 90,
            }}
          >
            Next
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ color: '#80868b', padding: '3rem 0', textAlign: 'center' }}>Loading calendar…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2.3fr 1fr', gap: 18 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 2px rgba(60,64,67,.08)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, padding: '10px 4px 8px', background: '#f1f3f4', borderRadius: 12, marginBottom: 10 }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#5f6368', letterSpacing: '0.02em' }}>{day}</div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
              {cells.map((day, index) => {
                const cellDate = day ? new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day) : null;
                const key = cellDate ? `${cellDate.getFullYear()}-${cellDate.getMonth()}-${cellDate.getDate()}` : `empty-${index}`;
                const dayEvents = cellDate ? eventMap[key] || [] : [];
                const isToday = cellDate && cellDate.toDateString() === today.toDateString();
                const isSelected = selectedDay && cellDate && selectedDay.toDateString() === cellDate.toDateString();

                return (
                  <div
                    key={key}
                    onClick={() => cellDate && handleSelectDay(cellDate)}
                    style={{
                      minHeight: 118,
                      borderRadius: 14,
                      border: isSelected ? '2px solid #1a73e8' : '1px solid #e8eaed',
                      padding: 10,
                      background: isToday ? '#e8f0fe' : '#fff',
                      cursor: cellDate ? 'pointer' : 'default',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'box-shadow .16s ease, transform .16s ease',
                      boxShadow: isSelected ? '0 2px 8px rgba(26,115,232,0.12)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: cellDate ? '#202124' : '#bdc1c6' }}>{day || ''}</span>
                      {dayEvents.length > 0 && (
                        <span style={{ fontSize: 11, color: '#5f6368', background: '#f1f3f4', borderRadius: 999, padding: '2px 6px' }}>{dayEvents.length}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {dayEvents.slice(0, 3).map(event => (
                        <div key={event.id} style={{
                          background: '#d2e3fc',
                          borderRadius: 10,
                          padding: '5px 7px',
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#202124',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          flex: '1 1 100%',
                        }}>
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div style={{ fontSize: 11, color: '#5f6368' }}>+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 2px rgba(60,64,67,.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Day details</div>
                <div style={{ marginTop: 6, color: '#5f6368', fontSize: 13 }}>
                  {selectedDay ? selectedDay.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Choose a day with events to generate a draft.'}
                </div>
              </div>
            </div>

            {selectedEvents.length > 0 ? selectedEvents.map(event => (
              <div key={event.id} style={{
                padding: 14,
                borderRadius: 14,
                border: '1px solid #e8eaed',
                marginBottom: 14,
                background: '#fff',
              }}>
                <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 15, color: '#202124' }}>{event.title}</div>
                <div style={{ display: 'grid', gap: 6, fontSize: 13, color: '#5f6368' }}>
                  <div>{event.start && formatDayTime(event.start)}{event.end ? ` — ${formatDayTime(event.end)}` : ''}</div>
                  {event.location ? <div>Location: {event.location}</div> : null}
                  {event.attendees?.length > 0 ? <div>Attendees: {event.attendees.map(a => a.name).join(', ')}</div> : null}
                </div>
                <button
                  onClick={() => handleGenerateDraft(event)}
                  disabled={generating}
                  style={{
                    marginTop: 14,
                    borderRadius: 10,
                    border: 'none',
                    background: '#1a73e8',
                    color: '#fff',
                    padding: '10px 14px',
                    fontSize: 13,
                    cursor: generating ? 'default' : 'pointer',
                  }}
                >
                  {generating ? 'Generating draft…' : 'Generate draft email'}
                </button>
              </div>
            )) : selectedDay ? (
              <div style={{ color: '#5f6368', marginTop: 12 }}>No events on this day. Select another day with a dot.</div>
            ) : (
              <div style={{ color: '#5f6368', marginTop: 12 }}>Tap a day to see event details and generate a draft.</div>
            )}

            {message && <div style={{ color: generating ? '#5f6368' : '#1a73e8', marginTop: 12 }}>{message}</div>}

            {generatedDrafts.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>Generated draft{generatedDrafts.length > 1 ? 's' : ''}</div>
                {generatedDrafts.map((draft, index) => {
                  const edited = editedDrafts[index] || draft;
                  const isEditing = draftEditMode[index];
                  const sendStatus = sendStatuses[index];
                  return (
                    <div key={`${draft.to}-${index}`} style={{
                      padding: 14,
                      borderRadius: 14,
                      border: '1px solid #e8eaed',
                      marginBottom: 12,
                      background: '#f8fbff',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: 13, color: '#5f6368', marginBottom: 4 }}>To: {edited.to || <span style={{ fontStyle: 'italic', color: '#bbb' }}>Add recipient email to send</span>}</div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{edited.subject}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDraftEditToggle(index)}
                          style={{
                            borderRadius: 10,
                            border: '1px solid #1a73e8',
                            background: isEditing ? '#fff' : '#1a73e8',
                            color: isEditing ? '#1a73e8' : '#fff',
                            padding: '8px 12px',
                            fontSize: 13,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isEditing ? 'Close edit' : 'Edit draft'}
                        </button>
                      </div>

                      {isEditing ? (
                        <div style={{ display: 'grid', gap: 10 }}>
                          <label style={{ fontSize: 13, color: '#5f6368' }}>
                            Recipient Email
                            <input
                              type="email"
                              value={edited.to}
                              onChange={(e) => handleDraftFieldChange(index, 'to', e.target.value)}
                              placeholder="recipient@example.com"
                              style={{
                                width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 10,
                                border: '1px solid #dadce0', fontSize: 14,
                              }}
                            />
                          </label>
                          <label style={{ fontSize: 13, color: '#5f6368' }}>
                            Subject
                            <input
                              value={edited.subject}
                              onChange={(e) => handleDraftFieldChange(index, 'subject', e.target.value)}
                              style={{
                                width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 10,
                                border: '1px solid #dadce0', fontSize: 14,
                              }}
                            />
                          </label>
                          <label style={{ fontSize: 13, color: '#5f6368' }}>
                            Message
                            <textarea
                              value={edited.body}
                              onChange={(e) => handleDraftFieldChange(index, 'body', e.target.value)}
                              rows={7}
                              style={{
                                width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 10,
                                border: '1px solid #dadce0', fontSize: 14, minHeight: 160,
                              }}
                            />
                          </label>
                        </div>
                      ) : (
                        <div style={{ fontSize: 14, color: '#202124', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{edited.body}</div>
                      )}

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 12 }}>
                        <button
                          type="button"
                          onClick={() => handleSendDraft(index)}
                          disabled={sending || sendStatus === 'sent'}
                          style={{
                            borderRadius: 10,
                            border: 'none',
                            background: sendStatus === 'sent' ? '#34a853' : '#1a73e8',
                            color: '#fff',
                            padding: '10px 14px',
                            fontSize: 13,
                            cursor: sending || sendStatus === 'sent' ? 'default' : 'pointer',
                          }}
                        >
                          {sendStatus === 'sending'
                            ? 'Sending…'
                            : sendStatus === 'sent'
                              ? 'Sent'
                              : 'Send email'}
                        </button>
                        {sendStatus === 'error' && (
                          <div style={{ color: '#d93025', fontSize: 13 }}>Send failed. Try again.</div>
                        )}
                        {sendStatus === 'sent' && (
                          <div style={{ color: '#188038', fontSize: 13 }}>Email delivered.</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
