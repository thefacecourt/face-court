import { getStore } from '@netlify/blobs';
const store = () => getStore({ name: 'bookings', consistency: 'strong' });
export async function readDay(date) {
  return (await store().get('day/' + date, { type: 'json' })) || [];
}
// Safe update: retries if someone else wrote the same day at the same moment.
export async function updateDay(date, change) {
  for (let i = 0; i < 6; i++) {
    const cur = await store().getWithMetadata('day/' + date, { type: 'json' });
    const list = cur ? cur.data : [];
    const result = change(list);
    if (result.skip) return result.value;
    const { modified } = await store().setJSON('day/' + date, list, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (modified) return result.value;
  }
  throw new Error('busy');
}
export async function days() {
  const { blobs } = await store().list({ prefix: 'day/' });
  return blobs.map(b => b.key.slice(4)).sort();
}
export const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
