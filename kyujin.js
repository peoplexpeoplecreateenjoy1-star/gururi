/*
  ぐるり求人（kyujin.html だけで読む・2027-01-01・G）
  ・data/kyujin.json（受付のスクリプト「ぐるり求人.gs」が書く）の、掲載中の求人を並べる。
  ・並びは「掲載を始めた日」の新しい順（スクリプトが並べた順のまま）。点数・順位・おすすめの印はつけない。お金で並びは変えない。
  ・求人の中身は、お店が書いた日本語のまま（英・韓・中では「求人の内容は日本語のままです」）。
  ・応募はお店の応募先へ直接。ぐるりは応募の窓口ではなく、応募される方の情報を受け取らない。
  ・GA4：kyujin_view（ページを開いた・件数）、kyujin_apply（応募先を押した・shop_name と、URL／電話／メールのどれか）。応募される方の情報は送らない。
  ・Google の「しごと検索」向けに JobPosting の構造化データを付ける（G 2026-12-23）。期限（until）を過ぎた求人は出さない。
*/
(function () {
  var I18N = window.GURURI_I18N || { t: function (k) { return k; }, lang: 'ja' };
  function T(k, v) { return I18N.t(k, v); }
  var list = document.getElementById('kj-list'), loading = document.getElementById('kj-loading');
  if (!list) return;
  var BASE = 'https://gururi.torimich.com/';
  var jobs = null, viewed = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function br(s) { return esc(s).replace(/\r?\n/g, '<br>'); }
  function key(s) { return String(s || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
  function day(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (I18N.lang === 'ja' || I18N.lang === 'zh') return Number(p[0]) + '年' + Number(p[1]) + '月' + Number(p[2]) + '日';
    if (I18N.lang === 'ko') return Number(p[0]) + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일';
    return iso;
  }
  function okUrl(u) { return /^https?:\/\//i.test(String(u || '').trim()); }
  function telHref(t) { return 'tel:' + String(t).normalize('NFKC').replace(/[^0-9+]/g, ''); }
  function row(label, val, cls) { return val ? '<div class="kj-r' + (cls ? ' ' + cls : '') + '"><dt>' + esc(T(label)) + '</dt><dd>' + br(val) + '</dd></div>' : ''; }

  function card(j, i) {
    var apply = [];
    if (okUrl(j.url)) apply.push('<a class="kj-ap" href="' + esc(j.url) + '" target="_blank" rel="noopener" data-kj-apply="url" data-shop="' + esc(j.shop) + '">' + esc(T('kj.web')) + '<small>' + esc(T('kj.ext')) + '</small></a>');
    if (j.tel) apply.push('<a class="kj-ap" href="' + esc(telHref(j.tel)) + '" data-kj-apply="tel" data-shop="' + esc(j.shop) + '">' + esc(T('kj.tel')) + '：' + esc(j.tel) + '</a>');
    if (j.mail && /@/.test(j.mail)) apply.push('<a class="kj-ap" href="mailto:' + esc(j.mail) + '" data-kj-apply="mail" data-shop="' + esc(j.shop) + '">' + esc(T('kj.mail')) + '：' + esc(j.mail) + '</a>');
    return '<article class="kj-card" id="kj-' + esc(j.id || i) + '" data-shop-key="' + esc(key(j.shop)) + '">' +
      '<p class="kj-shop"><a href="index.html?shop=' + encodeURIComponent(j.shop) + '">' + esc(j.shop) + '</a></p>' +
      '<h2 class="kj-title" lang="ja">' + esc(j.title) + '</h2>' +
      '<dl class="kj-dl" lang="ja">' +
        row('kj.l.desc', j.desc) + row('kj.l.type', j.type) + row('kj.l.place', j.place) + row('kj.l.hours', j.hours) +
        row('kj.l.wage', j.wage) + row('kj.l.benefits', j.benefits) + row('kj.l.how', j.how) +
      '</dl>' +
      (apply.length ? '<div class="kj-apply"><p class="kj-apply-h">' + esc(T('kj.l.apply')) + '</p>' + apply.join('') + '</div>' : '') +
      '<p class="kj-meta">' + esc(T('kj.l.updated')) + '：' + esc(day(j.updated)) +
        (j.until ? '<span>' + esc(T('kj.l.until')) + '：' + esc(day(j.until)) + esc(T('kj.monthly')) + '</span>' : '') + '</p>' +
      '<p class="kj-to"><a href="index.html?shop=' + encodeURIComponent(j.shop) + '">' + esc(T('kj.toCard')) + '</a></p>' +
    '</article>';
  }

  function draw() {
    if (!jobs) return;
    if (loading) loading.hidden = true;
    var ja = document.getElementById('kj-jaonly');
    if (ja) { ja.textContent = T('kj.jaOnly'); ja.hidden = I18N.lang === 'ja'; }
    if (!jobs.length) { list.innerHTML = '<p class="kj-none">' + esc(T('kj.none')) + '</p>'; return; }
    list.innerHTML = '<p class="kj-count">' + esc(T('kj.count', { n: jobs.length })) + '</p>' + jobs.map(card).join('');
  }

  // Google の「しごと検索」向け（JobPosting）。お店が書いた内容だけを使い、足りない項目を想像で埋めない
  function jsonLd() {
    var old = document.getElementById('kj-ld'); if (old) old.parentNode.removeChild(old);
    if (!jobs.length) return;
    var TYPE = { 'パート・アルバイト': 'PART_TIME', '正社員': 'FULL_TIME', '契約社員': 'CONTRACTOR', '業務委託': 'CONTRACTOR' };
    var cityOf = window.GURURI_SHOPS && window.GURURI_SHOPS.cityOf ? window.GURURI_SHOPS.cityOf : function () { return ''; };
    var g = jobs.map(function (j) {
      var city = j.city || cityOf(j.shop);
      var desc = [j.desc, j.hours && '【曜日と時間】' + j.hours, j.wage && '【賃金】' + j.wage, j.benefits && '【待遇】' + j.benefits, j.how && '【応募の方法】' + j.how].filter(Boolean).join('\n');
      var o = { '@type': 'JobPosting', title: j.title, description: esc(desc).replace(/\n/g, '<br>'),
        datePosted: j.start || j.updated, validThrough: j.until ? j.until + 'T23:59:59+09:00' : undefined,
        hiringOrganization: { '@type': 'Organization', name: j.shop, sameAs: BASE + 'index.html?shop=' + encodeURIComponent(j.shop) },
        jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressCountry: 'JP', addressRegion: /新座|所沢|朝霞|志木|和光/.test(city) ? '埼玉県' : city ? '東京都' : undefined, addressLocality: city || undefined } },
        identifier: { '@type': 'PropertyValue', name: j.shop, value: j.id },
        url: BASE + 'kyujin.html#kj-' + j.id };
      if (TYPE[j.type]) o.employmentType = TYPE[j.type];
      // 賃金：「時給1,200円」「月給22万円」のように、はっきり書いてあるときだけ数字にする（読み取れないときは本文のまま）
      var w = String(j.wage || '').normalize('NFKC').replace(/,/g, ''), m;
      if ((m = w.match(/時給\s*(\d{3,5})\s*円/))) o.baseSalary = { '@type': 'MonetaryAmount', currency: 'JPY', value: { '@type': 'QuantitativeValue', value: Number(m[1]), unitText: 'HOUR' } };
      else if ((m = w.match(/月給\s*(\d+(?:\.\d+)?)\s*万円/))) o.baseSalary = { '@type': 'MonetaryAmount', currency: 'JPY', value: { '@type': 'QuantitativeValue', value: Math.round(Number(m[1]) * 10000), unitText: 'MONTH' } };
      return o;
    });
    var el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'kj-ld';
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': g });
    document.head.appendChild(el);
  }

  function focusShop() {
    var m = location.search.match(/[?&]shop=([^&]+)/); if (!m) return;
    var k = key(decodeURIComponent(m[1].replace(/\+/g, ' ')));
    var el = list.querySelector('[data-shop-key="' + k.replace(/"/g, '') + '"]');
    if (el) { el.classList.add('kj-hl'); el.scrollIntoView({ block: 'start', behavior: 'smooth' }); setTimeout(function () { el.classList.remove('kj-hl'); }, 2400); }
  }

  fetch('data/kyujin.json?v=' + Math.floor(Date.now() / 600e3), { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
    .then(function (j) {
      var act = window.GURURI_KYUJIN ? window.GURURI_KYUJIN.active : function (x) { return (x && x.jobs) || []; };
      jobs = act(j);
      // 2026-12-31（SEOの点検）：求人が1件でも載ったら noindex を外す（ぐるりマルシェと同じ。kyujin.html の noindex の行も消し、sitemap.xml に足すこと）
      var rb = document.querySelector('meta[name="robots"][data-until-kyujin]');
      if (rb && jobs.length) { rb.parentNode.removeChild(rb); try { console.info('[ぐるり求人] 求人が載ったので noindex を外しました。kyujin.html の noindex の行を消し、sitemap.xml に足してください。'); } catch (e) {} }
      draw(); focusShop();
      jsonLd();
      if (!viewed) { viewed = true; try { if (typeof gtag === 'function') gtag('event', 'kyujin_view', { job_count: jobs.length }); } catch (e) {} }
    });
  document.addEventListener('gururi:lang', draw);
  document.addEventListener('gururi:shops', function () { if (jobs) jsonLd(); });
  list.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-kj-apply]'); if (!a) return;
    try { if (typeof gtag === 'function') gtag('event', 'kyujin_apply', { shop_name: a.getAttribute('data-shop'), method: a.getAttribute('data-kj-apply') }); } catch (x) {}
  });
})();
