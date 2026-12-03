import { validate } from '../../public/ledger.js';

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers }
});
const hash = async (value) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), n => n.toString(16).padStart(2, '0')).join('');
const cookie = (value, age, secure) => `growth=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}`;

export async function onRequest({ request, env }) {
  const { DB, OWNER_PASSPHRASE } = env;
  if (!DB || !OWNER_PASSPHRASE || OWNER_PASSPHRASE.length < 24) return json({ error: 'Configure the database and owner passphrase.' }, 503);
  const url = new URL(request.url);
  const secure = url.protocol === 'https:';
  const action = url.searchParams.get('action');
  if (request.method !== 'GET' && request.headers.get('Origin') !== url.origin) return json({ error: 'Invalid origin.' }, 403);
  if (request.method === 'POST' && action === 'login') {
    const now = Date.now();
    const bucket = Math.floor(now / 600000);
    const client = request.headers.get('CF-Connecting-IP') || 'local';
    const limit = await DB.prepare(`INSERT INTO login_limits VALUES (?, ?, 1)
      ON CONFLICT(client) DO UPDATE SET attempts = CASE WHEN bucket = excluded.bucket THEN attempts + 1 ELSE 1 END, bucket = excluded.bucket
      RETURNING attempts`).bind(client, bucket).first();
    if (limit.attempts > 8) return json({ error: 'Too many attempts. Try again in ten minutes.' }, 429);
    const input = await readJSON(request, 2048);
    if (typeof input?.password !== 'string' || await hash(input.password) !== await hash(OWNER_PASSPHRASE)) return json({ error: 'Incorrect passphrase.' }, 401);
    const token = crypto.randomUUID() + crypto.randomUUID();
    await DB.batch([
      DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
      DB.prepare('DELETE FROM login_limits WHERE bucket < ?').bind(bucket - 1),
      DB.prepare('INSERT INTO sessions VALUES (?, ?)').bind(await hash(token + OWNER_PASSPHRASE), now + 604800000)
    ]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(token, 604800, secure) });
  }
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)growth=([a-f0-9-]{72})(?:;|$)/)?.[1];
  const key = token && await hash(token + OWNER_PASSPHRASE);
  if (!key || !await DB.prepare('SELECT token FROM sessions WHERE token = ? AND expires > ?').bind(key, Date.now()).first()) {
    return json({ error: 'Sign in to continue.' }, 401);
  }
  if (request.method === 'POST' && action === 'logout') {
    await DB.prepare('DELETE FROM sessions WHERE token = ?').bind(key).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });
  }
  if (request.method === 'GET') {
    const row = await DB.prepare('SELECT revision, body FROM workspace WHERE id = 1').first();
    return json(row ? { revision: row.revision, data: JSON.parse(row.body) } : { revision: 0, data: null });
  }
  if (request.method === 'PUT') {
    const input = await readJSON(request, 500000);
    if (!Number.isSafeInteger(input?.revision) || input.revision < 0 || !validate(input.data)) return json({ error: 'Invalid workspace data or storage limit reached.' }, 400);
    const { revision, data } = input;
    const body = JSON.stringify(data);
    const result = revision === 0
      ? await DB.prepare('INSERT OR IGNORE INTO workspace SELECT 1, 1, ? WHERE EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(body, key, Date.now()).run()
      : await DB.prepare('UPDATE workspace SET revision = revision + 1, body = ? WHERE id = 1 AND revision = ? AND EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(body, revision, key, Date.now()).run();
    return result.meta.changes ? json({ revision: revision + 1 }) : json({ error: 'This workspace changed on another device. Reload and try again.' }, 409);
  }
  if (request.method === 'DELETE') {
    const input = await readJSON(request, 2048);
    if (typeof input?.password !== 'string' || await hash(input.password) !== await hash(OWNER_PASSPHRASE)) return json({ error: 'Incorrect passphrase.' }, 403);
    await DB.batch([DB.prepare('DELETE FROM workspace'), DB.prepare('DELETE FROM sessions')]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });
  }
  return json({ error: 'Unsupported method.' }, 405);
}

async function readJSON(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0, body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); return null; }
    body += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(body + decoder.decode()); } catch { return null; }
}
