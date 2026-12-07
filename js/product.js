/* Карточка товара: рендер из ?id=, «хватит ли света», похожие */
(function () {
  'use strict';
  if (!document.body.dataset.page || document.body.dataset.page !== 'product') return;

  var N7 = window.N7;
  var $ = N7.$;

  var id = new URLSearchParams(location.search).get('id');
  var p = id ? N7.findProduct(id) : null;

  if (!p) {
    /* Нет товара — переходим в каталог */
    location.replace('/catalog');
    return;
  }

  var cats = N7.categoryNames();
  document.title = p.name + ' — купить в Астане | N7 CONSTRUCTION';

  function render() {
    var root = $('#pdp-root');
    if (!root) return;

    var badge = p.badge
      ? '<span class="badge' + (p.badge === 'Новинка' ? ' badge--new' : p.badge === 'Премиум' ? ' badge--prem' : '') + '">' + N7.esc(p.badge) + '</span>'
      : '';
    var stockCls = p.stock === false ? 'stock--order' : 'stock--in';
    var stockTxt = p.stock === false ? 'Под заказ, 3–7 дней' : 'В наличии';

    root.innerHTML = '' +
      '<div class="pdp">' +
        '<div class="pdp__gallery">' +
          '<div class="pdp__main">' +
            '<img src="' + p.img + '" alt="' + N7.esc(p.name) + '" width="600" height="600">' +
          '</div>' +
          '<p class="pdp__hint">Фото — плейсхолдер. Оригинальные фото и ещё ракурсы — по запросу в WhatsApp.</p>' +
        '</div>' +
        '<div class="pdp__info">' +
          '<div class="pdp__badge-row">' + badge +
            '<span class="stock ' + stockCls + '">' + stockTxt + '</span>' +
          '</div>' +
          '<h1>' + N7.esc(p.name) + '</h1>' +
          '<p class="muted">' + N7.esc(cats[p.cat] || '') + ' · ' + N7.esc(p.style) + '</p>' +
          '<div class="pdp__price-row">' +
            '<span class="pdp__price">' + N7.fmtPrice(p.price) + '</span>' +
            (p.oldPrice ? '<span class="price--old">' + N7.fmtPrice(p.oldPrice) + '</span>' : '') +
          '</div>' +
          '<div class="pdp__actions">' +
            '<button type="button" class="btn btn--primary js-buy" data-id="' + p.id + '">Купить</button>' +
            '<button type="button" class="btn btn--whatsapp js-wa" data-wa-id="' + p.id + '">Написать в WhatsApp</button>' +
          '</div>' +
          '<div class="pdp__reassure">' +
            '<span>Доставка по Астане — за 1 день, по РК — от 2 дней</span>' +
            '<span>Гарантия 24 месяца, замена если не подойдёт</span>' +
            '<span>Монтаж — по запросу, от 15 000 ₸</span>' +
          '</div>' +

          '<h2>Характеристики</h2>' +
          '<table class="spec-table"><tbody>' +
            row('Цена', N7.fmtPrice(p.price)) +
            row('Категория', cats[p.cat] || '') +
            row('Мощность', p.power + ' Вт') +
            row('Световой поток', p.lumens + ' лм') +
            row('Цветовая температура', p.temp + 'K' + tempLabel(p.temp)) +
            row('Цоколь', p.base + (p.base === 'LED' ? ' — встроенный, лампа не меняется' : ' — лампу можно заменить')) +
            row('Площадь освещения', 'до ' + p.area + ' м²') +
            row('Размеры', p.dims) +
            row('Материал', p.material) +
            row('Цвет', p.color) +
            row('Стиль', p.style) +
          '</tbody></table>' +

          lightCheckHtml(p) +

          '<h2>Описание</h2>' +
          '<p>' + N7.esc(p.desc) + '</p>' +

          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
            '<button type="button" class="btn btn--outline js-cmp-btn" data-id="' + p.id + '" aria-pressed="false">Добавить к сравнению</button>' +
            '<a class="btn btn--ghost" href="/catalog">Вернуться в каталог</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    /* Похожие товары */
    var similar = N7.getProducts().filter(function (x) {
      return x.id !== p.id && (x.cat === p.cat || x.style === p.style);
    }).slice(0, 4);
    if (similar.length < 4) {
      N7.getProducts().forEach(function (x) {
        if (similar.length < 4 && x.id !== p.id && similar.indexOf(x) < 0) similar.push(x);
      });
    }
    var simRoot = $('#pdp-similar');
    if (simRoot && similar.length) {
      simRoot.innerHTML = '<div class="grid-products">' + similar.map(N7.productCardHtml).join('') + '</div>';
    }

    /* SEO: JSON-LD Product + Offer + Breadcrumb */
    var ld = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      image: (N7.SITE_URL || window.N7_SITE.siteUrl) + '/' + p.img,
      description: p.desc,
      brand: { '@type': 'Brand', name: 'N7 CONSTRUCTION' },
      offers: {
        '@type': 'Offer',
        price: p.price,
        priceCurrency: 'KZT',
        availability: p.stock === false
          ? 'https://schema.org/PreOrder'
          : 'https://schema.org/InStock',
        url: (window.N7_SITE.siteUrl) + '/product?id=' + p.id
      }
    };
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(ld);
    document.head.appendChild(script);

    var crumbs = document.querySelector('.js-crumbs');
    if (crumbs) document.dispatchEvent(new CustomEvent('n7:crumb'));
  }

  function row(k, v) {
    return '<tr><th scope="row">' + N7.esc(k) + '</th><td>' + N7.esc(v) + '</td></tr>';
  }
  function tempLabel(t) {
    if (t <= 2700) return ' (тёплый)';
    if (t <= 3500) return ' (нейтральный)';
    return ' (холодный)';
  }

  function lightCheckHtml(pr) {
    var lmPerM2 = Math.round(pr.lumens / pr.area);
    return '' +
      '<div class="light-check">' +
        '<h3>Хватит ли света?</h3>' +
        '<div class="light-check__facts">' +
          '<div class="lc-fact"><b>' + pr.lumens + ' лм</b><span>световой поток</span></div>' +
          '<div class="lc-fact"><b>до ' + pr.area + ' м²</b><span>рассчитана на комнату</span></div>' +
          '<div class="lc-fact"><b>' + lmPerM2 + ' лм/м²</b><span>плотность света</span></div>' +
        '</div>' +
        '<p class="muted" style="font-size:14px;margin-bottom:12px">' +
          'Норма для жилой комнаты — 300–500 лм/м². Для гостиной и кухни берите с запасом, для спальни достаточно нижней границы.' +
        '</p>' +
        '<div class="light-check__input">' +
          '<div>' +
            '<label for="lc-area">Площадь вашей комнаты, м²</label>' +
            '<input type="number" id="lc-area" min="1" max="200" inputmode="decimal" placeholder="например, 18" aria-describedby="lc-verdict">' +
          '</div>' +
          '<button type="button" class="btn btn--primary btn--sm" id="lc-btn">Проверить</button>' +
        '</div>' +
        '<p class="lc-verdict" id="lc-verdict" role="status"></p>' +
        '<p class="muted" style="font-size:13px;margin:8px 0 0">Цоколь ' + N7.esc(pr.base) +
          (pr.base === 'LED'
            ? ' — встроенные LED, лампа не меняется (ресурс ~30 000 ч).'
            : ' — лампу можно заменить на более яркую, если света не хватит.') +
        '</p>' +
      '</div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();

    var btn = document.getElementById('lc-btn');
    var input = document.getElementById('lc-area');
    var verdict = document.getElementById('lc-verdict');
    function check() {
      var area = parseFloat(input.value);
      if (!area || area < 1) {
        verdict.textContent = 'Введите площадь комнаты в м².';
        verdict.className = 'lc-verdict';
        return;
      }
      if (area <= p.area) {
        verdict.textContent = 'Хватит: модель рассчитана на комнату до ' + p.area + ' м², ваша — ' + area + ' м². ✓';
        verdict.className = 'lc-verdict is-ok';
      } else {
        verdict.textContent = 'Не хватит: на ' + area + ' м² этой модели тесно (максимум ' + p.area + ' м²). Посмотрите модели мощнее в каталоге.';
        verdict.className = 'lc-verdict is-no';
      }
      N7.notify('light_check', { product: p.name, area: area });
    }
    if (btn) btn.addEventListener('click', check);
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
  });
})();
