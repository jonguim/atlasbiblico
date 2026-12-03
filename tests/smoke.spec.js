const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const html = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href;
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
      page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
      await page.goto(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.app[style*="--drawer-peek-height"]').waitFor({ state: 'attached' });
      assert.equal(await page.locator('.app').evaluate(el => el.scrollWidth <= innerWidth), true, `${width}px horizontal overflow`);

      const chapter = page.locator('#chapterPicker summary');
      await chapter.click();
      await page.getByRole('button', { name: 'Josué 14', exact: true }).last().click();
      assert.match(await page.locator('#chapterName').innerText(), /Josué 14/);
      await page.locator('#mapNext').click();
      assert.match(await page.locator('#tag').innerText(), /JOSUÉ 14:/);
      const selectedTag = await page.locator('#tag').innerText();
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.locator('#tag').innerText(), selectedTag, `${width}px restored passage`);
      await page.locator('#mapPrev').click();
      assert.match(await page.locator('#tag').innerText(), /JOSUÉ 14:/);

      const zoom = page.locator('#zoomValue');
      await page.locator('#zoomReset').click();
      assert.match(await zoom.innerText(), /1,0×/);
      for (let i = 0; i < 12; i++) await page.locator('#zoomIn').click();
      assert.match(await zoom.innerText(), /6,0×/);
      const maxView = await page.locator('#atlas-map').getAttribute('viewBox');
      const checkCoverage = () => page.locator('#atlas-map').evaluate(el => {
        const { x, y, width, height } = el.viewBox.baseVal;
        const svg = el.getBoundingClientRect();
        const viewport = el.parentElement.getBoundingClientRect();
        return x >= -.001 && y >= -.001 && x + width <= 720.001 && y + height <= 690.001
          && Math.abs(width / height - svg.width / svg.height) < .001
          && Math.abs(viewport.width - svg.width) < 1 && Math.abs(viewport.height - svg.height) < 1;
      });
      assert.equal(await checkCoverage(), true, `${width}px coverage at maximum zoom`);
      await page.locator('#zoomIn').click();
      assert.equal(await page.locator('#atlas-map').getAttribute('viewBox'), maxView, `${width}px zoom upper bound`);
      for (let i = 0; i < 20; i++) await page.locator('#zoomOut').click();
      assert.match(await zoom.innerText(), /1,0×/);
      const minView = await page.locator('#atlas-map').getAttribute('viewBox');
      await page.locator('#zoomOut').click();
      assert.equal(await page.locator('#atlas-map').getAttribute('viewBox'), minView, `${width}px zoom lower bound`);
      assert.equal(await checkCoverage(), true, `${width}px coverage at minimum zoom`);
      await page.locator('#toggleGameMap').click();
      assert.equal(await page.locator('#toggleGameMap').getAttribute('aria-pressed'), 'false', `${width}px relief toggle off`);
      assert.equal(await page.locator('#classicTerrain').getAttribute('href'), 'assets/map-relief.webp');
      assert.equal(await page.locator('#classicTerrain').isVisible(), true);
      await page.locator('#toggleGameMap').click();
      assert.equal(await page.locator('#toggleGameMap').getAttribute('aria-pressed'), 'true', `${width}px relief toggle on`);
      await page.locator('#toggleFrontiers').click();
      assert.equal(await page.locator('#toggleFrontiers').getAttribute('aria-pressed'), 'false', `${width}px limits toggle`);
      await page.locator('#toggleFrontiers').click();

      await page.locator('#zoomReset').click();
      const map = page.locator('#atlas-map');
      const before = await map.evaluate(el => ({ rect: (() => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })(), viewBox: el.getAttribute('viewBox') }));
      await page.locator('#toggleReadingPanel').click();
      assert.equal(await page.locator('#drawerContent').isVisible(), true, `${width}px details open`);
      const overlap = await page.evaluate(() => {
        const m = document.querySelector('#atlas-map').getBoundingClientRect();
        const d = document.querySelector('#readingDrawer').getBoundingClientRect();
        return Math.min(m.bottom, d.bottom) > Math.max(m.top, d.top) && Math.min(m.right, d.right) > Math.max(m.left, d.left);
      });
      assert.equal(overlap, true, `${width}px drawer overlaps map`);
      for (const tab of ['passagens', 'leitura', 'comentarios', 'ligacoes', 'contexto', 'reis']) {
        await page.locator(`#mobileViews [data-view="${tab}"]`).click();
        assert.equal(await page.locator(`#mobileViews [data-view="${tab}"]`).getAttribute('aria-selected'), 'true', `${width}px ${tab} tab`);
      }
      const afterOpen = await map.evaluate(el => ({ rect: (() => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })(), viewBox: el.getAttribute('viewBox') }));
      assert.deepEqual(afterOpen, before, `${width}px map geometry changed when opening details`);
      await page.locator('#toggleReadingPanel').click();
      const afterClose = await map.evaluate(el => ({ rect: (() => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })(), viewBox: el.getAttribute('viewBox') }));
      assert.deepEqual(afterClose, before, `${width}px map geometry changed when closing details`);
      assert.equal(await page.locator('.app').evaluate(el => el.scrollWidth <= innerWidth), true, `${width}px horizontal overflow after interactions`);
      await chapter.click();
      await page.getByRole('button', { name: 'Juízes', exact: true }).click();
      assert.equal(await page.locator('#chapterOptions button:visible').count(), 21);
      await page.getByRole('button', { name: 'Juízes 4', exact: true }).click();
      const judgesTag = await page.locator('#tag').innerText();
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.locator('#tag').innerText(), judgesTag, `${width}px restored book and chapter`);
      assert.match(await page.locator('#chapterName').innerText(), /Juízes 4.*Débora/);
      assert.equal(await page.locator('#toggleFrontiers').isVisible(), false);
      await page.locator('#toggleReadingPanel').click();
      assert.equal(await page.locator('#mobileViews [data-view="reis"]').isVisible(), false);
      await page.locator('#mobileViews [data-view="leitura"]').click();
      assert.match(await page.locator('#readPassageLink').getAttribute('href'), /search=Ju%C3%ADzes\+4%3A4-16/);
      await page.locator('#mobileViews [data-view="contexto"]').click();
      assert.match(await page.locator('#studyHeading').innerText(), /Juízes 4/);
      await page.locator('#mobileViews [data-view="comentarios"]').click();
      assert.match(await page.locator('#comText').innerText(), /Débora|Barac|Sísera/);
      await page.locator('[data-author="keil"]').click();
      assert.match(await page.locator('#comText').innerText(), /monte Tabor/);
      assert.match(await page.locator('#comSource').getAttribute('href'), /kad\/judges\/4.htm/);
      await chapter.click();
      await page.getByRole('button', { name: 'Juízes 1', exact: true }).click();
      await page.locator('#mobileViews [data-view="leitura"]').click();
      const entries = await page.locator('#versePlaces > *').allTextContents();
      assert.deepEqual(entries.slice(0, 3), ['v. 4 · Bezeque', 'v. 7 · Jerusalém', 'v. 8 · Jerusalém']);
      await page.locator('#mobileViews [data-view="passagens"]').click();
      assert.equal(await page.locator('#timeline .bible-verse:visible').count(), 36);
      await page.locator('#timeline .bible-verse:visible').first().click();
      assert.equal(await page.locator('#tag').textContent(), 'JUÍZES 1:1');
      assert.match(await page.locator('#passageMapStatus').textContent(), /0 lugares/);
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.locator('#tag').textContent(), 'JUÍZES 1:1');
      await chapter.click();
      await page.getByRole('button', { name: 'Josué', exact: true }).click();
      await page.getByRole('button', { name: 'Josué 13', exact: true }).click();
      assert.match(await page.locator('#chapterName').innerText(), /Josué 13/);
      assert.equal(await page.locator('#toggleFrontiers').isVisible(), true);
      assert.equal(await page.locator('#gameTerrain').getAttribute('href'), 'assets/map-illustrated.png');
      const coast = await page.locator('#atlas-map').evaluate(map => {
        const land = map.querySelector('#territoryLandClip path');
        return {
          seaClipped: !land.isPointInFill(new DOMPoint(330, 60)),
          landIncluded: land.isPointInFill(new DOMPoint(410, 60)),
          clipApplied: getComputedStyle(map.querySelector('#frontierOverlay')).clipPath.includes('#territoryLandClip')
        };
      });
      assert.deepEqual(coast, { seaClipped: true, landIncluded: true, clipApplied: true });
      const ebal = page.locator('[data-id="ebal"]');
      const gerizim = page.locator('[data-id="gerizim"]');
      assert.ok(Number(await ebal.getAttribute('data-y')) < Number(await gerizim.getAttribute('data-y')));
      assert.ok(Math.abs(Number(await ebal.getAttribute('data-x')) - Number(await gerizim.getAttribute('data-x'))) < 1);
      assert.deepEqual(errors, [], `${width}px browser errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
