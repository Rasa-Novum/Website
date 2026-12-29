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

test('Back and Forward retrace menu pages, while Escape dismisses the whole dialog', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Menu' }).click();
  await dialog.getByText('Team').click();
  await expect(dialog.getByRole('heading')).toHaveText('Meet the Team');
  await page.goBack();
  await expect(page).toHaveURL('/#mods');
  await expect(dialog.locator('.catalog')).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/#team');
  await expect(dialog.getByRole('heading')).toHaveText('Meet the Team');
  await dialog.getByText('Menu').click();
  await expect(page).toHaveURL('/#mods');
  await dialog.getByText('Timber Frames').click();
  await expect(page).toHaveURL('/#timber-frames');
  await expect.poll(() => page.locator('.wall').evaluate(canvas =>
    canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3])).toBe(255);
  await page.goBack();
  await expect(dialog.locator('.catalog')).toBeVisible();
  await expect(page).toHaveURL('/#mods');
  await page.goForward();
  await expect(dialog).toHaveAccessibleName('Timber Frames');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await page.keyboard.press('n');
  await expect(dialog).toHaveAccessibleName("Traveller's Handbook");
});

test('returning via Menu does not add a history loop', async ({ page }) => {
  await page.goto('/?source=test');
  await page.getByRole('button', { name: 'Menu' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Socials').click();
  await dialog.getByText('Menu').click();
  await expect(dialog.locator('.catalog')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/?source=test');
  await expect(dialog).toHaveCount(0);
});

test('a direct menu link supports Back and dismissal after reloading a child', async ({ page }) => {
  await page.goto('/#mods');
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Team').click();
  await expect(dialog).toHaveAccessibleName('Team');
  await page.reload();
  await page.goBack();
  await expect(page).toHaveURL('/#mods');
  await expect(dialog.locator('.catalog')).toBeVisible();
  await page.goForward();
  await expect(dialog).toHaveAccessibleName('Team');
  await page.mouse.click(5, 5);
  await expect(page).toHaveURL('/');
  await expect(dialog).toHaveCount(0);
});

test('menu pages keep the dialog open and scroll inside its frame', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#mods');
  const dialog = page.getByRole('dialog');
  const original = await dialog.elementHandle();
  for (const name of ['Philosophy', 'Team']) {
    await dialog.getByText(name, { exact: true }).click();
    await expect(dialog).toHaveAccessibleName(name);
    const body = dialog.locator('.panel-body');
    // At 1280px the highlight extends 2.3px into the panel.
    expect(await body.evaluate(el => el.clientTop)).toBeGreaterThanOrEqual(3);
    await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
    expect(await body.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    expect(await dialog.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    await dialog.getByText('Menu').click();
    await expect(dialog.locator('.catalog')).toBeVisible();
    expect(await original.evaluate(el => el.matches(':modal'))).toBe(true);
  }
});

test('direct links survive reload and close on the scene', async ({ page }) => {
  await page.goto('/#via-romana');
  await page.reload();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Via Romana');
  await expect(page.getByRole('button', { name: 'Close' })).toHaveCount(0);
  await page.mouse.click(5, 5);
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

test('only the fully opened altar rectangle keeps the dialog open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#enchanting-altar');
  const book = page.locator('.altar-book');
  await expect(book).toBeVisible();
  const box = await book.boundingBox();
  const click = (x, y) => page.mouse.click(box.x + box.width * x / 350, box.y + box.height * y / 250);
  await click(45, 37);
  await click(312, 213);
  await expect(book).toBeVisible();
  for (const [x, y] of [[41, 125], [316, 125], [175, 33], [175, 217]]) {
    await page.goto('/#enchanting-altar');
    await expect(book).toBeVisible();
    await click(x, y);
    await expect(book).toHaveCount(0);
  }
});

test('dialog sounds follow navigation once and skip the initial deep link', async ({ page }) => {
  await page.addInitScript(() => {
    window.cues = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      window.cues.push(this.src.split('/').pop());
      return play.call(this);
    };
  });
  const cues = () => page.evaluate(() => window.cues.splice(0));
  await page.goto('/#via-romana');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await cues()).toEqual([]);
  await page.mouse.click(5, 5);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await cues()).toEqual(['open_flip3.mp3']);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog').getByText('Via Romana').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Via Romana');
  expect(await cues()).toEqual(['click_stereo.mp3', 'open_flip1.mp3']);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await cues()).toEqual(['open_flip3.mp3']);
});

test('mute survives reload and silences all dialog layers until unmuted', async ({ page }) => {
  const audio = [];
  page.on('request', request => {
    if (request.url().includes('/assets/sounds/')) audio.push(request.url());
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Mute sounds', exact: true }).click();
  await page.reload();
  const unmute = page.getByRole('button', { name: 'Unmute sounds' });
  await expect(unmute).toBeVisible();
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog').getByText('Altar-native Enchanting').click();
  await expect(page.locator('.altar-book')).toBeVisible();
  await page.keyboard.press('Escape');
  await unmute.click();
  expect(audio).toEqual([]);
  const sound = page.waitForRequest('**/sounds/item/book/open_flip2.mp3');
  await page.keyboard.press('n');
  await sound;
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
  await page.getByRole('button', { name: 'Mute sounds', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unmute sounds' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('.alternate')).toHaveCSS('opacity', '1');
  await page.locator('.pin').filter({ hasText: 'Via Romana' }).click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Via Romana');
});
