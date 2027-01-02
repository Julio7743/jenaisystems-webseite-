#!/usr/bin/env node
// Hält die Seiten in site/ einheitlich:
//  1. fügt Kopf, Kontakt und Fuß aus site-teile/ ein (zwischen <!-- teil:name --> und <!-- /teil:name -->)
//  2. setzt alle Preise aus content/preise.json (<span data-preis="…">, data-vorlage in Meta-Angaben)
//  3. erzeugt die strukturierten Daten (JSON-LD) aus denselben Preisen
// Aufruf: node scripts/build-seiten.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { betrag, preisText, setzePreise } from './preise.mjs';

const root = new URL('../', import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), 'utf8');
const check = process.argv.includes('--check');
const BASIS = 'https://jenaisystems.com/';
export const SEITEN = ['index.html', 'ki-fuer-unternehmen.html', 'ki-chatbot-jena.html', 'website-handwerker-jena.html', 'ki-metall-fertigung.html', 'website-laden-cafe-salon.html', 'ausprobieren.html', 'ki-mittelstand.html'];

const anbieter = { '@type': 'ProfessionalService', '@id': `${BASIS}#anbieter`, name: 'JenAiSystems', url: BASIS };
// key = null: individuell angeboten, ohne Zahl
function angebot(name, beschreibung, key, { ab = true, monat = false, start = null, url } = {}) {
  const o = { '@type': 'Offer', ...(url && { url: BASIS + url }), itemOffered: { '@type': 'Service', name, description: beschreibung } };
  if (!key) return o;
  const p = { '@type': monat ? 'UnitPriceSpecification' : 'PriceSpecification', priceCurrency: 'EUR', [ab ? 'minPrice' : 'price']: betrag(key) };
  if (monat) p.unitCode = 'MON';
  if (!start) return { ...o, priceSpecification: p };
  // zwei Preisteile gehören zusammen in ein Angebot: einmalig und pro Monat
  return { ...o, priceSpecification: [{ '@type': 'PriceSpecification', name: 'Einmalig zum Start', priceCurrency: 'EUR', minPrice: betrag(start) }, { ...p, name: 'Pro Monat' }] };
}
const K = 'ki-fuer-unternehmen.html';
const WEB = [
  angebot('Website Start, eine Seite', 'Eine einfache Seite, auf Handy und Rechner gut lesbar. Enthalten sind Texte nach Ihren Angaben, Bearbeitung Ihrer Fotos, Telefonnummer zum Antippen oder Kontaktformular, grundlegende Angaben für die Google-Suche und eine Korrekturrunde bis 45 Minuten. Einmaliger Preis.', 'website_start', { url: '#preise' }),
  angebot('Website Start, bis zu drei Seiten', 'Bis zu drei einfache Seiten, zum Beispiel Start, Leistungen und Kontakt, mit demselben Umfang je Seite und einer gemeinsamen Korrekturrunde bis 45 Minuten. Einmaliger Preis.', 'website_drei', { url: '#preise' }),
  angebot('Website-Betreuung Basis', 'Hosting und technische Pflege einer vorhandenen, einfachen Website, vor allem bei standardisierten Seiten und nach kurzer Prüfung. Dazu eine kleine Text- oder Bildänderung im Monat bis 10 Minuten. Nicht dabei sind neue Website, Google-Profil, Beiträge und Werbung. Die Domain kostet extra, weitere Arbeiten nur nach Ihrer Zustimmung.', 'betreuung_basis_monat', { monat: true, start: 'betreuung_basis_start', url: '#preise' }),
  angebot('Rundum betreut', 'Wir halten Ihre Website und Ihr Google-Profil aktuell. Hosting und Updates, bis zu zwei kleine Änderungen im Monat (zusammen höchstens 20 Minuten), zwei kurze Beiträge im Google-Profil, abgestimmte Antworten auf Bewertungen und Übersicht am Monatsende. Monatspreis und einmaliger Betrag zum Start, monatlich kündbar.', 'rundum_betreut', { monat: true, start: 'rundum_betreut_start', url: '#preise' }),
  angebot('Sichtbar wachsen', 'Alles aus „Rundum betreut“, dazu betreute Anzeigen auf einer Plattform (Google oder Instagram/Facebook), vier kurze Social-Media-Beiträge im Monat und der Betrieb des KI-Assistenten. Einrichtung des Assistenten, Werbebudget und Nutzungskosten für KI-Dienste kommen hinzu. Monatspreis und einmaliger Betrag zum Start, monatlich kündbar.', 'sichtbar_wachsen', { monat: true, start: 'sichtbar_wachsen_start', url: '#preise' }),
];
const CHAT = [
  angebot('KI-Assistent für die bestehende Website', 'Der Chat beantwortet auf Ihrer Website häufige Fragen und nutzt nur Angaben, die Sie freigeben. Einmalige Einrichtung mit bis zu zehn Testfragen und einer Korrekturrunde bis 45 Minuten. Betrieb mit einer Prüfung und einer kleinen Aktualisierung bis 30 Minuten im Monat. Die Nutzungskosten des KI-Dienstes kommen hinzu und werden getrennt ausgewiesen.', 'ki_website_monat', { monat: true, start: 'ki_website_einrichtung', url: `${K}#website-assistent` }),
];
const KI = [
  angebot('KI-Potenzialanalyse', 'Gespräch bis 60 Minuten zu höchstens drei Arbeitsabläufen, danach ein schriftlicher Bericht mit Aufwand, Nutzen und offenen Punkten zum Datenschutz. Der Betrag wird 6 Monate lang auf eine anschließende Umsetzung angerechnet, nicht auf Website-Assistent und laufende Betreuung. Anfahrt bis 30 km ab Jena enthalten, darüber wird der Betrag vorab genannt.', 'ki_check', { ab: false, url: `${K}#ki-potenzialanalyse` }),
  angebot('KI-Schulung fürs Team', `Vier Stunden, online oder vor Ort, mit Aufgaben aus dem eigenen Alltag. ${preisText('ki_schulung')} für eine Gruppe bis 10 Personen, mehr nur bei vorher vereinbarten Zusatzwünschen. Anfahrt bis 30 km ab Jena enthalten, darüber wird der Betrag vorab genannt.`, 'ki_schulung', { url: `${K}#schulung` }),
  ...CHAT,
  angebot('KI-Umsetzung', 'Rechnungen und E-Mails vorbereiten, in eigenen Unterlagen suchen oder mehrere Programme verbinden. Ein Mensch prüft und gibt frei. Den Preis nennen wir im Angebot.', null, { url: `${K}#umsetzung` }),
  angebot('KI-Betreuung', 'Wir prüfen einmal im Monat, ob alles läuft, passen nach Absprache Kleinigkeiten an und beantworten Fragen aus Ihrem Team. Keine Bereitschaft rund um die Uhr. Der Monatspreis steht im Angebot.', null, { url: `${K}#betreuung` }),
];
const katalog = (name, offers) => ({ '@type': 'OfferCatalog', name, itemListElement: offers });
const krumen = (name, datei) => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Startseite', item: BASIS }, { '@type': 'ListItem', position: 2, name, item: BASIS + datei }] });
const leistung = (name, datei, offers) => ({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Service', name, url: BASIS + datei, provider: anbieter, areaServed: ['DE', 'AT', 'CH'], hasOfferCatalog: katalog(name, offers) }, krumen(name, datei)] });

const LD = {
  'index.html': {
    '@context': 'https://schema.org', ...anbieter,
    description: 'Wir bauen Websites und automatisieren Büroarbeit für Handwerk, Läden und Mittelstand. Aus Jena, online in Deutschland, Österreich und der Schweiz.',
    email: 'info@jenaisystems.com', telephone: '+49 157 34425980', image: `${BASIS}og.png`,
    address: { '@type': 'PostalAddress', addressLocality: 'Jena', addressRegion: 'Thüringen', addressCountry: 'DE' },
    areaServed: [{ '@type': 'City', name: 'Jena' }, { '@type': 'Country', name: 'Deutschland', identifier: 'DE' }, { '@type': 'Country', name: 'Österreich', identifier: 'AT' }, { '@type': 'Country', name: 'Schweiz', identifier: 'CH' }],
    knowsLanguage: 'de',
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Angebote', itemListElement: [katalog('Website', WEB), katalog('KI-Assistent', CHAT), katalog('KI für Unternehmen', KI.filter((o) => !CHAT.includes(o)))] },
  },
  'ki-fuer-unternehmen.html': leistung('KI für Unternehmen', K, KI),
  'ki-chatbot-jena.html': leistung('KI-Chatbot für die Website', 'ki-chatbot-jena.html', CHAT),
  'website-handwerker-jena.html': leistung('Website für Handwerker', 'website-handwerker-jena.html', WEB.slice(0, 4)),
  'ki-metall-fertigung.html': leistung('KI für Metall- und Fertigungsbetriebe', 'ki-metall-fertigung.html', KI.filter((o) => !CHAT.includes(o) && o.itemOffered.name !== 'KI-Schulung fürs Team')),
  'ausprobieren.html': { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: 'Ausprobieren: Angebotsberater, KI-Demos und Einsparungsrechner', url: `${BASIS}ausprobieren.html`, inLanguage: 'de', publisher: anbieter }, krumen('Ausprobieren', 'ausprobieren.html')] },
  'ki-mittelstand.html': leistung('KI-Projekte für den Mittelstand', 'ki-mittelstand.html', KI.filter((o) => ['KI-Potenzialanalyse', 'KI-Umsetzung', 'KI-Betreuung'].includes(o.itemOffered.name))),
  'website-laden-cafe-salon.html': leistung('Website und KI-Assistent für Läden, Cafés und Salons', 'website-laden-cafe-salon.html', [...WEB.slice(0, 4), ...CHAT]),
};

export function baue(datei, html) {
  const start = datei === 'index.html' ? '' : 'index.html';
  html = html.replace(/(<!-- teil:(\w+) -->)[\s\S]*?(<!-- \/teil:\2 -->)/g, (_, a, name, b) => {
    const teil = lies(`site-teile/${name}.html`).trim()
      .replaceAll('{{start}}', start)
      .replace(/\{\{preis:\w+\}\}/g, (p) => setzePreise(p))
      .replace(/\{\{aktiv:([\w.-]+)\}\}/g, (_m, f) => (f === datei ? ' aria-current="page"' : ''));
    return `${a}\n${teil}\n${b}`;
  });
  html = html.replace(/(<span data-preis="(\w+)">)[^<]*(<\/span>)/g, (_, a, k, b) => a + preisText(k, '&nbsp;') + b);
  html = html.replace(/content="[^"]*" data-vorlage="([^"]*)"/g, (_, v) => `content="${setzePreise(v)}" data-vorlage="${v}"`);
  return html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${JSON.stringify(LD[datei]).replace(/</g, '\\u003c')}\n${b}`);
}

let alt = 0;
for (const s of SEITEN) {
  const html = lies(`site/${s}`), neu = baue(s, html);
  if (neu === html) continue;
  if (check) { console.error(`Fehler: site/${s} ist nicht aktuell (npm run preise)`); alt++; } else writeFileSync(new URL(`site/${s}`, root), neu);
}
if (alt) process.exit(1);
console.log(check ? 'Seiten sind aktuell.' : 'Seiten aktualisiert (Teile, Preise, strukturierte Daten).');
