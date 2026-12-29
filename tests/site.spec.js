import { test, expect } from '@playwright/test';
import counts from '../src/downloads.json' with { type: 'json' };

test('published mods show the two stores combined and keep both links', async ({ page }) => {
  await page.goto('/#mods');
  const dialog = page.getByRole('dialog');
  const catalog = await dialog.locator('.catalog button').allTextContents();
  expect(catalog).toHaveLength(Object.keys(counts).length + 1);
  for (const [slug, { modrinth, curseforge }] of Object.entries(counts)) {
    await page.goto('/#' + slug);
    await expect(dialog.locator('.tally')).toHaveText(
      (modrinth + curseforge).toLocaleString('en-US') + ' downloads'
    );
    await expect(dialog.getByRole('link', { name: 'View on Modrinth' }))
      .toHaveAttribute('href', 'https://modrinth.com/mod/' + slug);
    await expect(dialog.getByRole('link', { name: 'View on CurseForge' }))
      .toHaveAttribute('href', 'https://www.curseforge.com/minecraft/mc-mods/' + slug);
  }
});

test('a menu session takes one history entry and preserves back and forward', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Menu' }).click();
  await dialog.getByText('Team').click();
  await expect(dialog.getByRole('heading')).toHaveText('Meet the Team');
  await dialog.getByText('Menu').click();
  await dialog.getByText('Timber Frames').click();
  await expect(page).toHaveURL('/#timber-frames');
  await expect.poll(() => page.locator('.wall').evaluate(canvas =>
    canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3])).toBe(255);
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await page.goForward();
  await expect(dialog).toHaveAccessibleName('Timber Frames');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await page.keyboard.press('n');
  await expect(dialog).toHaveAccessibleName("Traveller's Handbook");
});

test('direct links survive reload and close on the scene', async ({ page }) => {
  await page.goto('/#via-romana');
  await page.reload();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Via Romana');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page).toHaveURL('/');
  await page.evaluate(() => { location.hash = 'socials'; });
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Socials');
  await expect(page.locator('.item-avatar path')).toHaveCount(3);
});

test('the saved scene loads first and the alternate fades in on demand', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('scene', 'night'));
  const requests = [];
  page.on('request', request => requests.push(new URL(request.url()).pathname));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/night.webp', async route => {
    await gate;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.landscape').first()).toHaveAttribute('src', '/assets/scene/night.webp');
  expect(requests.filter(path => path.endsWith('/night.webp'))).toHaveLength(1);
  expect(requests.some(path => /day\.webp|\/altar\//.test(path))).toBe(false);
  release();
  await expect(page.locator('.alternate')).toHaveAttribute('src', '/assets/scene/day.webp');
  await page.getByRole('button', { name: 'Switch to bright mode' }).click();
  await expect(page.locator('.alternate')).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => localStorage.getItem('scene'))).toBe('day');
});

test('a direct altar link plays through even with the scene still loading', async ({ page }) => {
  await page.route('**/day.webp', () => {});
  await page.goto('/#enchanting-altar', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Altar-native Enchanting' })).toBeVisible();
  await expect(page.locator('.altar-book > img:last-child')).toHaveAttribute('src', /book_13\.webp$/);
  await expect(page.locator('.tally')).toHaveCount(0);
  await expect(page.getByText('Work in progress')).toBeVisible();
});

test('data saver skips prefetching and blocked storage still allows switching', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  });
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/');
  expect(requests.some(url => /night\.webp|\/altar\//.test(url))).toBe(false);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('.alternate')).toHaveCSS('opacity', '1');
  await page.locator('.pin').filter({ hasText: 'Via Romana' }).click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Via Romana');
});
