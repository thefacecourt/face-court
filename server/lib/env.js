// Finds a setting even if its name was typed with other capitals or without underscores,
// and drops quote marks or spaces picked up while copying.
const plain = s => s.replace(/[^a-z0-9]/gi, '').toUpperCase();
export function env(name) {
  const key = Object.keys(process.env).find(k => plain(k) === plain(name));
  return key ? String(process.env[key]).replace(/^[\s"'\u200B]+|[\s"'\u200B]+$/g, '') : '';
}
