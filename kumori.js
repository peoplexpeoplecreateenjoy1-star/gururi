/* くもりまど（2026-12-29・G決定）
   原点：たらいの水の原理とお客様第一主義。考えず、急がず、ただ手を動かす時間。なでるうちに、町とお店の写真に出会う。
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_しまいものとくもりまどと音_v1.md／動く見本：アーティファクト「無心のゲームの試作」（動きと音はこれが正）
   - ページ：kumori.html だけで読む。ゲームを選ぶページ（games.html）から入る。
   - 写真の選び方：いまのパズルと同じ（GURURI_SHOPS.puzzle('くもりまど')。お店1軒ずつ＋まちの写真を machiWeight の重みで。前と同じお店・写真はなるべく続けない）。
     「ゲームに出さない」に「くもりまど」とあるお店は出さない。写真は、お店の選んだものだけ（パズルの写真の列）。
   - 遊び方：くもった写真を指でなでると、下から写真が見える。およそ8割ふくと、残りはゆっくり消えて、名前が静かに出る。
     そのあと「つぎの窓へ」と「お店のカードを見る ›」（まちの写真は「このスポットをくわしく」）。
     キーボードや読み上げで遊ぶ方のために「ふきとる」ボタン（ふだんは目立たせない）。
   - 時間・点数・順位・枚数は出さない。何回でも遊べる。なでているあいだ、ページは動かない（touch-action:none）。
   - 音（sound.js）：ふく＝さらさら／ふき終わる＝鈴が2つ。はじめは音なし。
   - 動きを減らす設定の端末：残りのくもりは、すっと消える。
   - GA4：kumori_open・kumori_clear（method：play／button）・kumori_next・kumori_card。open 以外は shop_name つき（まちの写真は「まちの写真」＋spot_name）。 */
(function () {
  'use strict';
  var I18N = window.GURURI_I18N;
  var host = document.getElementById('game');
  if (!I18N || !host) return;
  function T(k, v) { return I18N.t(k, v); }
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function api() { return window.GURURI_SHOPS || null; }
  function gaName(o) { return o && o.machi ? 'まちの写真' : (o ? o.orig : ''); }
  function ga(name, p) {
    p = p || {}; if (p.shop_name === 'まちの写真' && cur && cur.machi && cur.spot && cur.spot.name) p.spot_name = cur.spot.name.ja;
    try { if (typeof gtag === 'function') gtag('event', name, p); } catch (e) {}
  }
  function snd(k, n) { var S = window.GURURI_SND; if (!S) return; if (k === 'btns') S.btns(); else S.play(k, n); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ===== 写真の選び方（ブロックパズルと同じ） =====
  var last = '', lastShop = '', machiTried = false, machiList = [];
  function machiW() { var a = api(); return a && a.machiWeight ? a.machiWeight() : 1; }
  function shopCount(l) { var s = {}, n = 0; l.forEach(function (o) { if (!s[o.orig]) { s[o.orig] = 1; n++; } }); return n; }
  function pool() {
    var a = api(), out = [];
    if (a && a.puzzle) a.puzzle('くもりまど').forEach(function (o) { o.photos.forEach(function (p) { out.push({ i: o.i, orig: o.orig, name: o.name, meta: o.meta, photo: p }); }); });
    return out;
  }
  function needMachi() { return machiW() > 0 || shopCount(pool()) === 0; }
  function pick() {
    var l = pool(), n = shopCount(l), by = {}, names = [];
    l.forEach(function (o) { if (!by[o.orig]) { by[o.orig] = []; names.push(o.orig); } by[o.orig].push(o); });
    var mw = n === 0 ? 1 : machiW();
    if (machiList.length && mw > 0) { by['\u0000machi'] = machiList.map(function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }); names.push('\u0000machi'); }
    if (!names.length) return null;
    var ns = names.length > 1 ? names.filter(function (k) { return k !== lastShop; }) : names;
    var wt = function (k) { return k === '\u0000machi' ? mw : 1; }, sum = 0; ns.forEach(function (k) { sum += wt(k); });
    var r = Math.random() * sum, key = ns[ns.length - 1];
    for (var q = 0; q < ns.length; q++) { r -= wt(ns[q]); if (r < 0) { key = ns[q]; break; } }
    var ph = by[key], others = ph.filter(function (o) { return o.photo !== last; }), o = rnd(others.length ? others : ph);
    last = o.photo; lastShop = key; return o;
  }
  function nfd(src) { try { var d = decodeURIComponent(src), x = d.normalize('NFD'); return x === d ? null : x.split('/').map(encodeURIComponent).join('/'); } catch (e) { return null; } }

  // ===== 枠 =====
  var box = document.createElement('div'); box.className = 'omk pz km omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('km.name')) + '"><div class="omk-in"></div></div>';
  var inner = box.querySelector('.omk-in');
  var cur = null, cv = null, cx = null, grid = null, clean = false, lastP = null, lastT = 0, wp = null, img = null, pendingOff = false;
  var GX = 16, GY = 20, W = 560, H = 700;

  function shell(body) {
    inner.innerHTML = '<div class="km-top"><h2 class="km-ttl">' + esc(T('km.name')) + '</h2><button type="button" class="gm-snd gm-snd-w" data-snd="wide" data-game="くもりまど"></button></div>' + body;
    snd('btns');
  }
  function play() {
    shell('<p class="km-lead">' + T('km.lead') + '</p>' +
      '<div class="km-win"><img class="km-img" alt=""><canvas class="km-cv" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(T('km.win')) + '"></canvas></div>' +
      '<div class="km-cap"><p class="km-nm" aria-live="polite"></p><div class="km-acts" hidden></div></div>' +
      '<p class="km-wipe-w"><button type="button" class="km-wipe" data-km-wipe>' + esc(T('km.wipe')) + '</button></p>');
    cv = inner.querySelector('.km-cv'); cx = cv.getContext('2d');
    inner.querySelector('.km-img').src = img.src;
    fog(); bind();
  }
  // 写真をぼかしてくもらせる（小さく描いてから広げる）。<img> と同じ切り方（横4：縦5の真ん中）
  function fog() {
    grid = {}; clean = false;
    var iw = img.naturalWidth, ih = img.naturalHeight, r = W / H, sw = iw, sh = ih;
    if (iw / ih > r) sw = ih * r; else sh = iw / r;
    var sx = (iw - sw) / 2, sy = (ih - sh) / 2, t = document.createElement('canvas'); t.width = 18; t.height = 22;
    t.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, 18, 22);
    cx.globalCompositeOperation = 'source-over'; cx.imageSmoothingQuality = 'high'; cx.drawImage(t, 0, 0, W, H);
    cx.fillStyle = 'rgba(243,240,235,.7)'; cx.fillRect(0, 0, W, H);
    for (var i = 0; i < 150; i++) {   // しずく
      var x = Math.random() * W, y = Math.random() * H, rr = 1 + Math.random() * 3.6;
      cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.arc(x, y, rr, 0, 7); cx.fill();
      cx.fillStyle = 'rgba(120,125,130,.22)'; cx.beginPath(); cx.arc(x, y + rr * 0.4, rr * 0.8, 0, 3.14); cx.fill();
    }
    cv.style.opacity = 1; cv.style.pointerEvents = 'auto'; pendingOff = false;
  }
  function cleared() { return Object.keys(grid).length; }
  function rub(e) {
    if (clean) return;
    var r = cv.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, R = 62;
    var a = lastP || [x, y], d = Math.hypot(x - a[0], y - a[1]), n = Math.max(1, Math.ceil(d / 14));
    cx.globalCompositeOperation = 'destination-out';
    for (var i = 1; i <= n; i++) {
      var X = a[0] + (x - a[0]) * i / n, Y = a[1] + (y - a[1]) * i / n, g = cx.createRadialGradient(X, Y, R * 0.45, X, Y, R);
      g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(X, Y, R, 0, 7); cx.fill();
      for (var q = -1; q <= 1; q++) for (var w = -1; w <= 1; w++) {
        var u = Math.floor(X / 35) + q, v = Math.floor(Y / 35) + w;
        if (u >= 0 && v >= 0 && u < GX && v < GY && Math.hypot((u + 0.5) * 35 - X, (v + 0.5) * 35 - Y) < R * 0.8) grid[v * GX + u] = 1;
      }
    }
    var now = e.timeStamp || Date.now(), dt = lastT ? Math.max(8, now - lastT) : 16; lastT = now;
    if (d > 1.5) snd('rub', (d / k) / dt / 1.1);   // 指の速さ（画面の上で1ミリ秒に何px）で、さらさらの大きさが変わる
    lastP = [x, y];
    if (cleared() > GX * GY * 0.8) done('play');
  }
  function done(method) {   // 残りのくもりは、ゆっくり消えて、名前が静かに出る
    if (clean) return; clean = true; snd('rubEnd');
    // 2026-12-30・G「お店のカードを見るが、1回目のタップで反応しないことが多い」：なでている指が触れたまま晴れると、
    //   窓（canvas）が指をつかんだまま（pointer capture）指を受けなくなり、指が離れたことが届かないまま、
    //   iPhone の Safari が次の1回のタップを、その続きとして扱うことがある。窓が指を受けるのをやめるのは、指が離れてからにする
    //   （離れるまでは、なでても何も起きない：clean で止まる）
    cv.style.transition = CALM ? 'none' : 'opacity 1.4s'; cv.style.opacity = 0;
    if (wp === null) cv.style.pointerEvents = 'none'; else pendingOff = true;
    snd('lid');
    ga('kumori_clear', { shop_name: gaName(cur), method: method });
    var wipeW = inner.querySelector('.km-wipe-w'); if (wipeW) wipeW.hidden = true;
    setTimeout(function () { showName(method === 'button'); }, CALM ? 0 : 900);
  }
  function showName(focus) {
      var nm = inner.querySelector('.km-nm'), acts = inner.querySelector('.km-acts'); if (!nm) return;
      nm.innerHTML = esc(cur.name) + (cur.meta ? '<small>' + esc(cur.meta) + '</small>' : '') + (!cur.machi && cur.name !== cur.orig ? '<span class="km-orig" lang="ja">' + esc(cur.orig) + '</span>' : '');
      nm.classList.add('is-on');
      acts.innerHTML = '<button type="button" class="km-next" data-km-next>' + esc(T('km.next')) + '</button>' +
        (cur.machi ? (cur.spot ? '<button type="button" class="km-card" data-km-spot>' + esc(T('spot.more')) + '</button>' : '') : '<button type="button" class="km-card" data-km-go>' + esc(T('omk.card')) + '</button>');
      acts.hidden = false;
      if (focus) { var b = acts.querySelector('[data-km-next]'); if (b) b.focus(); }
  }
  function bind() {
    cv.addEventListener('pointerdown', function (e) { if (clean) return; wp = e.pointerId; lastP = null; try { cv.setPointerCapture(wp); } catch (x) {} rub(e); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerId !== wp) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : []).concat([e]).forEach(rub); });
    var up = function () { wp = null; lastP = null; lastT = 0; snd('rubEnd'); if (pendingOff) { pendingOff = false; cv.style.pointerEvents = 'none'; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', function () { if (wp !== null) up(); });
  }

  function start() {
    if (!machiTried && api() && api().machi && needMachi()) { machiTried = true; api().machi().then(function (l) { machiList = l; start(); }); return; }
    cur = pick();
    if (!cur) { shell('<p class="pz-lead">' + esc(T('pz.none')) + '</p>'); return; }
    shell('<p class="pz-lead">' + esc(T('pz.loading')) + '</p>');
    var im = new Image(), tried = false;
    im.onload = function () { img = im; play(); };
    im.onerror = function () { var alt = !tried && nfd(cur.photo); tried = true; if (alt) { im.src = alt; return; } shell('<p class="pz-lead">' + esc(T('pz.loadErr')) + '</p><p class="km-cap"><button type="button" class="km-next" data-km-next>' + esc(T('km.next')) + '</button></p>'); };
    im.src = cur.photo;
  }
  var opened = false;
  function open() { if (opened || !api()) return; opened = true; box.hidden = false; start(); ga('kumori_open', {}); }

  /* 2026-12-30・G「なでて晴らしたときだけ、お店のカードを見る・つぎの窓へが1回目のタップで反応しない」：
     iPhone の Safari が、なでたあとの最初のタップの click を出さないことがあるので、指でのタップは、
     同じボタンの上で指を置いて離したとき（touchend）に動かす。そのあとに click が来ても、2回は動かさない */
  var tapDown = null, tapAt = 0;
  var TAP_SEL = '[data-km-next],[data-km-go],[data-km-spot]';
  inner.addEventListener('touchstart', function (e) {
    var b = e.target && e.target.closest ? e.target.closest(TAP_SEL) : null, t = e.touches[0];
    tapDown = b && e.touches.length === 1 ? { b: b, x: t.clientX, y: t.clientY } : null;
  }, { passive: true });
  inner.addEventListener('touchend', function (e) {
    var d = tapDown; tapDown = null; if (!d) return;
    var t = e.changedTouches[0], el = document.elementFromPoint(t.clientX, t.clientY);
    var b = el && el.closest ? el.closest(TAP_SEL) : null;
    if (b !== d.b || Math.abs(t.clientX - d.x) > 12 || Math.abs(t.clientY - d.y) > 12) return;   // 指がずれたとき（スクロールなど）は押さない
    e.preventDefault();   // このあとの click は出さない（開いた窓の外側に当たって、すぐ閉じないように）
    tapAt = Date.now(); act(b);
  }, { passive: false });
  inner.addEventListener('touchcancel', function () { tapDown = null; });
  inner.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    if (Date.now() - tapAt < 800) return;   // すぐ上の touchend で、もう動かした
    act(t);
  });
  function act(t) {
    if (t.closest('[data-km-wipe]')) { done('button'); return; }
    if (t.closest('[data-km-next]')) { ga('kumori_next', { shop_name: gaName(cur) }); start(); return; }
    if (t.closest('[data-km-spot]')) { ga('kumori_card', { shop_name: gaName(cur) }); api().spotOpen(cur, 'kumori'); return; }
    if (t.closest('[data-km-go]')) { ga('kumori_card', { shop_name: gaName(cur) }); if (api().cardOpen) api().cardOpen(cur.i, 'game', cur.photo); else api().go(cur.i); }   // 2026-12-30・G：お店のカードは、その場に窓で
  }
  document.addEventListener('gururi:lang', function () {
    var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('km.name'));
    if (!cur || !img) return;
    var redraw = function () {   // 窓のくもりはそのまま、ことばだけ
      var tt = inner.querySelector('.km-ttl'); if (tt) tt.textContent = T('km.name');
      var ld = inner.querySelector('.km-lead'); if (ld) ld.innerHTML = T('km.lead');
      var wb = inner.querySelector('[data-km-wipe]'); if (wb) wb.textContent = T('km.wipe');
      if (cv) cv.setAttribute('aria-label', T('km.win'));
      if (clean) showName(false);
      snd('btns');
    };
    if (cur.machi && api() && api().machi) { api().machi().then(function (l) { var m = l.filter(function (x) { return x.photo === cur.photo; })[0]; if (m) { cur.name = m.name; cur.orig = m.orig; cur.meta = m.meta; cur.spot = m.spot; } redraw(); }); return; }
    var a = pool().filter(function (x) { return x.photo === cur.photo; })[0]; if (a) { cur.name = a.name; cur.meta = a.meta; }
    redraw();
  });
  document.addEventListener('gururi:shops', open);
  if (api()) open();
})();
