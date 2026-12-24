import { env } from '../lib/env.js';
import { timingSafeEqual, createHash, randomUUID } from 'node:crypto';
import { validDate } from '../lib/rules.js';
import { readDay, updateDay, days, json } from '../lib/db.js';
const hash = s => createHash('sha256').update(String(s)).digest();
export default async req => {
  if (req.method !== 'POST') return json({ error: 'Not allowed' }, 405);
  const x = await req.json().catch(() => ({}));
  const pw = env('ADMIN_PASSWORD');
  if (!pw || !timingSafeEqual(hash(x.password), hash(pw))) return json({ error: 'Wrong password' }, 401);
  const mins = t => { const m = /^(\d\d):(\d\d)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  if (x.action === 'block') {
    const from = mins(x.from) ?? 0, to = mins(x.to) ?? 1440;
    if (!validDate(x.date) || to <= from) return json({ error: 'Check the date and times' }, 400);
    await updateDay(x.date, l => { l.push({ reference: randomUUID(), status: 'block', date: x.date, from, to }); return {}; });
  }
  if (x.action === 'remove' && validDate(x.date)) {
    await updateDay(x.date, l => { const i = l.findIndex(b => b.reference === x.reference); if (i >= 0) l.splice(i, 1); return {}; });
  }
  const today = new Date().toISOString().slice(0, 10), out = [];
  for (const d of (await days()).filter(d => d >= today))
    out.push(...(await readDay(d)).filter(b => b.status !== 'held').sort((a, b) => a.from - b.from));
  return json({ bookings: out });
};
export const config = { path: '/api/admin' };
