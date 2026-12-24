import { confirm } from '../lib/paystack.js';
import { json } from '../lib/db.js';
export default async req => json(await confirm(new URL(req.url).searchParams.get('reference')));
export const config = { path: '/api/verify' };
