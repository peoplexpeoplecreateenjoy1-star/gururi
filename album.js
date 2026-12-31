/* 写真でさがす（album.html・2026-12-23・G。はじめの名前「ぐるりアルバム」は使わない）
   ぐるりのInstagram（@gururi_hibarigaoka）でご紹介した投稿を、ぐるりのサイトの中で、写真からさがせるページ。
   - データ：data/album.json（受付のスクリプト「ぐるりアルバム」が1時間ごとに書く。サイトのファイルとして手で上げない）
       { updated, posts:[{ id, d, t:'photo'|'multi'|'reel'|'video', url, photo, cap, shops:[店名], n?, by:クリエイター }] }
   - 一覧はこちらで並べる（新しい順だけ。点数・順位・人気の順はつけない。メンバープラスかどうかで並びは変えない）
   - 投稿を開いたときだけ、Instagramの公式の埋め込みを読み込む（複数枚のスライド・リールの再生がそのまま動く。
     リールの音楽のため、動画はこちらに置かない。見る方とInstagramのやりとりも、開いたときだけ）
   - さがす：ことば（お店をさがすと同じ search.js）・月・お店・ジャンル・まち・クリエイター
     （クリエイターは、Instagramの共同投稿のアカウントで決める。ぐるりのほかにクリエイターがいるときだけ絞り込みを出す・G 2026-12-23） */
(function () {
  'use strict';
  var I18N = window.GURURI_I18N; if (!I18N) return;
  var box = document.getElementById('al-list'); if (!box) return;
  var T = function (k, v) { return I18N.t(k, v); };
  var W = function (w) { return I18N.word ? I18N.word(w) : w; };
  var GS = window.GURURI_SEARCH;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nk = function (t) { return String(t || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); };
  var ga = function (ev, p) { try { if (typeof gtag === 'function') gtag('event', ev, p || {}); } catch (e) {} };
  var PAGE = 24;
  var CHECK = /[?&]check=search\b/.test(location.search);   // 検索の点検（?check=search）のときだけ
  if (CHECK) window.__gururiAlbumReport = { ready: false };

  var POSTS = [], SHOPS = {}, shopsReady = false, shown = PAGE, opened = null;
  var st = { q: '', month: '', shop: '', genre: '', town: '', by: '' };
  function stDefault() { return st; }
  try {
    var qs = new URLSearchParams(location.search);
    st.q = qs.get('q') || ''; st.shop = qs.get('shop') || '';
    var want = qs.get('p') || '';
  } catch (e) {}
  // お店から来たときは、写真でさがすの説明の下まで送って、そのお店の投稿がすぐ見えるようにする（2026-12-25・G）
  var cameShop = !!st.shop;
  function toShopNow() {
    var b = document.getElementById('al-shopnow') || document.getElementById('al-list'); if (!b) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var y = b.getBoundingClientRect().top + window.pageYOffset - 12;
    try { window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }

  /* ───── データ ───── */
  var v = Math.floor(Date.now() / 600e3);   // 10分ごとに読み直す
  var dataP = fetch('data/album.json?v=' + v, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  dataP.then(function (j) {
    POSTS = (j && Array.isArray(j.posts) ? j.posts : []).filter(function (p) { return p && p.id && p.photo && p.url; });
    POSTS.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    var ld = document.getElementById('al-loading'); if (ld) ld.hidden = true;
    index();
    waitShops();
    ga('album_view', { posts: POSTS.length });
  });
  // お店の情報（ジャンル・まち・ほかの言葉の店名）は、お店をさがすと同じデータから（app.js が読み終わったら）
  function waitShops(n) {
    n = n || 0;
    var api = window.GURURI_SHOPS;
    if (api && api.album) { api.album().forEach(function (s) { SHOPS[nk(s.orig)] = s; }); shopsReady = true; }
    else if (n < 40) { setTimeout(function () { waitShops(n + 1); }, 150); if (n === 0) draw(); return; }
    index(); draw(); if (want) { var w = want; want = ''; openBy(w); }
    else if (cameShop) { cameShop = false; toShopNow(); }
    if (CHECK) setTimeout(runCheck, 0);
  }
  function shopOf(name) { return SHOPS[nk(name)] || null; }
  function shopName(name) { var s = shopOf(name); return s ? s.name : name; }

  // さがすための言葉（投稿の文・お店の名前〔ほかの言葉の名前も〕・ジャンル・まち）
  function index() {
    POSTS.forEach(function (p) {
      var parts = [p.cap];
      (p.shops || []).forEach(function (n) {
        var s = shopOf(n);
        parts.push(n);
        if (GS && GS.ALIAS) parts.push(GS.ALIAS[n] || GS.ALIAS[n.replace(/\s*\n\s*/g, ' ')] || '');   // お店の名前のよみ・ほかの呼び方（お店をさがすと同じ。2026-12-23 点検から）
        if (s && s.yomi) parts.push(s.yomi);
        if (s) { parts.push(s.name, s.genre, s.city, s.kind); if (I18N.allWords) parts.push(I18N.allWords([s.genre, s.city])); if (I18N.allNames) parts.push(I18N.allNames(n)); }
      });
      if (p.by) parts.push(p.by);
      p._hay = parts.filter(Boolean).join(' ');
      p.ix = GS ? GS.makeIndex(p._hay, '') : null;
    });
  }

  /* ───── 絞り込み ───── */
  function months() { var m = {}; POSTS.forEach(function (p) { m[p.d.slice(0, 7)] = 1; }); return Object.keys(m).sort().reverse(); }
  function vals(fn) { var m = {}; POSTS.forEach(function (p) { fn(p).forEach(function (x) { if (x) m[x] = 1; }); }); return Object.keys(m); }
  function postShops(p) { return p.shops || []; }
  var GURURI_BY = 'ぐるり';
  function creatorOf(p) { return String(p.by || '').trim() || GURURI_BY; }
  function creatorLabel(n) { return n === GURURI_BY ? T('al.byGururi') : n; }
  function postGenres(p) { return postShops(p).map(function (n) { var s = shopOf(n); return s ? s.genre : ''; }); }
  function postTowns(p) { return postShops(p).map(function (n) { var s = shopOf(n); return s ? s.city : ''; }); }
  function monthText(ym) {
    var d = new Date(ym + '-01T00:00:00+09:00');
    try { return new Intl.DateTimeFormat({ ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' }[I18N.lang] || 'ja-JP', { year: 'numeric', month: 'long' }).format(d); } catch (e) { return ym; }
  }
  function dateText(d) {
    var t = new Date(d + 'T00:00:00+09:00');
    try { return new Intl.DateTimeFormat({ ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' }[I18N.lang] || 'ja-JP', { year: 'numeric', month: 'short', day: 'numeric' }).format(t); } catch (e) { return d; }
  }
  function filtered(s) {
    var st = s || stDefault();   // s：点検（__gururiAlbumTry）のときだけ渡す。ふだんは画面の条件
    var list = POSTS.filter(function (p) {
      if (st.month && p.d.slice(0, 7) !== st.month) return false;
      if (st.shop && !postShops(p).some(function (n) { return nk(n) === nk(st.shop); })) return false;
      if (st.genre && postGenres(p).indexOf(st.genre) < 0) return false;
      if (st.town && postTowns(p).indexOf(st.town) < 0) return false;
      if (st.by && creatorOf(p) !== st.by) return false;
      return true;
    });
    if (st.q && st.q.trim()) {
      if (GS) return GS.search(list, st.q);
      var f = st.q.toLowerCase();
      return { list: list.filter(function (p) { return String(p._hay || p.cap).toLowerCase().indexOf(f) >= 0; }), level: 1 };
    }
    return { list: list, level: 1 };
  }

  /* ───── 描く ───── */
  var ICON = {
    multi: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="13" height="13" rx="2.5"/><path d="M4 16V6.5A2.5 2.5 0 0 1 6.5 4H16"/></svg>',
    reel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function controls() {
    var el = document.getElementById('al-find'); if (!el) return;
    // URL の店名（お店のシートの名前）に改行や空白が入っていても、投稿の店名とそろえて、プルダウンでそのお店が選ばれるようにする（2026-12-25・G）
    if (st.shop) { var m = vals(postShops).filter(function (n) { return nk(n) === nk(st.shop); })[0]; if (m) st.shop = m; }
    var ms = months(), ss = vals(postShops), gs = vals(postGenres), ts = vals(postTowns), bs = vals(function (p) { return [creatorOf(p)]; });
    bs.sort(function (a, b) { return a === GURURI_BY ? -1 : b === GURURI_BY ? 1 : a.localeCompare(b, 'ja'); });
    ss.sort(function (a, b) { return shopName(a).localeCompare(shopName(b), 'ja'); });
    var sel = function (id, k, all, list, lab) {
      if (!list.length) return '';
      return '<label class="al-sel"><span class="sr-only">' + esc(T(all)) + '</span><select id="' + id + '" data-k="' + k + '">' + opt('', T(all), st[k]) + list.map(function (x) { return opt(x, lab(x), st[k]); }).join('') + '</select></label>';
    };
    el.innerHTML =
      '<div class="al-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="search" id="al-q" enterkeyhint="search" autocomplete="off" placeholder="' + esc(T('al.q')) + '" aria-label="' + esc(T('al.q')) + '" value="' + esc(st.q) + '"></div>' +
      '<div class="al-sels">' +
      sel('al-month', 'month', 'al.allMonths', ms, monthText) +
      sel('al-shop', 'shop', 'al.allShops', ss, shopName) +
      sel('al-genre', 'genre', 'al.allGenres', gs, W) +
      sel('al-town', 'town', 'al.allTowns', ts, W) +
      (bs.length > 1 ? sel('al-by', 'by', 'al.allCreators', bs, creatorLabel) : '') +
      '</div>';
    var q = document.getElementById('al-q'), timer;
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { st.q = q.value; shown = PAGE; drawList(); }, 220); });
    el.querySelectorAll('select').forEach(function (s) {
      s.addEventListener('change', function () { st[s.getAttribute('data-k')] = s.value; shown = PAGE; drawList(); ga('album_filter', { filter: s.getAttribute('data-k') }); });
    });
  }
  function draw() { controls(); drawList(); }
  function drawList() {
    if (!POSTS.length) { box.innerHTML = '<p class="al-empty">' + esc(T('al.empty')) + '</p>'; return; }
    var r = filtered(), list = r.list;
    var any = st.q || st.month || st.shop || st.genre || st.town || st.by;
    var head = '<div class="al-meta"><p class="al-count">' + esc(T('al.count', { n: list.length })) + '</p>' +
      (any ? '<button type="button" class="al-clear" data-clear>' + esc(T('al.clear')) + '</button>' : '') + '</div>';
    // お店のカードの「このお店の投稿」から来たとき（お店でしぼっているとき）は、しぼっていることが一目で分かる帯を出す（2026-12-25・G）
    if (st.shop) head = '<div class="al-shopnow" id="al-shopnow"><p>' + esc(T('al.shopNow', { name: shopName(st.shop), n: list.length })) + '</p>' +
      '<button type="button" class="al-shopnow-btn" data-clear>' + esc(T('al.allPosts')) + '</button></div>';
    if (!list.length) { box.innerHTML = head + '<p class="al-empty">' + esc(T('al.none')) + '</p>'; bindClear(); return; }
    var near = r.level > 1 ? '<p class="al-near">' + esc(T('al.near')) + '</p>' : '';
    box.innerHTML = head + near + '<ul class="al-grid">' + list.slice(0, shown).map(tile).join('') + '</ul>' +
      (list.length > shown ? '<p class="al-more-wrap"><button type="button" class="al-more-btn" data-more>' + esc(T('al.loadMore')) + '</button></p>' : '');
    bindClear();
    var m = box.querySelector('[data-more]'); if (m) m.addEventListener('click', function () { shown += PAGE; drawList(); });
  }
  function bindClear() {
    var c = box.querySelector('[data-clear]');
    if (c) c.addEventListener('click', function () { st = { q: '', month: '', shop: '', genre: '', town: '', by: '' }; shown = PAGE; draw(); });
  }
  function tile(p) {
    var names = postShops(p).map(shopName);
    var label = names.join('・') || T('al.fromGururi');
    var badge = p.t === 'multi' ? '<span class="al-badge" title="' + esc(T('al.t.multi')) + '">' + ICON.multi + '<span class="sr-only">' + esc(T('al.t.multi')) + '</span></span>' :
      (p.t === 'reel' || p.t === 'video') ? '<span class="al-badge" title="' + esc(T('al.t.' + p.t)) + '">' + ICON.reel + '<span class="sr-only">' + esc(T('al.t.' + p.t)) + '</span></span>' : '';
    return '<li><button type="button" class="al-tile" data-open="' + esc(p.id) + '" aria-haspopup="dialog">' +
      '<span class="al-pic"><img src="photos/' + esc(p.photo) + '" alt="" loading="lazy" decoding="async">' + badge + '</span>' +
      '<span class="al-cap"><b>' + esc(label) + '</b><time datetime="' + esc(p.d) + '">' + esc(dateText(p.d)) + '</time></span></button></li>';
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-open]'); if (!b) return;
    var p = POSTS.filter(function (x) { return x.id === b.getAttribute('data-open'); })[0];
    if (p) open(p, b);
  });
  document.addEventListener('gururi:lang', function () { if (POSTS.length) { index(); draw(); if (opened) open(opened.p, opened.from, true); } });

  /* ───── 投稿を開く（ページの中の窓） ───── */
  var dlg = null, lastFocus = null, embedLoading = false;
  function ensureDlg() {
    if (dlg) return dlg;
    dlg = document.createElement('div');
    dlg.className = 'al-dlg'; dlg.hidden = true;
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'al-dlg-h');
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { close(); return; }
      var more = e.target.closest('[data-cap-more]');
      if (more) { var c = dlg.querySelector('.al-capt'); if (c) c.classList.add('is-open'); more.remove(); ga('album_text_more', { post_id: opened && opened.p.id }); return; }
      var a = e.target.closest('a[data-ev]');
      if (a && opened) ga(a.getAttribute('data-ev'), { post_id: opened.p.id, shop_name: a.getAttribute('data-shop') || (opened.p.shops || [])[0] || '', post_type: opened.p.t });
    });
    document.addEventListener('keydown', function (e) {
      if (!dlg || dlg.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {   // 窓の中だけをめぐる
        var f = dlg.querySelectorAll('button,a[href],iframe'); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    return dlg;
  }
  function capHtml(cap) {
    var t = String(cap || '').trim(); if (!t) return '';
    var lines = t.split(/\r?\n/), long = lines.length > 4 || Array.from(t).length > 140;
    return '<div class="al-capt' + (long ? '' : ' is-open') + '" lang="ja">' + esc(t).replace(/\n/g, '<br>') + '</div>' +
      (long ? '<button type="button" class="al-cap-more" data-cap-more>' + esc(T('al.more')) + '</button>' : '') +
      (I18N.lang !== 'ja' ? '<p class="al-ja">' + esc(T('al.ja')) + '</p>' : '');
  }
  function open(p, from, redraw) {
    ensureDlg();
    if (!redraw) { lastFocus = from || document.activeElement; }
    opened = { p: p, from: from };
    var names = postShops(p);
    var shopBtns = names.map(function (n) {
      return '<a class="al-btn al-btn-shop" href="index.html?shop=' + encodeURIComponent(n) + '" data-ev="album_shop_card" data-shop="' + esc(n) + '">' +
        esc(names.length > 1 ? T('al.toCardOf', { name: shopName(n) }) : T('al.toCard')) + ICON.go + '</a>';
    }).join('');
    dlg.innerHTML = '<div class="al-dlg-back" data-close></div>' +
      '<div class="al-dlg-in">' +
      '<div class="al-dlg-hd"><p id="al-dlg-h" class="al-dlg-t"><span>' + esc(T('al.title')) + '</span>' +
      (names.length ? '<b>' + esc(names.map(shopName).join('・')) + '</b>' : '') + '</p>' +
      '<button type="button" class="al-x" data-close aria-label="' + esc(T('al.close')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="al-dlg-body">' +
      '<div class="al-embed" data-embed>' +
      '<blockquote class="instagram-media" data-instgrm-permalink="' + esc(p.url) + '?utm_source=ig_embed" data-instgrm-version="14" style="background:#FFF;border:0;margin:0 auto;max-width:540px;min-width:280px;width:100%;padding:0">' +
      '<a href="' + esc(p.url) + '" target="_blank" rel="noopener" class="al-embed-fallback"><img src="photos/' + esc(p.photo) + '" alt=""><span>' + esc(T('al.loadingIg')) + '</span></a></blockquote></div>' +
      '<p class="al-d"><time datetime="' + esc(p.d) + '">' + esc(dateText(p.d)) + '</time>・' + esc(T('al.t.' + p.t)) + (p.n ? '（' + esc(T('al.nPhotos', { n: p.n })) + '）' : '') +
      '<span class="al-by">' + esc(T('al.by', { name: creatorLabel(creatorOf(p)) })) + '</span></p>' +
      capHtml(p.cap) +
      '<div class="al-btns">' + shopBtns +
      '<a class="al-btn al-btn-ig" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-ev="album_instagram">' + esc(T('al.toIg')) + ICON.ext + '<span class="sr-only">' + esc(T('al.newTab')) + '</span></a></div>' +
      '<p class="al-dlg-note">' + esc(T('al.igNote')) + '</p>' +
      '</div></div>';
    dlg.hidden = false;
    document.documentElement.classList.add('al-open');
    requestAnimationFrame(function () { dlg.classList.add('is-on'); var x = dlg.querySelector('.al-x'); if (x && !redraw) x.focus(); });
    loadEmbed();
    if (!redraw) {
      ga('album_open', { post_id: p.id, shop_name: names[0] || '', post_type: p.t, creator: creatorOf(p) });
      try { var u = new URL(location.href); u.searchParams.set('p', shortcode(p.url) || p.id); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    }
  }
  function close() {
    if (!dlg) return;
    dlg.classList.remove('is-on'); dlg.hidden = true; dlg.innerHTML = '';
    document.documentElement.classList.remove('al-open');
    opened = null;
    try { var u = new URL(location.href); u.searchParams.delete('p'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  // Instagramの公式の埋め込み（はじめて開いたときに1回だけ読み込む）
  function loadEmbed() {
    if (window.instgrm && window.instgrm.Embeds) { window.instgrm.Embeds.process(); return; }
    if (embedLoading) return;
    embedLoading = true;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.instagram.com/embed.js';
    s.onload = function () { if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process(); };
    document.body.appendChild(s);
  }
  function shortcode(url) { var m = String(url || '').match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/); return m ? m[1] : ''; }
  // ?p= で来たとき（ニュースや、送ったリンクから）：投稿のID か、投稿のアドレスの最後の文字
  function openBy(key) {
    var p = POSTS.filter(function (x) { return x.id === key || shortcode(x.url) === key; })[0];
    if (p) return open(p, null);
    // まだ並んでいない投稿（ニュースのほうが先に出たとき・出さない投稿にしたとき）：一覧の上に一言と、Instagramへの小さなリンク（2026-12-23）
    var list = document.getElementById('al-list'); if (!list || document.querySelector('.al-miss')) return;
    var d = document.createElement('p'); d.className = 'al-miss';
    d.innerHTML = esc(T('al.miss')) + ' <a href="https://www.instagram.com/p/' + encodeURIComponent(key) + '/" target="_blank" rel="noopener">' + esc(T('al.missIg')) + ' ›</a>';
    list.parentNode.insertBefore(d, list);
    ga('album_miss', { post_id: key });
  }

  /* ───── 検索の点検（URLの末尾に ?check=search・2026-12-23）─────
     お店をさがすの点検（app.js の runSearchCheck・index.html?check=search）と同じ考え方。ふつうに見る方には何も出ない。
     いまある投稿（data/album.json）から、出るべき答えを毎回同じ決まりで作って確かめる：
       1 お店の名前（名前・1行目・ほかの言葉の名前・よみ）で、そのお店の投稿が全部出るか
       2 クリエイターの名前（一部も）で、そのクリエイターの投稿が出るか
       3 決まった言葉の一覧 ALBUM_TESTS（出るはずのお店／クリエイター）と、出てはいけない言葉 ALBUM_NOT
       4 3の言葉を、月・お店・ジャンル・まち・クリエイターの絞り込みと組み合わせて、出るはずの投稿が消えないか
       5 投稿の文とお店の名前にあって、よみの表（search.js の YOMI）にない漢字
     結果：画面（結果をコピー）と window.__gururiAlbumReport（.ready が true になったら読める）。
     window.__gururiAlbumTry('言葉', {month, shop, genre, town, by})：画面の検索窓とまったく同じ探し方の結果 */
  // [言葉, 出るはずのもの]。出るはずのもの＝お店の名前の一部／'by:クリエイターの名前の一部'／''（確かめない）
  var ALBUM_TESTS = [
    ['卵', 'mao-chai'], ['たまご', 'mao-chai'], ['タマゴ', 'mao-chai'], ['egg', 'mao-chai'], ['アレルギー', 'mao-chai'], ['ノンエッグ', 'mao-chai'], ['のんえっぐ', 'mao-chai'],
    ['お菓子', 'mao-chai'], ['おかし', 'mao-chai'], ['sweets', 'mao-chai'], ['レープクーヘン', 'mao-chai'], ['れーぷくーへん', 'mao-chai'], ['クリスマス', 'mao-chai'], ['くりすます', 'mao-chai'], ['christmas', 'mao-chai'],
    ['テイクアウト', 'mao-chai'], ['ていくあうと', 'mao-chai'],
    ['バッグ', '橋本商店'], ['ばっぐ', '橋本商店'], ['バック', '橋本商店'], ['bag', '橋本商店'], ['帆布', '橋本商店'], ['はんぷ', '橋本商店'], ['靴', '橋本商店'], ['くつ', '橋本商店'], ['婦人靴', '橋本商店'],
    ['花', 'ombres'], ['はな', 'ombres'], ['flower', 'ombres'], ['꽃', 'ombres'], ['ワークショップ', 'ombres'], ['贈りもの', 'ombres'], ['おくりもの', 'ombres'], ['プレゼント', 'ombres'],
    ['写真', 'こはるびより'], ['しゃしん', 'こはるびより'], ['フォト', 'こはるびより'], ['photo', 'こはるびより'], ['家族写真', 'こはるびより'], ['가족사진', 'こはるびより'], ['着物', 'こはるびより'], ['きもの', 'こはるびより'], ['着付け', 'こはるびより'], ['きつけ', 'こはるびより'], ['新座', 'こはるびより'], ['にいざ', 'こはるびより'],
    ['麹', 'C-Porte'], ['こうじ', 'C-Porte'], ['発酵', 'C-Porte'], ['はっこう', 'C-Porte'], ['ランチ', 'C-Porte'], ['らんち', 'C-Porte'], ['lunch', 'C-Porte'], ['玄米', 'C-Porte'], ['げんまい', 'C-Porte'], ['カレー', 'C-Porte'], ['curry', 'C-Porte'], ['おにぎり', 'C-Porte'], ['味噌汁', 'C-Porte'], ['みそしる', 'C-Porte'],
    ['かばん', 'クラクフ'], ['カバン', 'クラクフ'], ['鞄', 'クラクフ'],
    ['神社', 'なおきち'], ['じんじゃ', 'なおきち'], ['田無神社', 'なおきち'], ['甘酒', 'なおきち'], ['あまざけ', 'なおきち'], ['チャイ', 'なおきち'], ['屋台', 'なおきち'], ['やたい', 'なおきち'], ['田無', 'なおきち'], ['たなし', 'なおきち'],
    ['野菜', 'DAICHI'], ['やさい', 'DAICHI'], ['焙煎', 'DAICHI'], ['ばいせん', 'DAICHI'], ['珈琲', 'DAICHI'],
    ['ベーグル', 'soeur'], ['べーぐる', 'soeur'], ['bagel', 'soeur'], ['米粉', 'soeur'], ['こめこ', 'soeur'], ['キャロットケーキ', 'soeur'], ['ケーキ', 'soeur'], ['ラテアート', 'soeur'], ['カフェ', 'soeur'], ['かふぇ', 'soeur'], ['cafe', 'soeur'], ['카페', 'soeur'],
    ['焼き菓子', 'ANNE'], ['やきがし', 'ANNE'], ['クッキー', 'ANNE'], ['くっきー', 'ANNE'], ['cookie', 'ANNE'], ['ハーブ', 'ANNE'],
    ['コーヒー', 'ChanQ'], ['こーひー', 'ChanQ'], ['coffee', 'ChanQ'], ['커피', 'ChanQ'], ['咖啡', 'ChanQ'], ['ハンドドリップ', 'ChanQ'], ['ギフト', 'ChanQ'],
    ['パン', 'ビアリッツ'], ['ぱん', 'ビアリッツ'], ['bread', 'ビアリッツ'], ['빵', 'ビアリッツ'], ['麵包', 'ビアリッツ'], ['クリームパン', 'ビアリッツ'],
    ['ひばりヶ丘', 'soeur'], ['ひばりが丘', 'soeur'], ['ひばりがおか', 'soeur'], ['hibarigaoka', 'soeur'], ['西東京', 'soeur'], ['にしとうきょう', 'soeur'], ['保谷', '橋本商店'], ['西武柳沢', '橋本商店'],
    ['ラテさん', 'by:ラテさん'], ['らてさん', 'by:ラテさん'], ['西武線カフェさんぽ', 'by:ラテさん'], ['カフェさんぽ', 'by:ラテさん'],
    // 2026-12-28 毎週の点検から
    ['おおみそか', 'なっちゃんち'], ['こんぶ', 'なっちゃんち'], ['とん汁', 'なっちゃんち'], ['和服', 'こはるびより'], ['기모노', 'こはるびより'], ['달걀', 'mao-chai'], ['無蛋', 'mao-chai'], ['花束', 'ombres'],
    ['寿司', ''], ['ラーメン', '']
  ];
  // [言葉, 出てはいけないもの]（短いよみで取り違えやすいもの。出たら .wrong に数える）
  var ALBUM_NOT = [
    ['くつ', 'ANNE'], ['くつ', 'mao-chai'], ['はな', 'ChanQ'], ['はな', '橋本商店'], ['ちゃい', 'ChanQ'], ['らて', 'なおきち'], ['卵', 'C-Porte'], ['神社', 'soeur'], ['パン', 'こはるびより']
  ];

  function tryQ(q, f) {
    f = f || {};
    var s2 = { q: String(q || ''), month: f.month || '', shop: f.shop || '', genre: f.genre || '', town: f.town || '', by: f.by || '' };
    var r = filtered(s2);
    return { n: r.list.length, level: r.level, posts: r.list.map(function (p) { return { id: p.id, d: p.d, shops: (p.shops || []).slice(), by: creatorOf(p) }; }) };
  }
  function runCheck() {
    window.__gururiAlbumTry = tryQ;
    var lines = [], bad = [], wrong = [], fbad = [], near = [], none = [], n = 0;
    var short = function (x) { return String(x).replace(/\s+/g, ''); };
    var label = function (p) { return p.d + ' ' + ((p.shops || []).map(short).join('・') || '（お店なし）') + (creatorOf(p) !== GURURI_BY ? '［' + creatorOf(p) + '］' : ''); };
    var hits = function (p, exp) {
      if (!exp) return false;
      if (/^by:/.test(exp)) return nk(creatorOf(p)).indexOf(nk(exp.slice(3))) >= 0;
      return (p.shops || []).some(function (x) { return nk(x).indexOf(nk(exp)) >= 0; });
    };
    var fText = function (f) { return f ? Object.keys(f).filter(function (k) { return f[k]; }).map(function (k) { return { month: '月', shop: 'お店', genre: 'ジャンル', town: 'まち', by: 'クリエイター' }[k] + '=' + f[k]; }).join('・') : ''; };
    // must：出るはずの投稿（全部）。exp：出るはずのもの（どれか1つ）
    var test = function (q, opt) {
      n++;
      var r = filtered({ q: q, month: '', shop: '', genre: '', town: '', by: '' }), f = opt.f;
      if (f) r = filtered({ q: q, month: f.month || '', shop: f.shop || '', genre: f.genre || '', town: f.town || '', by: f.by || '' });
      var ids = r.list.map(function (p) { return p.id; });
      var missing = (opt.must || []).filter(function (p) { return ids.indexOf(p.id) < 0; });
      var ok = !missing.length && (!opt.exp || r.list.some(function (p) { return hits(p, opt.exp); }));
      var wr = opt.not ? r.list.filter(function (p) { return hits(p, opt.not); }) : [];
      var head = (opt.not ? (wr.length ? '×' : '○') : ok ? (r.level > 1 ? '△' : (r.list.length ? '○' : '・')) : '×');
      var line = head + ' ' + q + (f ? '［' + fText(f) + '］' : '') + '（' + r.list.length + '件' + (r.level > 1 ? '・近い言葉で' : '') + '）' +
        (r.list.length ? '：' + r.list.slice(0, 4).map(label).join('、') + (r.list.length > 4 ? ' ほか' : '') : '') + (opt.why ? '　［' + opt.why + '］' : '');
      if (!ok && !opt.not) line += '\n　　出るはずの投稿：' + (missing.length ? missing.map(label).join('、') : (opt.exp || '')) ;
      if (wr.length) line += '\n　　出てはいけない投稿：' + wr.map(label).join('、');
      lines.push(line);
      if (opt.not) { if (wr.length) wrong.push(line); return; }
      if (!ok) (f ? fbad : bad).push(line); else if (r.level > 1) near.push(line); else if (!r.list.length) none.push(q);
      return ok;
    };
    // 1 お店の名前
    var byShop = {};
    POSTS.forEach(function (p) { (p.shops || []).forEach(function (x) { (byShop[x] = byShop[x] || []).push(p); }); });
    Object.keys(byShop).forEach(function (x) {
      var must = byShop[x], s = shopOf(x), qs = {};
      qs[x.replace(/\s*\n\s*/g, ' ')] = 1; qs[x.split(/\s*\n\s*/)[0]] = 1;
      if (s && s.name) qs[s.name] = 1;
      if (I18N.allNames) I18N.allNames(x).split(/\s+/).forEach(function (a) { if (a) qs[a] = 1; });
      String((GS && (GS.ALIAS[short(x)] || GS.ALIAS[x])) || '').split(/[\s、,]+/).forEach(function (a) { if (a) qs[a] = 1; });
      if (s && s.yomi) String(s.yomi).split(/[\s、,]+/).forEach(function (a) { if (a) qs[a] = 1; });
      Object.keys(qs).forEach(function (q) { test(q, { must: must, why: 'お店の名前：' + short(x) }); });
    });
    // 2 クリエイター
    var byC = {};
    POSTS.forEach(function (p) { var c = creatorOf(p); if (c !== GURURI_BY) (byC[c] = byC[c] || []).push(p); });
    Object.keys(byC).forEach(function (c) {
      var qs = {}; qs[c] = 1;
      c.split(/[｜|・\s]+/).forEach(function (a) { if (a) { qs[a] = 1; var b = a.replace(/さん$/, ''); if (b.length >= 2) qs[b] = 1; } });
      Object.keys(qs).forEach(function (q) { test(q, { must: byC[c], why: 'クリエイター：' + c }); });
    });
    // 3 決まった言葉
    ALBUM_TESTS.forEach(function (t) { test(t[0], { exp: t[1], why: t[1] ? '一覧' : '一覧（確かめない）' }); });
    ALBUM_NOT.forEach(function (t) { test(t[0], { not: t[1], why: '出てはいけない：' + t[1] }); });
    // 4 絞り込みと組み合わせ（出るはずの投稿の、月・お店・ジャンル・まち・クリエイターで絞っても消えないか）
    var combos = 0;
    ALBUM_TESTS.filter(function (t) { return t[1]; }).forEach(function (t, i) {
      if (i % 3) return;   // 3語に1語（点検が長くなりすぎないように）
      var target = POSTS.filter(function (p) { return hits(p, t[1]); })[0]; if (!target) return;
      var sh = (target.shops || [])[0], so = sh ? shopOf(sh) : null;
      [{ month: target.d.slice(0, 7) }, sh ? { shop: sh } : null, so && so.genre ? { genre: so.genre } : null, so && so.city ? { town: so.city } : null, { by: creatorOf(target) }]
        .filter(Boolean).forEach(function (f) { combos++; test(t[0], { must: [target], f: f, why: '絞り込みと組み合わせ' }); });
    });
    // 5 よみの表にない漢字
    var miss = {};
    if (GS && GS.missingKanji) POSTS.forEach(function (p) {
      var m = GS.missingKanji([p.cap].concat(p.shops || []).join(' '));
      Object.keys(m).forEach(function (k) { var l = label(p); (miss[k] = miss[k] || []).indexOf(l) < 0 && miss[k].push(l); });
    });
    var d = new Date(), stamp = d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
    var text = ['ぐるり ひばりヶ丘　写真でさがす　検索の点検（' + stamp + '）',
      '投稿：' + POSTS.length + '件／試した言葉：' + n + '件（うち絞り込みとの組み合わせ ' + combos + '件）',
      '要対応（出るはずの投稿が出ない）：' + bad.length + '件', '関係のない投稿が出た：' + wrong.length + '件', '絞り込みと組み合わせると消えた：' + fbad.length + '件',
      '近い言葉で出したもの：' + near.length + '件', 'まだ当てはまる投稿がない言葉：' + none.length + '件', '',
      '■ 要対応', bad.length ? bad.join('\n') : 'なし', '',
      '■ 関係のない投稿が出た', wrong.length ? wrong.join('\n') : 'なし', '',
      '■ 絞り込みと組み合わせると消えた', fbad.length ? fbad.join('\n') : 'なし', '',
      '■ よみの表にない漢字（search.js の YOMI に足す候補。言葉：出てくる投稿）',
      Object.keys(miss).length ? Object.keys(miss).map(function (k) { return k + '：' + miss[k].slice(0, 2).join('、'); }).join('\n') : 'なし', '',
      '■ まだ当てはまる投稿がない言葉', none.length ? none.join('、') : 'なし', '',
      '■ すべての結果（○ そのまま見つかった／△ 近い言葉で／・ まだ投稿がない／× 要対応）', lines.join('\n')].join('\n');
    window.__gururiAlbumReport = { ready: true, posts: POSTS.length, tried: n, bad: bad.length, wrong: wrong.length, filterBad: fbad.length, near: near.length, none: none.length, missingKanji: Object.keys(miss).length, missingKanjiList: Object.keys(miss), text: text };
    var box2 = document.createElement('div');
    box2.className = 'sc-box';
    box2.innerHTML = '<div class="sc-head"><b>写真でさがす　検索の点検</b><button type="button" class="sc-copy">結果をコピー</button><button type="button" class="sc-x" aria-label="閉じる">×</button></div><pre class="sc-pre"></pre>';
    box2.querySelector('.sc-pre').textContent = text;
    box2.querySelector('.sc-x').addEventListener('click', function () { box2.remove(); });
    box2.querySelector('.sc-copy').addEventListener('click', function () { try { navigator.clipboard.writeText(text); this.textContent = 'コピーしました'; } catch (e) {} });
    document.body.appendChild(box2);
  }
})();
