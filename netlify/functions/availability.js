import { slots } from '../lib/rules.js';
import { readDay, json } from '../lib/db.js';
export default async req => {
  const q = new URL(req.url).searchParams, date = q.get('date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return json({ slots: [] }, 400);
  return json({ slots: slots(date, Number(q.get('clients')), q.get('home') === '1', await readDay(date)) });
};
export const config = { path: '/api/availability' };
