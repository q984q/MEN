/* Интеграционный тест сайта через jsdom: страницы, рендер, корзина, фильтры, формы */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole, requestInterceptor } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://n7construction.kz';

/* Локальный перехватчик запросов: абсолютные URL боевого домена → файлы репозитория */
function localFile(url) {
  const u = new URL(url);
  if (u.hostname !== 'n7construction.kz') return null;
  let p = decodeURIComponent(u.pathname).replace(/^\/+/, '');
  if (!p || p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  if (fs.existsSync(file + '.html')) return file + '.html';
  return null;
}
const localInterceptor = requestInterceptor((request) => {
  const file = localFile(request.url);
  if (file) {
    const ext = path.extname(file).toLowerCase();
    const types = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.woff2': 'font/woff2',
      '.xml': 'application/xml',
      '.txt': 'text/plain'
    };
    return new Response(fs.readFileSync(file), {
      headers: { 'Content-Type': types[ext] || 'application/octet-stream' }
    });
  }
  /* Неизвестный пустой ответ вместо сетевой ошибки */
  return new Response('', { status: 200, headers: { 'Content-Type': 'text/plain' } });
});
let failures = 0;
let passes = 0;

function ok(cond, label) {
  if (cond) { passes++; }
  else { failures++; console.error('  ✗ ' + label); }
}

async function loadPage(file, url) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.message || e)));
  vc.on('error', (...a) => errors.push(a.join(' ')));

  const dom = new JSDOM(html, {
    url: url || (BASE + '/' + file.replace('.html', '')),
    runScripts: 'dangerously',
    resources: { interceptors: [localInterceptor] },
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) });
      window.scrollTo = () => {};
      /* jsdom не реализует crypto.subtle — подставляем node webcrypto */
      if (!window.crypto || !window.crypto.subtle) {
        const { webcrypto } = require('crypto');
        Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
      }
      window.IntersectionObserver = class {
        constructor(cb) { this.cb = cb; }
        observe(el) { this.cb([{ isIntersecting: true, target: el }]); }
        unobserve() {} disconnect() {}
      };
      window.open = () => ({ closed: true });
    }
  });
  /* подождать загрузки скриптов */
  await new Promise(r => {
    if (dom.window.document.readyState === 'complete') r();
    else dom.window.addEventListener('load', r);
    setTimeout(r, 3000);
  });
  await new Promise(r => setTimeout(r, 250));
  return { dom, errors };
}

(async () => {
  console.log('== 1. Каждая страница загружается без ошибок JS ==');
  const pages = [
    ['index.html', BASE + '/'],
    ['catalog.html', BASE + '/catalog'],
    ['product.html', BASE + '/product?id=2'],
    ['compare.html', BASE + '/compare'],
    ['projects.html', BASE + '/projects'],
    ['about.html', BASE + '/about'],
    ['contacts.html', BASE + '/contacts'],
    ['delivery.html', BASE + '/delivery'],
    ['payment.html', BASE + '/payment'],
    ['warranty.html', BASE + '/warranty'],
    ['faq.html', BASE + '/faq'],
    ['privacy.html', BASE + '/privacy'],
    ['404.html', BASE + '/nope'],
    ['admin.html', BASE + '/admin']
  ];
  const loaded = {};
  for (const [f, u] of pages) {
    const { dom, errors } = await loadPage(f, u);
    loaded[f] = dom;
    ok(errors.length === 0, f + ' → ошибки: ' + errors.join(' | '));
    if (errors.length) console.error('  ✗ ' + f, errors);
    else console.log('  ✓ ' + f);
  }

  console.log('== 2. Главная: хиты отрендерились ==');
  {
    const doc = loaded['index.html'].window.document;
    const cards = doc.querySelectorAll('#hits-grid .p-card');
    ok(cards.length === 8, 'хитов 8, найдено ' + cards.length);
    ok(doc.querySelectorAll('.cats .cat-tile').length === 6, '6 категорий');
    ok(doc.querySelectorAll('.hero .btn').length >= 2, 'hero: 2 кнопки');
    ok(!!doc.querySelector('.tabbar'), 'sticky-панель есть');
  }

  console.log('== 3. Каталог: рендер, фильтр, счётчик, сортировка ==');
  {
    const win = loaded['catalog.html'].window;
    const doc = win.document;
    const cards = doc.querySelectorAll('#catalog-grid .p-card');
    ok(cards.length === 8, 'первая страница 8 карточек, найдено ' + cards.length);
    ok(doc.querySelector('#catalog-count').textContent.includes('12'), 'счётчик = 12');

    /* фильтр по категории */
    const cb = doc.querySelector('.js-f-cat[value="chandelier"]');
    cb.checked = true;
    cb.dispatchEvent(new win.Event('change', { bubbles: true }));
    const after = doc.querySelectorAll('#catalog-grid .p-card').length;
    ok(after === 2, 'люстры: 2 модели, найдено ' + after);
    ok(doc.querySelector('#catalog-count').textContent.includes('2'), 'счётчик обновился');

    /* сброс */
    doc.querySelector('#filters-reset').click();
    ok(doc.querySelectorAll('#catalog-grid .p-card').length === 8, 'после сброса снова 8');

    /* сортировка по цене ↑ */
    const sort = doc.querySelector('#f-sort');
    sort.value = 'price-asc';
    sort.dispatchEvent(new win.Event('change', { bubbles: true }));
    const firstPrice = doc.querySelector('#catalog-grid .p-card .price').textContent;
    ok(firstPrice.replace(/\u00A0/g,' ').includes('7 400'), 'самый дешёвый первый: ' + firstPrice);
  }

  console.log('== 3b. Каталог: текстовый поиск ?q= (с 404) ==');
  {
    const { dom, errors } = await loadPage('catalog.html', BASE + '/catalog?q=' + encodeURIComponent('люстра'));
    ok(errors.length === 0, 'catalog?q=люстра без ошибок');
    const doc = dom.window.document;
    const cards = doc.querySelectorAll('#catalog-grid .p-card').length;
    ok(cards >= 2 && cards < 12, 'по «люстра» меньше 12, но не 0: ' + cards);
    ok(!!doc.querySelector('#catalog-count .js-q-clear'), 'чип «Поиск: … ×» показан');
    doc.querySelector('#catalog-count .js-q-clear').click();
    ok(doc.querySelectorAll('#catalog-grid .p-card').length === 8, 'сброс поиска → снова 8 на первой странице');
    ok(!doc.querySelector('#catalog-count .js-q-clear'), 'чип скрыт после сброса');

    const miss = await loadPage('catalog.html', BASE + '/catalog?q=zzzz');
    ok(miss.errors.length === 0 && miss.dom.window.document.querySelector('#catalog-empty').hidden === false, 'ничего не найдено → пустое состояние');
  }

  console.log('== 4. Карточка товара: рендер, «хватит ли света», JSON-LD ==');
  {
    const win = loaded['product.html'].window;
    const doc = win.document;
    ok(!!doc.querySelector('#pdp-root h1'), 'h1 есть');
    ok(doc.querySelector('#pdp-root h1').textContent.includes('Кристалл'), 'товар = «Кристалл»');
    ok(!!doc.querySelector('.light-check'), 'блок «Хватит ли света»');
    ok(!doc.querySelector('#lc-area, #lc-btn'), 'калькулятора площади нет (исключено ТЗ)');
    ok(doc.querySelectorAll('.light-check .lc-fact').length === 3, 'три факта: лм / м² / лм/м²');
    ok(!!doc.querySelector('.light-check .js-wa[data-wa-id]'), 'из блока — переход в WhatsApp');
    ok(doc.querySelectorAll('.spec-table tr').length >= 10, 'таблица характеристик');
    ok(doc.querySelectorAll('#pdp-similar .p-card').length >= 3, 'похожие товары');

    const ld = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent));
    const prod = ld.find(x => x['@type'] === 'Product');
    ok(!!prod && prod.offers.price === 89000, 'JSON-LD Product с ценой');
  }

  console.log('== 5. Корзина: добавление, количество, перезагрузка ==');
  {
    const win = loaded['product.html'].window;
    const doc = win.document;
    doc.querySelector('.js-buy').click();
    await new Promise(r => setTimeout(r, 300));
    const cart = JSON.parse(win.localStorage.getItem('n7_cart') || '[]');
    ok(cart.length === 1 && cart[0].qty === 1, 'товар в корзине: ' + JSON.stringify(cart));
    ok(doc.querySelector('.js-cart-count').classList.contains('is-on'), 'бейдж корзины виден');

    /* новая «вкладка» — читаем то же localStorage через новый DOM с тем же storage?
       jsdom не разделяет storage между инстансами, поэтому эмулируем перезагрузку: */
    const cartRaw = win.localStorage.getItem('n7_cart');
    ok(!!cartRaw, 'переживает перезагрузку (записан в localStorage)');

    /* дровер открывается */
    doc.querySelector('.js-cart-open').click();
    ok(doc.querySelector('.js-drawer').classList.contains('is-on'), 'дровер открыт');
    ok(doc.querySelectorAll('.cart-row').length === 1, 'строка в дровере');
    /* инкремент */
    doc.querySelector('.js-qty-inc').click();
    const cart2 = JSON.parse(win.localStorage.getItem('n7_cart'));
    ok(cart2[0].qty === 2, 'количество = 2');
    /* удаление */
    doc.querySelector('.js-del').click();
    ok(JSON.parse(win.localStorage.getItem('n7_cart')).length === 0, 'удалено');
  }

  console.log('== 6. Сравнение: лимит 4 ==');
  {
    const win = loaded['catalog.html'].window;
    const doc = win.document;
    const btns = doc.querySelectorAll('.js-cmp-btn');
    for (let i = 0; i < 4; i++) btns[i].click();
    btns[5].click();
    const cmp = JSON.parse(win.localStorage.getItem('n7_compare') || '[]');
    ok(cmp.length === 4, 'максимум 4: ' + cmp.length);

    /* страница сравнения с этими данными — ручная проверка render через compare.js */
    const cw = loaded['compare.html'].window;
    cw.localStorage.setItem('n7_compare', JSON.stringify(cmp));
    /* compare.js уже отрендерился пустым; имитируем событие */
    cw.document.dispatchEvent(new cw.CustomEvent('n7:compare'));
    await new Promise(r => setTimeout(r, 100));
    ok(cw.document.querySelectorAll('.compare-table thead th').length === 5, 'таблица: 1 + 4 колонки');
  }

  console.log('== 7. Форма: валидация, honeypot, согласие ==');
  {
    const win = loaded['contacts.html'].window;
    const doc = win.document;
    const form = doc.querySelector('form.js-form');
    /* пустая отправка */
    form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 50));
    ok(form.querySelectorAll('.field.is-error').length >= 2, 'ошибки на пустых полях');
    ok(!doc.querySelector('.form-ok').classList.contains('is-on'), 'успех не показан');

    /* валидные данные */
    form.querySelector('[name="name"]').value = 'Айгуль';
    form.querySelector('[name="phone"]').value = '+7 (705) 123-45-67';
    form.querySelector('[name="consent"]').checked = true;
    form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 900));
    ok(doc.querySelector('.form-ok').classList.contains('is-on'), 'успех показан');
  }

  console.log('== 8. WhatsApp: ссылки и текст ==');
  {
    const win = loaded['index.html'].window;
    const doc = win.document;
    const wa = doc.querySelector('.hero .js-wa');
    ok(wa && wa.href.startsWith('https://wa.me/77056002732'), 'hero wa.me ссылка: ' + (wa && wa.href));
    ok(wa.getAttribute('target') === '_blank', 'target=_blank');
    ok(wa.getAttribute('rel') === 'noopener', 'rel=noopener');

    const text = win.N7.waProductText(win.N7.findProduct(2));
    ok(text.includes('Люстра «Кристалл»') && text.replace(/\u00A0/g,' ').includes('89 000'), 'текст о товаре: ' + text);
    const enc = win.N7.waUrl(text);
    ok(enc.includes('?text='), 'закодированный text присутствует');
  }

  console.log('== 9. Админка: ворота, пароль, список ==');
  {
    const dom = loaded['admin.html'];
    const win = dom.window;
    const doc = win.document;
    ok(!doc.querySelector('#gate').hidden, 'ворота показаны');
    ok(doc.querySelector('#panel').hidden, 'панель скрыта');
    ok(!fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8').includes('n7admin'), 'пароль открытым текстом не светится');

    doc.querySelector('#pass').value = 'wrong';
    doc.querySelector('#login-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 150));
    ok(doc.querySelector('#login-err').classList.contains('is-on'), 'неверный пароль → ошибка');

    doc.querySelector('#pass').value = 'n7admin';
    doc.querySelector('#login-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setTimeout(r, 200));
    ok(!doc.querySelector('#panel').hidden, 'верный пароль → панель');
    ok(doc.querySelectorAll('.admin-row').length === 12, 'список 12 товаров: ' + doc.querySelectorAll('.admin-row').length);
  }

  console.log('== 10. Аккордеон FAQ, крошки, мета ==');
  {
    const win = loaded['faq.html'].window;
    const doc = win.document;
    const btn = doc.querySelector('.acc__btn');
    btn.click();
    ok(btn.getAttribute('aria-expanded') === 'true', 'аккордеон открывается');
    ok(!doc.getElementById(btn.getAttribute('aria-controls')).hidden, 'панель видна');
    const faqLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)).find(x => x['@type'] === 'FAQPage');
    ok(!!faqLd && faqLd.mainEntity.length >= 15, 'FAQPage JSON-LD, вопросов: ' + (faqLd ? faqLd.mainEntity.length : 0));

    const c = loaded['product.html'].window.document.querySelector('.js-crumbs');
    ok(c && c.textContent.includes('Кристалл'), 'крошки с именем товара: ' + (c && c.textContent));
  }

  console.log('== 11. localStorage админки подхватывается каталогом ==');
  {
    const win = loaded['catalog.html'].window;
    const products = JSON.parse(JSON.stringify(win.N7_DEFAULT_PRODUCTS));
    products[0].price = 11111;
    win.localStorage.setItem('n7_products', JSON.stringify(products));
    const got = win.N7.getProducts();
    ok(got[0].price === 11111, 'каталог читает переопределение: ' + got[0].price);
    win.localStorage.removeItem('n7_products');
  }

  console.log('\n========================');
  console.log('Пройдено: ' + passes + ', провалено: ' + failures);
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
