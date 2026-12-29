import { test, expect } from '@playwright/test';
import counts from '../src/downloads.json' with { type: 'json' };

test.describe('portrait phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

  test('panning moves the markers and indicator but leaves the controls in place', async ({ page }) => {
    await page.goto('/');
    const panorama = page.locator('.panorama');
    const thumb = page.locator('.scroll-thumb');
    const offset = () => panorama.evaluate(el => el.scrollLeft);
    const thumbX = () => thumb.evaluate(el => el.offsetLeft);
    await expect(thumb).toBeVisible();
    const range = await panorama.evaluate(el => el.scrollWidth - el.clientWidth);
    expect(Math.abs(await offset() - range / 2)).toBeLessThan(1);
    const center = await thumbX();
    const handbook = await page.locator('.handbook').boundingBox();

    await panorama.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    await expect.poll(thumbX).toBeGreaterThan(center);
    await page.locator('.pin').filter({ hasText: 'Ender Sender' }).tap();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAccessibleName('Ender Sender');
    expect((await dialog.boundingBox()).width).toBeGreaterThan(350);
    await expect.poll(() => dialog.locator('canvas').evaluate(el =>
      Math.abs(el.height - el.width * el.clientHeight / el.clientWidth))).toBeLessThan(1);
    await page.goBack();
    await expect(dialog).toHaveCount(0);
    await page.getByTitle('Switch to dark mode').tap();
    expect(await offset()).toBe(range);
    expect(await page.locator('.handbook').boundingBox()).toEqual(handbook);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(thumb).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(offset).toBe(range);
  });

  test('the map rotates without distorting the paper or rotating the text', async ({ page }) => {
    await page.goto('/#via-romana');
    const paper = page.locator('.parchment .paper');
    await paper.evaluate(el => el.decode());
    const box = await paper.boundingBox();
    expect(box.width).toBeCloseTo(box.height, 0);
    await expect(paper).toHaveCSS('transform', 'matrix(0, 1, -1, 0, 0, 0)');
    await expect(page.locator('.parchment h2')).toHaveCSS('transform', 'none');
  });

  test('both books pan independently of the scene and skip zoom motion when requested', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.valley .panorama');
    const offset = await scene.evaluate(el => el.scrollLeft);
    for (const button of [page.locator('.handbook'), page.locator('.pin').filter({ hasText: 'Altar-native' })]) {
      await button.tap();
      const book = page.locator('dialog .panorama');
      const thumb = page.locator('dialog .scroll-thumb');
      await expect(thumb).toBeVisible();
      await expect(page.locator('.valley .scroll-indicator')).toHaveCSS('opacity', '0');
      expect(await book.evaluate(el => el.scrollLeft)).toBe(0);
      await book.evaluate(el => { el.scrollLeft = el.scrollWidth; });
      await expect.poll(() => thumb.evaluate(el => el.offsetLeft)).toBeGreaterThan(0);
      await expect(book.locator('.downloads')).toBeInViewport({ ratio: .95 });
      await page.touchscreen.tap(10, 60);
      await expect(book).toHaveCount(0);
      expect(await scene.evaluate(el => el.scrollLeft)).toBe(offset);
    }
  });

  test('touch selection fades once and the altar zoom overlaps the page turn', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const altar = page.locator('.hotspot').filter({ hasText: 'Altar-native' });
    await altar.locator('.pin').tap();
    const book = page.locator('.altar-book');
    await page.waitForFunction(() => {
      const spread = document.querySelector('.spread');
      const cover = spread?.querySelector('.altar-book > img:last-child');
      return cover && !cover.src.endsWith('book_13.webp') && spread.offsetWidth > innerWidth;
    });
    await expect(book.locator('img:last-child')).toHaveAttribute('src', /book_13\.webp$/);
    await expect(page.locator('dialog .scroll-indicator')).toBeVisible();
    await expect(altar.locator('.region')).toHaveCSS('opacity', '0');
    await page.touchscreen.tap(10, 60);
    await expect(book).toHaveCount(0);
    await expect(altar.locator('.region')).toHaveCSS('opacity', '0');
  });

  test('the initial HTML sizes the brand before React starts', async ({ page }) => {
    await page.route('**/*', route =>
      route.request().resourceType() === 'script' ? route.abort() : route.continue());
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(9, 9, 9)');
    await expect(page.locator('.brand img')).toHaveCSS('width', '88px');
  });
});

test('a narrow desktop pans the scene and open book with the mouse wheel', async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 800 });
  await page.goto('/');
  const scene = page.locator('.valley .panorama');
  const offset = () => scene.evaluate(el => el.scrollLeft);
  await expect(page.locator('.valley .scroll-thumb')).toBeVisible();
  const start = await offset();
  const firstStep = await scene.evaluate(el => new Promise(resolve => {
    el.addEventListener('scroll', () => resolve(el.scrollLeft), { once: true });
    for (let i = 0; i < 2; i++) {
      el.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, cancelable: true }));
    }
  }));
  expect(firstStep).toBeGreaterThan(start);
  expect(firstStep).toBeLessThan(start + 240);
  await expect.poll(offset).toBe(start + 240);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(240, 400);
  await page.mouse.wheel(0, -240);
  await expect.poll(offset).toBe(start);
  await page.mouse.wheel(-80, 0);
  await expect.poll(offset).toBe(start - 80);

  await page.keyboard.press('n');
  await expect(page.locator('dialog .scroll-thumb')).toBeVisible();
  await page.mouse.wheel(0, 120);
  await expect.poll(() => page.locator('dialog .panorama').evaluate(el => el.scrollLeft)).toBe(120);
  expect(await offset()).toBe(start - 80);

  await page.goto('/#philosophy');
  const panel = page.locator('.panel-body');
  await panel.hover();
  await page.mouse.wheel(0, 120);
  await expect.poll(() => panel.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
});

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

for (const [slug, width, height, left, top, right, bottom] of [
  ['enchanting-altar', 350, 250, 43, 35, 314, 215],
  ['travellers-handbook', 335, 220, 30, 20, 303, 200],
]) {
  test(`only the open book body keeps ${slug} open`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#' + slug);
    const book = page.locator('.spread > section');
    await expect(book).toBeVisible();
    const box = await book.boundingBox();
    const click = (x, y) => page.mouse.click(box.x + box.width * x / width, box.y + box.height * y / height);
    await click(left + 2, top + 2);
    await click(right - 2, bottom - 2);
    await expect(book).toBeVisible();
    for (const [x, y] of [[left - 2, height / 2], [right + 2, height / 2], [width / 2, top - 2], [width / 2, bottom + 2]]) {
      await page.goto('/#' + slug);
      await expect(book).toBeVisible();
      await click(x, y);
      await expect(book).toHaveCount(0);
    }
  });
}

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
