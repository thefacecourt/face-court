// Paystack calls this after a payment, even if the client closes the page.
// Nothing in the message is trusted: the payment is re-checked with Paystack.
import { confirm } from '../lib/paystack.js';
export default async req => {
  if (req.method !== 'POST') return new Response('Not allowed', { status: 405 });
  const body = await req.json().catch(() => null);
  if (body?.event === 'charge.success') await confirm(body.data?.reference);
  return new Response('ok');
};
export const config = { path: '/api/webhook' };
