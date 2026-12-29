// Translations. English is the reference; tests check that every language has every key.
export const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'pt-BR', label: 'PT', name: 'Português (Brasil)' },
  { code: 'es', label: 'ES', name: 'Español' },
];

const cache = {};
let current = 'en';

export const language = () => current;

export function detectLanguage(saved, preferred = []) {
  if (LANGUAGES.some((l) => l.code === saved)) return saved;
  for (const tag of preferred) {
    const match = LANGUAGES.find((l) => l.code.slice(0, 2) === tag.slice(0, 2).toLowerCase());
    if (match) return match.code;
  }
  return 'en';
}

export async function setLanguage(code) {
  // The single-file build embeds the texts; the normal page fetches them.
  cache[code] ??= globalThis.COUNTERPUNCH_LOCALES?.[code]
    ?? (await fetch(new URL(`./locales/${code}.json`, import.meta.url)).then((r) => {
      if (!r.ok) throw new Error(`Locale ${code}: HTTP ${r.status}`);
      return r.json();
    }));
  current = code;
}

export function fill(text, values = {}) {
  return text.replace(/\{(\w+)\}/g, (whole, key) => values[key] ?? whole);
}

export const t = (key, values) => fill(cache[current]?.[key] ?? key, values);

export const money = (value) =>
  new Intl.NumberFormat(current, { style: 'currency', currency: 'USD', currencyDisplay: current === 'es' ? 'code' : 'symbol', maximumFractionDigits: 0 }).format(value);

export const roundMoney = (value) => money(Math.round(value / 1000) * 1000);

export const percent = (value) =>
  new Intl.NumberFormat(current, { style: 'percent', maximumFractionDigits: value > 0 && value < 0.1 ? 1 : 0 }).format(value);
