// Preise aus content/preise.json – gemeinsame Hilfe für Website, strukturierte Daten und Chat-Wissen.
import { readFileSync } from 'node:fs';

const roh = JSON.parse(readFileSync(new URL('../content/preise.json', import.meta.url), 'utf8'));
export const PREISE = Object.fromEntries(Object.entries(roh).filter(([k]) => !k.startsWith('_')));
for (const [k, v] of Object.entries(PREISE)) if (!Number.isInteger(v) || v <= 0) throw new Error(`content/preise.json: „${k}“ muss eine ganze Zahl sein`);

export function betrag(key) {
  if (!(key in PREISE)) throw new Error(`Unbekannter Preis „${key}“ (siehe content/preise.json)`);
  return PREISE[key];
}
/** 1234 -> „1.234 €“ (leer = Zeichen zwischen Zahl und €) */
export const preisText = (key, leer = ' ') => `${String(betrag(key)).replace(/\B(?=(\d{3})+$)/g, '.')}${leer}€`;
/** Ersetzt {{preis:schluessel}} in Texten. */
export const setzePreise = (text) => text.replace(/\{\{preis:(\w+)\}\}/g, (_, k) => preisText(k));
