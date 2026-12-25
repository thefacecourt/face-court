import { DurableObject } from 'cloudflare:workers';
export class Bookings extends DurableObject {
  async read(key) { return (await this.ctx.storage.get(key)) || null; }
  // Saves only if nobody changed the entry since it was read.
  async write(key, data, etag) {
    return this.ctx.storage.transaction(async txn => {
      const cur = await txn.get(key);
      if ((cur?.etag || 0) !== etag) return { modified: false };
      await txn.put(key, { data, etag: etag + 1 });
      return { modified: true };
    });
  }
  async keys(prefix) { return [...(await this.ctx.storage.list({ prefix })).keys()]; }
}
