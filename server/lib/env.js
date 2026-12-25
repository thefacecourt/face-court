import { env as cloudflare } from 'cloudflare:workers';
// Finds a setting even if its name was typed with other capitals or without underscores,
// and drops quote marks or spaces picked up while copying.
const plain = s => s.replace(/[^a-z0-9]/gi, '').toUpperCase();
const all = () => Object.fromEntries(Object.entries({ ...process.env, ...cloudflare }).filter(([, v]) => typeof v === 'string'));
export function env(name) {
  const settings = all();
  const key = Object.keys(settings).find(k => plain(k) === plain(name));
  return key ? settings[key].replace(/^[\s"'\u200B]+|[\s"'\u200B]+$/g, '') : '';
}
// Setting names only (never values), to help with setup. Anything that looks like a key is hidden.
export const names = () => Object.keys(all()).map(k => (/^(sk|pk)_/i.test(k) || k.length > 30 ? '(hidden)' : k)).join(', ') || 'none';
