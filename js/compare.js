/* Сравнение: таблица до 4 товаров */
(function () {
  'use strict';
  if (!document.body.dataset.page || document.body.dataset.page !== 'compare') return;

  var N7 = window.N7;
  var $ = N7.$;

  function render() {
    var root = $('#compare-root');
    if (!root) return;
    var ids = N7.getCmp();
    var items = ids.map(function (id) { return N7.findProduct(id); }).filter(Boolean);

    if (!items.length) {
      root.innerHTML = '' +
        '<div class="center" style="padding:48px 0">' +
          '<h2>Пока ничего не сравниваете</h2>' +
          '<p class="muted">Добавьте до 4 товаров кнопкой «к сравнению» в каталоге.</p>' +
          '<a class="btn btn--primary" href="/catalog">Перейти в каталог</a>' +
        '</div>';
      return;
    }

    var cats = N7.categoryNames();
    var rows = [
      ['Цена', function (p) { return '<span class="price">' + N7.fmtPrice(p.price) + '</span>' + (p.oldPrice ? ' <span class="price--old">' + N7.fmtPrice(p.oldPrice) + '</span>' : ''); }],
      ['Наличие', function (p) { return p.stock === false ? '<span class="stock stock--order">Под заказ</span>' : '<span class="stock stock--in">В наличии</span>'; }],
      ['Категория', function (p) { return N7.esc(cats[p.cat] || ''); }],
      ['Мощность', function (p) { return p.power + ' Вт'; }],
      ['Световой поток', function (p) { return p.lumens + ' лм'; }],
      ['Площадь', function (p) { return 'до ' + p.area + ' м²'; }],
      ['Температура', function (p) { return p.temp + 'K'; }],
      ['Цоколь', function (p) { return p.base; }],
      ['Размеры', function (p) { return N7.esc(p.dims); }],
      ['Материал', function (p) { return N7.esc(p.material); }],
      ['Стиль', function (p) { return N7.esc(p.style); }]
    ];

    var html = '<p class="compare-hint" aria-hidden="true">Листайте таблицу вбок, чтобы увидеть все модели →</p>' +
      '<div class="compare-scroll"><table class="compare-table">' +
      '<thead><tr><th scope="col"><span class="sr-only">Параметр</span></th>' +
      items.map(function (p) {
        return '<th scope="col">' +
          '<img src="' + p.img + '" alt="' + N7.esc(p.name) + '" width="120" height="120" loading="lazy">' +
          '<a class="compare-name" href="/product?id=' + p.id + '">' + N7.esc(p.name) + '</a>' +
          '<button type="button" class="compare-remove" data-id="' + p.id + '">Убрать</button>' +
          '</th>';
      }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + r[0] + '</th>' +
          items.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join('') +
          '</tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">' +
        '<button type="button" class="btn btn--whatsapp" id="cmp-wa">Написать по этой подборке</button>' +
        '<a class="btn btn--outline" href="/catalog">Добавить ещё</a>' +
        '<button type="button" class="btn btn--ghost" id="cmp-clear">Очистить сравнение</button>' +
      '</div>';

    root.innerHTML = html;

    root.querySelectorAll('.compare-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        N7.toggleCompare(btn.dataset.id);
        render();
      });
    });
    var wa = document.getElementById('cmp-wa');
    if (wa) wa.addEventListener('click', function () {
      var lines = ['Здравствуйте! Хочу консультацию по подборке:'];
      items.forEach(function (p, i) {
        lines.push((i + 1) + '. ' + p.name + ' — ' + N7.fmtPrice(p.price));
      });
      lines.push('Ссылка: ' + window.N7_SITE.siteUrl + '/compare');
      N7.openWhatsApp(lines.join('\n'));
    });
    var clear = document.getElementById('cmp-clear');
    if (clear) clear.addEventListener('click', function () {
      localStorage.setItem('n7_compare', '[]');
      document.dispatchEvent(new CustomEvent('n7:compare'));
      render();
      N7.toast('Сравнение очищено');
    });
  }

  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('n7:compare', function () {
    /* перерисовываем, если открыта страница сравнения */
    if (document.body.dataset.page === 'compare') render();
  });
})();
