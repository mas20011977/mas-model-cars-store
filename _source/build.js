// Build static Amazon-style store for MAS model cars
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE = path.resolve(ROOT, process.argv[2] || 'site');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'));
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'cats.json'), 'utf8'));

const SITE_NAME = 'MAS MODEL CARS';
const SITE_TAG = 'متجر مجسمات السيارات';
const WA = '201017866411';
const WA_DISPLAY = '01017866411';
const BASE = 'https://mas-model-cars.pages.dev';

const CAT_ORDER = ['c8', 'c7', 'c4', 'c3', 'c5', 'c2', 'c6', 'b1'];
const CAT_LABEL = {
  b1: 'بوراغو (Burago)',
  c2: 'مجسمات صيني',
  c3: 'مجسمات سيارات',
  c4: 'هوينا (Huina)',
  c5: 'كلاسيك',
  c6: 'ميني كوبر',
  c7: 'ماتش بوكس (Matchbox)',
  c8: 'هوت ويلز (Hot Wheels)',
};
const SCALES = ['1:32', '1:36', '1:40', '1:43', '1:50', '1:64'];

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function imgOf(p) { return fs.existsSync(path.join(SITE, 'img', p.id + '.webp')) ? 'img/' + p.id + '.webp' : ''; }
function priceText(n) { return Number(n).toLocaleString('en-US'); }
function disc(p) { return p.old > p.price ? Math.round((p.old - p.price) / p.old * 100) : 0; }
function starsHtml() {
  return '<span class="stars" aria-label="لا توجد تقييمات بعد"><span class="st">★★★★★</span><span class="cnt">0</span></span>';
}

const CSS = fs.readFileSync(path.join(ROOT, 'assets', 'style.css'), 'utf8');
const APP = fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8');

function head({ title, desc, depth, extra = '', canonical }) {
  const up = '/';
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/style.css">
${extra}
</head>
<body data-root="${up}">`;
}

function header(depth, q = '') {
  const up = '/';
  return `
<header class="topbar">
  <div class="wrap topbar-in">
    <a class="logo" href="/">
      <span class="logo-mark">MAS</span>
      <span class="logo-sub">MODEL CARS</span>
    </a>
    <div class="deliver">
      <span class="d-small">التسليم والاستلام</span>
      <span class="d-big">📍 الشيخ زايد، الجيزة</span>
    </div>
    <form class="search" action="/" method="get" role="search">
      <select name="cat" aria-label="القسم">
        <option value="">كل الأقسام</option>
        ${CAT_ORDER.map(c => `<option value="${c}">${esc(CAT_LABEL[c])}</option>`).join('')}
      </select>
      <input type="search" name="q" value="${esc(q)}" placeholder="ابحث عن موديل، ماركة، أو مقياس…" aria-label="بحث">
      <button type="submit" aria-label="بحث">🔍</button>
    </form>
    <a class="cartbtn" href="/cart" aria-label="سلة التسوق">
      <span class="cart-icon">🛒</span>
      <span class="cart-count" data-cart-count>0</span>
      <span class="cart-label">السلة</span>
    </a>
  </div>
  <nav class="navbar">
    <div class="wrap navbar-in">
      <a href="/">كل المنتجات</a>
      ${CAT_ORDER.map(c => `<a href="/c/${c}">${esc(CAT_LABEL[c])}</a>`).join('')}
      <a class="nav-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">اطلب على واتساب</a>
    </div>
  </nav>
</header>`;
}

function footer(depth) {
  const up = '/';
  return `
<footer class="footer">
  <div class="wrap footer-in">
    <div>
      <h4>${SITE_NAME} — ${SITE_TAG}</h4>
      <p>مجسمات سيارات معدن (داي كاست) ومعدات ثقيلة، مقاسات 1:32 و1:36 و1:43 و1:50 و1:64.</p>
      <p>الاستلام من الشيخ زايد، الجيزة. الشحن 50 ج.م للقاهرة والجيزة، وباقي المحافظات نأكد مصاريف الشحن قبل الشحن.</p>
    </div>
    <div>
      <h4>تسوق</h4>
      <ul>
        ${CAT_ORDER.slice(0, 5).map(c => `<li><a href="/c/${c}">${esc(CAT_LABEL[c])}</a></li>`).join('')}
      </ul>
    </div>
    <div>
      <h4>المساعدة</h4>
      <ul>
        <li><a href="/pages/shipping">الشحن والاستلام</a></li>
        <li><a href="/pages/about">عن المتجر</a></li>
        <li><a href="/pages/contact">تواصل معنا</a></li>
      </ul>
    </div>
    <div>
      <h4>للطلب</h4>
      <p>واتساب / اتصال: <a href="https://wa.me/${WA}">${WA_DISPLAY}</a></p>
      <p>الأسعار بالجنيه المصري (ج.م).</p>
    </div>
  </div>
  <div class="wrap copyright">© ${new Date().getFullYear()} ${SITE_NAME}. كل الحقوق محفوظة.</div>
</footer>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-head"><strong>سلة التسوق</strong><button type="button" data-close-drawer aria-label="إغلاق">✕</button></div>
  <div class="drawer-body" id="drawerBody"></div>
  <div class="drawer-foot" id="drawerFoot"></div>
</div>
<div class="overlay" id="overlay" hidden></div>
<script src="${up}assets/app.js"></script>
</body></html>`;
}

function card(p, up = '') {
  const img = imgOf(p);
  const d = disc(p);
  return `
  <article class="card" data-id="${esc(p.id)}">
    <a class="card-img" href="/p/${p.id}">
      ${img ? `<img src="/${img}" alt="${esc(p.name)}" loading="lazy" width="300" height="300">` : `<span class="noimg">لا توجد صورة</span>`}
    </a>
    <a class="card-title" href="/p/${p.id}">${esc(p.name)}</a>
    <div class="card-meta">${esc(CAT_LABEL[p.cat] || '')}${p.scale ? ' · ' + esc(p.scale) : ''}</div>
    ${starsHtml()}
    <div class="price-row">
      <span class="price"><span class="cur">ج.م</span> ${priceText(p.price)}</span>
      ${d ? `<span class="save">-${d}%</span>` : ''}
    </div>
    ${d ? `<div class="old">بدل <s>${priceText(p.old)} ج.م</s></div>` : ''}
    <div class="ship">توصيل من الشيخ زايد · تأكيد على واتساب</div>
    <button class="btn-add" type="button" data-add="${esc(p.id)}">أضف إلى السلة</button>
  </article>`;
}

function grid(list, up = '') {
  return `<div class="grid">${list.map(p => card(p, up)).join('\n')}</div>`;
}

// ---------- data for client-side search ----------
const data = products.map(p => ({
  i: p.id, n: p.name, p: p.price, o: p.old || 0, c: p.cat, s: p.scale || '',
}));
fs.mkdirSync(path.join(SITE, 'data'), { recursive: true });
fs.writeFileSync(path.join(SITE, 'data', 'products.json'), JSON.stringify(data));

// ---------- home ----------
const totalValue = products.reduce((a, p) => a + p.price, 0);
const homeExtra = `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Store', name: SITE_NAME, description: SITE_TAG + ' — مجسمات سيارات داي كاست',
  address: { '@type': 'PostalAddress', addressLocality: 'Sheikh Zayed', addressRegion: 'Giza', addressCountry: 'EG' },
  telephone: '+201017866411', url: BASE + '/', currenciesAccepted: 'EGP', priceRange: 'EGP 50 - 1500',
})}</script>`;

const catCounts = {};
products.forEach(p => { catCounts[p.cat] = (catCounts[p.cat] || 0) + 1; });
const scaleCounts = {};
products.forEach(p => { if (p.scale) scaleCounts[p.scale] = (scaleCounts[p.scale] || 0) + 1; });

const featured = products.slice(0, 12);
const deals = products.filter(p => disc(p) > 0 && imgOf(p)).sort((a, b) => disc(b) - disc(a)).slice(0, 6);

const home = head({
  title: `${SITE_NAME} — ${SITE_TAG} | مجسمات سيارات داي كاست في مصر`,
  desc: `متجر مجسمات السيارات: ${products.length} موديل داي كاست (هوت ويلز، ماتش بوكس، هوينا، بوراغو) بمقاسات 1:32 و1:43 و1:64. أسعار بالجنيه، والطلب عبر واتساب.`,
  depth: 0, extra: homeExtra, canonical: BASE + '/',
}) + header(0) + `
<main class="wrap main">
  <section class="hero">
    <div class="hero-text">
      <h1>${products.length} مجسم سيارة معدن — كل الموديلات في مكان واحد</h1>
      <p>هوت ويلز، ماتش بوكس، هوينا، بوراغو، كلاسيك، وميني كوبر. مقاسات من 1:64 لحد 1:32، والأسعار بالجنيه المصري.</p>
      <div class="hero-actions">
        <a class="btn-primary" href="#products">تسوق كل المنتجات</a>
        <a class="btn-ghost" href="https://wa.me/${WA}?text=${encodeURIComponent('مرحبًا، عايز أستفسر عن مجسمات السيارات')}" target="_blank" rel="noopener">اسأل على واتساب</a>
      </div>
    </div>
    <div class="hero-cards">
      <div class="mini"><strong>${products.length}</strong><span>موديل</span></div>
      <div class="mini"><strong>${Object.keys(catCounts).length}</strong><span>قسم</span></div>
      <div class="mini"><strong>1:64–1:32</strong><span>مقاسات</span></div>
      <div class="mini"><strong>50 ج.م</strong><span>شحن القاهرة والجيزة</span></div>
    </div>
  </section>

  <section class="strip">
    <h2>تسوق حسب الماركة</h2>
    <div class="strip-row">
      ${CAT_ORDER.map(c => `<a class="chip" href="/c/${c}">${esc(CAT_LABEL[c])} <span>${catCounts[c] || 0}</span></a>`).join('')}
    </div>
  </section>

  <section class="strip">
    <h2>تسوق حسب المقاس</h2>
    <div class="strip-row">
      ${SCALES.map(s => `<a class="chip" href="/?scale=${encodeURIComponent(s)}#products">مقاس ${esc(s)} <span>${scaleCounts[s] || 0}</span></a>`).join('')}
    </div>
  </section>

  ${deals.length ? `<section class="shelf">
    <div class="shelf-head"><h2>عروض بخصم</h2><span class="muted">أسعار قبل الخصم ظاهرة بجانب السعر الحالي</span></div>
    ${grid(deals)}
  </section>` : ''}

  <section class="shelf" id="products">
    <div class="shelf-head"><h2>كل المنتجات</h2><span class="muted" id="resultCount"></span></div>
    <div class="shop">
      <aside class="filters">
        <div class="fbox"><h3>القسم</h3>
          <label><input type="radio" name="fcat" value="" checked> كل الأقسام (${products.length})</label>
          ${CAT_ORDER.map(c => `<label><input type="radio" name="fcat" value="${c}"> ${esc(CAT_LABEL[c])} (${catCounts[c] || 0})</label>`).join('')}
        </div>
        <div class="fbox"><h3>المقاس</h3>
          ${SCALES.map(s => `<label><input type="checkbox" name="fscale" value="${s}"> ${esc(s)} (${scaleCounts[s] || 0})</label>`).join('')}
        </div>
        <div class="fbox"><h3>السعر</h3>
          <label><input type="radio" name="fprice" value="" checked> كل الأسعار</label>
          <label><input type="radio" name="fprice" value="0-200"> أقل من 200 ج.م</label>
          <label><input type="radio" name="fprice" value="200-300"> 200 – 300 ج.م</label>
          <label><input type="radio" name="fprice" value="300-500"> 300 – 500 ج.م</label>
          <label><input type="radio" name="fprice" value="500-99999"> أكثر من 500 ج.م</label>
        </div>
        <div class="fbox"><h3>الخصم</h3>
          <label><input type="checkbox" name="fdeal" value="1"> عليها خصم فقط</label>
        </div>
      </aside>
      <div class="shop-main">
        <div class="toolbar">
          <span id="toolbarInfo" class="muted"></span>
          <label class="sort">ترتيب حسب:
            <select id="sort">
              <option value="featured">الأكثر ملاءمة</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
              <option value="discount">أعلى خصم</option>
            </select>
          </label>
        </div>
        <div class="grid" id="grid"></div>
        <div class="pager" id="pager"></div>
      </div>
    </div>
  </section>
</main>` + footer(0);

fs.writeFileSync(path.join(SITE, 'index.html'), home);

// ---------- category pages ----------
fs.mkdirSync(path.join(SITE, 'c'), { recursive: true });
for (const c of CAT_ORDER) {
  const list = products.filter(p => p.cat === c);
  if (!list.length) continue;
  const html = head({
    title: `${CAT_LABEL[c]} — ${list.length} موديل | ${SITE_NAME}`,
    desc: `${list.length} مجسم من قسم ${CAT_LABEL[c]} بأسعار بالجنيه المصري. ${SITE_TAG}.`,
    depth: 1, canonical: `${BASE}/c/${c}`,
  }) + header(1) + `
<main class="wrap main">
  <nav class="crumbs"><a href="/">الرئيسية</a> › <span>${esc(CAT_LABEL[c])}</span></nav>
  <h1 class="page-title">${esc(CAT_LABEL[c])} <span class="muted">(${list.length} منتج)</span></h1>
  ${grid(list, '../')}
</main>` + footer(1);
  fs.writeFileSync(path.join(SITE, 'c', c + '.html'), html);
}

// ---------- product pages ----------
fs.mkdirSync(path.join(SITE, 'p'), { recursive: true });
for (const p of products) {
  const img = imgOf(p);
  const d = disc(p);
  const related = products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 6);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name,
    description: p.desc || p.name, sku: p.id, category: CAT_LABEL[p.cat] || '',
    ...(img ? { image: [BASE + '/' + img] } : {}),
    brand: { '@type': 'Brand', name: (CAT_LABEL[p.cat] || 'MAS').replace(/\s*\(.*\)/, '') },
    offers: {
      '@type': 'Offer', priceCurrency: 'EGP', price: p.price,
      availability: 'https://schema.org/InStock', url: `${BASE}/p/${p.id}`,
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  };
  const html = head({
    title: `${p.name} — ${priceText(p.price)} ج.م | ${SITE_NAME}`,
    desc: (p.desc || p.name).slice(0, 155),
    depth: 1, canonical: `${BASE}/p/${p.id}`,
    extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  }) + header(1) + `
<main class="wrap main">
  <nav class="crumbs"><a href="/">الرئيسية</a> › <a href="/c/${p.cat}">${esc(CAT_LABEL[p.cat] || '')}</a> › <span>${esc(p.name)}</span></nav>
  <div class="pdp">
    <div class="pdp-media">
      <div class="pdp-main-img">
        ${img ? `<img src="/${img}" alt="${esc(p.name)}" width="600" height="600">` : `<span class="noimg big">لا توجد صورة لهذا المنتج</span>`}
      </div>
      <div class="thumbs">
        ${img ? `<img class="thumb active" src="/${img}" alt="">` : ''}
      </div>
    </div>
    <div class="pdp-info">
      <h1>${esc(p.name)}</h1>
      <div class="pdp-brand">${esc(CAT_LABEL[p.cat] || '')}${p.scale ? ` · مقياس ${esc(p.scale)}` : ''}</div>
      ${starsHtml()}
      <hr>
      <div class="pdp-price">
        ${d ? `<span class="save-big">وفّر ${d}%</span>` : ''}
        <div class="price-line"><span class="price big"><span class="cur">ج.م</span> ${priceText(p.price)}</span>
        ${d ? `<span class="old big">بدل <s>${priceText(p.old)} ج.م</s></span>` : ''}</div>
      </div>
      <p class="pdp-desc">${esc(p.desc || p.name)}</p>
      <div class="pdp-buy">
        <div class="stock">متوفر — يتم تأكيد التوفر والكمية على واتساب قبل الشحن</div>
        <div class="muted">الطلب النهائي ومصاريف الشحن بيتفق عليها على واتساب مع ${WA_DISPLAY}.</div>
      </div>
      <div class="pdp-ship">
        <div><strong>الاستلام:</strong> الشيخ زايد، الجيزة</div>
        <div><strong>الشحن:</strong> 50 ج.م للقاهرة والجيزة · باقي المحافظات نأكدها قبل الشحن</div>
        <div><strong>الدفع:</strong> كاش عند الاستلام أو تحويل — يُتفق عليه على واتساب</div>
      </div>
    </div>
    <aside class="pdp-side">
      <div class="buybox">
        <div class="price"><span class="cur">ج.م</span> ${priceText(p.price)}</div>
        <div class="ship-line">توصيل خلال 2–3 أيام عمل بعد التأكيد</div>
        <div class="stock-line">متوفر</div>
        <button class="btn-add" type="button" data-add="${esc(p.id)}">أضف إلى السلة</button>
        <a class="btn-buy" href="https://wa.me/${WA}?text=${encodeURIComponent('مرحبًا، عايز أطلب: ' + p.name + ' — ' + p.price + ' ج.م')}" target="_blank" rel="noopener">اطلب على واتساب</a>
      </div>
      <div class="specs">
        <h3>المواصفات</h3>
        <table>
          <tr><td>القسم</td><td>${esc(CAT_LABEL[p.cat] || '-')}</td></tr>
          <tr><td>المقياس</td><td>${esc(p.scale || 'غير محدد')}</td></tr>
          <tr><td>الخامة</td><td>معدن داي كاست</td></tr>
          <tr><td>الكود</td><td>${esc(p.id)}</td></tr>
        </table>
      </div>
    </aside>
  </div>
  ${related.length ? `<section class="shelf"><div class="shelf-head"><h2>من نفس القسم</h2></div>${grid(related, '../')}</section>` : ''}
</main>` + footer(1);
  fs.writeFileSync(path.join(SITE, 'p', p.id + '.html'), html);
}

// ---------- static pages ----------
fs.mkdirSync(path.join(SITE, 'pages'), { recursive: true });
const infoPages = {
  about: {
    t: 'عن المتجر',
    body: `<h1 class="page-title">عن ${SITE_NAME}</h1>
    <p>${SITE_NAME} متجر مصري متخصص في مجسمات السيارات المعدن (داي كاست) والمعدات الثقيلة. عندنا ${products.length} موديل بمقاسات مختلفة، من الهوت ويلز والماتش بوكس الصغيرة 1:64 لحد مجسمات 1:32 بفتح أبواب، ومعاها مجموعة هوينا للمعدات.</p>
    <p>كل الصور في المتجر لقطع من مجموعتنا أو صور الموديل نفسه من المصدر. بنأكد لك حالة القطعة والعلبة على واتساب قبل الشحن.</p>
    <p>الاستلام من الشيخ زايد، الجيزة، والشحن متاح لأي محافظة بعد تأكيد التكلفة.</p>`,
  },
  shipping: {
    t: 'الشحن والاستلام',
    body: `<h1 class="page-title">الشحن والاستلام</h1>
    <ul class="prose">
      <li><strong>الاستلام:</strong> من الشيخ زايد، الجيزة — بالاتفاق على الميعاد على واتساب.</li>
      <li><strong>الشحن:</strong> 50 ج.م للقاهرة والجيزة. باقي المحافظات نأكد مصاريف الشحن قبل الإرسال.</li>
      <li><strong>مدة التوصيل:</strong> 2 إلى 3 أيام عمل بعد تأكيد الطلب.</li>
      <li><strong>الدفع:</strong> كاش عند الاستلام أو تحويل بنكي/محفظة — يُتفق عليه على واتساب.</li>
      <li><strong>التغليف:</strong> بنغلّف القطعة كويس، ولو محتاج العلبة بحالتها قوللنا قبل الشحن.</li>
    </ul>`,
  },
  contact: {
    t: 'تواصل معنا',
    body: `<h1 class="page-title">تواصل معنا</h1>
    <p>للطلب أو السؤال عن التوفر: واتساب أو اتصال على <a href="https://wa.me/${WA}">${WA_DISPLAY}</a></p>
    <p>ابعتلنا اسم المجسم أو الكود اللي في صفحته، وهنأكد لك التوفر والسعر والشحن.</p>
    <p><a class="btn-buy" href="https://wa.me/${WA}">افتح واتساب</a></p>`,
  },
};
for (const [slug, pg] of Object.entries(infoPages)) {
  fs.writeFileSync(path.join(SITE, 'pages', slug + '.html'),
    head({ title: `${pg.t} | ${SITE_NAME}`, desc: pg.t + ' — ' + SITE_TAG, depth: 1, canonical: `${BASE}/pages/${slug}` })
    + header(1) + `<main class="wrap main">${pg.body}</main>` + footer(1));
}

// ---------- cart page ----------
fs.writeFileSync(path.join(SITE, 'cart.html'),
  head({ title: `سلة التسوق | ${SITE_NAME}`, desc: 'سلة التسوق — أكمل طلبك على واتساب.', depth: 0, canonical: BASE + '/cart' })
  + header(0) + `
<main class="wrap main">
  <h1 class="page-title">سلة التسوق</h1>
  <div class="cartpage">
    <div id="cartPageList"></div>
    <aside class="summary" id="cartSummary"></aside>
  </div>
</main>` + footer(0));

// ---------- 404 ----------
fs.writeFileSync(path.join(SITE, '404.html'),
  head({ title: `الصفحة غير موجودة | ${SITE_NAME}`, desc: 'الصفحة غير موجودة', depth: 0 }) + header(0) +
  `<main class="wrap main"><h1 class="page-title">الصفحة غير موجودة</h1><p>الرابط اللي فتحته مش موجود. <a href="/">ارجع للمتجر</a>.</p></main>` + footer(0));

// ---------- assets ----------
fs.mkdirSync(path.join(SITE, 'assets'), { recursive: true });
fs.writeFileSync(path.join(SITE, 'assets', 'style.css'), CSS);
fs.writeFileSync(path.join(SITE, 'assets', 'app.js'), APP);
fs.writeFileSync(path.join(SITE, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#131921"/><text x="32" y="42" font-family="Arial" font-size="26" font-weight="bold" fill="#febd69" text-anchor="middle">MAS</text></svg>`);

// ---------- sitemap + robots ----------
const urls = ['/', '/cart', '/pages/about', '/pages/shipping', '/pages/contact']
  .concat(CAT_ORDER.map(c => `/c/${c}`))
  .concat(products.map(p => `/p/${p.id}`));
fs.writeFileSync(path.join(SITE, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${BASE}${u}</loc></url>`).join('\n') + `\n</urlset>\n`);
fs.writeFileSync(path.join(SITE, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);

console.log('products', products.length, 'cats', CAT_ORDER.length, 'total value', totalValue);
console.log('html files', fs.readdirSync(path.join(SITE, 'p')).length);
