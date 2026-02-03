const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

async function tap(page, selector, pointerId = 1) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`No bounding box for ${selector}`);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.dispatchEvent(selector, 'pointerdown', {
    pointerType: 'touch',
    pointerId,
    clientX: x,
    clientY: y
  });
  await page.dispatchEvent(selector, 'pointerup', {
    pointerType: 'touch',
    pointerId,
    clientX: x,
    clientY: y
  });
}

test('mobile flow: intro -> game -> final -> reveal', async ({ page }) => {
  const filePath = path.resolve(__dirname, '..', 'index.html');
  const fileUrl = pathToFileURL(filePath).toString();
  await page.goto(`${fileUrl}?test=1`);

  await expect(page.locator('#screen-intro')).toHaveClass(/active/);
  await expect(page.locator('#intro-headline')).toContainText('Sara');

  await page.evaluate(() => window.__test.moveNoButton());
  const isDodging = await page.evaluate(() =>
    document.getElementById('no-btn').classList.contains('dodging')
  );
  expect(isDodging).toBeTruthy();

  await tap(page, '#yes-btn');
  await expect(page.locator('#screen-game')).toHaveClass(/active/);

  await tap(page, '#help-btn');
  await expect(page.locator('#controls-overlay')).not.toHaveClass(/hidden/);
  await page.dispatchEvent('#controls-overlay', 'pointerup', {
    pointerType: 'touch',
    pointerId: 3,
    clientX: 4,
    clientY: 4
  });
  await expect(page.locator('#controls-overlay')).toHaveClass(/hidden/);

  const playBox = await page.locator('#play-area').boundingBox();
  if (!playBox) throw new Error('No play area box');
  const startX = playBox.x + playBox.width / 2;
  const startY = playBox.y + playBox.height * 0.7;

  await page.dispatchEvent('#play-area', 'pointerdown', {
    pointerType: 'touch',
    pointerId: 4,
    clientX: startX,
    clientY: startY
  });
  await page.dispatchEvent('#play-area', 'pointermove', {
    pointerType: 'touch',
    pointerId: 4,
    clientX: startX + 20,
    clientY: startY - 10
  });
  await page.dispatchEvent('#play-area', 'pointerup', {
    pointerType: 'touch',
    pointerId: 4,
    clientX: startX + 20,
    clientY: startY - 10
  });

  await expect.poll(async () => {
    const text = await page.textContent('#heart-count');
    return Number(text);
  }, { timeout: 10000 }).toBe(3);

  await expect(page.locator('#unlock-btn')).toBeVisible();
  await tap(page, '#unlock-btn', 5);
  await expect(page.locator('#screen-final')).toHaveClass(/active/);

  await tap(page, '#reveal-btn', 6);
  await expect(page.locator('#screen-choose')).toHaveClass(/active/);

  await tap(page, '.choice-card:nth-child(1)', 7);
  await expect(page.locator('#screen-code')).toHaveClass(/active/);
  await expect(page.locator('#secret-code')).toHaveText('PANDA-FUN');
});
