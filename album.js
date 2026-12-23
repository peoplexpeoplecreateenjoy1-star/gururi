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

  var POSTS = [], SHOPS = {}, shopsReady = false, shown = PAGE, opened = null;
  var st = { q: '', month: '', shop: '', genre: '', town: '', by: '' };
  try {
    var qs = new URLSearchParams(location.search);
    st.q = qs.get('q') || ''; st.shop = qs.get('shop') || '';
    var want = qs.get('p') || '';
  } catch (e) {}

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
  function filtered() {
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
})();
