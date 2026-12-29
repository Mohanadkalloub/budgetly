// End-to-end test of the React Native app through its web build (react-native-web) at a phone-sized
// viewport: first run, adding a transaction, Arabic + RTL, dark mode.
// Usage: npm run build:mobile && npm run e2e:mobile
//
// This runs the real app code (screens, store, forms, charts) in CI without a simulator. Native-only
// behaviour (haptics, keyboard, alerts) is checked by hand in Expo Go.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = 'apps/mobile/dist';
const APP = 'http://localhost:8082';
const SHOTS = process.env.SCREENSHOTS ?? 'docs/screenshots';

const ok = (msg) => console.log(`✓ ${msg}`);
const fail = (msg) => {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
};
const check = (cond, msg, detail = '') => (cond ? ok(msg) : fail(`${msg} ${detail}`));

if (!existsSync(DIST)) {
  console.error('Mobile web build missing. Run: npm run build:mobile');
  process.exit(1);
}

// Static server with SPA fallback for the exported app.
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png' };
const web = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html');
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(8082);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
  args: ['--no-sandbox'],
});

try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    locale: 'en-US',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('dialog', (d) => d.accept());

  // ---------- First run ----------
  await page.goto(APP);
  await page.getByText('Left this month').waitFor();
  check(
    await page.getByText('You are looking at sample data.').first().isVisible(),
    'first run shows sample data',
  );
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SHOTS}/mobile-overview.png` });

  for (const [tab, shot] of [
    ['History', 'mobile-history'],
    ['Budgets', 'mobile-budgets'],
    ['Goals', 'mobile-goals'],
    ['Reports', 'mobile-reports'],
  ]) {
    await page.getByRole('tab', { name: tab }).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${SHOTS}/${shot}.png` });
  }
  ok('every tab renders');

  // ---------- Add a transaction from a clean slate ----------
  await page.getByRole('tab', { name: 'Overview' }).click();
  await page.getByRole('button', { name: 'Start fresh' }).first().click();
  await page.getByText('No transactions this month yet.').first().waitFor();
  const net = () => page.getByTestId('net').first().innerText();
  check((await net()) === '$0', 'start fresh clears the data');

  await page.getByTestId('fab').first().click();
  await page.getByTestId('save').waitFor();
  await page.getByTestId('save').click();
  check(await page.getByText('Enter an amount greater than 0').isVisible(), 'rejects an empty amount');
  await page.getByTestId('amount').fill('42.5');
  await page.getByRole('radio', { name: 'Transport' }).click();
  await page.getByLabel('Note', { exact: true }).fill('Taxi home');
  await page.screenshot({ path: `${SHOTS}/mobile-add.png` });
  await page.getByTestId('save').click();
  await page.getByText('Taxi home').first().waitFor();
  check((await net()) === '-$42.50', 'adds an expense', await net());

  // ---------- Arabic + RTL ----------
  await page.goto(`${APP}/settings`);
  await page.getByRole('radio', { name: 'العربية' }).click();
  await page.getByRole('radio', { name: 'داكن' }).click();
  await page.getByRole('button', { name: 'تحميل بيانات تجريبية' }).click();
  await page.goto(APP);
  await page.getByText('المتبقي هذا الشهر').waitFor();
  const direction = await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => getComputedStyle(d).direction === 'rtl');
    return el ? 'rtl' : 'ltr';
  });
  check(direction === 'rtl', 'Arabic lays the app out right-to-left');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SHOTS}/mobile-overview-ar-dark.png` });
  await page.getByRole('tab', { name: 'التقارير' }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/mobile-reports-ar-dark.png` });

  check(errors.length === 0, 'no console errors', errors.join(' | '));
} catch (e) {
  fail(e.message);
} finally {
  await browser.close();
  web.close();
}
