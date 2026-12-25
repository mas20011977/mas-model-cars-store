(function () {
  var ROOT = '/';
  var WA = '201017866411';
  var KEY = 'mas_cart_v1';
  var INDEX = null;
  var CATS = {b1:'بوراغو (Burago)',c2:'مجسمات صيني',c3:'مجسمات سيارات',c4:'هوينا (Huina)',c5:'كلاسيك',c6:'ميني كوبر',c7:'ماتش بوكس (Matchbox)',c8:'هوت ويلز (Hot Wheels)'};

  function money(n) { return Number(n).toLocaleString('en-US') + ' ج.م'; }

  function getCart() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function setCart(c) {
    localStorage.setItem(KEY, JSON.stringify(c));
    paint();
  }
  function cartCount(c) {
    var n = 0; for (var k in c) n += c[k]; return n;
  }
  function cartTotal(c) {
    var t = 0;
    for (var k in c) { var p = byId(k); if (p) t += p.p * c[k]; }
    return t;
  }
  function byId(id) {
    if (!INDEX) return null;
    for (var i = 0; i < INDEX.length; i++) if (INDEX[i].i === id) return INDEX[i];
    return null;
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.remove(); }, 250);
    }, 1600);
  }

  function addToCart(id, qty) {
    var c = getCart();
    c[id] = (c[id] || 0) + (qty || 1);
    setCart(c);
    toast('تمت الإضافة إلى السلة');
    openDrawer();
  }

  /* ---------- drawer ---------- */
  function drawerEl() { return document.getElementById('drawer'); }
  function overlayEl() { return document.getElementById('overlay'); }
  function openDrawer() {
    var d = drawerEl(); if (!d) return;
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    var o = overlayEl(); if (o) o.hidden = false;
  }
  function closeDrawer() {
    var d = drawerEl(); if (!d) return;
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    var o = overlayEl(); if (o) o.hidden = true;
  }

  function itemRow(id, qty) {
    var p = byId(id);
    if (!p) return '';
    var img = ROOT + 'img/' + id + '.webp';
    return '<div class="line-item">' +
      '<img src="' + img + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
      '<div><div class="li-name">' + esc(p.n) + '</div>' +
      '<div class="qty"><button type="button" data-dec="' + id + '">−</button><span>' + qty + '</span><button type="button" data-inc="' + id + '">+</button>' +
      '<button type="button" class="li-del" data-del="' + id + '">حذف</button></div></div>' +
      '<div class="li-price">' + money(p.p * qty) + '</div></div>';
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function waLink(c) {
    var lines = ['مرحبًا، عايز أطلب من متجر مجسمات السيارات:'];
    var i = 1;
    for (var k in c) {
      var p = byId(k);
      if (!p) continue;
      lines.push(i + ') ' + p.n + ' — الكمية ' + c[k] + ' — ' + money(p.p * c[k]));
      i++;
    }
    lines.push('');
    lines.push('الإجمالي: ' + money(cartTotal(c)));
    lines.push('الاستلام/الشحن: الشيخ زايد، الجيزة');
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function paint() {
    var c = getCart();
    var n = cartCount(c);
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; });

    var body = document.getElementById('drawerBody');
    var foot = document.getElementById('drawerFoot');
    if (body) {
      var html = '';
      for (var k in c) html += itemRow(k, c[k]);
      body.innerHTML = html || '<div class="empty">السلة فاضية. اختار مجسم وابدأ التسوق.</div>';
    }
    if (foot) {
      foot.innerHTML = n
        ? '<div class="sum-row"><span>الإجمالي</span><strong>' + money(cartTotal(c)) + '</strong></div>' +
          '<a class="btn-buy" href="' + waLink(c) + '" target="_blank" rel="noopener">أكمل الطلب على واتساب</a>' +
          '<a href="/cart" style="text-align:center;font-size:13px">عرض السلة</a>'
        : '';
    }

    var list = document.getElementById('cartPageList');
    var sum = document.getElementById('cartSummary');
    if (list) {
      var h = '';
      for (var id in c) h += itemRow(id, c[id]);
      list.innerHTML = h || '<div class="empty">السلة فاضية. <a href="index.html">تسوق المنتجات</a></div>';
    }
    if (sum) {
      sum.innerHTML = '<h3>ملخص الطلب</h3>' +
        '<div class="sum-row"><span>عدد القطع</span><span>' + n + '</span></div>' +
        '<div class="sum-row"><span>الإجمالي</span><span>' + money(cartTotal(c)) + '</span></div>' +
        '<div class="sum-row"><span>الشحن</span><span>يُحدد على واتساب</span></div>' +
        '<div class="sum-total sum-row"><span>المطلوب</span><span>' + money(cartTotal(c)) + '</span></div>' +
        (n ? '<a class="btn-buy" style="margin-top:10px;display:block" href="' + waLink(c) + '" target="_blank" rel="noopener">أكمل الطلب على واتساب</a>' : '') +
        '<p class="muted" style="margin-top:10px">الطلب يتأكد على واتساب: التوفر، مصاريف الشحن، وميعاد التسليم.</p>';
    }
  }

  /* ---------- global click handling ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-inc],[data-dec],[data-del],[data-close-drawer]');
    if (!t) return;
    if (t.hasAttribute('data-add')) { e.preventDefault(); addToCart(t.getAttribute('data-add')); return; }
    if (t.hasAttribute('data-close-drawer')) { closeDrawer(); return; }
    var c = getCart();
    if (t.hasAttribute('data-inc')) { var i1 = t.getAttribute('data-inc'); c[i1] = (c[i1] || 0) + 1; setCart(c); return; }
    if (t.hasAttribute('data-dec')) {
      var i2 = t.getAttribute('data-dec'); c[i2] = (c[i2] || 0) - 1;
      if (c[i2] <= 0) delete c[i2]; setCart(c); return;
    }
    if (t.hasAttribute('data-del')) { delete c[t.getAttribute('data-del')]; setCart(c); return; }
  });
  var ov = overlayEl();
  if (ov) ov.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- home listing ---------- */
  function initShop() {
    var grid = document.getElementById('grid');
    if (!grid) return;
    var params = new URLSearchParams(location.search);
    var state = {
      q: (params.get('q') || '').trim(),
      cat: params.get('cat') || '',
      scales: params.get('scale') ? [params.get('scale')] : [],
      price: '',
      deal: false,
      sort: 'featured',
      page: 1,
      per: 36
    };
    var searchInput = document.querySelector('.search input[name=q]');
    if (searchInput && state.q) searchInput.value = state.q;
    var catSel = document.querySelector('.search select[name=cat]');
    if (catSel && state.cat) catSel.value = state.cat;

    // reflect in sidebar
    document.querySelectorAll('input[name=fcat]').forEach(function (r) { r.checked = r.value === state.cat; });
    document.querySelectorAll('input[name=fscale]').forEach(function (r) { r.checked = state.scales.indexOf(r.value) >= 0; });

    function apply() {
      var list = INDEX.slice();
      if (state.q) {
        var q = state.q.toLowerCase();
        list = list.filter(function (p) {
          return p.n.toLowerCase().indexOf(q) >= 0 || (p.s || '').indexOf(q) >= 0 || p.c === q;
        });
      }
      if (state.cat) list = list.filter(function (p) { return p.c === state.cat; });
      if (state.scales.length) list = list.filter(function (p) { return state.scales.indexOf(p.s) >= 0; });
      if (state.price) {
        var parts = state.price.split('-').map(Number);
        list = list.filter(function (p) { return p.p >= parts[0] && p.p <= parts[1]; });
      }
      if (state.deal) list = list.filter(function (p) { return p.o > p.p; });
      if (state.sort === 'price-asc') list.sort(function (a, b) { return a.p - b.p; });
      else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.p - a.p; });
      else if (state.sort === 'discount') list.sort(function (a, b) { return (b.o ? (b.o - b.p) / b.o : 0) - (a.o ? (a.o - a.p) / a.o : 0); });
      return list;
    }

    function cardHtml(p) {
      var d = p.o > p.p ? Math.round((p.o - p.p) / p.o * 100) : 0;
      var CAT = CATS;
      return '<article class="card">' +
        '<a class="card-img" href="/p/' + p.i + '"><img src="/img/' + p.i + '.webp" alt="' + esc(p.n) + '" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'noimg\',textContent:\'لا توجد صورة\'}))"></a>' +
        '<a class="card-title" href="/p/' + p.i + '">' + esc(p.n) + '</a>' +
        '<div class="card-meta">' + esc(CAT[p.c] || '') + (p.s ? ' · ' + esc(p.s) : '') + '</div>' +
        '<span class="stars"><span class="st">★★★★★</span><span class="cnt">0</span></span>' +
        '<div class="price-row"><span class="price"><span class="cur">ج.م</span> ' + p.p.toLocaleString('en-US') + '</span>' +
        (d ? '<span class="save">-' + d + '%</span>' : '') + '</div>' +
        (d ? '<div class="old">بدل <s>' + p.o.toLocaleString('en-US') + ' ج.م</s></div>' : '') +
        '<div class="ship">توصيل من الشيخ زايد · تأكيد على واتساب</div>' +
        '<button class="btn-add" type="button" data-add="' + p.i + '">أضف إلى السلة</button></article>';
    }

    function render() {
      var list = apply();
      var pages = Math.max(1, Math.ceil(list.length / state.per));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * state.per;
      grid.innerHTML = list.slice(start, start + state.per).map(cardHtml).join('') ||
        '<div class="empty">مفيش نتائج مطابقة. جرّب كلمة تانية أو شيل الفلاتر.</div>';
      var rc = document.getElementById('resultCount');
      if (rc) rc.textContent = list.length + ' منتج';
      var ti = document.getElementById('toolbarInfo');
      if (ti) ti.textContent = 'عرض ' + (list.length ? (start + 1) : 0) + '–' + Math.min(start + state.per, list.length) + ' من ' + list.length;

      var pager = document.getElementById('pager');
      if (pager) {
        var h = '';
        if (pages > 1) {
          h += '<button type="button" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>السابق</button>';
          for (var i = 1; i <= pages; i++) {
            if (pages > 9 && Math.abs(i - state.page) > 2 && i !== 1 && i !== pages) {
              if (i === 2 || i === pages - 1) h += '<span>…</span>';
              continue;
            }
            h += '<button type="button" data-page="' + i + '"' + (i === state.page ? ' class="active"' : '') + '>' + i + '</button>';
          }
          h += '<button type="button" data-page="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + '>التالي</button>';
        }
        pager.innerHTML = h;
        pager.querySelectorAll('button[data-page]').forEach(function (b) {
          b.addEventListener('click', function () {
            var n = Number(b.getAttribute('data-page'));
            if (!n || n === state.page) return;
            state.page = n;
            render();
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
          });
        });
      }
    }

    document.querySelectorAll('input[name=fcat]').forEach(function (r) {
      r.addEventListener('change', function () { state.cat = r.value; state.page = 1; render(); });
    });
    document.querySelectorAll('input[name=fscale]').forEach(function (r) {
      r.addEventListener('change', function () {
        state.scales = Array.prototype.slice.call(document.querySelectorAll('input[name=fscale]:checked')).map(function (x) { return x.value; });
        state.page = 1; render();
      });
    });
    document.querySelectorAll('input[name=fprice]').forEach(function (r) {
      r.addEventListener('change', function () { state.price = r.value; state.page = 1; render(); });
    });
    var fd = document.querySelector('input[name=fdeal]');
    if (fd) fd.addEventListener('change', function () { state.deal = fd.checked; state.page = 1; render(); });
    var sort = document.getElementById('sort');
    if (sort) sort.addEventListener('change', function () { state.sort = sort.value; state.page = 1; render(); });

    render();
  }

  /* ---------- boot ---------- */
  fetch(ROOT + 'data/products.json')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      INDEX = d;
      paint();
      initShop();
    })
    .catch(function () { paint(); });
})();
