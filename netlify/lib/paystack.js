import { env } from './env.js';
import { R, clash } from './rules.js';
import { updateDay } from './db.js';
export async function paystack(path, body) {
  const res = await fetch('https://api.paystack.co' + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + env('PAYSTACK_SECRET_KEY'), 'content-type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  return res.json();
}
// Asks Paystack itself whether the money arrived, then blocks the slot.
export async function confirm(reference) {
  const m = /^TFC-(\d{4}-\d{2}-\d{2})-[\w-]+$/.exec(reference || '');
  if (!m) return { status: 'unknown' };
  const { data } = await paystack('/transaction/verify/' + encodeURIComponent(reference));
  if (!data || data.status !== 'success' || data.currency !== 'GHS' || data.amount < R.deposit * 100) return { status: 'unpaid' };
  return updateDay(m[1], list => {
    const b = list.find(x => x.reference === reference);
    if (!b) return { skip: true, value: { status: 'unknown' } };
    if (b.status === 'confirmed' || b.status === 'conflict') return { skip: true, value: { status: b.status, booking: b } };
    // Paid after the hold ran out: only keep the slot if nobody else took it.
    b.status = clash(b, list.filter(x => x !== b)) ? 'conflict' : 'confirmed';
    return { value: { status: b.status, booking: b } };
  });
}
