import { env } from '../lib/env.js';
import { randomUUID } from 'node:crypto';
import { R, slots, interval, validDate } from '../lib/rules.js';
import { updateDay, json } from '../lib/db.js';
import { paystack } from '../lib/paystack.js';
export default async req => {
  if (req.method !== 'POST') return json({ error: 'Not allowed' }, 405);
  const x = await req.json().catch(() => ({}));
  const text = (v, n) => String(v || '').trim().slice(0, n);
  const d = { name: text(x.name, 80), email: text(x.email, 120), service: text(x.service, 80), date: text(x.date, 10), time: text(x.time, 5), location: text(x.location, 20), address: text(x.address, 200), clients: Number(x.clients), notes: text(x.notes, 500) };
  const home = d.location === 'Home service';
  if (!d.name || !/^\S+@\S+\.\S+$/.test(d.email) || !d.service || !validDate(d.date) || !(home ? d.address : d.location === 'Studio session')) return json({ error: 'Please fill in all the required details.' }, 400);
  const reference = `TFC-${d.date}-${randomUUID()}`;
  const slot = await updateDay(d.date, list => {
    const found = slots(d.date, d.clients, home, list).find(s => s.time === d.time);
    if (!found) return { skip: true, value: null };
    const [h, m] = d.time.split(':').map(Number);
    list.push({ ...d, ...interval(h * 60 + m, d.clients, home), extra: found.extra, reference, status: 'held', expires: Date.now() + R.holdMinutes * 6e4 });
    return { value: found };
  });
  if (!slot) return json({ error: 'That time has just been taken. Please choose another.' }, 409);
  const pay = await paystack('/transaction/initialize', {
    email: d.email, amount: R.deposit * 100, currency: 'GHS', reference,
    callback_url: new URL('/', req.url).href
  }).catch(e => ({ message: e.message }));
  if (!pay?.status) {
    console.error('Paystack refused:', pay?.message, '| key set:', !!env('PAYSTACK_SECRET_KEY'));
    await updateDay(d.date, list => { const i = list.findIndex(b => b.reference === reference); if (i >= 0) list.splice(i, 1); return {}; });
    // While testing (no key or a test key), show the reason on screen so it can be fixed from a phone.
    const key = env('PAYSTACK_SECRET_KEY') || '';
    const why = !key ? ' Reason: PAYSTACK_SECRET_KEY is not set on this site.'
      : !key.startsWith('sk_live_') ? ` Reason: ${key.startsWith('sk_test_') ? '' : key.startsWith('pk_') ? 'the saved value is a PUBLIC key (pk_). Use the secret key (sk_live_). ' : `the saved value does not start with sk_live_ (it is ${key.length} characters long${/[*•…]/.test(key) ? ' and contains hidden-character dots, so the masked key was copied' : ''}). `}${pay?.message || 'no reply from Paystack'}` : '';
    return json({ error: 'Payment could not start. Please try again.' + why }, 502);
  }
  return json({ url: pay.data.authorization_url });
};
export const config = { path: '/api/hold' };
