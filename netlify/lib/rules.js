// Booking rules. Change the numbers here. Times are minutes after midnight (Ghana is UTC+0).
export const R = {
  step: 30,          // a start time every 30 minutes
  perClient: 75,     // minutes per client
  cleanup: 15,       // gap after each appointment
  travel: 60,        // home service: travel before and after
  notice: 120,       // earliest booking, minutes from now
  daysAhead: 90,
  holdMinutes: 15,   // time allowed to pay
  deposit: 50,       // GH₵
  extraFee: 100,     // GH₵ for early or late hours
  weekday: { open: 8 * 60, close: 20 * 60, earliest: 6 * 60, latest: 22 * 60 },
  sunday: { open: 13 * 60, close: 20 * 60, earliest: 13 * 60, latest: 20 * 60 }
};
export const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
export const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d)) && new Date(d + 'T00:00Z').toISOString().startsWith(d);
export const active = (b, now = Date.now()) => b.status === 'confirmed' || b.status === 'block' || (b.status === 'held' && b.expires > now);
export const clash = (a, list) => list.some(b => active(b) && a.from < b.to && b.from < a.to);
export function interval(start, clients, home) {
  const t = home ? R.travel : 0;
  return { from: start - t, to: start + clients * R.perClient + R.cleanup + t };
}
export function slots(date, clients, home, list, now = Date.now()) {
  if (!validDate(date) || !(clients >= 1 && clients <= 10)) return [];
  const midnight = Date.parse(date + 'T00:00Z');
  if (midnight > now + R.daysAhead * 864e5) return [];
  const h = new Date(midnight).getUTCDay() === 0 ? R.sunday : R.weekday;
  const out = [];
  for (let s = h.earliest; s + clients * R.perClient <= h.latest; s += R.step) {
    if (midnight + s * 6e4 < now + R.notice * 6e4) continue;
    if (clash(interval(s, clients, home), list)) continue;
    out.push({ time: hhmm(s), extra: s < h.open || s + clients * R.perClient > h.close ? R.extraFee : 0 });
  }
  return out;
}
