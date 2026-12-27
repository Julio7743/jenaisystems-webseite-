import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';

const root = new URL('../', import.meta.url);
const html = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');

function browser() {
  const places = [process.env.PLAYWRIGHT_CORE, 'playwright-core'];
  const npx = join(homedir(), '.npm', '_npx');
  if (existsSync(npx)) for (const dir of readdirSync(npx)) places.push(join(npx, dir, 'node_modules', 'playwright-core'));
  const require = createRequire(import.meta.url);
  const executable = [process.env.CHROMIUM, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
  for (const place of places) {
    try { if (place && executable) return { pw: require(place), executable }; } catch { /* try another local install */ }
  }
  return null;
}

test('Alle Kontaktseiten verwenden das gemeinsame barrierefreie Formular', () => {
  const pages = readdirSync(new URL('../site/', import.meta.url)).filter((name) => name.endsWith('.html') && /id="contact-form"/.test(html(name)));
  assert.equal(pages.length, 8, pages.join(', '));
  for (const page of pages) {
    const source = html(page);
    assert.match(source, /id="f-note"[^>]*role="status"[^>]*aria-live="polite"[^>]*tabindex="-1"/);
    assert.match(source, /name="botcheck" class="hp" tabindex="-1"/);
    assert.match(source, /id="f-ok" required/);
    assert.match(source, /src="main\.js/);
  }
  const js = readFileSync(new URL('../site/main.js', import.meta.url), 'utf8');
  assert.match(js, /result\.json\.success===true/);
  assert.match(js, /},15000\)/);
  assert.match(js, /Bitte senden Sie das Formular nicht erneut/);
  assert.doesNotMatch(js, /setTimeout\(mailto|location\.href='mailto:/);
  assert.match(js, /Der Versanddienst hat Ihre Anfrage bestätigt/);
  assert.doesNotMatch(js, /Ihre Nachricht liegt jetzt in unserem Postfach/);
});

const da = browser();
test('Kontaktformular im Browser auf Handy und Desktop; Versand wird vollständig abgefangen', { skip: !da && 'Chromium oder playwright-core nicht gefunden', timeout: 120000 }, async () => {
  const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const server = createServer((request, response) => {
    const relative = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).replace(/^[/\\]+/, '');
    const file = join(root.pathname, relative);
    if (!file.startsWith(root.pathname) || !existsSync(file) || !extname(file)) { response.writeHead(404); return response.end(); }
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    response.end(readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const chromium = await da.pw.chromium.launch({ executablePath: da.executable, headless: true });
  try {
    for (const [width, height] of [[390, 844], [1280, 900]]) {
      const context = await chromium.newContext({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800 });
      for (const scenario of ['no-consent', 'success', 'http-error', 'false', 'malformed', 'empty', 'timeout', 'double-click']) {
        const page = await context.newPage();
        let posts = 0;
        await page.route('**/*', async (route) => {
          const url = route.request().url();
          if (url.startsWith('https://api.web3forms.com/submit')) {
            posts++;
            if (scenario === 'timeout') {
              await new Promise((resolve) => setTimeout(resolve, 16500));
              try { await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' }); } catch { /* abort after timeout is expected */ }
              return;
            }
            if (scenario === 'http-error') return route.fulfill({ status: 503, contentType: 'application/json', body: '{"success":false}' });
            if (scenario === 'false') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":false}' });
            if (scenario === 'malformed') return route.fulfill({ status: 200, contentType: 'application/json', body: 'not-json' });
            if (scenario === 'empty') return route.fulfill({ status: 200, contentType: 'application/json', body: '' });
            if (scenario === 'double-click') await new Promise((resolve) => setTimeout(resolve, 150));
            return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true,"message":"Accepted"}' });
          }
          if (!url.startsWith(base) || route.request().resourceType() === 'image' || route.request().resourceType() === 'font') return route.abort();
          return route.continue();
        });
        await page.goto(`${base}site/index.html`, { waitUntil: 'domcontentloaded' });
        await page.locator('#f-name').fill('Testkontakt');
        await page.locator('#f-mail').fill('formular-test@example.invalid');
        if (scenario !== 'no-consent') await page.locator('#f-ok').check();

        if (scenario === 'no-consent') {
          await page.getByRole('button', { name: 'Anfrage senden' }).click();
          assert.match(await page.locator('#f-note').innerText(), /Datenschutz/);
          assert.equal(await page.locator('#f-ok').getAttribute('aria-invalid'), 'true');
          assert.equal(await page.locator('#f-ok').getAttribute('aria-describedby'), 'f-note');
          assert.equal(await page.evaluate(() => document.activeElement.id), 'f-ok');
          const note = await page.locator('#f-note').boundingBox();
          assert.ok(note.y < height && note.y + note.height > 0, 'consent error must be visible in the viewport');
          assert.equal(posts, 0);
        } else if (scenario === 'timeout') {
          await page.getByRole('button', { name: 'Anfrage senden' }).click();
          await page.getByRole('link', { name: 'E-Mail als Alternative öffnen' }).waitFor({ timeout: 17000 });
          assert.match(await page.locator('#f-note').innerText(), /15 Sekunden[\s\S]*unklar[\s\S]*nicht erneut/i);
          assert.equal(await page.locator('#f-name').inputValue(), 'Testkontakt');
          assert.equal(await page.locator('.danke').count(), 0);
          assert.equal(posts, 1);
          await page.waitForTimeout(1800);
          assert.equal(await page.locator('.danke').count(), 0, 'a late positive response must not change the timeout result');
          assert.match(page.url(), /^http:\/\/127\.0\.0\.1:/, 'the mail alternative must not open automatically');
        } else if (scenario === 'double-click') {
          const button = page.getByRole('button', { name: 'Anfrage senden' });
          // Nach dem Setzen des Hakens kann die Seite noch scrollen und das Klickziel verschieben.
          await button.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await button.dblclick({ delay: 50 });
          await page.locator('.danke').waitFor({ timeout: 3000 });
          assert.equal(posts, 1);
        } else {
          await page.getByRole('button', { name: 'Anfrage senden' }).click();
          if (scenario === 'success') {
            await page.locator('.danke').waitFor({ timeout: 3000 });
            assert.match(await page.locator('.danke').innerText(), /Anfrage wurde angenommen/);
            assert.doesNotMatch(await page.locator('.danke').innerText(), /Postfach/);
            assert.equal(posts, 1);
            await page.getByRole('button', { name: 'Noch eine Nachricht schreiben' }).click();
            assert.equal(await page.locator('#contact-form button[type=submit]').isDisabled(), false);
          } else {
            await page.getByRole('link', { name: 'E-Mail als Alternative öffnen' }).waitFor({ timeout: 3000 });
            assert.equal(await page.locator('.danke').count(), 0);
            assert.equal(await page.locator('#f-name').inputValue(), 'Testkontakt');
            assert.match(await page.locator('#f-note a').getAttribute('href'), /^mailto:info@jenaisystems\.com\?/);
            assert.equal(await page.locator('#contact-form button[type=submit]').isDisabled(), true);
            assert.equal(posts, 1);
            const note = await page.locator('#f-note').boundingBox();
            assert.ok(note.y < height && note.y + note.height > 0, 'failure details and the manual alternative must be visible');
            assert.match(page.url(), /^http:\/\/127\.0\.0\.1:/, 'the mail alternative must not open automatically');
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement.classList.contains('f-mail-alternative')), true, 'the manual alternative must be reachable by keyboard');
          }
        }
        assert.ok(await page.locator('#f-note a').count() <= 1, `${scenario} created more than one email alternative`);
        await page.close();
      }
      await context.close();
    }
  } finally {
    await chromium.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
