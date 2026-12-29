// End-to-end test of the production web build: first run, adding and editing transactions,
// budgets, goals, persistence, Arabic + RTL, dark mode and the phone layout.
// Usage: npm run build && npm run e2e
//
// Uses your installed Google Chrome via playwright-core (no browser download).
// Set CHROME_PATH to point at a different Chromium binary.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const APP = 'http://localhost:3000';
const SHOTS = process.env.SCREENSHOTS ?? 'docs/screenshots';
const isWin = process.platform === 'win32';

const ok = (msg) => console.log(`✓ ${msg}`);
const fail = (msg) => {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
};
const check = (cond, msg, detail = '') => (cond ? ok(msg) : fail(`${msg} ${detail}`));

const web = spawn('npm', ['start', '-w', '@budgetly/web'], {
  stdio: 'ignore',
  shell: isWin,
  detached: !isWin,
});
const stopWeb = () => {
  try {
    if (isWin) spawn('taskkill', ['/pid', String(web.pid), '/t', '/f']);
    else process.kill(-web.pid);
  } catch {
    // already stopped
  }
};

async function waitFor(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`${url} did not start within ${timeoutMs / 1000}s`);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
  args: ['--no-sandbox'],
});

try {
  await waitFor(APP);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
    locale: 'en-US',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('dialog', (d) => d.accept());
  const text = (id) => page.getByTestId(id).innerText();

  // ---------- First run: sample data ----------
  await page.goto(APP);
  await page.getByRole('heading', { name: 'Overview' }).waitFor();
  check(await page.getByText('You are looking at sample data.').isVisible(), 'first visit shows sample data');
  check((await page.getByTestId('tx-row').count()) > 0, 'overview lists recent transactions');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/web-overview.png` });

  for (const [path, title, shot] of [
    ['/transactions', 'Transactions', 'web-transactions'],
    ['/budgets', 'Budgets', 'web-budgets'],
    ['/goals', 'Savings goals', 'web-goals'],
    ['/reports', 'Reports', 'web-reports'],
  ]) {
    await page.goto(APP + path);
    await page.getByRole('heading', { name: title, level: 1 }).waitFor();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/${shot}.png` });
  }
  ok('every page renders with sample data');

  // ---------- Start fresh ----------
  await page.goto(APP);
  await page.getByRole('button', { name: 'Start fresh' }).click();
  await page.getByText('No transactions this month yet.').waitFor();
  check((await text('net')) === '$0', 'start fresh clears everything');

  // ---------- Add transactions ----------
  const add = async ({ kind = 'Expense', amount, category, note }) => {
    await page.getByRole('button', { name: 'Add transaction' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio', { name: kind }).click();
    await dialog.getByLabel(/Amount/).fill(amount);
    await dialog.getByRole('radio', { name: category, exact: true }).check();
    if (note) await dialog.getByLabel('Note').fill(note);
    await dialog.getByRole('button', { name: 'Save' }).click();
    await dialog.waitFor({ state: 'hidden' });
  };

  await page.getByRole('button', { name: 'Add transaction' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  check(
    await page.getByText('Enter an amount greater than 0').isVisible(),
    'invalid amount is rejected with a message',
  );
  await page.screenshot({ path: `${SHOTS}/web-add.png` });
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

  await add({ amount: '12.5', category: 'Food & groceries', note: 'Lunch' });
  await add({ kind: 'Income', amount: '1,000', category: 'Salary' });
  check(
    (await text('expense')) === '$12.50' && (await text('income')) === '$1,000',
    'adds an expense and an income',
  );
  check((await text('net')) === '$987.50', 'net = income − expenses', await text('net'));
  check(await page.getByText('You kept 99% of your income').isVisible(), 'shows the savings insight');

  // ---------- Edit and delete ----------
  await page.getByTestId('tx-row').filter({ hasText: 'Lunch' }).click();
  await page
    .getByRole('dialog')
    .getByLabel(/Amount/)
    .fill('20');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  check((await text('expense')) === '$20', 'edits a transaction');

  await add({ amount: '5', category: 'Transport', note: 'Bus' });
  await page.getByTestId('tx-row').filter({ hasText: 'Bus' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  check((await page.getByTestId('tx-row').filter({ hasText: 'Bus' }).count()) === 0, 'deletes a transaction');

  // ---------- Budgets ----------
  await page.getByRole('link', { name: 'Budgets' }).first().click();
  await page.getByRole('button', { name: /Food & groceries/ }).click();
  await page
    .getByRole('dialog')
    .getByLabel(/Monthly limit/)
    .fill('15');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  check(
    await page.getByText('Over budget').first().isVisible(),
    'a budget below spending shows as over budget',
  );
  check(
    await page.getByRole('button', { name: 'Edit: Food & groceries' }).getByText('$5 over').isVisible(),
    'shows how much over',
  );

  // ---------- Goals ----------
  await page.getByRole('link', { name: 'Goals' }).first().click();
  await page.getByRole('button', { name: 'New goal' }).first().click();
  await page.getByRole('dialog').getByLabel('Goal name').fill('Trip');
  await page
    .getByRole('dialog')
    .getByLabel(/Target amount/)
    .fill('400');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await page.getByRole('article', { name: 'Trip' }).getByRole('button', { name: 'Add money' }).click();
  await page
    .getByRole('dialog')
    .getByLabel(/Amount/)
    .fill('100');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  check(
    await page.getByRole('article', { name: 'Trip' }).getByText('25%').isVisible(),
    'creates a goal and tracks contributions',
  );

  // ---------- Persistence ----------
  await page.reload();
  await page.getByRole('article', { name: 'Trip' }).waitFor();
  await page.goto(APP);
  check((await text('net')) === '$980', 'data survives a reload', await text('net'));

  // ---------- Arabic, RTL, Arabic digits ----------
  await page.getByRole('link', { name: 'Settings' }).first().click();
  await page.getByRole('radio', { name: 'العربية' }).click();
  const dir = await page.evaluate(() => document.documentElement.dir);
  check(dir === 'rtl', 'Arabic switches the layout to right-to-left');
  await page.getByRole('link', { name: 'نظرة عامة' }).first().click();
  await page.getByRole('heading', { name: 'نظرة عامة' }).waitFor();
  await page.getByRole('button', { name: 'إضافة معاملة' }).first().click();
  await page
    .getByRole('dialog')
    .getByLabel(/المبلغ/)
    .fill('٥٠');
  await page.getByRole('dialog').getByRole('button', { name: 'حفظ' }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  check(
    (await text('expense')).includes('70'),
    'accepts Arabic-Indic digits (٥٠ = 50)',
    await text('expense'),
  );
  await page.reload();
  await page.getByRole('heading', { name: 'نظرة عامة' }).waitFor();
  check((await page.evaluate(() => document.documentElement.dir)) === 'rtl', 'language choice persists');

  // ---------- Dark mode ----------
  await page.getByRole('link', { name: 'الإعدادات' }).first().click();
  await page.getByRole('radio', { name: 'داكن' }).click();
  check(
    (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark',
    'switches to dark mode',
  );

  // Arabic + dark screenshots with the sample data.
  await page.getByRole('button', { name: 'تحميل بيانات تجريبية' }).click();
  await page.getByRole('link', { name: 'نظرة عامة' }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/web-overview-ar-dark.png` });
  await page.getByRole('link', { name: 'التقارير' }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/web-reports-ar-dark.png` });

  check(errors.length === 0, 'no console errors (desktop)', errors.join(' | '));

  // ---------- Phone ----------
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
  });
  const phoneErrors = [];
  phone.on('pageerror', (e) => phoneErrors.push(String(e)));
  await phone.goto(APP);
  await phone.getByRole('heading', { name: 'Overview' }).waitFor();
  check(await phone.getByRole('navigation').last().isVisible(), 'phone: bottom tab bar');
  await phone.waitForTimeout(400);
  await phone.screenshot({ path: `${SHOTS}/web-phone.png` });
  await phone.getByRole('button', { name: 'Add transaction' }).last().click();
  check(await phone.getByRole('dialog').isVisible(), 'phone: add button opens the form');
  await phone.screenshot({ path: `${SHOTS}/web-phone-add.png` });
  check(phoneErrors.length === 0, 'no page errors (phone)', phoneErrors.join(' | '));
} catch (e) {
  fail(e.message);
} finally {
  await browser.close();
  stopWeb();
}
