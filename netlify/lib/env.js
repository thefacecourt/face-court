// Reads a setting whatever capital letters its name was typed with, and ignores stray spaces.
export function env(name) {
  const key = Object.keys(process.env).find(k => k.trim().toUpperCase() === name);
  return key ? process.env[key].trim() : '';
}
