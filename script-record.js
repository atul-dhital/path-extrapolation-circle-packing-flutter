const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  fs.mkdirSync(path.join('recordings', 'frames'), { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:8081', { waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('canvas', { timeout: 60000 });
  await page.waitForTimeout(2000);
  const canvas = page.locator('canvas').first();
  const box = await canvas.boundingBox();
  for (let i = 0; i < 30; i++) {
    if (box) {
      const x = box.x + box.width * (0.28 + 0.06 * Math.sin(i / 3.2));
      const y = box.y + box.height * (0.22 + 0.05 * Math.cos(i / 4.1));
      if (i === 0) {
        await page.mouse.move(x, y);
        await page.mouse.down();
      }
      if (i > 0 && i < 18) {
        await page.mouse.move(x + 100, y + 60, { steps: 8 });
      }
      if (i === 18) {
        await page.mouse.up();
      }
    }
    const file = path.join('recordings', 'frames', `frame_${String(i).padStart(4, '0')}.png`);
    await page.screenshot({ path: file, fullPage: false });
    await page.waitForTimeout(120);
  }
  await browser.close();
  console.log('FRAMES=' + fs.readdirSync(path.join('recordings', 'frames')).length);
})();