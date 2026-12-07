/* ============================================================
   N7 CONSTRUCTION — общие функции сайта
   Корзина · сравнение · WhatsApp · формы · тосты · UI
   ============================================================ */
(function () {
  'use strict';

  var SITE = window.N7_SITE || {};
  var LS_CART = 'n7_cart';
  var LS_CMP = 'n7_compare';
  var CMP_MAX = 4;

  /* ---------- Утилиты ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function fmtPrice(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') + '\u00A0₸';
  }
  function getProducts() {
    return window.N7_getProducts ? window.N7_getProducts() : (window.N7_DEFAULT_PRODUCTS || []);
  }
  function findProduct(id) {
    var list = getProducts();
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i];
    return null;
  }
  function categoryNames() {
    var map = {};
    (window.N7_CATEGORIES || []).forEach(function (c) { map[c.id] = c.name; });
    return map;
  }
  function readLS(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* приватный режим */ }
  }

  /* ---------- Тост ---------- */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------- Корзина ---------- */
  function getCart() { return readLS(LS_CART, []); }
  function setCart(cart) {
    writeLS(LS_CART, cart);
    updateCartBadge();
    document.dispatchEvent(new CustomEvent('n7:cart'));
  }
  function cartCount() {
    return getCart().reduce(function (s, r) { return s + r.qty; }, 0);
  }
  function cartTotal() {
    return getCart().reduce(function (s, r) {
      var p = findProduct(r.id);
      return s + (p ? p.price * r.qty : 0);
    }, 0);
  }
  function addToCart(id, qty) {
    qty = qty || 1;
    var cart = getCart();
    var row = null;
    for (var i = 0; i < cart.length; i++) if (String(cart[i].id) === String(id)) { row = cart[i]; break; }
    if (row) row.qty += qty; else cart.push({ id: String(id), qty: qty });
    setCart(cart);
    toast('Добавлено в корзину');
  }
  function setQty(id, qty) {
    var cart = getCart();
    cart = cart.map(function (r) {
      if (String(r.id) === String(id)) r.qty = Math.max(0, qty);
      return r;
    }).filter(function (r) { return r.qty > 0; });
    setCart(cart);
  }
  function removeFromCart(id) {
    setCart(getCart().filter(function (r) { return String(r.id) !== String(id); }));
    toast('Удалено из корзины');
  }
  function updateCartBadge() {
    var n = cartCount();
    $$('.js-cart-count').forEach(function (el) {
      el.textContent = n > 99 ? '99+' : String(n);
      el.classList.toggle('is-on', n > 0);
    });
  }

  /* ---------- Сравнение ---------- */
  function getCmp() { return readLS(LS_CMP, []); }
  function setCmp(list) {
    writeLS(LS_CMP, list);
    updateCmpButtons();
    document.dispatchEvent(new CustomEvent('n7:compare'));
  }
  function toggleCompare(id) {
    var list = getCmp();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (String(list[i]) === String(id)) { idx = i; break; }
    if (idx >= 0) {
      list.splice(idx, 1);
      setCmp(list);
      toast('Убрано из сравнения');
      return;
    }
    if (list.length >= CMP_MAX) {
      toast('Можно сравнить до ' + CMP_MAX + ' товаров');
      return;
    }
    list.push(String(id));
    setCmp(list);
    toast('Добавлено к сравнению');
  }
  function updateCmpButtons() {
    var list = getCmp().map(String);
    $$('.js-cmp-btn').forEach(function (btn) {
      var on = list.indexOf(String(btn.dataset.id)) >= 0;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('title', on ? 'Убрать из сравнения' : 'Добавить к сравнению');
    });
  }

  /* ---------- WhatsApp ---------- */
  function waUrl(text) {
    return 'https://wa.me/' + (SITE.whatsapp || '') + '?text=' + encodeURIComponent(text);
  }
  function productUrl(p) {
    var base = SITE.siteUrl || location.origin;
    return base + '/product?id=' + p.id;
  }
  function waProductText(p) {
    return 'Здравствуйте! Интересует ' + p.name + ', ' + fmtPrice(p.price) + ', ' + productUrl(p);
  }
  function waCartText() {
    var cart = getCart();
    if (!cart.length) return 'Здравствуйте! Есть вопрос по каталогу светильников N7 CONSTRUCTION.';
    var lines = ['Здравствуйте! Хочу заказать:'];
    cart.forEach(function (r) {
      var p = findProduct(r.id);
      if (p) lines.push('• ' + p.name + ' × ' + r.qty + ' — ' + fmtPrice(p.price * r.qty));
    });
    lines.push('Итого: ' + fmtPrice(cartTotal()));
    return lines.join('\n');
  }

  /* ---------- Открытие WhatsApp с фолбэком ---------- */
  function openWhatsApp(text) {
    var url = waUrl(text);
    var win = null;
    try { win = window.open(url, '_blank', 'noopener'); } catch (e) { win = null; }
    if (!win) showWaFallback(text);
    notify('whatsapp_click', { text: text });
  }
  function showWaFallback(text) {
    var modal = $('#wa-fallback');
    if (!modal) return;
    var numEl = $('.js-wa-num', modal);
    if (numEl) numEl.textContent = '+' + (SITE.phone || '');
    var copyBtn = $('.js-wa-copy', modal);
    if (copyBtn) {
      copyBtn.onclick = function () {
        var num = '+' + (SITE.phone || '');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(num).then(function () { toast('Номер скопирован'); },
            function () { toast('Скопируйте вручную: ' + num); });
        } else { toast('Скопируйте вручную: ' + num); }
      };
    }
    modal.classList.add('is-on');
    var close = $('.js-modal-close', modal);
    if (close) close.focus();
  }
  function initWaFallback() {
    var modal = $('#wa-fallback');
    if (!modal) return;
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('.js-modal-close')) modal.classList.remove('is-on');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') modal.classList.remove('is-on');
    });
  }

  /* ---------- Telegram-уведомления (через /api/notify) ---------- */
  var waClickSent = false;
  function notify(type, data) {
    /* Дедупликация кликов WhatsApp в течение одной страницы —
       уведомление одно, дальше считает аналитика */
    if (type === 'whatsapp_click') {
      if (waClickSent) return;
      waClickSent = true;
    }
    var payload = {
      type: type,
      page: location.pathname + location.search,
      ua: navigator.userAgent,
      ts: new Date().toISOString()
    };
    if (data) Object.keys(data).forEach(function (k) { payload[k] = data[k]; });
    try {
      fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () { /* уведомление не критично для пользователя */ });
    } catch (e) { /* ignore */ }
  }

  /* ---------- Дровер корзины ---------- */
  function renderCartDrawer() {
    var body = $('.js-cart-body');
    if (!body) return;
    var cart = getCart();
    if (!cart.length) {
      body.innerHTML = '<p class="cart-empty">Корзина пуста.<br>Выберите товар в каталоге.</p>';
    } else {
      body.innerHTML = cart.map(function (r) {
        var p = findProduct(r.id);
        if (!p) return '';
        return '' +
          '<div class="cart-row" data-id="' + p.id + '">' +
            '<a href="/product?id=' + p.id + '"><img src="' + p.img + '" alt="' + esc(p.name) + '" width="64" height="64" loading="lazy"></a>' +
            '<div>' +
              '<a class="cart-row__name" href="/product?id=' + p.id + '">' + esc(p.name) + '</a>' +
              '<div class="cart-row__price">' + fmtPrice(p.price * r.qty) + '</div>' +
              '<div class="qty">' +
                '<button type="button" class="js-qty-dec" aria-label="Меньше">−</button>' +
                '<span>' + r.qty + '</span>' +
                '<button type="button" class="js-qty-inc" aria-label="Больше">+</button>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="cart-row__del js-del">Убрать</button>' +
          '</div>';
      }).join('');
    }
    var totalEl = $('.js-cart-total');
    if (totalEl) totalEl.textContent = fmtPrice(cartTotal());
    var waBtn = $('.js-cart-wa');
    if (waBtn) waBtn.disabled = !cart.length;
  }
  function openDrawer() {
    renderCartDrawer();
    $('.js-overlay').classList.add('is-on');
    $('.js-drawer').classList.add('is-on');
    document.body.style.overflow = 'hidden';
    var close = $('.js-drawer-close');
    if (close) close.focus();
  }
  function closeDrawer() {
    $('.js-overlay').classList.remove('is-on');
    $('.js-drawer').classList.remove('is-on');
    document.body.style.overflow = '';
  }
  function initDrawer() {
    var drawer = $('.js-drawer');
    if (!drawer) return;
    $$('.js-cart-open').forEach(function (b) { b.addEventListener('click', openDrawer); });
    $('.js-overlay').addEventListener('click', closeDrawer);
    $$('.js-drawer-close').forEach(function (b) { b.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    $('.js-cart-body').addEventListener('click', function (e) {
      var row = e.target.closest('.cart-row');
      if (!row) return;
      var id = row.dataset.id;
      var cart = getCart();
      var cur = 0;
      cart.forEach(function (r) { if (String(r.id) === String(id)) cur = r.qty; });
      if (e.target.closest('.js-qty-inc')) setQty(id, cur + 1);
      else if (e.target.closest('.js-qty-dec')) setQty(id, cur - 1);
      else if (e.target.closest('.js-del')) removeFromCart(id);
      renderCartDrawer();
    });
    var waBtn = $('.js-cart-wa');
    if (waBtn) waBtn.addEventListener('click', function () {
      notify('order', { source: 'cart', total: cartTotal(), items: cartCount() });
      openWhatsApp(waCartText());
    });
    document.addEventListener('n7:cart', renderCartDrawer);
  }

  /* ---------- Мобильное меню ---------- */
  function initMobileMenu() {
    var m = $('.js-mmenu');
    if (!m) return;
    var open = $('.js-burger');
    var close = $('.js-mmenu-close');
    function setOpen(v) {
      m.classList.toggle('is-open', v);
      document.body.style.overflow = v ? 'hidden' : '';
      if (open) open.setAttribute('aria-expanded', v ? 'true' : 'false');
    }
    if (open) open.addEventListener('click', function () { setOpen(true); });
    if (close) close.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- Аккордеон ---------- */
  function initAccordions() {
    $$('.acc__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ---------- Появление секций ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Формы ---------- */
  function initForms() {
    $$('form.js-form').forEach(function (form) {
      var phone = form.querySelector('input[name="phone"]');
      if (phone) maskPhone(phone);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;

        /* honeypot */
        var hp = form.querySelector('input[name="website"]');
        if (hp && hp.value) return;

        /* валидация */
        $$('[data-required]', form).forEach(function (input) {
          var field = input.closest('.field') || input.parentElement;
          var valid = true;
          if (input.type === 'checkbox') valid = input.checked;
          else if (input.name === 'phone') valid = validPhone(input.value);
          else valid = input.value.trim().length >= (parseInt(input.dataset.min, 10) || 1);
          field.classList.toggle('is-error', !valid);
          if (!valid) ok = false;
        });

        var consent = form.querySelector('input[name="consent"]');
        if (consent && !consent.checked) {
          consent.closest('.check').classList.add('is-error');
          ok = false;
        } else if (consent) {
          consent.closest('.check').classList.remove('is-error');
        }

        if (!ok) {
          var firstErr = form.querySelector('.is-error input, .is-error textarea');
          if (firstErr) firstErr.focus();
          return;
        }

        var btn = form.querySelector('button[type="submit"]');
        var origHTML = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span> Отправляем…';

        var data = {
          form: form.dataset.form || 'lead',
          name: (form.querySelector('[name="name"]') || {}).value || '',
          phone: (form.querySelector('[name="phone"]') || {}).value || '',
          message: (form.querySelector('[name="message"]') || {}).value || '',
          page: location.pathname + location.search
        };

        notify('form', data);

        /* Имитация отправки: Telegram идёт через /api/notify асинхронно,
           пользователю отвечаем сразу — форма не должна зависеть от сети */
        setTimeout(function () {
          btn.disabled = false;
          btn.innerHTML = origHTML;
          form.reset();
          var okBox = form.parentElement.querySelector('.form-ok');
          if (okBox) {
            okBox.classList.add('is-on');
            okBox.setAttribute('tabindex', '-1');
            okBox.focus();
          }
          var waAlt = okBox && okBox.querySelector('.js-form-wa');
          if (waAlt) {
            waAlt.onclick = function () {
              var txt = 'Здравствуйте! Оставил заявку на сайте.' +
                (data.name ? ' Меня зовут ' + data.name + '.' : '') +
                (data.message ? ' ' + data.message : '');
              openWhatsApp(txt);
            };
          }
        }, 600);
      });
    });
  }
  function maskPhone(input) {
    input.addEventListener('input', function () {
      var d = input.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ')';
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      input.value = out;
    });
    input.addEventListener('focus', function () {
      if (!input.value) input.value = '+7 (';
    });
  }
  function validPhone(v) {
    return v.replace(/\D/g, '').length === 11;
  }

  /* ---------- Рендер карточек товаров ---------- */
  function badgeHtml(p) {
    if (!p.badge) return '';
    var cls = p.badge === 'Новинка' ? ' p-card__badge--new' : (p.badge === 'Премиум' ? ' p-card__badge--prem' : '');
    return '<span class="p-card__badge' + cls + '">' + esc(p.badge) + '</span>';
  }
  function productCardHtml(p) {
    var cats = categoryNames();
    return '' +
      '<article class="p-card">' +
        '<a class="p-card__media" href="/product?id=' + p.id + '">' +
          badgeHtml(p) +
          '<img src="' + p.img + '" alt="' + esc(p.name) + '" width="300" height="300" loading="lazy">' +
        '</a>' +
        '<div class="p-card__body">' +
          '<a class="p-card__name" href="/product?id=' + p.id + '">' + esc(p.name) + '</a>' +
          '<div class="p-card__meta">' + esc(cats[p.cat] || '') + ' · ' + p.area + ' м² · ' + p.temp + 'K</div>' +
          '<div class="p-card__row">' +
            '<span class="price">' + fmtPrice(p.price) + '</span>' +
            (p.oldPrice ? '<span class="price--old">' + fmtPrice(p.oldPrice) + '</span>' : '') +
          '</div>' +
          '<div class="p-card__row">' +
            '<span class="stock ' + (p.stock === false ? 'stock--order' : 'stock--in') + '">' +
              (p.stock === false ? 'Под заказ' : 'В наличии') +
            '</span>' +
          '</div>' +
          '<div class="p-card__actions">' +
            '<button type="button" class="btn btn--primary btn--sm js-add" data-id="' + p.id + '">В корзину</button>' +
            '<button type="button" class="cmp-btn js-cmp-btn" data-id="' + p.id + '" aria-pressed="false" title="Добавить к сравнению" aria-label="Добавить к сравнению">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15l3-4 3 3 5-7"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Делегирование кликов по карточкам (на любой странице) */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('.js-add');
    if (add) {
      addToCart(add.dataset.id, 1);
      return;
    }
    var cmp = e.target.closest('.js-cmp-btn');
    if (cmp) {
      toggleCompare(cmp.dataset.id);
      return;
    }
    var wa = e.target.closest('.js-wa');
    if (wa) {
      e.preventDefault();
      var text = wa.dataset.waText || 'Здравствуйте! Есть вопрос по сайту N7 CONSTRUCTION.';
      if (wa.dataset.waId) {
        var p = findProduct(wa.dataset.waId);
        if (p) text = waProductText(p);
      }
      if (wa.dataset.waNote) text += '\n' + wa.dataset.waNote;
      openWhatsApp(text);
      return;
    }
    var buy = e.target.closest('.js-buy');
    if (buy) {
      addToCart(buy.dataset.id, 1);
      setTimeout(openDrawer, 150);
    }
  });

  /* ---------- Хлебные крошки ---------- */
  function initCrumbs() {
    var el = $('.js-crumbs');
    if (!el) return;
    var parts = location.pathname.replace(/\.html$/, '').split('/').filter(Boolean);
    var labels = {
      '': 'Главная', 'catalog': 'Каталог', 'product': 'Каталог', 'compare': 'Сравнение',
      'projects': 'Проекты', 'about': 'О компании', 'contacts': 'Контакты',
      'delivery': 'Доставка', 'payment': 'Оплата', 'warranty': 'Гарантия',
      'faq': 'Вопросы и ответы', 'privacy': 'Политика конфиденциальности'
    };
    var items = [{ href: '/', label: 'Главная' }];
    var last = parts[parts.length - 1] || '';
    if (last && last !== 'index') {
      if (last === 'product') {
        items.push({ href: '/catalog', label: 'Каталог' });
        var p = findProduct(new URLSearchParams(location.search).get('id'));
        if (p) items.push({ href: null, label: p.name });
        else items.push({ href: null, label: 'Товар' });
      } else {
        items.push({ href: null, label: labels[last] || last });
      }
    }
    el.innerHTML = '<nav class="crumbs" aria-label="Хлебные крошки"><ol>' + items.map(function (it, i) {
      var lastItem = i === items.length - 1;
      return '<li>' + (it.href && !lastItem
        ? '<a href="' + it.href + '">' + esc(it.label) + '</a>'
        : '<span aria-current="page">' + esc(it.label) + '</span>') + '</li>';
    }).join('') + '</ol></nav>';
  }

  /* ---------- Метрика: цели ---------- */
  function initGoals() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && (t.closest('.js-wa') || t.closest('.js-add') || t.closest('.js-buy'))) {
        try {
          if (window.ym) window.ym(window.__N7_YM_ID, 'reachGoal', 'lead');
        } catch (err) { /* нет счётчика */ }
      }
    });
  }

  /* ---------- Яндекс.Метрика ---------- */
  function initMetrika() {
    if (!SITE.ymId) return;
    window.__N7_YM_ID = SITE.ymId;
    var s = document.createElement('script');
    s.src = 'https://mc.yandex.ru/metrika/tag.js';
    s.async = true;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function ym() { window.dataLayer.push(arguments); }
    window.ym = window.ym || ym;
    ym(SITE.ymId);
    ym(SITE.ymId, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
    var n = document.createElement('noscript');
    n.innerHTML = '<div><img src="https://mc.yandex.ru/watch/' + SITE.ymId + '" style="position:absolute; left:-9999px;" alt="" /></div>';
    document.body.appendChild(n);
  }

  /* ---------- Инициализация ---------- */
  function init() {
    updateCartBadge();
    updateCmpButtons();
    document.addEventListener('n7:compare', updateCmpButtons);
    initDrawer();
    initMobileMenu();
    initAccordions();
    initWaFallback();
    initForms();
    initCrumbs();
    initReveal();
    initGoals();
    initMetrika();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* Экспорт для других скриптов страниц */
  window.N7 = {
    $: $, $$: $$, fmtPrice: fmtPrice, esc: esc,
    getProducts: getProducts, findProduct: findProduct, categoryNames: categoryNames,
    addToCart: addToCart, getCart: getCart, cartTotal: cartTotal,
    getCmp: getCmp, toggleCompare: toggleCompare,
    waUrl: waUrl, waProductText: waProductText, openWhatsApp: openWhatsApp,
    toast: toast, productCardHtml: productCardHtml, notify: notify,
    openDrawer: openDrawer
  };
})();
