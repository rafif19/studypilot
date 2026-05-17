const BASE = '';
const opts = { credentials: 'include' };

async function fetchJson(url, fetchOpts = {}) {
  try {
    const response = await fetch(url, fetchOpts);
    const json = await response.json().catch(() => null);
    if (!response.ok) {
      const error = json?.error || `${response.status} ${response.statusText}`;
      console.error(`[API] ${fetchOpts.method || 'GET'} ${url} failed`, {
        status: response.status,
        statusText: response.statusText,
        body: json,
      });
      return { ok: false, error, status: response.status, details: json?.details || null };
    }
    return json;
  } catch (err) {
    console.error(`[API] request failed ${url}`, err);
    return { ok: false, error: err.message || 'Network request failed' };
  }
}

function route(path, demo = false) {
  return `/${demo ? 'api/demo' : 'api'}/${path}`;
}

export async function getAuthStatus() {
  const r = await fetch('/auth/status', opts);
  return r.json();
}

export async function getDrafts(demo = false) {
  const r = await fetch(route('drafts', demo), opts);
  if (!r.ok) return [];
  return r.json();
}

export async function sendDraft(id, demo = false) {
  const r = await fetch(route(`drafts/${id}/send`, demo), { method: 'POST', ...opts });
  return r.json();
}

export async function dismissDraft(id, demo = false) {
  const r = await fetch(route(`drafts/${id}`, demo), { method: 'DELETE', ...opts });
  return r.json();
}

export async function tagContact(email, type, demo = false) {
  const r = await fetch(route('drafts/contacts/tag', demo), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, type }),
    ...opts,
  });
  return r.json();
}

export async function triggerScheduler(demo = false) {
  if (demo) {
    return { ok: true, drafts: 0 };
  }
  const r = await fetch(route('drafts/trigger', demo), { method: 'POST', ...opts });
  return r.json();
}

export async function getCalendarEvents(demo = false) {
  const r = await fetch(`/${demo ? 'api/demo' : 'api'}/calendar/events`, opts);
  if (!r.ok) return [];
  return r.json();
}

export async function generateDraftForEvent(eventId, demo = false) {
  const url = demo ? `${BASE}/api/demo/calendar/generate` : `${BASE}/api/calendar/generate`;
  return fetchJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventId }),
    ...opts,
  });
}

export async function sendDraftEmail(draft, demo = false) {
  const url = demo ? `${BASE}/api/demo/calendar/send` : `${BASE}/api/calendar/send`;
  return fetchJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
    ...opts,
  });
}

export async function seedDemoDrafts() {
  const r = await fetch(route('seed', true), { method: 'POST', ...opts });
  return r.json();
}
