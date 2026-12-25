import availability from './functions/availability.js';
import hold from './functions/hold.js';
import verify from './functions/verify.js';
import webhook from './functions/webhook.js';
import admin from './functions/admin.js';
export { Bookings } from './store.js';
const routes = { '/api/availability': availability, '/api/hold': hold, '/api/verify': verify, '/api/webhook': webhook, '/api/admin': admin };
export default {
  async fetch(request, env) {
    const run = routes[new URL(request.url).pathname];
    return run ? run(request) : env.ASSETS.fetch(request);
  }
};
