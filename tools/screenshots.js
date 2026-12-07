/* tools/screenshots.js — скриншоты страниц для самопроверки
   Запуск: node tools/screenshots.js [базовыйURL]
   Кадры: desktop 1440×900 и mobile 390×844, все ключевые страницы. */
const fs = require('fs');
const path = require('path');
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');

const BASE = process.argv[2] || 'http://localhost:8080';
const OUT = path.join(__dirname, '..', 'screenshots');

const PAGES = [
  ['home', '/'],
  ['catalog', '/catalog'],
  ['product', '/product?id=2'],
  ['compare', '/compare'],
  ['projects', '/projects'],
  ['about', '/about'],
  ['contacts', '/contacts'],
  ['delivery', '/delivery'],
  ['payment', '/payment'],
  ['warranty', '/warranty'],
  ['faq', '/faq'],
  ['privacy', '/privacy'],
  ['404', '/definitely-missing'],
  ['admin', '/admin'],
  ['admin-dashboard', '/admin']
];

/* Страницы, которым нужно состояние: сравнение с 3 товарами и админка после входа */
const SEED = {
  compare: () => { localStorage.setItem('n7_compare', JSON.stringify([2, 4, 9])); },
  'admin-dashboard': () => { sessionStorage.setItem('n7_admin_ok', '1'); }
};
const CLEAR = {
  compare: () => { localStorage.removeItem('n7_compare'); },
  'admin-dashboard': () => { sessionStorage.removeItem('n7_admin_ok'); }
};

const VIEWPORTS = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }]
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
    headless: 'shell'
  });

  const problems = [];
  for (const [vpName, viewport] of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport(viewport);
    page.on('console', msg => {
      if (msg.type() !== 'error') return;
      const src = (msg.location() && msg.location().url) || '';
      if (src.includes('definitely-missing')) return; /* наш тестовый 404 — ожидаемо */
      problems.push(`[console:${vpName}] ${msg.text()} @ ${src}`);
    });
    page.on('pageerror', err => problems.push(`[pageerror:${vpName}] ${err.message}`));
    page.on('requestfailed', req => problems.push(`[404:${vpName}] ${req.url()}`));

    page.on('response', res => {
      if (res.status() >= 400 && !res.url().includes('definitely-missing')) {
        problems.push(`[http${res.status()}:${vpName}] ${res.url()}`);
      }
    });

    for (const [name, url] of PAGES) {
      let resp = await page.goto(BASE + url, { waitUntil: 'networkidle0', timeout: 30000 });
      if (SEED[name]) {
        await page.evaluate(SEED[name]);
        resp = await page.reload({ waitUntil: 'networkidle0', timeout: 30000 });
      }
      /* Медленная пошаговая прокрутка: reveal-секции проявляются, lazy-картинки грузятся,
         smooth-scroll отключаем, иначе sticky-шапка попадает в середину кадра */
      await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto';
        const step = Math.floor(window.innerHeight * 0.8);
        for (let y = 0; y < document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 120));
        }
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise(r => setTimeout(r, 300));
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 250));
        /* дождаться всех изображений (≤5 с) */
        await Promise.race([
          Promise.all([...document.images].map(img =>
            img.complete ? null : new Promise(r => { img.onload = img.onerror = r; }))),
          new Promise(r => setTimeout(r, 5000))
        ]);
      });
      /* горизонтальный скролл? */
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 1) problems.push(`[h-scroll:${vpName}] ${url}: +${overflow}px`);

      const status = resp ? resp.status() : 0;
      const expect404 = name === '404';
      if (expect404 && status !== 404) problems.push(`[status] ${url} → ${status}, ожидался 404`);
      if (!expect404 && status !== 200) problems.push(`[status] ${url} → ${status}`);

      /* Полная мобильная страница: fixed-tabbar при склейке попадает в середину кадра,
         а запас под него оставляет пустую полосу — на время снимка убираем оба */
      let hideTab = null;
      if (vpName === 'mobile') {
        hideTab = await page.addStyleTag({ content: '.tabbar{display:none!important} body{padding-bottom:0!important}' });
      }
      await page.screenshot({
        path: path.join(OUT, `${name}-${vpName}.png`),
        fullPage: true
      });
      if (hideTab) await hideTab.evaluate(el => el.remove());
      if (vpName === 'mobile' && name === 'home') {
        /* отдельный кадр первого экрана — с sticky-панелью, как видит её покупатель */
        await page.screenshot({ path: path.join(OUT, `home-mobile-viewport.png`), fullPage: false });
      }
      if (CLEAR[name]) await page.evaluate(CLEAR[name]);
      process.stdout.write(`✓ ${name}-${vpName} (${status}${overflow > 1 ? ', H-SCROLL!' : ''})\n`);
    }
    await page.close();
  }

  await browser.close();
  console.log('\nСкриншоты:', fs.readdirSync(OUT).length, 'в', OUT);
  if (problems.length) {
    console.log('\nПРОБЛЕМЫ:');
    [...new Set(problems)].forEach(p => console.log(' ✗', p));
    process.exitCode = 1;
  } else {
    console.log('Проблем консели/ссылок/скролла не найдено.');
  }
})().catch(e => { console.error(e); process.exit(1); });
