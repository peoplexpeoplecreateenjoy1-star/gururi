/* スライドパズル（2026-12-07・G決定）
   原点：たらいの水の原理とお客様第一主義。見る人が、ゆっくり写真と向き合うあいだに、お店のことを少し知る時間に。
   - 入り口：上のメニューの2段目（omikuji.js の STRIP）と、右上のメニュー（≡）の中。ほかのページからは index.html#puzzle へ移って開く。
   - 参加：シートの「パズル」の列に「参加」と書いたお店だけ。写真は「パズルの写真」の列（空欄か「カードと同じ」＝カードの写真、最大5枚）。
   - 1回ごとに、参加しているお店の写真の中からランダムに1枚（前と同じ写真は続けて出さない）。何回でも遊べる。
   - 3×3（8枚と空きが1つ）。むずかしさは「やさしい」（完成まで6手）が基本、「ふつう」（14手）も選べる（選んだほうを覚える。2026-12-08・G）。
     すべての形を一度数えておき、その手数の形から選ぶ（必ず解ける）。
   - 動かし方：タップでも、空きの方へのスワイプでも動く。はじめて開いたときだけ、動かし方を1回見せる（ピースが空きの方へ少しすべって戻るだけ。指のしるしや光は付けない）。
     10秒ほど手が止まったら、次に動かすとよいピースがそっと光る（ヒントのボタンを押さなくても）。2026-12-08・G
   - タイマー・手数・点数・ランキングはなし。お店をくらべない。
   - 元の写真を見る（もう一度押すか、写真を押すとパズルに戻る）／ヒント（次に動かすとよいピースが光る）／完成させる。
   - 動き：ピースがふんわり沈んで戻る、淡い光がにじむ、ときどき（3〜5回に1回）「ぐ」の点々がポポン、
     正しい場所に入ったピースは光って星がふわっ。完成で金色の光と「完成！」、左下と右下から紙吹雪。動きを減らす設定の端末では出さない。
   - 完成のあと：お店のカードを見る／気になる・画像で保存・共有する（おみくじと同じ並び）／次のパズルへ。
   - 端末に残すもの：localStorage「gururi_puzzle_today」に { d: 日付, n: きょう完成させた数 }（「きょう n枚目」の表示だけに使う）。 */
(function () {
  var I18N = window.GURURI_I18N;
  if (!I18N) return;
  function T(k, v) { return I18N.t(k, v); }
  var onIndex = document.body.getAttribute('data-page') === 'index';
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ga(name, p) { try { if (typeof gtag === 'function') gtag('event', name, p || {}); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function api() { return window.GURURI_SHOPS || null; }
  function pool() {   // [{ i, orig, name, meta, photo }]：参加しているお店の写真を1枚ずつ
    var a = api(), out = [];
    if (!a || !a.puzzle) return out;
    a.puzzle().forEach(function (o) { o.photos.forEach(function (p) { out.push({ i: o.i, orig: o.orig, name: o.name, meta: o.meta, photo: p }); }); });
    return out;
  }

  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bm" d="M12 20.3c-.3 0-7.6-4.5-9.3-9.4C1.5 7.4 3.7 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.6 0 5.8 3.4 4.6 6.9-1.7 4.9-9 9.4-9.3 9.4z"/></svg>';
  var DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4l7 7-7 7v-4.2c-5.2 0-8.4 1.6-11 5.2 1-5.4 4-10.3 11-11.3V4z"/></svg>';   // カードの共有と同じ形
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>';

  // ===== すべての形と、完成までの手数（はじめて開いたときに一度だけ数える。約18万通り）=====
  var N = 3, B = 8, LEVELS = { easy: 6, normal: 14 }, DIST = null, BY = null, IDLE_MS = 10000;
  function level() { try { return localStorage.getItem('gururi_puzzle_level') === 'normal' ? 'normal' : 'easy'; } catch (e) { return 'easy'; } }
  function nbrs(e) { var r = Math.floor(e / N), c = e % N, a = []; if (r > 0) a.push(e - N); if (r < N - 1) a.push(e + N); if (c > 0) a.push(e - 1); if (c < N - 1) a.push(e + 1); return a; }
  function key(o) { return o.join(''); }
  function prepare() {
    if (DIST) return;
    DIST = new Map(); BY = [];
    var goal = '012345678', q = [goal], h = 0; DIST.set(goal, 0); BY[0] = [goal];
    while (h < q.length) {
      var s = q[h++], d = DIST.get(s), e = s.indexOf('8');
      nbrs(e).forEach(function (k) {
        var a = s.split(''); a[e] = a[k]; a[k] = '8'; var t = a.join('');
        if (!DIST.has(t)) { DIST.set(t, d + 1); q.push(t); (BY[d + 1] = BY[d + 1] || []).push(t); }
      });
    }
  }
  function pos(k) { return { r: Math.floor(k / N), c: k % N }; }

  // ===== 窓 =====
  var box = document.createElement('div'); box.className = 'omk pz'; box.hidden = true;
  document.body.appendChild(box);
  var inner = null, cur = null, last = '', sq = '', order = [], empty = B, done = false, peeking = false, lastFocus = null, luck = 3, timers = [];
  function frame() {
    box.innerHTML = '<div class="omk-back" data-pz-close></div><div class="omk-box" role="dialog" aria-modal="true" aria-label="' + esc(T('pz.name')) + '">' +
      '<button type="button" class="omk-x" data-pz-close aria-label="' + esc(T('omk.close')) + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="omk-in"></div></div>';
    inner = box.querySelector('.omk-in');
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearLater() { timers.forEach(clearTimeout); timers = []; }
  function kiniOn() { var a = api(); return !!(a && cur && a.isKini(cur.orig)); }

  function draw() {
    var b = inner && inner.querySelector('.pz-board'); if (!b) return;
    b.innerHTML = order.map(function (piece, at) {
      if (piece === B && !done) return '';
      var pp = pos(piece), pa = pos(at);
      return '<button type="button" class="pz-t" data-piece="' + piece + '" data-at="' + at + '"' + (piece === at ? ' data-home="1"' : '') + ' style="--r:' + pa.r + ';--c:' + pa.c + ';background-image:url(\'' + esc(sq) + '\');background-position:' + (pp.c * 50) + '% ' + (pp.r * 50) + '%" aria-label="' + esc(T('pz.piece', { n: piece + 1 })) + '"></button>';
    }).join('');
  }
  function place() {
    order.forEach(function (piece, i) {
      if (piece === B) return;
      var t = inner.querySelector('.pz-t[data-piece="' + piece + '"]'); if (!t) return;
      var pa = pos(i); t.style.setProperty('--r', pa.r); t.style.setProperty('--c', pa.c); t.setAttribute('data-at', i);
    });
  }
  function head() {
    return '<p class="omk-ttl">' + esc(T('pz.name')) + '</p><p class="pz-shop">' + esc(cur.name) + '<span>' + esc(cur.meta) + '</span></p>' +
      (cur.name !== cur.orig ? '<p class="omk-orig" lang="ja">' + esc(cur.orig) + '</p>' : '');
  }
  function board() {
    return '<div class="pz-wrap' + (done ? ' is-done' : '') + '"><div class="pz-board" role="group" aria-label="' + esc(T('pz.board')) + '"></div>' +
      '<button type="button" class="pz-peek" data-pz-peekimg aria-label="' + esc(T('pz.back')) + '" style="background-image:url(\'' + esc(sq) + '\')"></button></div>';
  }
  function showPlay() {   // 遊んでいる画面（言語を切りかえたときも、盤はそのまま描き直す）
    inner.classList.remove('is-result');
    var lv = level();
    inner.innerHTML = head() + '<p class="pz-lead">' + T('pz.lead') + '</p>' +
      '<div class="pz-level" role="group" aria-label="' + esc(T('pz.level')) + '">' + ['easy', 'normal'].map(function (k) { return '<button type="button" data-pz-level="' + k + '" aria-pressed="' + (lv === k) + '">' + esc(T('pz.' + k)) + '</button>'; }).join('') + '</div>' + board() +
      '<div class="pz-tools"><button type="button" class="pz-tool" data-pz-peek aria-pressed="false">' + EYE + '<span>' + esc(T('pz.peek')) + '</span></button>' +
      '<button type="button" class="pz-tool" data-pz-hint>' + BULB + '<span>' + esc(T('pz.hint')) + '</span></button>' +
      '<button type="button" class="pz-tool pz-tool-s" data-pz-solve><span>' + esc(T('pz.solve')) + '</span></button></div>';
    draw(); peeking = false; idle();
  }
  var praiseNo = 1, countN = 1;
  function resultHtml() {
    return '<div class="pz-res"><p class="pz-praise">' + T('pz.praise' + praiseNo) + '</p>' +
      (countN > 1 ? '<p class="pz-count">' + esc(T('pz.count', { n: countN })) + '</p>' : '') +
      '<button type="button" class="omk-btn" data-pz-go>' + esc(T('omk.card')) + '</button>' +
      '<div class="gr-acts"><button type="button" class="gr-act" data-kini="' + cur.i + '" data-pz-kini aria-pressed="' + (kiniOn() ? 'true' : 'false') + '">' + HEART + '<span>' + esc(T('omk.kini')) + '</span></button>' +
      '<button type="button" class="gr-act" data-pz-save>' + DL + '<span>' + esc(T('omk.save')) + '</span></button>' +
      '<button type="button" class="gr-act" data-pz-share>' + SHARE + '<span>' + esc(T('omk.share')) + '</span></button></div>' +
      '<button type="button" class="pz-next" data-pz-next><span>' + esc(T('pz.next')) + '</span><span class="pz-next-s">' + esc(T('pz.nextSub')) + '</span></button></div>';
  }
  function showResult() {   // 完成のあと（写真を少し小さくして、ボタンまでスクロールなしで見えるように）
    inner.classList.add('is-result');
    inner.innerHTML = head() + '<p class="pz-yay"><span>' + esc(T('pz.yay')) + '</span></p>' + board() + resultHtml();
    draw();
  }

  // ===== 動かす =====
  function moveAt(at) {
    if (done || peeking) return;
    var a = pos(at), e = pos(empty);
    if (a.r !== e.r && a.c !== e.c) return;
    if (at === empty) return;
    var step = a.r === e.r ? (a.c < e.c ? 1 : -1) : (a.r < e.r ? N : -N), k = empty;
    while (k !== at) { var from = k - step; order[k] = order[from]; k = from; }
    var moved = []; for (var m = at + step; m !== empty + step; m += step) moved.push(order[m]);
    order[at] = B; empty = at; place();
    tapFx(at + step, moved);
    order.forEach(function (piece, i) {   // 正しい場所に入ったピースは、ふわっと光る
      if (piece === B) return;
      var t = inner.querySelector('.pz-t[data-piece="' + piece + '"]'); if (!t) return;
      if (piece === i) { if (!t.dataset.home) { t.dataset.home = '1'; t.classList.remove('is-home'); void t.offsetWidth; t.classList.add('is-home'); homePop(t); } }
      else delete t.dataset.home;
    });
    inner.querySelectorAll('.pz-t.is-hint').forEach(function (t) { t.classList.remove('is-hint'); });
    idle();
    if (key(order) === '012345678') later(function () { finish(false); }, 220);
  }
  // 手が止まったら、そっとヒント（10秒）。動かすたびに数え直す
  var idleT = 0;
  function idle() { clearTimeout(idleT); idleT = setTimeout(function () { if (!box.hidden && !done && !peeking && inner && inner.querySelector('.pz-tools')) { hint('auto'); idle(); } }, IDLE_MS); }
  // はじめて開いたときだけ：空きのとなりのピースが光り、その光が空きの方へ流れる（ピースは動かさない）
  function howto() {
    try { if (localStorage.getItem('gururi_puzzle_howto')) return; localStorage.setItem('gururi_puzzle_howto', '1'); } catch (e) { return; }
    if (CALM) return;
    later(function () {
      if (done || !inner) return;
      var k = nbrs(empty)[0], t = inner.querySelector('.pz-t[data-at="' + k + '"]'); if (!t || !t.animate) return;
      // 2026-12-08・G：ピースは勝手に動かさない。ピースがふわっと光り、その光が空きの方へそっと流れる（2回）
      var w = inner.querySelector('.pz-wrap'); if (!w) return;
      var a = pos(k), e = pos(empty), cx = function (v) { return (v + .5) / N * 100; };
      var x1 = cx(a.c), y1 = cx(a.r), x2 = cx(e.c), y2 = cx(e.r);
      halo(t, 1300, 2);
      var g = document.createElement('span'); g.className = 'pz-howglow'; g.setAttribute('aria-hidden', 'true'); w.appendChild(g);
      var at1 = { left: x1 + '%', top: y1 + '%' }, at2 = { left: x2 + '%', top: y2 + '%' };
      g.animate([
        Object.assign({ opacity: 0, transform: 'translate(-50%,-50%) scale(.7)' }, at1),
        Object.assign({ opacity: .95, transform: 'translate(-50%,-50%) scale(1)', offset: .14 }, at1),
        Object.assign({ opacity: .85, transform: 'translate(-50%,-50%) scale(1)', offset: .36 }, at2),
        Object.assign({ opacity: 0, transform: 'translate(-50%,-50%) scale(1.15)', offset: .5 }, at2),
        Object.assign({ opacity: 0, transform: 'translate(-50%,-50%) scale(.7)', offset: .5001 }, at1),
        Object.assign({ opacity: .95, transform: 'translate(-50%,-50%) scale(1)', offset: .64 }, at1),
        Object.assign({ opacity: .85, transform: 'translate(-50%,-50%) scale(1)', offset: .86 }, at2),
        Object.assign({ opacity: 0, transform: 'translate(-50%,-50%) scale(1.15)' }, at2)
      ], { duration: 2600, easing: 'ease-in-out' }).onfinish = function () { g.remove(); };
    }, 700);
  }
  // スワイプ：ピースを、空きの方へすべらせると動く（タップもそのまま）
  var sw = null, swUsed = 0;
  box.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('.pz-t'); sw = t ? { x: e.clientX, y: e.clientY, at: Number(t.getAttribute('data-at')) } : null; });
  box.addEventListener('pointerup', function (e) {
    if (!sw) return; var s = sw; sw = null;
    var dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    var a = pos(s.at), ep = pos(empty), ok = Math.abs(dx) > Math.abs(dy) ? (a.r === ep.r && (dx > 0) === (ep.c > a.c)) : (a.c === ep.c && (dy > 0) === (ep.r > a.r));
    swUsed = Date.now();
    if (ok) moveAt(s.at);
  });
  box.addEventListener('pointercancel', function () { sw = null; });

  // やわらかい手ごたえ：ふんわり沈んで戻る、淡いぐるり色の光がにじむ。ときどき「ぐ」の点々がポポン
  function fxLayer() {
    var w = inner.querySelector('.pz-wrap'), l = w && w.querySelector('.pz-tapfx');
    if (w && !l) { l = document.createElement('div'); l.className = 'pz-tapfx'; w.appendChild(l); }
    return l;
  }
  function tapFx(dest, moved) {
    if (CALM) return;
    moved.forEach(function (piece, n) {
      var t = inner.querySelector('.pz-t[data-piece="' + piece + '"]');
      if (t && t.animate) try { t.animate([{ scale: 1 }, { scale: .955, offset: .3 }, { scale: 1.015, offset: .7 }, { scale: 1 }], { duration: 620, delay: n * 60, easing: 'cubic-bezier(.4,0,.2,1)' }); } catch (e) {}
    });
    var l = fxLayer(); if (!l || !l.animate) return;
    // 2026-12-08・G：タップの淡い金色の光は、動いたピースそのものに付ける（ピースと一緒に動くので遅れない）
    var tt = inner.querySelector('.pz-t[data-at="' + dest + '"]'); if (tt) halo(tt, 720, 1);
    var p = pos(dest), x = (p.c + .5) / N * 100, y = (p.r + .5) / N * 100;
    if (--luck <= 0) {   // ときどきのごほうび（3〜5回に1回）
      luck = 3 + Math.floor(Math.random() * 3);
      dots(l, x, y, 1.25, 0); dots(l, x - 22, y - 16, .7, 140); dots(l, x + 22, y - 10, .7, 240);
    }
    if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) {}
  }
  // 金色の光：ピースの中のやわらかい光と、まわりのにじみ。どちらもピースの一部なので、動きとずれない
  function halo(t, ms, times) {
    if (!t || !t.animate) return;
    var o = { duration: ms, iterations: times || 1, easing: 'cubic-bezier(.22,.8,.3,1)' };
    try { t.animate([{ boxShadow: '0 1px 3px rgba(58,42,36,.18), 0 0 0 0 rgba(242,184,75,0)' }, { boxShadow: '0 1px 3px rgba(58,42,36,.18), 0 0 24px 8px rgba(242,184,75,.7)', offset: .22 }, { boxShadow: '0 1px 3px rgba(58,42,36,.18), 0 0 0 0 rgba(242,184,75,0)' }], o); } catch (e) {}
    var s = document.createElement('span'); s.className = 'pz-tglow'; s.setAttribute('aria-hidden', 'true'); t.appendChild(s);
    s.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 0 }], o).onfinish = function () { s.remove(); };
  }
  function dots(l, x, y, k, wait) {   // ぐるりの「ぐ」の点々（オレンジと緑）を淡くして
    [['rgba(212,106,60,.55)', -1], ['rgba(94,154,78,.5)', 1]].forEach(function (d, n) {
      var e = document.createElement('span'), sz = Math.round(15 * k);
      e.className = 'pz-ten'; e.style.width = e.style.height = sz + 'px'; e.style.background = d[0];
      e.style.left = 'calc(' + x + '% + ' + (d[1] * 9 * k) + 'px)'; e.style.top = 'calc(' + y + '% + ' + (-d[1] * 5 * k) + 'px)'; l.appendChild(e);
      e.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.18)', opacity: 1, offset: .28 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .45 }, { transform: 'translate(-50%,-120%) scale(.9)', opacity: 0 }],
        { duration: 1250, delay: wait + n * 110, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).onfinish = function () { e.remove(); };
    });
  }
  function homePop(t) {
    if (CALM) return;
    var l = fxLayer(); if (!l || !l.animate) return;
    var p = pos(+t.getAttribute('data-at')), s = document.createElement('span'); s.className = 'pz-homestar'; s.textContent = '✦';
    s.style.left = (p.c + .5) / N * 100 + '%'; s.style.top = (p.r + .5) / N * 100 + '%'; l.appendChild(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: 0 }, { transform: 'translate(-50%,-75%) scale(1.1) rotate(45deg)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-140%) scale(.9) rotate(90deg)', opacity: 0 }], { duration: 1400, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = function () { s.remove(); };
  }
  function hint(how) {
    if (done || peeking) return;
    var d = DIST.get(key(order)), best = -1;
    nbrs(empty).forEach(function (k) { var a = order.slice(); a[empty] = a[k]; a[k] = B; if (DIST.get(key(a)) < d) best = k; });
    if (best < 0) return;
    var t = inner.querySelector('.pz-t[data-at="' + best + '"]'); if (!t) return;
    t.classList.remove('is-hint'); void t.offsetWidth; t.classList.add('is-hint');
    ga('puzzle_hint', { shop_name: cur.orig, method: how === 'auto' ? 'auto' : 'button' });
  }
  function setPeek(on) {
    peeking = on;
    inner.querySelectorAll('.pz-t.is-hint').forEach(function (t) { t.classList.remove('is-hint'); });
    var p = inner.querySelector('.pz-peek'), b = inner.querySelector('[data-pz-peek]');
    if (p) p.classList.toggle('is-on', on);
    if (b) { b.innerHTML = on ? BACK + '<span>' + esc(T('pz.back')) + '</span>' : EYE + '<span>' + esc(T('pz.peek')) + '</span>'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (on) ga('puzzle_peek', { shop_name: cur.orig });
  }

  // ===== 完成 =====
  function todayCount() {
    var d = jstDay(), v = {};
    try { v = JSON.parse(localStorage.getItem('gururi_puzzle_today') || '{}') || {}; } catch (e) {}
    var n = v.d === d ? (v.n || 0) + 1 : 1;
    try { localStorage.setItem('gururi_puzzle_today', JSON.stringify({ d: d, n: n })); } catch (e) {}
    return n;
  }
  var CL = ['#D46A3C', '#F2B84B', '#5E9A4E', '#9CC3E0', '#EBA3A0', '#B85C38'];
  function celebrate(host) {   // 左下と右下から、紙吹雪がクロスして上がり、ひらひら降りてくる
    if (CALM || !host || !document.body.animate) return;
    var lay = document.createElement('div'); lay.className = 'pz-fx'; host.appendChild(lay);
    var W = host.clientWidth, H = host.clientHeight, shapes = ['pz-paper', 'pz-paper', 'pz-petal', 'pz-star', 'pz-paper', 'pz-ribbon'];
    function shoot(side, count, wait) {
      for (var i = 0; i < count; i++) {
        var el = document.createElement('span'), sh = shapes[i % shapes.length], col = CL[Math.floor(Math.random() * CL.length)];
        el.className = sh; if (sh === 'pz-star') el.style.color = col; else el.style.background = col;
        el.style.left = (side < 0 ? 4 : W - 4) + 'px'; el.style.top = (H - 6) + 'px'; lay.appendChild(el);
        var ang = (-90 + side * -(18 + Math.random() * 30)) * Math.PI / 180, sp = H * (1.4 + Math.random() * .55);
        var vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, x = 0, y = 0, kf = [], TT = 2.9, n = 30, dt = TT / n, ph = Math.random() * 6, rot = 0, vr = (Math.random() - .5) * 900;
        for (var k = 0; k <= n; k++) {
          kf.push({ transform: 'translate(' + (x + Math.sin(ph + k * .5) * 10 * Math.min(1, k / 10)).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(0) + 'deg) rotateY(' + (k * 47 + ph * 30).toFixed(0) + 'deg)', opacity: k > n * .8 ? (n - k) / (n * .2) : 1 });
          vx *= .93; vy = vy * .93 + H * 1.25 * dt; if (vy > H * .26) vy = H * .26; x += vx * dt; y += vy * dt; rot += vr * dt;
        }
        el.animate(kf, { duration: TT * 1000, delay: wait + Math.random() * 160, easing: 'linear', fill: 'both' });
      }
    }
    shoot(-1, 44, 0); shoot(1, 44, 0);           // 1発目：左右から同時に
    shoot(-1, 24, 320); shoot(1, 24, 320);       // 2発目：少し遅れて、もうひと押し
    if (navigator.vibrate) try { navigator.vibrate([18, 60, 26]); } catch (e) {}
    later(function () { lay.remove(); }, 3700);
  }
  function finish(byButton) {
    if (done) return;
    done = true; setPeek(false);
    if (byButton) { order = [0, 1, 2, 3, 4, 5, 6, 7, 8]; empty = B; }
    countN = todayCount(); praiseNo = 1 + Math.floor(Math.random() * 4);
    ga('puzzle_complete', { shop_name: cur.orig, method: byButton ? 'button' : 'play' });
    var w = inner.querySelector('.pz-wrap'); draw(); if (w) w.classList.add('is-done');
    var tools = inner.querySelector('.pz-tools'), lead = inner.querySelector('.pz-lead');
    if (tools) tools.style.visibility = 'hidden';
    if (lead) lead.outerHTML = '<p class="pz-yay"><span>' + esc(T('pz.yay')) + '</span></p>';
    later(function () { celebrate(box.querySelector('.omk-box')); }, 450);
    later(function () {
      if (tools) tools.remove();
      inner.classList.add('is-result');
      inner.insertAdjacentHTML('beforeend', resultHtml());
      var bx = box.querySelector('.omk-box'); if (bx) bx.scrollTop = 0;
    }, 2400);
  }

  // ===== はじめる =====
  function pick() {
    var l = pool(); if (!l.length) return null;
    var others = l.filter(function (o) { return o.photo !== last; });
    var from = others.length ? others : l, o = from[Math.floor(Math.random() * from.length)];   // 前と違う写真を、同じ確率で
    last = o.photo; return o;
  }
  function nfd(src) {   // Macから入れたフォルダ名（濁点が分かれた形）でも読めるように
    try { var d = decodeURIComponent(src), n = d.normalize('NFD'); return n === d ? null : n.split('/').map(encodeURIComponent).join('/'); } catch (e) { return null; }
  }
  function shuffle() {   // いまのむずかしさの手数の形から、1つ選ぶ
    var list = BY[LEVELS[level()]], s = list[Math.floor(Math.random() * list.length)];
    order = s.split('').map(Number); empty = order.indexOf(B); luck = 3 + Math.floor(Math.random() * 3); done = false;
  }
  function start() {
    clearLater(); clearTimeout(idleT);
    cur = pick();
    if (!cur) { inner.classList.remove('is-result'); inner.innerHTML = '<p class="omk-ttl">' + esc(T('pz.name')) + '</p><p class="pz-lead">' + esc(T('pz.none')) + '</p>'; return; }
    done = false; peeking = false;
    inner.classList.remove('is-result');
    inner.innerHTML = '<p class="omk-ttl">' + esc(T('pz.name')) + '</p><p class="pz-lead">' + esc(T('pz.loading')) + '</p>';
    later(function () {
      prepare();
      var im = new Image(), tried = false;
      if (/^https?:/i.test(cur.photo)) im.crossOrigin = 'anonymous';
      im.onload = function () {
        var m = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = Math.min(900, m);   // 真ん中を正方形に
        c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, c.width, c.height);
        try { sq = c.toDataURL('image/jpeg', .9); } catch (e) { sq = im.src; }
        shuffle();
        showPlay(); howto();
        ga('puzzle_start', { shop_name: cur.orig });
      };
      im.onerror = function () {
        var alt = !tried && nfd(cur.photo); tried = true;
        if (alt) { im.src = alt; return; }
        inner.innerHTML = '<p class="omk-ttl">' + esc(T('pz.name')) + '</p><p class="pz-lead">' + esc(T('pz.loadErr')) + '</p>';
      };
      im.src = cur.photo;
    }, 30);
  }
  function open() {
    if (!onIndex) { location.href = 'index.html#puzzle'; return; }
    if (!api()) { pendingOpen = true; return; }
    lastFocus = document.activeElement;
    frame(); start();
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('is-on'); var x = box.querySelector('.omk-x'); if (x) x.focus(); });
    document.documentElement.classList.add('omk-open');
    ga('puzzle_open', {});
  }
  function close() {
    if (box.hidden) return;
    clearLater();
    clearTimeout(idleT);
    box.classList.remove('is-on'); document.documentElement.classList.remove('omk-open');
    setTimeout(function () { box.hidden = true; box.innerHTML = ''; }, 250);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  // ===== 画像で保存・共有する =====
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function rr(x, X, y, w, h, r) { x.beginPath(); x.moveTo(X + r, y); x.arcTo(X + w, y, X + w, y + h, r); x.arcTo(X + w, y + h, X, y + h, r); x.arcTo(X, y + h, X, y, r); x.arcTo(X, y, X + w, y, r); x.closePath(); }
  function wrapChars(ctx, text, maxW) { var out = [], line = ''; Array.from(text).forEach(function (ch) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; }); if (line) out.push(line); return out; }
  function wrapName(ctx, text, maxW) {   // 空白のところを優先して折り返す（おみくじと同じ）
    var out = [], line = '';
    String(text).split(/([\s　]+)/).forEach(function (part) {
      if (!part) return;
      if (/^[\s　]+$/.test(part)) { if (line) line += ' '; return; }
      if (ctx.measureText(line + part).width <= maxW) { line += part; return; }
      if (line.trim()) { out.push(line.trim()); line = ''; }
      if (ctx.measureText(part).width <= maxW) { line = part; return; }
      wrapChars(ctx, part, maxW).forEach(function (l, i, arr) { if (i < arr.length - 1) out.push(l); else line = l; });
    });
    if (line.trim()) out.push(line.trim());
    return out;
  }
  function dateText() {
    var loc = { ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' }[I18N.lang] || 'ja-JP';
    try { return new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' }).format(new Date()); } catch (e) { return jstDay(); }
  }
  function makeImage() {   // 写真（うっすら9マスの跡）・店名・日付・ぐるりのロゴの1枚（縦4：横5で、Instagramにもそのまま）
    var o = cur, W = 1080, F = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 56px "Zen Maru Gothic"'), document.fonts.load('700 30px "Zen Maru Gothic"')]).catch(function () {}) : Promise.resolve();
    return fonts.then(function () { return Promise.all([loadImg(sq), loadImg('assets/' + (I18N.lang === 'ja' ? 'logo' : 'logo-en') + '.svg')]); })
      .then(function (r) {
        var ph = r[0], logo = r[1], c = document.createElement('canvas'), x = c.getContext('2d');
        x.font = '900 54px ' + F;
        var lines = wrapName(x, o.name, W - 220).slice(0, 3), ps = 760, px = (W - ps) / 2, py = 262;
        var nameY = py + ps + 92, LH = 66, metaY = nameY + (lines.length - 1) * LH + 50, by = metaY + 96, H = Math.max(1350, by + 104);
        c.width = W; c.height = H; x = c.getContext('2d');
        x.fillStyle = '#F7F2EA'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#FFFFFF'; rr(x, 50, 50, W - 100, H - 100, 44); x.fill(); x.strokeStyle = '#EAD9C8'; x.lineWidth = 4; x.stroke();
        var ttl = T('pz.imgTitle');
        x.textAlign = 'center'; x.fillStyle = '#9C4A2A'; x.font = '900 56px ' + F; x.fillText(ttl, W / 2, 168);
        var dx = W / 2 - x.measureText(ttl).width / 2 - 44;   // 見出しの横に「ぐ」の点々
        x.fillStyle = 'rgba(212,106,60,.55)'; x.beginPath(); x.arc(dx, 138, 12, 0, 7); x.fill();
        x.fillStyle = 'rgba(94,154,78,.5)'; x.beginPath(); x.arc(dx + 22, 126, 12, 0, 7); x.fill();
        x.fillStyle = '#7A6A60'; x.font = '700 28px ' + F; x.fillText(dateText(), W / 2, 218);
        x.save(); x.shadowColor = 'rgba(242,184,75,.55)'; x.shadowBlur = 40; x.fillStyle = '#F2D28A'; rr(x, px - 10, py - 10, ps + 20, ps + 20, 40); x.fill(); x.restore();
        x.save(); rr(x, px, py, ps, ps, 32); x.clip();
        if (ph) x.drawImage(ph, px, py, ps, ps); else { x.fillStyle = '#EFE3D0'; x.fillRect(px, py, ps, ps); }
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3;   // パズルだった跡を、うっすら
        for (var k = 1; k < 3; k++) { x.beginPath(); x.moveTo(px + ps * k / 3, py); x.lineTo(px + ps * k / 3, py + ps); x.stroke(); x.beginPath(); x.moveTo(px, py + ps * k / 3); x.lineTo(px + ps, py + ps * k / 3); x.stroke(); }
        x.restore();
        x.fillStyle = '#3A2A24'; x.font = '900 54px ' + F;
        lines.forEach(function (l, i) { x.fillText(l, W / 2, nameY + i * LH); });
        x.fillStyle = '#7A6A60'; x.font = '700 30px ' + F; x.fillText(o.meta, W / 2, metaY);
        var url = 'gururi.torimich.com'; x.font = '700 28px ' + F; var tw = x.measureText(url).width;
        var lh = 50, lw = logo && logo.width && logo.height ? lh * logo.width / logo.height : 0, gap = lw ? 18 : 0, x0 = (W - (lw + gap + tw)) / 2;
        if (logo) x.drawImage(logo, x0, by - lh + 10, lw, lh);
        x.textAlign = 'left'; x.fillStyle = '#9C4A2A'; x.fillText(url, x0 + lw + gap, by);
        return c;
      });
  }
  function toFile(c, name) { return new Promise(function (ok) { try { c.toBlob(function (b) { var f = null; try { f = b && new File([b], name, { type: 'image/png' }); } catch (e) {} ok(f); }, 'image/png'); } catch (e) { ok(null); } }); }
  function preview(c, name, o) {   // 共有の画面が使えないとき：画像を大きく見せて、長押し・右クリック・「保存する」で
    var url; try { url = c.toDataURL('image/png'); } catch (e) { return; }
    var pv = document.createElement('div'); pv.className = 'omk-pv';
    pv.innerHTML = '<div class="omk-pv-in" role="dialog" aria-modal="true"><img src="' + url + '" alt="' + esc(T('pz.imgTitle') + ' ' + o.name) + '"><p>' + esc(T('omk.pvHelp')) + '</p>' +
      '<a class="omk-btn" href="' + url + '" download="' + esc(name) + '" data-pz-dl>' + esc(T('omk.pvSave')) + '</a><button type="button" class="omk-pv-x">' + esc(T('omk.close')) + '</button></div>';
    document.body.appendChild(pv);
    pv.addEventListener('click', function (e) {
      if (e.target.closest('[data-pz-dl]')) ga('puzzle_save', { shop_name: o.orig, method: 'download' });
      if (e.target === pv || e.target.closest('.omk-pv-x')) pv.remove();
    });
  }
  var SITE = 'https://gururi.torimich.com/';
  function saveImage() {
    var o = cur, name = 'gururi_puzzle_' + jstDay() + '.png';
    makeImage().then(function (c) {
      return toFile(c, name).then(function (file) {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {   // スマホ：共有の画面から「画像を保存」
          navigator.share({ files: [file] }).then(function () { ga('puzzle_save', { shop_name: o.orig, method: 'share' }); }).catch(function (e) { if (!e || e.name !== 'AbortError') { preview(c, name, o); ga('puzzle_save', { shop_name: o.orig, method: 'preview' }); } });
        } else { preview(c, name, o); ga('puzzle_save', { shop_name: o.orig, method: 'preview' }); }
      });
    });
  }
  function shareIt() {
    var o = cur, name = 'gururi_puzzle_' + jstDay() + '.png', text = T('pz.shareText', { name: o.name });
    makeImage().then(function (c) {
      return toFile(c, name).then(function (file) {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {   // スマホ：画像に、ことばとアドレスを添えて
          return navigator.share({ files: [file], text: text + '\n' + SITE }).then(function () { ga('puzzle_share', { shop_name: o.orig, method: 'share_image' }); }).catch(function () {});
        }
        if (navigator.share) return navigator.share({ title: T('pz.name'), text: text, url: SITE }).then(function () { ga('puzzle_share', { shop_name: o.orig, method: 'share_link' }); }).catch(function () {});
        copyText(text + '\n' + SITE, function () { ga('puzzle_share', { shop_name: o.orig, method: 'copy' }); }, function () { preview(c, name, o); });
      });
    });
  }
  function copyText(s, ok, ng) {   // 共有の画面がない（パソコンなど）：ことばとアドレスをコピー
    var done1 = function () { toast(T('omk.copied')); ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(done1, ng); else ng();
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'gr-toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    setTimeout(function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 400); }, 2400);
  }

  // ===== 操作 =====
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var op = t.closest('[data-pz-open], a[href$="#puzzle"]');
    if (op) { if (onIndex || op.hasAttribute('data-pz-open')) { e.preventDefault(); open(); } return; }
    if (box.hidden || !inner) return;
    if (t.closest('[data-pz-close]')) { close(); return; }
    var tile = t.closest('.pz-t'); if (tile) { if (Date.now() - swUsed > 400) moveAt(Number(tile.getAttribute('data-at'))); return; }
    var lvb = t.closest('[data-pz-level]');
    if (lvb) {   // むずかしさを切りかえたら、同じ写真で並べ直す
      var lv = lvb.getAttribute('data-pz-level'); if (lv === level()) return;
      try { localStorage.setItem('gururi_puzzle_level', lv); } catch (x) {}
      ga('puzzle_level', { level: lv }); shuffle(); showPlay(); return;
    }
    if (t.closest('[data-pz-peek]')) { setPeek(!peeking); return; }
    if (t.closest('[data-pz-peekimg]')) { setPeek(false); return; }
    if (t.closest('[data-pz-hint]')) { hint('button'); idle(); return; }
    if (t.closest('[data-pz-solve]')) { finish(true); return; }
    if (!cur) return;
    if (t.closest('[data-pz-next]')) { ga('puzzle_next', { shop_name: cur.orig }); start(); return; }
    if (t.closest('[data-pz-save]')) { saveImage(); return; }
    if (t.closest('[data-pz-share]')) { shareIt(); return; }
    if (t.closest('[data-pz-kini]')) { ga('puzzle_kininaru', { shop_name: cur.orig }); return; }   // 気になるの切りかえは app.js の仕組みで
    if (t.closest('[data-pz-go]')) {
      var i = cur.i; ga('puzzle_card', { shop_name: cur.orig }); close();
      setTimeout(function () { api().go(i); }, 260);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden || !inner) return;
    if (e.key === 'Escape') { close(); return; }
    if (done || peeking || !/^Arrow/.test(e.key) || (e.target && e.target.closest && !e.target.closest('.pz'))) return;
    var p = pos(empty), to = -1;   // 矢印キー：空きのとなりのピースを、矢印の向きに動かす
    if (e.key === 'ArrowLeft' && p.c < N - 1) to = empty + 1;
    if (e.key === 'ArrowRight' && p.c > 0) to = empty - 1;
    if (e.key === 'ArrowUp' && p.r < N - 1) to = empty + N;
    if (e.key === 'ArrowDown' && p.r > 0) to = empty - N;
    if (to >= 0) { e.preventDefault(); moveAt(to); }
  });
  document.addEventListener('gururi:lang', function () {   // 言語を切りかえたとき：盤はそのまま、ことばだけ描き直す
    if (box.hidden || !inner || !cur || !sq) return;
    var a = pool().filter(function (x) { return x.photo === cur.photo; })[0]; if (a) { cur.name = a.name; cur.meta = a.meta; }
    var lbl = box.querySelector('.omk-box'); if (lbl) lbl.setAttribute('aria-label', T('pz.name'));
    if (done) { if (inner.querySelector('.pz-res')) showResult(); } else showPlay();
  });
  var pendingOpen = false;
  document.addEventListener('gururi:shops', function () {   // トップでお店を読み込んだあと：index.html#puzzle で来たときは開く
    if (pendingOpen || location.hash === '#puzzle') {
      pendingOpen = false;
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
      open();
    }
  });
})();
