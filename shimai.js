/* 写真のしまいもの（2026-12-29・G決定）
   原点：たらいの水の原理とお客様第一主義。考えず、急がず、ただ手を動かす時間。黙々と続けるうちに、町とお店の写真に何枚も出会う。
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_しまいものとくもりまどと音_v1.md／動く見本：アーティファクト「無心のゲームの試作」（動き・速さ・音はこれが正）
   - ページ：shimai.html だけで読む。ゲームを選ぶページ（games.html）から入る。
   - 写真が1枚ずつゆっくり降りてきて（約2.6秒）、箱の上で待つ（落ちきらない・消えない）。次の写真は、しまってから降りてくる。降りている途中でもしまえる。
   - 箱は3つ。名前と見本の写真つき。箱を押すか、写真を箱へ動かす。違う箱：写真がふわっと戻り、合う箱が金色にそっと光る（赤・バツ・言葉の注意はなし）。
   - 5枚でふたが閉まって下がり、次の箱が来る。写真が少ない箱は「写真の枚数＋1枚」で閉める（同じ写真ばかり続かないように）。ふたが閉まった箱の写真は降りてこない。
   - 箱に出る候補（12/28の決まり）：お店は1軒ずつ、「まちの写真」は全部で1つ、を同じ重み（まちは machiWeight）で。3つの箱に同じものは並べない
     （まちの箱は1つまで）。候補が3つに足りないときだけ、まちのスポットを足して3つにする。まちの箱は、スポットの名前ごと（同じ名前の写真は1つの箱に）。
   - 写真は、お店の選んだものだけ（GURURI_SHOPS.puzzle('写真のしまいもの')。「ゲームに出さない」に「写真のしまいもの」とあるお店は出さない）。
   - 終わりはない。「ひと休み」で、しまった場所の一覧（お店は「お店のカード」、スポットは「くわしく」＝spotOpen）。「つづける」で戻る。
   - 時間・点数・順位・枚数は出さない。写真を動かしているあいだ、ページは動かない（touch-action:none）。
   - 音（sound.js）：しまう＝ことん（少しずつ高く）／違う箱＝低くことっ／ふたが閉まる＝鈴が2つ。はじめは音なし。
   - 動きを減らす設定の端末：降りる・戻る・ふたの動きなし。
   - GA4：shimai_open・shimai_start・shimai_box（ふたが閉まったとき・shop_name）・shimai_rest・shimai_card（shop_name）。写真を1枚しまうごとには数えない。 */
(function () {
  'use strict';
  var I18N = window.GURURI_I18N;
  var host = document.getElementById('game');
  if (!I18N || !host) return;
  function T(k, v) { return I18N.t(k, v); }
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FULL = 5, COLORS = ['#C9D9E3', '#EFD9A3', '#CADDB9', '#BFD8D6', '#EBC9AE', '#E5C1B8', '#D9CDE6', '#F2D6C9'];
  function api() { return window.GURURI_SHOPS || null; }
  function snd(k, n) { var S = window.GURURI_SND; if (!S) return; if (k === 'btns') S.btns(); else S.play(k, n); }
  function ga(name, p) { try { if (typeof gtag === 'function') gtag('event', name, p || {}); } catch (e) {} }
  function gaP(c) { var p = { shop_name: c.machi ? 'まちの写真' : c.orig }; if (c.machi && c.spotJa) p.spot_name = c.spotJa; return p; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }

  // ===== 候補（お店1軒ずつ・まちはスポットの名前ごと） =====
  var shops = [], spots = [], colorNo = 0;
  function machiW() { var a = api(); return a && a.machiWeight ? a.machiWeight() : 1; }
  function loadCands(list) {
    var a = api(), by = {};
    shops = (a && a.puzzle ? a.puzzle('写真のしまいもの') : []).map(function (o) { return { key: 's:' + o.orig, i: o.i, orig: o.orig, name: o.name, meta: o.meta, photos: o.photos.slice(0, 5) }; });
    spots = [];
    (list || []).forEach(function (m) {
      var ja = (m.spot && m.spot.name && m.spot.name.ja) || m.orig + m.photo;
      if (!by[ja]) { by[ja] = { key: 'm:' + ja, machi: true, spotJa: ja, spot: m.spot, src: m, orig: m.orig, name: m.name, meta: m.meta, photos: [] }; spots.push(by[ja]); }
      by[ja].photos.push(m.photo);
    });
  }
  // 次の箱：見えている箱と同じものは出さない。お店1軒ずつ＋まち（1つのくくり）を同じ重みで。足りないときだけ、まちのスポットを足す
  function nextCand(avoid) {
    var shown = slots.filter(Boolean).map(function (s) { return s.c.key; }).concat(avoid || []);
    var machiShown = slots.some(function (s) { return s && s.c.machi && !s.gone; });
    var freeShops = shops.filter(function (c) { return shown.indexOf(c.key) < 0; });
    var freeSpots = spots.filter(function (c) { return shown.indexOf(c.key) < 0; });
    var mw = shops.length ? machiW() : 1, opts = freeShops.map(function (c) { return { w: 1, c: c }; });
    if (freeSpots.length && !machiShown && mw > 0) opts.push({ w: mw, machi: true });
    if (!opts.length && freeSpots.length) opts.push({ w: 1, machi: true });   // 3つに足りないときだけ、まちのスポットをもう1つ
    if (!opts.length) {   // それでも足りないとき：いま閉じた箱（avoid）も候補に戻す
      var back = shops.concat(spots).filter(function (c) { return slots.filter(Boolean).map(function (s) { return s.c.key; }).indexOf(c.key) < 0; });
      return back.length ? rnd(back) : null;
    }
    var sum = 0; opts.forEach(function (o) { sum += o.w; }); var r = Math.random() * sum, ch = opts[opts.length - 1];
    for (var q = 0; q < opts.length; q++) { r -= opts[q].w; if (r < 0) { ch = opts[q]; break; } }
    return ch.machi ? rnd(freeSpots) : ch.c;
  }
  function fullOf(c) { return Math.min(FULL, c.photos.length + 1); }

  // ===== 枠 =====
  var box = document.createElement('div'); box.className = 'omk pz sm omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('sm.name')) + '"><div class="omk-in"></div></div>' +
    '<div class="sm-rest" hidden><div class="sm-sheet" role="dialog" aria-modal="true" aria-labelledby="sm-rest-h"><h2 id="sm-rest-h"></h2><p class="sm-rest-p"></p><ul class="sm-ls"></ul><button type="button" class="sm-go" data-sm-back></button></div></div>';
  var inner = box.querySelector('.omk-in'), restEl = box.querySelector('.sm-rest');
  var stage, row, slots = [], cur = null, lastSrc = '', used = [], kept = [], stored = 0, started = false, drag = null;

  function shell() {
    inner.innerHTML = '<div class="km-top sm-top"><h2 class="km-ttl">' + esc(T('sm.name')).replace('写真の', '写真の<wbr>') + '</h2><button type="button" class="gm-snd gm-snd-w" data-snd="wide" data-game="写真のしまいもの"></button><button type="button" class="sm-restb" data-sm-rest>' + esc(T('sm.rest')) + '</button></div>' +
      '<p class="sm-lead">' + T('sm.lead') + '</p><div class="sm-stage"><div class="sm-row"></div></div>';
    stage = inner.querySelector('.sm-stage'); row = inner.querySelector('.sm-row');
    snd('btns');
  }
  function boxHtml(s, i) {
    var c = s.c;
    return '<button type="button" class="sm-bx" data-i="' + i + '" style="--c:' + s.color + '" aria-label="' + esc(T('sm.box', { name: c.name })) + '"><i class="sm-bk"></i><i class="sm-pile"></i><i class="sm-fr"><img src="' + esc(c.photos[0]) + '" alt=""><span>' + esc(c.name) + '</span></i></button>';
  }
  function setBox(i, c) {
    if (!c) { slots[i] = null; if (row.children[i]) row.children[i].replaceWith(document.createElement('span')); else row.appendChild(document.createElement('span')); return; }
    slots[i] = { c: c, n: 0, color: COLORS[colorNo++ % COLORS.length] };
    var d = document.createElement('div'); d.innerHTML = boxHtml(slots[i], i); var b = d.firstChild;
    if (row.children[i]) row.children[i].replaceWith(b); else row.appendChild(b);
    if (!CALM && b.animate) b.animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.9,.3,1.05)' });
  }
  function dims() {
    var h = stage.clientHeight - 178, ph = Math.min(h, 250), w = ph * 0.78;
    stage.style.setProperty('--phh', ph + 'px'); stage.style.setProperty('--pw', w + 'px');
    return { y: Math.max(4, (h - ph) * 0.7 + 6) };
  }
  function T3(x, y, r, k) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)' + (k ? ' scale(' + k + ')' : ''); }
  function next() {
    var open = slots.filter(function (s) { return s && !s.shut; });
    if (!open.length) return;
    var s = rnd(open), ph = s.c.photos;
    var pool = ph.filter(function (x) { return x !== lastSrc && used.slice(-3).indexOf(x) < 0; });
    if (!pool.length) pool = ph.filter(function (x) { return x !== lastSrc; });
    if (!pool.length) pool = ph;
    var src = rnd(pool); lastSrc = src; used.push(src); if (used.length > 12) used.shift();
    var e = document.createElement('div'); e.className = 'sm-ph';
    e.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(T('sm.photo', { name: s.c.name })) + '" draggable="false">';
    stage.appendChild(e);
    var y = dims().y, r = (Math.random() - 0.5) * 7;
    cur = { e: e, c: s.c, y: y, r: r, free: true };
    e.style.transform = T3(0, y, r);
    if (!started) { started = true; ga('shimai_start', {}); }
    if (!CALM && e.animate) {
      var H = e.offsetHeight, d = Math.random() < 0.5 ? 1 : -1, me = cur;
      me.a = e.animate([{ transform: T3(d * 26, -H - 20, r + d * 7) }, { transform: T3(-d * 20, -H * 0.45, r - d * 5), offset: 0.36 }, { transform: T3(d * 9, y * 0.35 - H * 0.08, r + d * 3), offset: 0.7 }, { transform: T3(0, y, r) }], { duration: 2600, easing: 'cubic-bezier(.35,.1,.45,1)' });
      me.a.onfinish = function () { if (cur === me && me.free && !drag) me.b = e.animate([{ transform: T3(0, y, r) }, { transform: T3(0, y + 5, r + 0.7) }, { transform: T3(0, y, r) }], { duration: 3600, iterations: Infinity, easing: 'ease-in-out' }); };
    }
  }
  function pos() { var m = new DOMMatrix(getComputedStyle(cur.e).transform); return [m.e, m.f, Math.atan2(m.b, m.a) * 180 / Math.PI]; }
  function hold() { var p = pos(); if (cur.a) cur.a.cancel(); if (cur.b) cur.b.cancel(); cur.e.style.transform = T3(p[0], p[1], p[2]); return p; }
  function run(e, k, o, cb) { if (CALM || !e.animate) return cb(); var a = e.animate(k, o), z = 0, f = function () { if (!z++) cb(); }; a.onfinish = f; setTimeout(f, o.duration + 120); }
  function put(i) {
    if (!cur || !cur.free) return;
    var c = cur, s = slots[i], b = row.children[i]; if (!s || s.shut) return;
    c.free = false;
    var p = hold(), x = p[0], y = p[1], r = p[2], e = c.e, S = stage.getBoundingClientRect(), B = b.getBoundingClientRect(), H = e.offsetHeight, W = e.offsetWidth;
    var sc = (B.width - 26) / W, tx = B.left + B.width / 2 - S.left - S.width / 2, top = B.top - S.top, ok = s.c.key === c.c.key, rimY = top - H / 2 - H * sc / 2 + 16;
    if (!ok) {   // 違う箱：ふわっと戻り、合う箱が金色にそっと光る
      snd('back');
      var gi = slots.findIndex(function (q) { return q && q.c.key === c.c.key; }), g = gi >= 0 ? row.children[gi] : null;
      run(e, [{ transform: T3(x, y, r, 1) }, { transform: T3(tx, rimY, 0, sc), offset: 0.45, easing: 'ease-out' }, { transform: T3(0, c.y, c.r, 1) }], { duration: 1050, easing: 'ease-in-out' }, function () {
        e.style.transform = T3(0, c.y, c.r, 1); c.free = true;
        if (g) { g.classList.add('is-glow'); setTimeout(function () { g.classList.remove('is-glow'); }, 1300); }
      });
      return;
    }
    run(e, [{ transform: T3(x, y, r, 1) }, { transform: T3(tx, rimY - 8, 0, sc), offset: 0.62, easing: 'ease-in' }, { transform: T3(tx, top - H / 2 + H * sc / 2 + 4, 0, sc) }], { duration: 540, easing: 'cubic-bezier(.4,0,.3,1)' }, function () {
      e.remove(); snd('drop', s.n); if (navigator.vibrate) try { navigator.vibrate(6); } catch (x2) {}
      s.n++; stored++;
      if (!kept.some(function (k) { return k.key === s.c.key; })) kept.push(s.c);
      var im = new Image(); im.src = e.querySelector('img').getAttribute('src'); im.alt = '';
      im.style.cssText = '--y:' + (30 - s.n * 5) + 'px;--r:' + ((Math.random() - 0.5) * 9) + 'deg';
      b.querySelector('.sm-pile').appendChild(im);
      if (!CALM && b.animate) b.querySelector('.sm-fr').animate([{ transform: 'none' }, { transform: 'scale(1.03,.94) translateY(3px)' }, { transform: 'none' }], { duration: 260 });
      if (stored === 3) { var l = inner.querySelector('.sm-lead'); if (l) l.style.opacity = 0; }
      cur = null; if (s.n >= fullOf(s.c)) shut(i);
      setTimeout(function () { if (!cur) next(); }, CALM ? 0 : 140);   // 箱が閉まるときは、次の箱の写真が重ならないよう、まだ出ていないときだけ
    });
  }
  function shut(i) {   // いっぱいになった箱は、ふたが閉まって下がり、次の箱が来る
    var s = slots[i], b = row.children[i]; s.shut = true;
    ga('shimai_box', gaP(s.c));
    var l = document.createElement('i'); l.className = 'sm-lid'; b.appendChild(l);
    var c = nextCand([s.c.key]);
    var swap = function () { setBox(i, c); if (!cur) next(); };
    if (CALM || !b.animate) return swap();
    snd('lid');
    l.animate([{ transform: 'translateY(-46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.8,.4,1.2)' });
    setTimeout(function () { var a = b.animate([{ transform: 'none' }, { transform: 'translateY(170px)' }], { duration: 620, easing: 'ease-in', fill: 'forwards' }); a.onfinish = swap; }, 950);
  }
  function bind() {
    row.addEventListener('click', function (e) { var b = e.target.closest('.sm-bx'); if (b) put(+b.getAttribute('data-i')); });
    stage.addEventListener('pointerdown', function (e) {
      if (!cur || !cur.free || !e.target.closest('.sm-ph')) return;
      var p = hold(); drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: p[0], y: p[1], r: p[2] };
      try { stage.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId || !cur) return;
      cur.e.style.transform = T3(drag.x + e.clientX - drag.sx, drag.y + e.clientY - drag.sy, drag.r); drag.m = 1;
    });
    var up = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var d = drag; drag = null; if (!cur) return;
      var S = stage.getBoundingClientRect(), low = e.clientY > S.bottom - 190 || e.clientY - d.sy > 60;
      if (low && d.m) {
        var i = Array.prototype.findIndex.call(row.children, function (b) { var q = b.getBoundingClientRect(); return e.clientX >= q.left - 4 && e.clientX <= q.right + 4; });
        if (i >= 0 && slots[i] && !slots[i].shut) return put(i);
      }
      var c = cur, p = pos(); c.free = false;
      run(c.e, [{ transform: T3(p[0], p[1], p[2]) }, { transform: T3(0, c.y, c.r) }], { duration: 520, easing: 'cubic-bezier(.3,.8,.3,1)' }, function () { c.e.style.transform = T3(0, c.y, c.r); c.free = true; });
    };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }

  // ===== ひと休み =====
  function rest() {
    ga('shimai_rest', {});
    restEl.querySelector('h2').textContent = T('sm.rest');
    restEl.querySelector('.sm-rest-p').textContent = T('sm.places');
    restEl.querySelector('.sm-go').textContent = T('sm.cont');
    restEl.querySelector('.sm-ls').innerHTML = kept.length ? kept.map(function (c, k) {
      return '<li><img src="' + esc(c.photos[0]) + '" alt=""><b>' + esc(c.name) + '</b>' + (c.machi ? (c.spot ? '<button type="button" data-sm-k="' + k + '">' + esc(T('sm.more')) + '</button>' : '') : '<button type="button" data-sm-k="' + k + '">' + esc(T('sm.shop')) + '</button>') + '</li>';
    }).join('') : '<li><b>' + esc(T('sm.none')) + '</b></li>';
    restEl.hidden = false; restEl.querySelector('.sm-go').focus();
  }
  restEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sm-k]');
    if (b) {
      var c = kept[+b.getAttribute('data-sm-k')]; ga('shimai_card', gaP(c));
      if (c.machi) { api().spotOpen({ machi: true, spot: c.spot, photo: c.src.photo }, 'shimai'); return; }
      if (api().cardOpen) { api().cardOpen(c.i, 'game', c.photos[0]); return; }   // 2026-12-30・G：窓で開き、閉じると「ひと休み」の一覧に戻る
      restEl.hidden = true; api().go(c.i); return;
    }
    if (e.target === restEl || e.target.closest('[data-sm-back]')) restEl.hidden = true;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !restEl.hidden && !document.querySelector('.spot-ov')) restEl.hidden = true; });
  inner.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-sm-rest]')) rest(); });

  function begin() {
    shell(); bind(); slots = [];
    if (!shops.length && !spots.length) { inner.querySelector('.sm-stage').outerHTML = '<p class="pz-lead">' + esc(T('pz.none')) + '</p>'; return; }
    for (var i = 0; i < 3; i++) setBox(i, nextCand());
    dims();
    shops.concat(spots).forEach(function (c) { c.photos.forEach(function (s) { new Image().src = s; }); });
    setTimeout(next, CALM ? 0 : 500);
  }
  var opened = false;
  function open() {
    if (opened || !api()) return; opened = true; box.hidden = false; ga('shimai_open', {});
    var go = function (l) { loadCands(l); begin(); };
    if (api().machi) api().machi().then(go, function () { go([]); }); else go([]);
  }
  document.addEventListener('gururi:lang', function () {   // 箱と写真はそのまま、名前とことばだけ
    var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('sm.name'));
    if (!stage) return;
    var relabel = function () {
      var byKey = {}; shops.concat(spots).forEach(function (c) { byKey[c.key] = c; });
      slots.forEach(function (s, i) { if (!s) return; var c = byKey[s.c.key]; if (c) { s.c.name = c.name; s.c.meta = c.meta; } var b = row.children[i]; if (b && b.querySelector) { var sp = b.querySelector('.sm-fr span'); if (sp) sp.textContent = s.c.name; b.setAttribute('aria-label', T('sm.box', { name: s.c.name })); } });
      kept.forEach(function (k) { var c = byKey[k.key]; if (c) k.name = c.name; });
      var tt = inner.querySelector('.km-ttl'); if (tt) tt.innerHTML = esc(T('sm.name')).replace('写真の', '写真の<wbr>');
      var rb = inner.querySelector('[data-sm-rest]'); if (rb) rb.textContent = T('sm.rest');
      var ld = inner.querySelector('.sm-lead'); if (ld) ld.innerHTML = T('sm.lead');
      if (!restEl.hidden) rest();
    };
    var a = api(); if (!a) return;
    var fresh = function (l) {   // 名前だけ新しい言語に（写真の並び・箱の中身は変えない）
      var old = { s: shops, m: spots }; loadCands(l);
      var nm = {}; shops.concat(spots).forEach(function (c) { nm[c.key] = c; });
      old.s.concat(old.m).forEach(function (c) { if (nm[c.key]) { c.name = nm[c.key].name; c.meta = nm[c.key].meta; } });
      shops = old.s; spots = old.m; relabel();
    };
    if (a.machi) a.machi().then(fresh, function () { fresh([]); }); else fresh([]);
  });
  window.addEventListener('resize', function () { if (stage) { var d = dims(); if (cur) cur.y = d.y; } });
  document.addEventListener('gururi:shops', open);
  if (api()) open();
})();
