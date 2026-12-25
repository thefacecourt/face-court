import { env } from 'cloudflare:workers';
// All bookings live in one Durable Object, so two people can never write at the same moment.
const store = () => env.BOOKINGS.get(env.BOOKINGS.idFromName('all'));
export async function readDay(date) {
  return (await store().read('day/' + date))?.data || [];
}
// Safe update: retries if someone else wrote the same day at the same moment.
export async function updateDay(date, change) {
  for (let i = 0; i < 6; i++) {
    const cur = await store().read('day/' + date);
    const list = cur ? cur.data : [];
    const result = change(list);
    if (result.skip) return result.value;
    const { modified } = await store().write('day/' + date, list, cur?.etag || 0);
    if (modified) return result.value;
  }
  throw new Error('busy');
}
export async function days() {
  return (await store().keys('day/')).map(k => k.slice(4)).sort();
}
export const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
