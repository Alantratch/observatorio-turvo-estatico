import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.argv[2] || 'http://localhost:4173/');
const routes = ['overview','population','economy','finance','procurement','employment',
  'education','health','social','security','environment','agriculture','catalog','about'];
const viewports = [
  {width:320,height:800}, {width:390,height:844}, {width:768,height:1024},
  {width:1024,height:768}, {width:1440,height:900},
];
const browser = await chromium.launch();
const failures = [];
const check = (ok, label, detail) => { if (!ok) failures.push({label,detail}); };
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({viewport, isMobile:viewport.width <= 440, hasTouch:viewport.width <= 440});
    for (const route of routes) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const label = viewport.width + 'px / ' + route;
      try {
        const url = new URL(base); url.hash = route;
        const response = await page.goto(url.href, {waitUntil:'domcontentloaded'});
        check(response?.ok(),label,'HTTP '+response?.status());
        await page.locator('main h1').waitFor({state:'visible'});
        await page.waitForFunction(() => {
          const main = document.querySelector('main');
          return main && !main.querySelector('.loading') &&
            !Array.from(main.querySelectorAll('[role=status]')).some(el => /^Carregando/i.test(el.textContent.trim())) &&
            main.querySelector('footer');
        });
        await page.evaluate(() => document.fonts.ready);
        const stats = await page.evaluate(() => {
          const root = document.documentElement, main = document.querySelector('main');
          const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
          const cells = [...main.querySelectorAll('th,td,caption')].filter(visible);
          const minCell = cells.length ? Math.min(...cells.map(el => parseFloat(getComputedStyle(el).fontSize))) : null;
          const fonts = [...document.fonts].filter(f => f.family.includes('Public Sans') && f.status === 'loaded');
          return {
            viewport:root.clientWidth, documentWidth:root.scrollWidth,
            font:getComputedStyle(main).fontFamily, publicSansLoaded:fonts.length > 0,
            minCell, tables:cells.length,
            themeColors:document.querySelectorAll('meta[name=theme-color]').length,
            loadError:main.innerText.includes('Os dados não carregaram'),
          };
        });
        check(stats.documentWidth <= stats.viewport + 1,label,'rolagem horizontal no documento: '+stats.documentWidth+' > '+stats.viewport);
        check(stats.publicSansLoaded && stats.font.includes('Public Sans'),label,'Public Sans não carregou');
        check(stats.minCell === null || stats.minCell >= 14,label,'célula abaixo de 14 px: '+stats.minCell);
        check(stats.themeColors === 1,label,'theme-color duplicado');
        check(!stats.loadError,label,'falha ao carregar indicadores');
        if (route === 'overview' && viewport.width <= 440) {
          const menu = page.locator('.menu-button');
          check(await menu.getAttribute('aria-label') === 'Abrir navegação',label,'rótulo inicial do menu incorreto');
          const box = await menu.boundingBox();
          check(box && box.width >= 44 && box.height >= 44,label,'alvo do menu menor que 44 px');
          check(!(await page.locator('.sidebar').isVisible()),label,'menu fechado ainda visível');
          await menu.click();
          await page.locator('.sidebar.open').waitFor({state:'visible'});
          check(await menu.getAttribute('aria-expanded') === 'true',label,'aria-expanded não atualizado');
          await page.keyboard.press('Escape');
          await page.locator('.sidebar').waitFor({state:'hidden'});
          check(await menu.getAttribute('aria-expanded') === 'false',label,'Escape não fechou o menu');
          await menu.click();
          await page.locator('.sidebar nav a[href="#population"]').click();
          await page.waitForURL('**/#population');
          await page.locator('.sidebar').waitFor({state:'hidden'});
          check(await page.locator('.sidebar nav a[href="#population"]').getAttribute('aria-current') === 'page',label,'rota não selecionada');
        }
        console.log(label,JSON.stringify(stats));
      } catch (error) {
        failures.push({label,detail:error.message});
      } finally {
        check(errors.length === 0,label,'erros JS: '+errors.join('; '));
        await page.close();
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
if (failures.length) console.error(JSON.stringify(failures,null,2));
assert.equal(failures.length,0,failures.length+' falha(s) de responsividade');
