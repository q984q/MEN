/* ============================================================
   tools/build.js — генератор HTML-стрей (dev-хелпер)
   Сайт работает без сборки: этот скрипт только собирает
   статические HTML из шаблонов. Запуск: node tools/build.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE_URL = 'https://n7construction.kz';
const WA = '77056002732';
const PHONE = '+77056002732';
const PHONE_D = '+7 (705) 600-27-32';

const JSONLD_BIZ = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'N7 CONSTRUCTION',
  description: 'Магазин светильников в Астане: люстры, бра, торшеры, трековые системы. Доставка за 1 день, монтаж, гарантия 24 месяца.',
  url: SITE_URL + '/',
  telephone: PHONE,
  image: SITE_URL + '/images/hero.jpg',
  address: { '@type': 'PostalAddress', addressLocality: 'Астана', addressCountry: 'KZ' },
  openingHours: 'Mo-Sa 10:00-19:00',
  priceRange: '7400-89000 KZT',
  areaServed: 'Астана, Казахстан'
});

function head({ title, desc, path: p, ogImage, jsonld, canonical }) {
  const canon = canonical || (SITE_URL + (p === '/' ? '/' : p));
  const img = ogImage || SITE_URL + '/images/hero.jpg';
  const ld = jsonld ? `\n  <script type="application/ld+json">\n  ${jsonld}\n  </script>` : '';
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${canon}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${img}">
  <meta property="og:url" content="${canon}">
  <meta property="og:site_name" content="N7 CONSTRUCTION">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230A0A0C'/%3E%3Ctext x='16' y='22' font-family='sans-serif' font-weight='bold' font-size='14' fill='%23FF5A5F' text-anchor='middle'%3EN7%3C/text%3E%3C/svg%3E">
  <link rel="preload" href="/fonts/unbounded-cyrillic-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/manrope-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/style.css?v=1">
  <script>document.documentElement.classList.add('js');</script>${ld}
</head>
<body data-page="${p.replace(/^\//, '').replace(/[^\w]/g, '_') || 'home'}">`;
}

const nav = (active) => `
<header class="header">
  <div class="container header__inner">
    <a class="logo" href="/" aria-label="N7 CONSTRUCTION — на главную"><span class="logo__n7">N7</span><span class="logo__word">CONSTRUCTION</span></a>
    <nav class="nav" aria-label="Основная навигация">
      <a href="/"${active === 'home' ? ' aria-current="page"' : ''}>Главная</a>
      <a href="/catalog"${active === 'catalog' ? ' aria-current="page"' : ''}>Каталог</a>
      <a href="/projects"${active === 'projects' ? ' aria-current="page"' : ''}>Проекты</a>
      <a href="/about"${active === 'about' ? ' aria-current="page"' : ''}>О компании</a>
      <a href="/contacts"${active === 'contacts' ? ' aria-current="page"' : ''}>Контакты</a>
    </nav>
    <a class="header__phone" href="tel:${PHONE}">${PHONE_D}</a>
    <div class="header__actions">
      <button type="button" class="icon-btn js-cart-open" aria-label="Открыть корзину">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M6 6L5 3H2"/></svg>
        <span class="cart-count js-cart-count">0</span>
      </button>
      <a class="btn btn--whatsapp btn--sm header__wa-desktop js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>
      <button type="button" class="icon-btn burger js-burger" aria-label="Открыть меню" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
</header>

<div class="mmenu js-mmenu" role="dialog" aria-label="Меню">
  <div class="mmenu__top">
    <a class="logo" href="/"><span class="logo__n7">N7</span><span class="logo__word">CONSTRUCTION</span></a>
    <button type="button" class="icon-btn js-mmenu-close" aria-label="Закрыть меню">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <nav class="mmenu__nav" aria-label="Мобильная навигация">
    <a href="/">Главная</a>
    <a href="/catalog">Каталог</a>
    <a href="/projects">Проекты</a>
    <a href="/about">О компании</a>
    <a href="/contacts">Контакты</a>
    <a href="/delivery">Доставка</a>
    <a href="/warranty">Гарантия</a>
    <a href="/faq">Вопросы и ответы</a>
  </nav>
  <div class="mmenu__foot">
    <a class="btn btn--outline btn--block" href="tel:${PHONE}">${PHONE_D}</a>
    <a class="btn btn--whatsapp btn--block js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a>
  </div>
</div>`;

const footer = `
<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__col">
        <h3>Каталог</h3>
        <ul>
          <li><a href="/catalog?cat=pendant">Подвесные</a></li>
          <li><a href="/catalog?cat=chandelier">Люстры</a></li>
          <li><a href="/catalog?cat=sconce">Бра</a></li>
          <li><a href="/catalog?cat=floor">Торшеры</a></li>
          <li><a href="/catalog?cat=track">Трековые</a></li>
          <li><a href="/catalog?cat=ceiling">Потолочные</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h3>Информация</h3>
        <ul>
          <li><a href="/projects">Проекты</a></li>
          <li><a href="/about">О компании</a></li>
          <li><a href="/delivery">Доставка</a></li>
          <li><a href="/payment">Оплата</a></li>
          <li><a href="/warranty">Гарантия и возврат</a></li>
          <li><a href="/faq">Вопросы и ответы</a></li>
          <li><a href="/privacy">Политика конфиденциальности</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h3>Контакты</h3>
        <ul>
          <li><a href="tel:${PHONE}">${PHONE_D}</a></li>
          <li><a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li>г. Астана, Казахстан</li>
          <li>ТОО «N7 CONSTRUCTION»</li>
        </ul>
      </div>
      <div class="footer__col">
        <h3>Режим работы</h3>
        <ul>
          <li>Пн–Сб: 10:00–19:00</li>
          <li>Вс — по договорённости</li>
          <li>Отвечаем в WhatsApp за 15 минут</li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© 2026 N7 CONSTRUCTION · ТОО «N7 CONSTRUCTION»</span>
      <a href="/privacy">Политика конфиденциальности</a>
    </div>
  </div>
</footer>`;

const tabbar = `
<nav class="tabbar" aria-label="Быстрые действия">
  <a href="/catalog">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
    Каталог
  </a>
  <a class="tabbar__wa js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.2c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.5-4.1-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2 .2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5s-.2.4-.3.6l-.5.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1.9 2 1.2 2.3 1.4.3.1.4.1.6-.1s.8-.9 1-1.2c.2-.3.4-.2.7-.1l1.9.9c.3.2.5.2.6.4s.1.7-.1 1.3z"/></svg>
    WhatsApp
  </a>
  <a href="tel:${PHONE}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.4 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.4 1.8.6 2.8.7a2 2 0 011.7 2z"/></svg>
    Позвонить
  </a>
</nav>

<div class="overlay js-overlay" aria-hidden="true"></div>
<aside class="drawer js-drawer" aria-label="Корзина">
  <div class="drawer__head">
    <h2>Корзина</h2>
    <button type="button" class="drawer__close js-drawer-close" aria-label="Закрыть корзину">×</button>
  </div>
  <div class="drawer__body js-cart-body"></div>
  <div class="drawer__foot">
    <div class="cart-total"><span>Итого</span><span class="js-cart-total">0 ₸</span></div>
    <button type="button" class="btn btn--whatsapp js-cart-wa">Оформить в WhatsApp</button>
    <button type="button" class="btn btn--outline js-drawer-close">Продолжить покупки</button>
  </div>
</aside>

<div class="modal" id="wa-fallback" role="dialog" aria-modal="true" aria-labelledby="wa-fb-title">
  <div class="modal__card">
    <h2 id="wa-fb-title">Переход в WhatsApp заблокирован</h2>
    <p class="muted">Скопируйте номер и напишите нам в приложении:</p>
    <span class="modal__num js-wa-num">${PHONE_D}</span>
    <div class="modal__actions">
      <button type="button" class="btn btn--primary js-wa-copy">Скопировать номер</button>
      <a class="btn btn--outline" href="https://wa.me/${WA}" target="_blank" rel="noopener">Попробовать снова</a>
      <button type="button" class="btn btn--ghost js-modal-close">Закрыть</button>
    </div>
  </div>
</div>

<script src="/js/data.js?v=1"></script>
<script src="/js/app.js?v=1"></script>
</body>
</html>`;

const crumbs = (items) => `
<div class="container"><nav class="crumbs js-crumbs" aria-label="Хлебные крошки"></nav></div>`;

function page({ title, desc, path: p, active, main, jsonld, scripts = '', bodyClass = '' }) {
  return head({ title, desc, path: p, jsonld }) +
    (bodyClass ? '' : '') +
    nav(active) +
    `<main${bodyClass ? ' class="' + bodyClass + '"' : ''}>` + main + '</main>' +
    footer + tabbar +
    (scripts ? '\n' + scripts : '') +
    '\n</body>\n</html>\n';
}

/* ---------- Контент страниц ---------- */

function catalogPage() {
  return page({
    title: 'Каталог светильников в Астане | N7 CONSTRUCTION',
    desc: '12 моделей светильников в наличии: люстры, бра, торшеры, трековые и потолочные. Фильтры по площади, цоколю и цене. Доставка по Астане за 1 день.',
    path: '/catalog',
    active: 'catalog',
    jsonld: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: 'Каталог светильников', url: SITE_URL + '/catalog',
      about: { '@type': 'LocalBusiness', name: 'N7 CONSTRUCTION' }
    }),
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Каталог светильников</h1>
        <p>12 моделей в наличии в Астане. Фильтруйте по площади комнаты, цоколю и цене — или напишите, подберём сами.</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>
  <section class="section sec-light">
    <div class="container">
      <div class="cat-layout">
        <aside class="filters" id="filters" aria-label="Фильтры каталога">
          <h2>Фильтры</h2>
          <div class="filters__group">
            <b>Категория</b>
            <div class="chip-row">
              <label class="chip"><input type="checkbox" class="js-f-cat" value="pendant" hidden> Подвесные</label>
              <label class="chip"><input type="checkbox" class="js-f-cat" value="chandelier" hidden> Люстры</label>
              <label class="chip"><input type="checkbox" class="js-f-cat" value="sconce" hidden> Бра</label>
              <label class="chip"><input type="checkbox" class="js-f-cat" value="floor" hidden> Торшеры</label>
              <label class="chip"><input type="checkbox" class="js-f-cat" value="track" hidden> Трековые</label>
              <label class="chip"><input type="checkbox" class="js-f-cat" value="ceiling" hidden> Потолочные</label>
            </div>
          </div>
          <div class="filters__group">
            <b>Цена, ₸</b>
            <div class="price-inputs">
              <input type="number" id="f-price-min" placeholder="от" min="0" inputmode="numeric" aria-label="Цена от">
              <span class="muted">—</span>
              <input type="number" id="f-price-max" placeholder="до" min="0" inputmode="numeric" aria-label="Цена до">
            </div>
          </div>
          <div class="filters__group">
            <b>Температура света</b>
            <div class="chip-row">
              <label class="chip"><input type="checkbox" class="js-f-temp" value="2700" hidden> 2700K тёплый</label>
              <label class="chip"><input type="checkbox" class="js-f-temp" value="3000" hidden> 3000K</label>
              <label class="chip"><input type="checkbox" class="js-f-temp" value="4000" hidden> 4000K</label>
            </div>
          </div>
          <div class="filters__group">
            <b>Цоколь</b>
            <div class="chip-row">
              <label class="chip"><input type="checkbox" class="js-f-base" value="E27" hidden> E27</label>
              <label class="chip"><input type="checkbox" class="js-f-base" value="E14" hidden> E14</label>
              <label class="chip"><input type="checkbox" class="js-f-base" value="GU10" hidden> GU10</label>
              <label class="chip"><input type="checkbox" class="js-f-base" value="LED" hidden> LED</label>
            </div>
          </div>
          <button type="button" class="btn btn--outline btn--sm btn--block filters__reset" id="filters-reset">Сбросить фильтры</button>
        </aside>
        <div>
          <div class="catalog-top">
            <p class="catalog-count" id="catalog-count" aria-live="polite">Найдено: <b>12</b> моделей</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn btn--outline btn--sm filters-toggle" id="filters-toggle" aria-expanded="false">Фильтры</button>
              <select id="f-sort" class="sort-select" aria-label="Сортировка">
                <option value="popular">Сначала популярные</option>
                <option value="price-asc">Цена: по возрастанию</option>
                <option value="price-desc">Цена: по убыванию</option>
                <option value="area-desc">Больше площадь освещения</option>
              </select>
            </div>
          </div>
          <div class="grid-products" id="catalog-grid"></div>
          <div class="center" id="catalog-empty" hidden style="padding:32px 0">
            <p class="muted">По этим фильтрам ничего не нашлось.</p>
          </div>
          <div class="center" style="margin-top:20px">
            <button type="button" class="btn btn--outline" id="catalog-more" hidden>Показать ещё</button>
          </div>
          <div class="cta-band" style="margin-top:32px">
            <div>
              <h2>Не нашли нужную модель?</h2>
              <p>Напишите площадь комнаты и бюджет — подберём варианты за 15 минут.</p>
            </div>
            <div class="cta-band__actions">
              <a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>`,
    scripts: '<script src="/js/catalog.js?v=1"></script>'
  });
}

function productPage() {
  return page({
    title: 'Товар — купить светильник в Астане | N7 CONSTRUCTION',
    desc: 'Карточка товара: характеристики, световой поток и площадь комнаты, цена и наличие. Доставка по Астане за 1 день, гарантия 24 месяца.',
    path: '/product',
    active: 'catalog',
    main: `
  <div class="container js-crumbs"></div>
  <section class="section sec-light" style="padding-top:16px">
    <div class="container" id="pdp-root"><h1>Светильник</h1><p class="muted">Загрузка карточки…</p></div>
  </section>
  <section class="section sec-white">
    <div class="container">
      <div class="head-row"><h2>Похожие товары</h2></div>
      <div id="pdp-similar"></div>
    </div>
  </section>
  <section class="section section--tight sec-light">
    <div class="container">
      <div class="cta-band">
        <div>
          <h2>Сомневаетесь с выбором?</h2>
          <p>Пришлите площадь комнаты — скажем, какой мощности хватит. Ответ за 15 минут.</p>
        </div>
        <div class="cta-band__actions">
          <a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Спросить в WhatsApp</a>
        </div>
      </div>
    </div>
  </section>`,
    scripts: '<script src="/js/product.js?v=1"></script>'
  });
}

function comparePage() {
  return page({
    title: 'Сравнение светильников — до 4 товаров | N7 CONSTRUCTION',
    desc: 'Сравните до 4 светильников по цене, мощности, люменам, площади и цоколю. Закажите подборку в один клик в WhatsApp.',
    path: '/compare',
    active: 'catalog',
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Сравнение товаров</h1>
        <p>До 4 моделей рядом: цена, мощность, люмены, площадь, цоколь и размеры.</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>
  <section class="section sec-light">
    <div class="container" id="compare-root"></div>
  </section>`,
    scripts: '<script src="/js/compare.js?v=1"></script>'
  });
}

function projectsPage() {
  const cases = [
    { img: 'project-cafe', title: 'Кофейня на 60 м²', meta: 'Астана, 2025 · подвесы + трек', text: 'Зал на 60 м²: подвесы над стойкой и посадкой, трек по периметру для акцентов. Светорасчёт, поставка, монтаж за 2 дня до открытия.' },
    { img: 'project-office', title: 'Офис на 120 м²', meta: 'Астана, 2025 · трековые системы', text: 'Открытая планировка: ряды треков с нейтральным светом 4000K над рабочими местами, переговорная — на тёплом 2700K.' },
    { img: 'project-apartment', title: 'Квартира 78 м²', meta: 'Астана, 2024 · люстры + бра', text: 'Полный комплект: люстра в гостиной, подвесы на кухне, бра в спальнях. Привезли, повесили, настроили яркость.' },
    { img: 'project-shop', title: 'Магазин одежды 45 м²', meta: 'Астана, 2024 · споты на треке', text: 'Витрины и примерочные на спотах 4000K: товар не искажает цвет, свет легко перенастроить под новую выкладку.' },
    { img: 'project-restaurant', title: 'Ресторан на 90 м²', meta: 'Астана, 2024 · декоративный свет', text: 'Зона бара и зал: декоративные подвесы, диммируемые сцены — «обед», «вечер», «поздний вечер».' },
    { img: 'project-house', title: 'Загородный дом', meta: 'Акмолинская обл., 2025 · полный комплект', text: 'Свет на первый и второй этаж, терраса и лестница. Собрали спецификацию по планам, привезли одной поставкой.' }
  ];
  return page({
    title: 'Проекты освещения объектов — Астана | N7 CONSTRUCTION',
    desc: 'Освещаем объекты под ключ: светорасчёт, спецификация, поставка и монтаж. Кофейни, офисы, магазины и рестораны в Астане. Счёт на ТОО.',
    path: '/projects',
    active: 'projects',
    jsonld: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Service',
      name: 'Освещение объектов под ключ',
      provider: { '@type': 'LocalBusiness', name: 'N7 CONSTRUCTION' },
      areaServed: 'Астана, Казахстан'
    }),
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Свет для вашего объекта — от расчёта до монтажа</h1>
        <p>Кафе, офисы, магазины, рестораны и дома. Считаем свет по плану, собираем спецификацию, ставим счёт на ТОО и монтируем сами.</p>
        <div class="hero__actions">
          <a class="btn btn--primary" href="#project-form">Осветить объект</a>
          <a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a>
        </div>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>

  <section class="section sec-light">
    <div class="container">
      <div class="head-row reveal"><h2>Выполненные объекты</h2></div>
      <div class="projects-strip reveal">
        ${cases.map(c => `
        <a class="proj-card" href="#project-form">
          <img src="/images/${c.img}.jpg" alt="${c.title}" width="600" height="450" loading="lazy">
          <span class="proj-card__cap">${c.title}<small>${c.meta}</small></span>
        </a>`).join('')}
      </div>
      <div class="prose reveal" style="margin-top:28px">
        <p class="muted">${cases.map(c => '<b>' + c.title + ':</b> ' + c.text).join('<br>')}</p>
      </div>
    </div>
  </section>

  <section class="section sec-white">
    <div class="container">
      <div class="head-row reveal"><h2>Что входит в проект</h2></div>
      <div class="steps reveal">
        <div class="step"><b>Светорасчёт</b><span>По вашему плану или фото помещения считаем освещённость по нормам — без «на глазок».</span></div>
        <div class="step"><b>Спецификация</b><span>Список моделей с ценами, мощностью и сроками. PDF или Excel — как удобно.</span></div>
        <div class="step"><b>Поставка и монтаж</b><span>Привозим, вешаем, подключаем, показываем сценарии. Один договор, один ответственный.</span></div>
      </div>
      <div class="two-col reveal" style="margin-top:32px">
        <div>
          <h3>Опт-условия для дизайнеров и прорабов</h3>
          <ul class="info-list">
            <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Отдельный прайс и сроки поставки</li>
            <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Счёт на ТОО, отсрочка по договорённости</li>
            <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Спецификация под проект в PDF</li>
            <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Резерв позиций на время ремонта</li>
          </ul>
        </div>
        <div>
          <h3>Как считаем бюджет</h3>
          <p class="muted">Средний чек на объект — от 200 000 ₸. Точную сумму называем после расчёта: она зависит от площади, типа потолков и выбранного стиля. Обещаем не «от 10 000», а конкретную цифру со спецификацией.</p>
          <p class="muted">Работаем по договору, даём гарантию 24 месяца на оборудование и работу.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section sec-light" id="project-form">
    <div class="container" style="max-width:760px">
      <div class="head-row reveal"><h2>Осветить объект</h2></div>
      <div class="form-card reveal">
        <form class="js-form" data-form="project" novalidate>
          <div class="form-grid">
            <div class="field">
              <label for="pj-name">Как к вам обращаться *</label>
              <input type="text" id="pj-name" name="name" data-required data-min="2" autocomplete="name" placeholder="Имя">
              <span class="field__err">Введите имя (минимум 2 символа)</span>
            </div>
            <div class="field">
              <label for="pj-phone">Телефон *</label>
              <input type="tel" id="pj-phone" name="phone" data-required autocomplete="tel" placeholder="+7 (___) ___-__-__">
              <span class="field__err">Введите телефон полностью</span>
            </div>
            <div class="field field--full">
              <label for="pj-msg">Объект и задача</label>
              <textarea id="pj-msg" name="message" placeholder="Например: кофейня 60 м², открытие через 3 недели, нужен свет зала и стойки"></textarea>
            </div>
            <div class="hp" aria-hidden="true">
              <label>Веб-сайт<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
            </div>
            <div class="field field--full">
              <label class="check">
                <input type="checkbox" name="consent">
                <span>Согласен на обработку персональных данных в соответствии с <a href="/privacy">политикой конфиденциальности</a></span>
              </label>
            </div>
            <div class="field field--full">
              <button type="submit" class="btn btn--primary btn--block">Отправить заявку</button>
            </div>
          </div>
        </form>
        <div class="form-ok" role="status">
          <b>Заявка отправлена.</b> Перезвоним в рабочее время в течение 15 минут. Не хотите ждать — напишите сразу:
          <div style="margin-top:10px">
            <button type="button" class="btn btn--whatsapp btn--sm js-form-wa">Написать в WhatsApp</button>
          </div>
        </div>
      </div>
    </div>
  </section>`
  });
}

function aboutPage() {
  return page({
    title: 'О компании — магазин света в Астане | N7 CONSTRUCTION',
    desc: 'N7 CONSTRUCTION: локальный магазин светильников в Астане с монтажом и гарантией 24 месяца. Как работаем, цифры, склад и команда.',
    path: '/about',
    active: 'about',
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Местный магазин света, а не маркетплейс</h1>
        <p>Подберём свет под вашу комнату и привезём. Если не подойдёт — заменим. Работаем в Астане с гарантией 24 месяца и монтажом.</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>

  <section class="section sec-light">
    <div class="container two-col">
      <div class="prose reveal">
        <h2>Кто мы</h2>
        <p>N7 CONSTRUCTION — команда, которая продаёт не «светильники», а готовое решение для комнаты. Не нужно разбираться в люменах и цоколях: скажите площадь и стиль — мы скажем, что повесить.</p>
        <p>Мы не онлайн-гипермаркет с тысячами позиций «под заказ из Китая». В наличии — проверенные модели, которые можно посмотреть, взять в руки и забрать сегодня.</p>
        <h2>Как работаем</h2>
        <ol>
          <li><b>Слушаем.</b> Площадь, комната, стиль, бюджет — 5 минут в WhatsApp.</li>
          <li><b>Считаем.</b> Показываем 2–3 варианта с ценами и люменами. Честно говорим, если чего-то не хватит.</li>
          <li><b>Привозим.</b> По Астане — за 1 день. Самовывоз — сегодня, если есть на складе.</li>
          <li><b>Вешаем.</b> Монтаж по запросу: повесим, подключим, проверим.</li>
          <li><b>Отвечаем.</b> Гарантия 24 месяца — пишете, решаем без «отправьте акт» и трёх недель ожидания.</li>
        </ol>
      </div>
      <div class="prose reveal">
        <div class="reasons" style="grid-template-columns:1fr 1fr">
          <div class="reason" style="background:var(--paper-2);border-color:var(--line)"><b style="color:var(--accent)">12</b><span style="color:var(--muted)">моделей в наличии прямо сейчас</span></div>
          <div class="reason" style="background:var(--paper-2);border-color:var(--line)"><b style="color:var(--accent)">24 мес.</b><span style="color:var(--muted)">гарантия на все светильники</span></div>
          <div class="reason" style="background:var(--paper-2);border-color:var(--line)"><b style="color:var(--accent)">1 день</b><span style="color:var(--muted)">доставка по Астане</span></div>
          <div class="reason" style="background:var(--paper-2);border-color:var(--line)"><b style="color:var(--accent)">15 мин</b><span style="color:var(--muted)">ответ в WhatsApp</span></div>
        </div>
        <div class="notice" style="margin-top:20px">
          <b>Честно про фото.</b> Фото товаров и объектов — временные, до съёмки. Оригинальные фото и видео со склада присылаем по запросу в WhatsApp.
        </div>
        <div style="margin-top:20px">
          <a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section sec-white">
    <div class="container">
      <div class="head-row reveal"><h2>Гарантии</h2></div>
      <div class="steps reveal">
        <div class="step"><b>Замена 14 дней</b><span>Не подошло по размеру или стилю — меняем без лишних вопросов.</span></div>
        <div class="step"><b>Гарантия 24 месяца</b><span>Брак и производственные дефекты — меняем или возвращаем деньги.</span></div>
        <div class="step"><b>Монтаж с гарантией</b><span>На работы — 12 месяцев. Приедем, если что-то отошло или гудит.</span></div>
      </div>
    </div>
  </section>`
  });
}

function contactsPage() {
  return page({
    title: 'Контакты — магазин света в Астане | N7',
    desc: 'Телефон, WhatsApp, адрес и часы работы N7 CONSTRUCTION в Астане. Реквизиты ТОО для оплаты по счёту. Заявка — за 15 минут.',
    path: '/contacts',
    active: 'contacts',
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Контакты</h1>
        <p>Быстрее всего — WhatsApp: отвечаем за 15 минут в рабочее время. Позвоните или оставьте заявку.</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>

  <section class="section sec-light">
    <div class="container two-col">
      <div class="reveal">
        <h2>Связаться</h2>
        <ul class="info-list" style="margin-bottom:24px">
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.4 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.4 1.8.6 2.8.7a2 2 0 011.7 2z"/></svg> <span><a href="tel:${PHONE}"><b>${PHONE_D}</b></a><br><span class="muted">Пн–Сб, 10:00–19:00</span></span></li>
          <li><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.2c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.5-4.1-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2 .2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5s-.2.4-.3.6l-.5.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1.9 2 1.2 2.3 1.4.3.1.4.1.6-.1s.8-.9 1-1.2c.2-.3.4-.2.7-.1l1.9.9c.3.2.5.2.6.4s.1.7-.1 1.3z"/></svg> <span><a href="https://wa.me/${WA}" target="_blank" rel="noopener" class="js-wa"><b>Написать в WhatsApp</b></a><br><span class="muted">Ответ за 15 минут</span></span></li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg> <span><b>г. Астана, Казахстан</b><br><span class="muted">Точный адрес склада — по запросу в WhatsApp</span></span></li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg> <span><b>Пн–Сб: 10:00–19:00</b><br><span class="muted">Вс — по договорённости</span></span></li>
        </ul>

        <h2>Реквизиты</h2>
        <table class="kv-table">
          <tr><th>Юр. лицо</th><td>ТОО «N7 CONSTRUCTION»</td></tr>
          <tr><th>БИН</th><td>указывается при выставлении счёта</td></tr>
          <tr><th>Оплата</th><td>Наличные, карта, счёт на ТОО</td></tr>
          <tr><th>Город</th><td>Астана, Республика Казахстан</td></tr>
        </table>
        <p class="muted" style="font-size:13px;margin-top:8px">Полные реквизиты для счёта высылаем менеджером вместе со счётом.</p>
      </div>

      <div class="reveal">
        <div class="form-card">
          <h2 style="margin-top:0">Оставить заявку</h2>
          <p class="muted" style="font-size:14px">Перезвоним в рабочее время за 15 минут. Или напишите сразу в WhatsApp — так быстрее.</p>
          <form class="js-form" data-form="contact" novalidate>
            <div class="form-grid">
              <div class="field">
                <label for="c-name">Как к вам обращаться *</label>
                <input type="text" id="c-name" name="name" data-required data-min="2" autocomplete="name" placeholder="Имя">
                <span class="field__err">Введите имя (минимум 2 символа)</span>
              </div>
              <div class="field">
                <label for="c-phone">Телефон *</label>
                <input type="tel" id="c-phone" name="phone" data-required autocomplete="tel" placeholder="+7 (___) ___-__-__">
                <span class="field__err">Введите телефон полностью</span>
              </div>
              <div class="field field--full">
                <label for="c-msg">Что подобрать?</label>
                <textarea id="c-msg" name="message" placeholder="Например: люстра в гостиную 20 м², бюджет до 100 000 ₸"></textarea>
              </div>
              <div class="hp" aria-hidden="true">
                <label>Веб-сайт<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
              </div>
              <div class="field field--full">
                <label class="check">
                  <input type="checkbox" name="consent">
                  <span>Согласен на обработку персональных данных в соответствии с <a href="/privacy">политикой конфиденциальности</a></span>
                </label>
              </div>
              <div class="field field--full">
                <button type="submit" class="btn btn--primary btn--block">Отправить заявку</button>
              </div>
            </div>
          </form>
          <div class="form-ok" role="status">
            <b>Заявка отправлена.</b> Перезвоним в течение 15 минут. Не хотите ждать — пишите:
            <div style="margin-top:10px">
              <button type="button" class="btn btn--whatsapp btn--sm js-form-wa">Написать в WhatsApp</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>`
  });
}

function infoPage({ title, desc, path: p, h1, lead, body, active }) {
  return page({
    title, desc, path: p, active: active || '',
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>${h1}</h1>
        <p>${lead}</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>
  <section class="section sec-light">
    <div class="container prose reveal">${body}</div>
  </section>`
  });
}

function deliveryPage() {
  return infoPage({
    title: 'Доставка по Астане и Казахстану | N7 CONSTRUCTION',
    desc: 'Доставка светильников по Астане за 1 день — 2 000 ₸, от 50 000 ₸ бесплатно. По РК от 2 дней. Самовывоз со склада в Астане.',
    path: '/delivery', h1: 'Доставка',
    lead: 'По Астане возим за 1 день, по Казахстану — от 2 дней. Самовывоз бесплатный.',
    body: `
      <h2>Условия доставки</h2>
      <table class="kv-table">
        <tr><th>Астана</th><td><b>1 день</b> после подтверждения заказа. Стоимость — 2 000 ₸, при заказе от 50 000 ₸ <b>бесплатно</b>. Доставляем вечером по согласованию.</td></tr>
        <tr><th>Другие города РК</th><td><b>от 2 дней</b>, транспортными компаниями (Авито Доставка, CDEK, попутный транспорт). Стоимость — от 3 500 ₸, считаем при заказе по городу получателя.</td></tr>
        <tr><th>Самовывоз</th><td>Со склада в Астане — <b>бесплатно</b>, в день заказа, если модель есть в наличии. Адрес и режим — в WhatsApp.</td></tr>
        <tr><th>Монтаж</th><td>Отдельная услуга: повесим, подключим, вывозим упаковку. От 15 000 ₸, считаем по объекту.</td></tr>
      </table>
      <h2>Как получить заказ</h2>
      <ol>
        <li>Менеджер подтверждает наличие и сумму в WhatsApp.</li>
        <li>Вы выбираете доставку или самовывоз и удобное время.</li>
        <li>Курьер звонит за 30 минут до приезда.</li>
        <li>Проверяете товар при получении — если что-то повреждено, не подписывайте и звоните нам.</li>
      </ol>
      <div class="notice">Срочная доставка в день заказа возможна, если модель на складе — спрашивайте в WhatsApp, постараемся.</div>
      <p style="margin-top:20px"><a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Уточнить доставку в WhatsApp</a></p>`
  });
}

function paymentPage() {
  return infoPage({
    title: 'Оплата: наличные, карта, счёт на ТОО | N7 CONSTRUCTION',
    desc: 'Оплата светильников в Астане: наличные, карта при получении, счёт на ТОО. Безопасно, с чеком и договором для юрлиц.',
    path: '/payment', h1: 'Оплата',
    lead: 'Наличные, карта и счёт на ТОО. Онлайн-оплаты на сайте нет — 95% сделок закрываем в переписке, так быстрее и безопаснее.',
    body: `
      <h2>Способы оплаты</h2>
      <table class="kv-table">
        <tr><th>Наличные</th><td>При получении заказа — курьеру или на складе. Чек выдаём всегда.</td></tr>
        <tr><th>Карта</th><td>Visa / Mastercard / UnionPay терминалом при получении или на складе.</td></tr>
        <tr><th>Счёт для ТОО</th><td>Выставляем счёт с реквизитами и договором. Отсрочка платежа — по договорённости для постоянных клиентов.</td></tr>
        <tr><th>Предоплата</th><td>Для позиций «под заказ» — предоплата 50%. Для наличных позиций предоплата не нужна.</td></tr>
      </table>
      <h2>Как проходит сделка</h2>
      <ol>
        <li>Согласовываем состав заказа и сумму в WhatsApp — это и есть подтверждение заказа.</li>
        <li>Вы получаете сумму, сроки и, при необходимости, счёт.</li>
        <li>Оплачиваете удобным способом.</li>
        <li>Мы привозим заказ, вы проверяете комплектность и подписываете накладную.</li>
      </ol>
      <h2>Оферта: что считается заказом</h2>
      <p>Заказом считается подтверждение состава и суммы в WhatsApp либо оплата по счёту. Сроки поставки указываются при подтверждении. Право на возврат — по <a href="/warranty">политике гарантии и возврата</a>. Ответственность сторон и порядок расчётов для юрлиц фиксируются в договоре поставки.</p>
      <div class="notice">Онлайн-оплата на сайте появится, когда пойдёт постоянный поток заказов. Сейчас это лишний риск и лишние комиссии — честно говорим заранее.</div>
      <p style="margin-top:20px"><a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Запросить счёт в WhatsApp</a></p>`
  });
}

function warrantyPage() {
  return infoPage({
    title: 'Гарантия 24 месяца и возврат | N7 CONSTRUCTION',
    desc: 'Гарантия на светильники 24 месяца. Как оформить возврат или замену: условия, сроки рассмотрения, пошаговая инструкция.',
    path: '/warranty', h1: 'Гарантия и возврат',
    lead: '24 месяца на оборудование, 12 месяцев на монтаж. Не подошло за 14 дней — меняем.',
    body: `
      <h2>Сроки</h2>
      <table class="kv-table">
        <tr><th>Гарантия на товар</th><td><b>24 месяца</b> с даты получения. Покрывает производственный брак и дефекты материалов.</td></tr>
        <tr><th>Гарантия на монтаж</th><td><b>12 месяцев</b>. Если в работах дефект — приедем и устраним бесплатно.</td></tr>
        <tr><th>Обмен без причины</th><td><b>14 дней</b>, если товар не использовался, сохранён вид и комплектность.</td></tr>
      </table>
      <h2>Что покрывается</h2>
      <ul>
        <li>Не включается, мигает, гудит не по вине подключения;</li>
        <li>Потемнело или отслоилось покрытие не от механических повреждений;</li>
        <li>Разбился элемент доставки — меняем в первый же день после получения;</li>
        <li>Не работает пульт, диммер или блок питания из комплекта.</li>
      </ul>
      <h2>Что не покрывается</h2>
      <ul>
        <li>Сколы, трещины и царапины от удара или падения;</li>
        <li>Следы влаги, если изделие не предназначено для ванной (смотрите IP в характеристиках);</li>
        <li>Самостоятельная замена ламп и подключение без электрика;</li>
        <li>Нatural-износ ламп — лампа E27/E14/GU10 считается расходником.</li>
      </ul>
      <h2>Как оформить возврат — пошагово</h2>
      <ol>
        <li>Напишите в WhatsApp номер заказа и опишите проблему, приложите фото или видео.</li>
        <li>Менеджер согласует способ решения: замена, ремонт или возврат денег.</li>
        <li>Заберём товар курьером (по Астане — бесплатно при подтверждённом гарантийном случае) или примем на складе.</li>
        <li>Решение — <b>в течение 5 рабочих дней</b> с момента получения товара. Деньги возвращаем тем же способом, каким платили.</li>
      </ol>
      <div class="notice">Сомневаетесь, гарантийный ли случай? Пришлите видео в WhatsApp до отправки — скажем сразу, что делать.</div>
      <p style="margin-top:20px"><a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Оформить возврат в WhatsApp</a></p>`
  });
}

function faqPage() {
  const groups = [
    {
      title: 'Выбор и подбор',
      items: [
        ['Как понять, какой мощности светильник нужен?', 'Норма для жилой комнаты — 300–500 лм/м². Умножьте площадь на 400 — получите примерный световой поток в люменах, а в карточке каждого товара указан его световой поток и площадь, на которую он рассчитан. Если лень считать — напишите площадь комнаты в WhatsApp, подберём за 15 минут.'],
        ['Что такое цветовая температура и что выбрать?', '2700K — тёплый, уютный свет для спальни и гостиной. 3000K — нейтрально-тёплый, универсальный для кухни. 4000K — холодный, рабочий: офис, мастерская, примерочная. В жилой комнате чаще берут 2700–3000K.'],
        ['Цоколь E27, E14, GU10, LED — в чём разница?', 'E27 и E14 — классические винтовые лампы, лампу можно заменить на более яркую. GU10 — штырьковый цоколь для спотов. LED — встроенный источник: лампа не меняется, но служит около 30 000 часов. Всё указано в характеристиках товара.'],
        ['Можно посмотреть товар перед покупкой?', 'Да, самовывоз со склада в Астане. Напишите в WhatsApp — подтвердим наличие и отложим на ваше имя.']
      ]
    },
    {
      title: 'Доставка',
      items: [
        ['Как быстро доставите по Астане?', 'На следующий день после подтверждения заказа, 2 000 ₸. При заказе от 50 000 ₸ доставка бесплатная. Курьер звонит за 30 минут до приезда.'],
        ['Доставляете по Казахстану?', 'Да, транспортными компаниями от 2 дней, стоимость — от 3 500 ₸, считаем по городу доставки.'],
        ['Есть ли самовывоз?', 'Да, бесплатный, в день заказа, если модель в наличии. Адрес и режим — в WhatsApp.']
      ]
    },
    {
      title: 'Оплата',
      items: [
        ['Как оплатить?', 'Наличные или карта при получении, счёт на ТОО для юрлиц. Для позиций «под заказ» — предоплата 50%.'],
        ['Дадите счёт и договор для ТОО?', 'Да. Выставляем счёт с реквизитами, работаем по договору поставки, отсрочка — по договорённости для постоянных клиентов.'],
        ['Почему нет онлайн-оплаты?', '95% сделок в этой нише закрываются в переписке: сначала консультация, потом оплата. Онлайн-касса — это комиссии и лишняя возня на старте. Добавим, когда пойдёт постоянный поток.']
      ]
    },
    {
      title: 'Монтаж',
      items: [
        ['Вы вешаете светильники?', 'Да, монтаж от 15 000 ₸: повесим, подключим, вывезем упаковку, настроим. На работы — гарантия 12 месяцев.'],
        ['Нужен ли электрик при покупке?', 'Если меняете светильник на аналог по цоколю — справитесь сами. Если тянете новый кабель или меняете проводку — лучше нашего электрика.']
      ]
    },
    {
      title: 'Гарантия и возврат',
      items: [
        ['Какая гарантия?', '24 месяца на товар, 12 месяцев на монтаж. Производственный брак меняем, ремонт или возврат — на выбор.'],
        ['Можно вернуть, если не подошло?', 'Да, в течение 14 дней при сохранении вида и комплектности. Напишите в WhatsApp — согласуем забор по Астане бесплатно.'],
        ['Что делать, если товар повреждён при доставке?', 'Не подписывайте накладную, сфотографируйте и позвоните нам. Заменим в тот же день, если модель на складе.']
      ]
    }
  ];
  let n = 0;
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: groups.flatMap(g => g.items.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    })))
  });
  const body = groups.map(g => `
      <h2>${g.title}</h2>
      <div class="acc">
        ${g.items.map(([q, a]) => {
          n++;
          return `<div class="acc__item">
          <button type="button" class="acc__btn" aria-expanded="false" aria-controls="faq-p${n}" id="faq-b${n}">${q}</button>
          <div class="acc__panel" id="faq-p${n}" role="region" aria-labelledby="faq-b${n}" hidden>${a}</div>
        </div>`;
        }).join('')}
      </div>`).join('') + `
      <div class="cta-band" style="margin-top:32px">
        <div><h2>Остался вопрос?</h2><p>Отвечаем в WhatsApp за 15 минут в рабочее время.</p></div>
        <div class="cta-band__actions">
          <a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Задать вопрос</a>
        </div>
      </div>`;

  return page({
    title: 'Вопросы и ответы — доставка, гарантия | N7',
    desc: 'Отвечаем на частые вопросы: как подобрать свет по площади, сроки доставки по Астане, оплата по счёту, монтаж и гарантия 24 месяца.',
    path: '/faq', h1: 'Вопросы и ответы',
    jsonld,
    main: `
  <section class="sec-dark hero hero--page">
    <div class="container">
      <div class="hero__content">
        <h1>Вопросы и ответы</h1>
        <p>15 вопросов, которые задают чаще всего: выбор, доставка, оплата, монтаж, гарантия.</p>
      </div>
    </div>
  </section>
  <div class="container js-crumbs"></div>
  <section class="section sec-light">
    <div class="container prose reveal">${body}</div>
  </section>`
  });
}

function privacyPage() {
  return infoPage({
    title: 'Политика конфиденциальности | N7 CONSTRUCTION',
    desc: 'Политика обработки персональных данных N7 CONSTRUCTION по закону РК: что собираем, зачем, сроки хранения и порядок отзыва согласия.',
    path: '/privacy', h1: 'Политика конфиденциальности',
    lead: 'Как N7 CONSTRUCTION обрабатывает ваши персональные данные — по закону Республики Казахстан «О персональных данных».',
    body: `
      <h2>1. Оператор данных</h2>
      <p>Оператор персональных данных — ТОО «N7 CONSTRUCTION», г. Астана, Республика Казахстан. Связь по вопросам данных: WhatsApp <a href="https://wa.me/${WA}" target="_blank" rel="noopener" class="js-wa">+${PHONE_D}</a>.</p>
      <h2>2. Что собираем</h2>
      <ul>
        <li><b>Имя</b> — когда вы оставляете заявку в форме;</li>
        <li><b>Номер телефона</b> — чтобы перезвонить по заявке;</li>
        <li><b>Текст сообщения</b> — если вы пишете его в форму;</li>
        <li><b>Технические данные</b> — обезличенные cookie и счётчик посещений (Яндекс.Метрика), для улучшения сайта.</li>
      </ul>
      <p>Платёжные данные, данные карт и документы на сайте <b>не собираются</b>: онлайн-оплаты нет, оплата проходит наличными, картой при получении или по счёту вне сайта.</p>
      <h2>3. Зачем и на каком основании</h2>
      <ul>
        <li>Чтобы ответить на вашу заявку и перезвонить — с вашего согласия, которое вы даёте чекбоксом в форме;</li>
        <li>Чтобы оформить заказ и доставку — для исполнения договора;</li>
        <li>Чтобы улучшать сайт — на основании обезличенной статистики.</li>
      </ul>
      <h2>4. Кому передаём</h2>
      <p>Не продаём и не передаём данные третьим лицам, кроме случаев, предусмотренных законом РК. Для доставки можем передать курьерской службе имя, телефон и адрес — только в объёме, нужном для доставки.</p>
      <h2>5. Сроки хранения</h2>
      <p>Данные из форм заявок храним <b>не более 1 года</b> с последнего контакта, затем удаляем. Бухгалтерские документы по сделкам храним в сроки, установленные законодательством РК.</p>
      <h2>6. Как отозвать согласие</h2>
      <ol>
        <li>Напишите в WhatsApp на <a href="https://wa.me/${WA}" target="_blank" rel="noopener" class="js-wa">+${PHONE_D}</a> или позвоните — «отозвать согласие на обработку данных».</li>
        <li>Мы удалим ваши данные в течение <b>3 рабочих дней</b> и подтвердим удаление сообщением.</li>
      </ol>
      <h2>7. Права субъекта данных</h2>
      <p>Вы вправе узнать, какие данные о вас хранятся, потребовать их исправления или удаления, а также отозвать согласие в любой момент. По всем обращениям отвечаем в течение 3 рабочих дней.</p>
      <h2>8. Cookie</h2>
      <p>Сайт использует cookie только для работы корзины и сравнения (данные хранятся в вашем браузере) и обезличенной аналитики. Отключить cookie можно в настройках браузера — тогда корзина и сравнение не будут сохраняться между визитами.</p>`
  });
}

function notFoundPage() {
  return page({
    title: 'Страница не найдена — 404 | N7 CONSTRUCTION',
    desc: 'Такой страницы нет. Посмотрите каталог светильников или вернитесь на главную — 12 моделей в наличии в Астане.',
    path: '/404', h1: '404',
    main: `
  <section class="sec-light">
    <div class="container"><div class="nf">
      <div class="nf__grid">
        <div class="nf__media">
          <img src="/images/404.jpg" alt="Выключенная лампа в тёмной комнате — страница не найдена" width="1376" height="768" decoding="async">
          <div class="nf__code" aria-hidden="true">404</div>
        </div>
        <div class="nf__body">
          <h1>Страница не найдена</h1>
          <p class="muted" style="max-width:420px;margin:0">Возможно, ссылка устарела или в адресе опечатка. Поищите по каталогу или перейдите сразу куда нужно:</p>
          <form class="nf__search" role="search" onsubmit="event.preventDefault();var q=this.q.value.trim();location.href='/catalog'+(q?'?q='+encodeURIComponent(q):'');">
            <input type="search" name="q" placeholder="Например: люстра или E27" aria-label="Поиск по каталогу">
            <button class="btn btn--primary" type="submit">Найти</button>
          </form>
          <div class="nf__hints">
            <a href="/catalog">Каталог</a>
            <a href="/?hit=1">Хиты</a>
            <a href="/delivery">Доставка</a>
            <a href="/faq">Вопросы</a>
            <a href="/contacts">Контакты</a>
          </div>
          <p style="margin:24px 0 0"><a class="btn btn--whatsapp js-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">Помогите найти товар</a></p>
        </div>
      </div>
    </div></div>
  </section>`
  });
}

function adminPage() {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Админка — N7 CONSTRUCTION</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230A0A0C'/%3E%3Ctext x='16' y='22' font-family='sans-serif' font-weight='bold' font-size='14' fill='%23FF5A5F' text-anchor='middle'%3EN7%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="/css/style.css?v=1">
</head>
<body data-page="admin">
  <header class="header">
    <div class="container header__inner">
      <a class="logo" href="/"><span class="logo__n7">N7</span><span class="logo__word">CONSTRUCTION</span></a>
      <div class="header__actions" style="margin-left:auto">
        <a class="btn btn--ghost btn--sm" href="/" style="color:#fff">На сайт</a>
      </div>
    </div>
  </header>

  <div class="admin">
    <h1>Админка каталога</h1>

    <div class="admin-gate" id="gate">
      <div class="form-card">
        <h2 style="font-size:18px">Вход</h2>
        <form id="login-form">
          <div class="field">
            <label for="pass">Пароль</label>
            <input type="password" id="pass" autocomplete="current-password" placeholder="Введите пароль">
          </div>
          <button class="btn btn--primary btn--block" type="submit" style="margin-top:12px">Войти</button>
          <p class="attempt-err" id="login-err" role="alert"></p>
        </form>
      </div>
    </div>

    <div id="panel" hidden>
      <div class="warn-box">
        <b>Важно:</b> изменения сохраняются в localStorage <b>этого браузера</b> и видны только вам.
        Чтобы каталог обновился для всех посетителей — нажмите «Выгрузить data.js» и замените файл
        <code>js/data.js</code> на сервере. Для совместного редактирования из разных устройств
        нужен бэкенд (Supabase / Vercel KV) — см. инструкцию.
      </div>

      <div class="admin-toolbar">
        <button type="button" class="btn btn--primary" id="btn-add">+ Добавить товар</button>
        <button type="button" class="btn btn--outline" id="btn-export">Выгрузить data.js</button>
        <button type="button" class="btn btn--ghost" id="btn-reset">Сбросить на эталон</button>
      </div>
      <p class="muted" id="count-info" style="margin-top:12px"></p>

      <div class="admin-list" id="admin-list"></div>

      <form class="admin-form" id="product-form" hidden>
        <h2 style="font-size:18px">Товар</h2>
        <div class="form-grid">
          <div class="field field--full"><label for="f-name">Название *</label><input type="text" id="f-name" required></div>
          <div class="field"><label for="f-cat">Категория</label>
            <select id="f-cat">
              <option value="pendant">Подвесные</option><option value="chandelier">Люстры</option>
              <option value="sconce">Бра</option><option value="floor">Торшеры</option>
              <option value="track">Трековые</option><option value="ceiling">Потолочные</option>
            </select>
          </div>
          <div class="field"><label for="f-price">Цена, ₸ *</label><input type="number" id="f-price" min="0" required></div>
          <div class="field"><label for="f-oldPrice">Старая цена (0 = нет)</label><input type="number" id="f-oldPrice" min="0"></div>
          <div class="field"><label for="f-badge">Бейдж</label>
            <select id="f-badge"><option value="">Нет</option><option>Хит</option><option>Новинка</option><option>Премиум</option></select>
          </div>
          <div class="field"><label for="f-temp">Температура, K</label><input type="number" id="f-temp" step="100"></div>
          <div class="field"><label for="f-power">Мощность, Вт</label><input type="number" id="f-power"></div>
          <div class="field"><label for="f-lumens">Световой поток, лм</label><input type="number" id="f-lumens"></div>
          <div class="field"><label for="f-area">Площадь, м²</label><input type="number" id="f-area"></div>
          <div class="field"><label for="f-base">Цоколь</label>
            <select id="f-base"><option>E27</option><option>E14</option><option>GU10</option><option>LED</option></select>
          </div>
          <div class="field"><label for="f-dims">Размеры</label><input type="text" id="f-dims" placeholder="Ø 70 × H 55 см"></div>
          <div class="field"><label for="f-material">Материал</label><input type="text" id="f-material"></div>
          <div class="field"><label for="f-color">Цвет</label><input type="text" id="f-color"></div>
          <div class="field"><label for="f-style">Стиль</label><input type="text" id="f-style"></div>
          <div class="field"><label for="f-img">Фото (путь)</label><input type="text" id="f-img" placeholder="images/p-aura.jpg"></div>
          <div class="field"><label for="f-w">Ширина, см</label><input type="number" id="f-w"></div>
          <div class="field"><label for="f-h">Высота, см</label><input type="number" id="f-h"></div>
          <div class="field field--full"><label class="check"><input type="checkbox" id="f-stock" checked><span>В наличии</span></label></div>
          <div class="field field--full"><label for="f-desc">Описание</label><textarea id="f-desc"></textarea></div>
        </div>
        <div class="admin-toolbar">
          <button class="btn btn--primary" type="submit">Сохранить</button>
          <button class="btn btn--ghost" type="button" id="btn-cancel">Отмена</button>
        </div>
      </form>

      <details style="margin-top:32px">
        <summary style="cursor:pointer;font-weight:700">Инструкция: как менять товары</summary>
        <div class="prose" style="margin-top:12px;font-size:14px">
          <ol>
            <li>Войдите по паролю, правьте товары кнопкой «Изменить».</li>
            <li>Изменения видны сразу в каталоге <b>этого браузера</b>.</li>
            <li>Чтобы изменения увидели все: «Выгрузить data.js» → заменить файл <code>js/data.js</code> на сервере (Vercel).</li>
            <li>Не удаляйте товары, которые лежат в чужих корзинах — id переиспользовать нельзя.</li>
          </ol>
        </div>
      </details>
    </div>
  </div>

  <script src="/js/data.js?v=1"></script>
  <script src="/js/admin.js?v=1"></script>
</body>
</html>
`;
}

/* ---------- Сборка ---------- */
const pages = [
  ['catalog.html', catalogPage()],
  ['product.html', productPage()],
  ['compare.html', comparePage()],
  ['projects.html', projectsPage()],
  ['about.html', aboutPage()],
  ['contacts.html', contactsPage()],
  ['delivery.html', deliveryPage()],
  ['payment.html', paymentPage()],
  ['warranty.html', warrantyPage()],
  ['faq.html', faqPage()],
  ['privacy.html', privacyPage()],
  ['404.html', notFoundPage()],
  ['admin.html', adminPage()]
];

/* Типографика: неразрывные пробелы в разрядах чисел («2 000 ₸») и между числом и единицей
   («24 месяца», «15 мин», «30 м²»). Только текстовые узлы — теги, атрибуты, <script>/<style> не трогаем. */
function typo(html) {
  const UNITS = '₸|%|м²|м|см|мм|лм|Вт|K|лк|часов|часа|час|ч|минут|минуты|мин|сек|с|шт|раз|месяца|месяцев|мес|года|лет|год|дней|дня|день|недели|недель|неделя|моделей|модели|варианта|вариантов|объектов|объекта|позиций';
  let raw = false;
  return html.split(/(<[^>]+>)/g).map(part => {
    if (part.startsWith('<')) {
      if (/^<(script|style|pre|code)\b/i.test(part)) raw = true;
      else if (/^<\/(script|style|pre|code)>/i.test(part)) raw = false;
      return part;
    }
    if (raw) return part;
    return part
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00A0')
      .replace(new RegExp('(\\d) (?=(?:' + UNITS + ')(?![а-яё]))', 'g'), '$1\u00A0');
  }).join('');
}

for (const [name, html] of pages) {
  fs.writeFileSync(path.join(ROOT, name), typo(html));
  console.log('✓', name);
}
console.log('Готово:', pages.length, 'страниц');
