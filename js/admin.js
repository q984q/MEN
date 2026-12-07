/* ============================================================
   Админка N7 CONSTRUCTION
   Пароль: SHA-256 в коде + ограничение попыток.
   Данные: localStorage (видны только в этом браузере!)
   ============================================================ */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'admin') return;

  /* SHA-256 пароля n7admin (хеш, не открытый текст) */
  var PASS_HASH = 'd40b048945d5fcb149c37fff52d3780b46b71a33fd4f18013a7455b216bcd507';
  var LS_PRODUCTS = 'n7_products';
  var LS_ATTEMPTS = 'n7_admin_attempts';
  var MAX_ATTEMPTS = 5;
  var LOCK_MS = 15 * 60 * 1000;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var editingId = null;

  function getProducts() {
    try {
      var raw = localStorage.getItem(LS_PRODUCTS);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(window.N7_DEFAULT_PRODUCTS));
  }
  function saveProducts(list) {
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(list));
  }

  /* ---------- SHA-256 ---------- */
  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    /* Фолбэк для http без crypto.subtle: простой хеш-обход не даём —
       просим вводить с https. Для локального теста: console-хелпер ниже. */
    return null;
  }

  function attempts() {
    try { return JSON.parse(localStorage.getItem(LS_ATTEMPTS)) || { count: 0, until: 0 }; }
    catch (e) { return { count: 0, until: 0 }; }
  }
  function locked() {
    var a = attempts();
    return a.until > Date.now();
  }
  function registerFail() {
    var a = attempts();
    a.count += 1;
    if (a.count >= MAX_ATTEMPTS) { a.until = Date.now() + LOCK_MS; a.count = 0; }
    localStorage.setItem(LS_ATTEMPTS, JSON.stringify(a));
    return a;
  }
  function clearAttempts() {
    localStorage.setItem(LS_ATTEMPTS, JSON.stringify({ count: 0, until: 0 }));
  }

  /* ---------- Вход ---------- */
  function initGate() {
    var gate = $('#gate');
    var panel = $('#panel');
    if (!gate) return;

    function unlock() {
      gate.hidden = true;
      panel.hidden = false;
      renderList();
    }

    if (sessionStorage.getItem('n7_admin_ok') === '1' && !locked()) unlock();

    $('#login-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var err = $('#login-err');
      if (locked()) {
        err.textContent = 'Слишком много попыток. Подождите 15 минут.';
        err.classList.add('is-on');
        return;
      }
      var pass = $('#pass').value;
      var hash = await sha256(pass);
      if (hash && hash === PASS_HASH) {
        clearAttempts();
        sessionStorage.setItem('n7_admin_ok', '1');
        unlock();
      } else if (!hash) {
        err.textContent = 'Нужен HTTPS (crypto.subtle недоступен по http).';
        err.classList.add('is-on');
      } else {
        var a = registerFail();
        err.textContent = a.until > Date.now()
          ? 'Неверный пароль. Доступ заблокирован на 15 минут.'
          : 'Неверный пароль. Попыток осталось: ' + (MAX_ATTEMPTS - a.count) + '.';
        err.classList.add('is-on');
        $('#pass').value = '';
      }
    });
  }

  /* ---------- Список ---------- */
  function renderList() {
    var list = getProducts();
    var root = $('#admin-list');
    root.innerHTML = list.map(function (p) {
      return '<div class="admin-row" data-id="' + p.id + '">' +
        '<img src="' + p.img + '" alt="" width="48" height="48">' +
        '<div><div class="admin-row__name">' + esc(p.name) + '</div>' +
        '<div class="admin-row__meta">id ' + p.id + ' · ' + fmt(p.price) + ' · ' + p.cat + ' · ' + (p.stock === false ? 'под заказ' : 'в наличии') + '</div></div>' +
        '<div class="admin-row__btns">' +
          '<button type="button" class="btn btn--outline btn--sm js-edit">Изменить</button>' +
          '<button type="button" class="btn btn--ghost btn--sm js-del">Удалить</button>' +
        '</div></div>';
    }).join('');
    $('#count-info').textContent = 'Товаров в базе: ' + list.length;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; }

  /* ---------- Форма товара ---------- */
  function openForm(p) {
    var form = $('#product-form');
    form.hidden = false;
    editingId = p ? p.id : null;
    $('#f-id').value = p ? p.id : '';
    $('#f-name').value = p ? p.name : '';
    $('#f-cat').value = p ? p.cat : 'pendant';
    $('#f-price').value = p ? p.price : '';
    $('#f-oldPrice').value = p && p.oldPrice ? p.oldPrice : '';
    $('#f-temp').value = p ? p.temp : 2700;
    $('#f-power').value = p ? p.power : '';
    $('#f-lumens').value = p ? p.lumens : '';
    $('#f-area').value = p ? p.area : '';
    $('#f-base').value = p ? p.base : 'E27';
    $('#f-dims').value = p ? p.dims : '';
    $('#f-material').value = p ? p.material : '';
    $('#f-color').value = p ? p.color : '';
    $('#f-style').value = p ? p.style : '';
    $('#f-badge').value = p ? p.badge : '';
    $('#f-img').value = p ? p.img : 'images/p-aura.jpg';
    $('#f-stock').checked = p ? p.stock !== false : true;
    $('#f-desc').value = p ? p.desc : '';
    $('#f-w').value = p ? p.w : '';
    $('#f-h').value = p ? p.h : '';
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#f-name').focus();
  }
  function closeForm() {
    $('#product-form').hidden = true;
    editingId = null;
  }

  function nextId(list) {
    var max = 0;
    list.forEach(function (p) { if (p.id > max) max = p.id; });
    return max + 1;
  }

  function submitForm(e) {
    e.preventDefault();
    var list = getProducts();
    var num = function (sel) { return parseFloat($(sel).value) || 0; };

    var data = {
      name: $('#f-name').value.trim(),
      cat: $('#f-cat').value,
      price: num('#f-price'),
      oldPrice: num('#f-oldPrice'),
      temp: num('#f-temp'),
      power: num('#f-power'),
      lumens: num('#f-lumens'),
      area: num('#f-area'),
      base: $('#f-base').value,
      dims: $('#f-dims').value.trim(),
      material: $('#f-material').value.trim(),
      color: $('#f-color').value.trim(),
      style: $('#f-style').value.trim(),
      badge: $('#f-badge').value,
      img: $('#f-img').value.trim(),
      stock: $('#f-stock').checked,
      desc: $('#f-desc').value.trim(),
      w: num('#f-w'),
      h: num('#f-h')
    };

    if (!data.name || !data.price) {
      alert('Заполните название и цену.');
      return;
    }

    if (editingId != null) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === editingId) {
          data.id = editingId;
          data.rating = list[i].rating || 4.8;
          list[i] = data;
          break;
        }
      }
    } else {
      data.id = nextId(list);
      data.rating = 4.8;
      list.push(data);
    }

    saveProducts(list);
    renderList();
    closeForm();
    alert('Сохранено. Помните: изменения видны только в этом браузере, пока вы не выгрузите data.js на сервер.');
  }

  /* ---------- Экспорт data.js ---------- */
  function exportData() {
    var list = getProducts();
    var content = '/* N7 CONSTRUCTION — каталог (выгружен из админки ' + new Date().toLocaleString('ru-RU') + ') */\n' +
      'window.N7_DEFAULT_PRODUCTS = ' + JSON.stringify(list, null, 2) + ';\n\n' +
      'window.N7_getProducts = function () {\n' +
      '  try {\n' +
      '    var raw = localStorage.getItem("n7_products");\n' +
      '    if (raw) { var p = JSON.parse(raw); if (Array.isArray(p) && p.length) return p; }\n' +
      '  } catch (e) {}\n' +
      '  return window.N7_DEFAULT_PRODUCTS;\n' +
      '};\n';
    var blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function resetToDefault() {
    if (!confirm('Удалить правки из localStorage и вернуть эталонный каталог из data.js?')) return;
    localStorage.removeItem(LS_PRODUCTS);
    renderList();
  }

  /* ---------- Инициализация ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initGate();

    var add = $('#btn-add');
    if (add) add.addEventListener('click', function () { openForm(null); });
    var cancel = $('#btn-cancel');
    if (cancel) cancel.addEventListener('click', closeForm);
    var form = $('#product-form');
    if (form) form.addEventListener('submit', submitForm);

    var listEl = $('#admin-list');
    if (listEl) listEl.addEventListener('click', function (e) {
      var row = e.target.closest('.admin-row');
      if (!row) return;
      var id = parseInt(row.dataset.id, 10);
      var list = getProducts();
      var p = null;
      list.forEach(function (x) { if (x.id === id) p = x; });

      if (e.target.closest('.js-edit') && p) openForm(p);
      if (e.target.closest('.js-del') && p) {
        if (confirm('Удалить «' + p.name + '»? Товар из корзин с этим id сломается — проверьте корзину.')) {
          saveProducts(list.filter(function (x) { return x.id !== id; }));
          renderList();
        }
      }
    });

    var exp = $('#btn-export');
    if (exp) exp.addEventListener('click', exportData);
    var reset = $('#btn-reset');
    if (reset) reset.addEventListener('click', resetToDefault);
  });
})();
