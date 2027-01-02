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
  angebot('Website Start, bis zu drei Seiten', 'Bis zu drei einfache Seiten, zum Beispiel Start, Leistungen und Kontakt, auf Handy und Rechner gut lesbar. Enthalten sind Texte nach Ihren Angaben, Bearbeitung Ihrer Fotos, Telefonnummer zum Antippen oder Kontaktformular, grundlegende Angaben für die Google-Suche und eine gemeinsame Korrekturrunde bis 45 Minuten. Einmaliger Preis.', 'website_drei', { url: '#preise' }),
  angebot('Website Start, eine Seite', 'Eine einfache Seite mit demselben Umfang und einer Korrekturrunde bis 45 Minuten. Einmaliger Preis.', 'website_start', { url: '#preise' }),
  angebot('Website-Betreuung Basis', 'Hosting und technische Pflege einer vorhandenen, einfachen Website, vor allem bei standardisierten Seiten und nach kurzer Prüfung. Dazu eine kleine Text- oder Bildänderung im Monat bis 10 Minuten. Nicht dabei sind neue Website, Google-Profil, Beiträge und Werbung. Die Domain kostet extra, weitere Arbeiten nur nach Ihrer Zustimmung.', 'betreuung_basis_monat', { monat: true, start: 'betreuung_basis_start', url: '#preise' }),
  angebot('Rundum betreut', 'Wir halten Ihre Website und Ihr Google-Profil aktuell. Hosting und Updates, bis zu zwei kleine Änderungen im Monat (zusammen höchstens 20 Minuten), zwei kurze Beiträge im Google-Profil, abgestimmte Antworten auf Bewertungen und Übersicht am Monatsende. Monatspreis und einmaliger Betrag zum Start, monatlich kündbar.', 'rundum_betreut', { monat: true, start: 'rundum_betreut_start', url: '#preise' }),
  angebot('Google-Profil einrichten', 'Wir legen Ihr Google-Profil an oder bringen ein vorhandenes in Ordnung. Dabei sind ein Standort, Ihre Angaben und Leistungen, bis zu zehn Fotos von Ihnen und eine kurze Einweisung. Nicht dabei sind die laufende Pflege und ein bestimmter Platz in der Suche. Einmaliger Preis.', 'google_profil', { url: '#google-profil' }),
];
const CHAT = [
  angebot('KI-Assistent für die Website', 'Zusatz zur Website: Der Chat beantwortet häufige Fragen und nutzt nur Angaben, die Sie freigeben. Einmalige Einrichtung mit bis zu 20 abgestimmten Fragen und Antworten, bis zu zehn Testfragen und einer Korrekturrunde bis 30 Minuten. Im Monatspreis enthalten sind die Nutzung mit bis zu 1.000 Antworten im Monat, eine kurze Prüfung im Monat und eine kleine Aktualisierung bis 15 Minuten im Vierteljahr.', 'ki_website_monat', { monat: true, start: 'ki_website_einrichtung', url: '#assistent' }),
];
const BUERO = [
  angebot('E-Rechnung einrichten', 'Wir richten ein vorhandenes Rechnungsprogramm so ein, dass es E-Rechnungen ausstellt, und prüfen das an einer Testrechnung. Außerdem legen wir fest, wo eingehende E-Rechnungen ankommen und gespeichert werden. Einweisung bis 30 Minuten. Nicht dabei sind Lizenzkosten, der Wechsel auf ein anderes Programm und Steuerberatung. Einmaliger Preis.', 'e_rechnung', { url: `${K}#e-rechnung` }),
  angebot('Eingangsrechnungen vorbereiten', 'Die KI liest Lieferfirma, Nummer, Datum und Betrag aus und markiert, was unsicher ist. Ihre Leute prüfen und geben frei. Dabei sind ein Rechnungspostfach, eine Übergabe an ein vorhandenes Programm oder als Datei, ein Test mit eigenen Rechnungen und eine Einweisung. Einmaliger Preis, laufende Kosten für KI-Dienste kommen hinzu und stehen vorab getrennt im Angebot.', 'ki_eingangsrechnungen', { url: `${K}#eingangsrechnungen` }),
  angebot('Anfragen und Angebote vorbereiten', 'Die KI liest Anfragen aus E-Mail oder Formular, zeigt, was fehlt, und bereitet einen Entwurf nach Ihrer Angebotsvorlage vor. Preise legen Sie fest, verschickt wird erst nach Ihrer Freigabe. Dabei sind ein Postfach oder Formular, eine Angebotsvorlage, ein Test mit echten Beispielen und eine Einweisung. Einmaliger Preis, laufende Kosten für KI-Dienste kommen hinzu und stehen vorab getrennt im Angebot.', 'ki_anfragen_angebote', { url: `${K}#anfragen-angebote` }),
  angebot('Größere Projekte in Stufen', 'Mehrere Programme verbinden oder in eigenen Unterlagen suchen. Jede Stufe hat einen eigenen Festpreis, danach entscheiden Sie, ob es weitergeht.', null, { url: `${K}#projekte` }),
  angebot('KI-Potenzialanalyse', 'Auf Wunsch, wenn Sie noch nicht wissen, womit Sie anfangen sollen. Gespräch bis 60 Minuten zu höchstens drei Arbeitsabläufen, danach ein schriftlicher Bericht mit Aufwand, Nutzen und offenen Punkten zum Datenschutz. Der Betrag wird 6 Monate lang auf eine anschließende Umsetzung angerechnet, nicht auf KI-Assistent und laufende Betreuung. Anfahrt bis 30 km ab Jena enthalten, darüber wird der Betrag vorab genannt.', 'ki_check', { ab: false, url: `${K}#ki-potenzialanalyse` }),
  angebot('KI-Betreuung', 'Auf Wunsch nach einer Umsetzung. Wir prüfen einmal im Monat, ob alles läuft, passen nach Absprache Kleinigkeiten an und beantworten Fragen aus Ihrem Team. Keine Bereitschaft rund um die Uhr. Der Monatspreis steht im Angebot.', null, { url: `${K}#betreuung` }),
];
const SCHULUNG = [
  angebot('KI-Schulung fürs Team', `Vier Stunden, online oder vor Ort, mit Aufgaben aus dem eigenen Alltag. ${preisText('ki_schulung')} für eine Gruppe bis 10 Personen, mehr nur bei vorher vereinbarten Zusatzwünschen. Anfahrt bis 30 km ab Jena enthalten, darüber wird der Betrag vorab genannt.`, 'ki_schulung', { url: '#schulung' }),
];
const buero = (...namen) => BUERO.filter((o) => namen.includes(o.itemOffered.name));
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
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Angebote', itemListElement: [katalog('Website', [...WEB, ...CHAT]), katalog('Büroarbeit mit KI', BUERO), katalog('Schulung', SCHULUNG)] },
  },
  'ki-fuer-unternehmen.html': leistung('Büroarbeit mit KI', K, [...BUERO, ...SCHULUNG, ...CHAT]),
  'ki-chatbot-jena.html': leistung('KI-Chatbot für die Website', 'ki-chatbot-jena.html', CHAT),
  'website-handwerker-jena.html': leistung('Website für Handwerker', 'website-handwerker-jena.html', WEB),
  'ki-metall-fertigung.html': leistung('KI für Metall- und Fertigungsbetriebe', 'ki-metall-fertigung.html', buero('Anfragen und Angebote vorbereiten', 'Größere Projekte in Stufen', 'KI-Potenzialanalyse', 'KI-Betreuung')),
  'ausprobieren.html': { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: 'Ausprobieren: Angebotsberater, KI-Demos und Einsparungsrechner', url: `${BASIS}ausprobieren.html`, inLanguage: 'de', publisher: anbieter }, krumen('Ausprobieren', 'ausprobieren.html')] },
  'ki-mittelstand.html': leistung('KI-Projekte für den Mittelstand', 'ki-mittelstand.html', buero('Größere Projekte in Stufen', 'KI-Potenzialanalyse', 'KI-Betreuung')),
  'website-laden-cafe-salon.html': leistung('Website und KI-Assistent für Läden, Cafés und Salons', 'website-laden-cafe-salon.html', [...WEB, ...CHAT]),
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
