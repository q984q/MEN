/* Каталог: фильтры, сортировка, сетка */
(function () {
  'use strict';
  if (!document.body.dataset.page || document.body.dataset.page !== 'catalog') return;

  var N7 = window.N7;
  var $ = N7.$, $$ = N7.$$;
  var PAGE_SIZE = 8;

  var state = {
    cats: [],
    priceMin: null,
    priceMax: null,
    temps: [],
    bases: [],
    sort: 'popular',
    q: '',
    shown: PAGE_SIZE
  };

  /* Предварительный выбор из ?cat= (с главной) и ?q= (поиск с 404) */
  var initialParams = new URLSearchParams(location.search);
  var initialCat = initialParams.get('cat');
  if (initialCat) state.cats = [initialCat];
  var initialQ = (initialParams.get('q') || '').trim().slice(0, 60);
  if (initialQ) state.q = initialQ;

  function apply() {
    var list = N7.getProducts().slice();

    if (state.q) {
      var q = state.q.toLowerCase();
      var names = N7.categoryNames() || {};
      list = list.filter(function (p) {
        var hay = [p.name, names[p.cat], p.desc, p.style, p.material, p.color, p.cat].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      });
    }
    if (state.cats.length) list = list.filter(function (p) { return state.cats.indexOf(p.cat) >= 0; });
    if (state.priceMin != null) list = list.filter(function (p) { return p.price >= state.priceMin; });
    if (state.priceMax != null) list = list.filter(function (p) { return p.price <= state.priceMax; });
    if (state.temps.length) list = list.filter(function (p) { return state.temps.indexOf(String(p.temp)) >= 0; });
    if (state.bases.length) list = list.filter(function (p) { return state.bases.indexOf(p.base) >= 0; });

    switch (state.sort) {
      case 'price-asc': list.sort(function (a, b) { return a.price - b.price; }); break;
      case 'price-desc': list.sort(function (a, b) { return b.price - a.price; }); break;
      case 'area-desc': list.sort(function (a, b) { return b.area - a.area; }); break;
      default: list.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    }
    return list;
  }

  function render() {
    var list = apply();
    var grid = $('#catalog-grid');
    var count = $('#catalog-count');
    var more = $('#catalog-more');
    var empty = $('#catalog-empty');

    var visible = list.slice(0, state.shown);
    grid.innerHTML = visible.map(N7.productCardHtml).join('');

    if (count) {
      count.innerHTML = 'Найдено: <b>' + list.length + '</b> ' + plural(list.length, 'модель', 'модели', 'моделей') +
        (state.q ? ' <button type="button" class="chip is-on js-q-clear" aria-label="Сбросить поиск">Поиск: «' + N7.esc(state.q) + '» ×</button>' : '');
    }
    var clearBtn = $('.js-q-clear', count || document);
    if (clearBtn) clearBtn.addEventListener('click', function () {
      state.q = '';
      resetShown();
      syncUrl();
      render();
    });
    if (empty) empty.hidden = list.length > 0;
    if (more) {
      more.hidden = list.length <= state.shown;
      more.textContent = 'Показать ещё (' + Math.max(0, list.length - state.shown) + ')';
    }
    N7.$$('.js-cmp-btn').forEach(function (btn) { /* синхронизация состояния */ });
    document.dispatchEvent(new CustomEvent('n7:compare'));
  }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function resetShown() { state.shown = PAGE_SIZE; }

  /* --- Фильтры --- */
  function initFilters() {
    var wrap = $('#filters');
    if (!wrap) return;

    /* чекбоксы категорий */
    $$('.js-f-cat', wrap).forEach(function (cb) {
      if (state.cats.indexOf(cb.value) >= 0) cb.checked = true;
      cb.addEventListener('change', function () {
        state.cats = $$('.js-f-cat:checked', wrap).map(function (x) { return x.value; });
        resetShown(); render(); syncUrl();
      });
    });

    /* цена */
    var min = $('#f-price-min'), max = $('#f-price-max');
    function onPrice() {
      state.priceMin = min.value ? parseInt(min.value, 10) : null;
      state.priceMax = max.value ? parseInt(max.value, 10) : null;
      resetShown(); render();
    }
    if (min) min.addEventListener('change', onPrice);
    if (max) max.addEventListener('change', onPrice);

    /* температура */
    $$('.js-f-temp', wrap).forEach(function (cb) {
      cb.addEventListener('change', function () {
        state.temps = $$('.js-f-temp:checked', wrap).map(function (x) { return x.value; });
        resetShown(); render();
      });
    });

    /* цоколь */
    $$('.js-f-base', wrap).forEach(function (cb) {
      cb.addEventListener('change', function () {
        state.bases = $$('.js-f-base:checked', wrap).map(function (x) { return x.value; });
        resetShown(); render();
      });
    });

    /* сортировка */
    var sort = $('#f-sort');
    if (sort) sort.addEventListener('change', function () {
      state.sort = sort.value; resetShown(); render();
    });

    /* сброс */
    var reset = $('#filters-reset');
    if (reset) reset.addEventListener('click', function () {
      state.cats = []; state.priceMin = null; state.priceMax = null;
      state.temps = []; state.bases = []; state.sort = 'popular';
      $$('input[type="checkbox"]', wrap).forEach(function (cb) { cb.checked = false; });
      if (min) min.value = ''; if (max) max.value = '';
      if (sort) sort.value = 'popular';
      resetShown(); render(); syncUrl();
    });

    /* мобильное открытие */
    var toggle = $('#filters-toggle');
    if (toggle) toggle.addEventListener('click', function () {
      var open = wrap.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Скрыть фильтры' : 'Фильтры';
    });

    var more = $('#catalog-more');
    if (more) more.addEventListener('click', function () {
      state.shown += PAGE_SIZE;
      render();
    });
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.cats.length === 1) params.set('cat', state.cats[0]);
    if (state.q) params.set('q', state.q);
    var q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFilters();
    render();
  });
})();
