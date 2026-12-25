// Reads a setting whatever capital letters its name was typed with, and ignores stray spaces.
export function env(name) {
  const key = Object.keys(process.env).find(k => k.trim().toUpperCase() === name);
  // Also drops quote marks or spaces picked up while copying.
  return key ? process.env[key].replace(/^[\s"'\u200B]+|[\s"'\u200B]+$/g, '') : '';
}
