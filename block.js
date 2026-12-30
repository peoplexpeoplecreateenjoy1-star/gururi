/* ブロックパズル（2026-12-23・G決定）
   原点：たらいの水の原理とお客様第一主義。お店の写真をはじめに1枚として見て、思い出しながらブロックをはめていくうちに、お店のことを少し知る時間に。迷わず最後まで届くこと。
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_ブロックパズル_v1.md／動く見本：アーティファクト「ブロックパズルの試作」（遊び方・動き・4つの言葉はこれが正）
   - ページ：block.html だけで読む（ほかのページを重くしない）。ゲームを選ぶページ（games.html）から入る。
   - 出るお店・写真：スライドパズルと同じ（シートの列「パズル」「パズルの写真」、GURURI_SHOPS.puzzle('ブロックパズル')）。「ゲームに出さない」に「ブロックパズル」とあるお店は出さない（2026-12-23）。
     まずお店を同じ確率で選び、その中の写真から1枚。前と同じお店・写真は、なるべく続けて出さない。写真は真ん中を正方形に。
     まちの写真（GURURI_SHOPS.machi()・photos/machi/machi.json）は、お店が何軒でも、いつも「お店1軒分」の重み（machiWeight）で混ぜる（2026-12-29・G）。0軒ならまちの写真だけ。
   - 遊び方：ブロックは正しい場所にだけ、すっと収まる。違うときは、ふわっと手もとに戻り「ここではないみたい。手もとに戻しました。」。赤・バツ・音は使わない。
     ドラッグ（8px 動いたら始まる。ブロックは盤と同じ大きさになり、指で隠れないよう指の上に出る。離した場所が正しい場所から1マスの62%以内なら収まる）でも、
     「ブロックをタップ → 置く場所をタップ」（そのブロックが入るマスのどれを押してもよい）でも。キーボード：ブロックを選んで、盤のマスを選ぶ（Enter／スペース）。回転はなし。
   - むずかしさ：やさしい（はじめはこちら）4×4・ブロック4つ。はじめに写真が2秒見えて、1.5秒かけてゆっくり消える（盤にうっすら残さない）。
     ふつう 5×5・ブロック6つ。写真は出さない。選んだほうを覚える。
   - 切り方：同じ文字が1つのブロック。回転なしなら、すべて収まる並べ方が1通りだけ（計算で確認）。遊ぶたびに、盤ごと左右反転・90度ずつ回した形から1つ。
     新しい切り方を足すときは、同じ計算で確かめる。
   - 案内：はじめての方だけ、ブロックが行き先の方へ34%すべって戻る（1.8秒×2回）。同時に行き先も金色に光る（やさしいは、写真が消えたあと）。
     手が止まって10秒で、ブロックと行き先がそっと光る。「ヒント」も同じ光。
   - 道具：元の写真（もう一度押すか、写真を押すと戻る）・ヒント・完成させる。点数・順位・タイマー・手数は出さない。何回でも遊べる。
   - 完成：継ぎ目が順に金色に光って消え、1枚の写真になる →「完成！」・紙吹雪・ねぎらいの言葉・2回目から「きょう n枚目の完成です」。
     そのあと：お店のカードを見る／気になる・画像で保存・共有する／次のパズルへ（スライドパズルと同じ働き）。保存する画像には、ブロックの跡をうっすら残す。
   - 動きを減らす設定の端末：動き・紙吹雪なし。はじめの写真は2秒見せて、すっと消す。
   - GA4：block_open・block_start・block_complete（method）・block_hint（how）・block_level（level）・block_peek・block_card・block_kininaru・block_save（method）・block_share（method）・block_next。
     open 以外は shop_name つき（まちの写真は「まちの写真」）。
   - 端末に残すもの：localStorage「gururi_block_today」（日付と、その日に完成させた数）・「gururi_block_level」・「gururi_block_howto」。 */
(function () {
  'use strict';
  var I18N = window.GURURI_I18N;
  var host = document.getElementById('game');
  if (!I18N || !host) return;
  function T(k, v) { return I18N.t(k, v); }
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function snd(k, n) { var S = window.GURURI_SND; if (!S) return; if (k === 'btns') S.btns(); else S.play(k, n); }   // 音（sound.js。音なしなら何もしない）
  function ga(name, p) {   // まちの写真のときは、どのスポットかも（spot_name・2026-12-29）。shop_name は「まちの写真」のまま
    p = p || {}; if (p.shop_name === 'まちの写真' && cur && cur.machi && cur.spot && cur.spot.name) p.spot_name = cur.spot.name.ja;
    try { if (typeof gtag === 'function') gtag('event', name, p); } catch (e) {}
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function api() { return window.GURURI_SHOPS || null; }
  function gaName(o) { return o && o.machi ? 'まちの写真' : (o ? o.orig : ''); }
  function getLS(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function putLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bm" d="M12 20.3c-.3 0-7.6-4.5-9.3-9.4C1.5 7.4 3.7 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.6 0 5.8 3.4 4.6 6.9-1.7 4.9-9 9.4-9.3 9.4z"/></svg>';
  var DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4l7 7-7 7v-4.2c-5.2 0-8.4 1.6-11 5.2 1-5.4 4-10.3 11-11.3V4z"/></svg>';
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>';

  // 回転なしなら、すべてのブロックが収まる並べ方が1通りだけになる切り方（見本のとおり・計算で確認）
  var CUT = {
    easy: [['AABB', 'AABC', 'DDCC', 'DDDC'], ['AAAB', 'ACBB', 'CCDB', 'CDDD']],
    normal: [['AABBB', 'AACCB', 'DACCB', 'DDEEF', 'DEEFF']]
  };
  var IDLE_MS = 10000;
  function level() { return getLS('gururi_block_level', 'easy') === 'normal' ? 'normal' : 'easy'; }

  // ===== 枠（スライドパズルと同じ作り） =====
  var box = document.createElement('div'); box.className = 'omk pz bk omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('bk.name')) + '"><div class="omk-in"></div></div>';
  var inner = box.querySelector('.omk-in');

  var cur = null, url = '', img = null, N = 4, P = [], sel = -1, over = false, peek = false, showing = false, busy = false;
  var timers = [], idleT = 0, gT = 0, uid = 0, msgK = 'bk.lead', praiseNo = 1, countN = 1;
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function clearLater() { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); clearTimeout(gT); }
  function $(q, e) { return (e || inner).querySelector(q); }
  function kiniOn() { var a = api(); return !!(a && cur && !cur.machi && a.isKini(cur.orig)); }

  // ===== 切り方と盤 =====
  function variant(m) {   // 盤ごと左右反転・90度ずつ回した形から1つ（1通りだけの性質は変わらない）
    var g = m.map(function (r) { return r.split(''); });
    if (Math.random() < .5) g = g.map(function (r) { return r.slice().reverse(); });
    for (var k = Math.floor(Math.random() * 4); k > 0; k--) g = g[0].map(function (_, c) { return g.map(function (r) { return r[c]; }).reverse(); });
    return g;
  }
  function outline(cells) {   // ブロックのふちだけの線（盤のマスの単位）
    var has = function (r, c) { return cells.some(function (x) { return x[0] === r && x[1] === c; }); }, e = {};
    var add = function (x, y, X, Y) { var k = x + ',' + y; (e[k] = e[k] || []).push([X, Y]); };
    cells.forEach(function (rc) {
      var r = rc[0], c = rc[1];
      if (!has(r - 1, c)) add(c, r, c + 1, r);
      if (!has(r, c + 1)) add(c + 1, r, c + 1, r + 1);
      if (!has(r + 1, c)) add(c + 1, r + 1, c, r + 1);
      if (!has(r, c - 1)) add(c, r + 1, c, r);
    });
    var d = '', keys;
    while ((keys = Object.keys(e)).length) {
      var k0 = keys[0], k = k0; d += 'M' + k0;
      do { var l = e[k], q = l.pop(); if (!l.length) delete e[k]; k = q.join(','); d += 'L' + k; } while (k !== k0 && e[k]);
      d += 'Z';
    }
    return d;
  }
  function deal() {
    N = level() === 'easy' ? 4 : 5;
    var g = variant(rnd(CUT[level()])), by = {}, order = [];
    g.forEach(function (r, y) { r.forEach(function (ch, x) { if (!by[ch]) { by[ch] = []; order.push(ch); } by[ch].push([y, x]); }); });
    P = order.map(function (ch) {
      var c = by[ch], rs = c.map(function (x) { return x[0]; }), cs = c.map(function (x) { return x[1]; });
      var r0 = Math.min.apply(null, rs), c0 = Math.min.apply(null, cs);
      return { c: c, r0: r0, c0: c0, h: Math.max.apply(null, rs) - r0 + 1, w: Math.max.apply(null, cs) - c0 + 1, d: outline(c), inp: false };
    });
    for (var i = P.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; }
    sel = -1; over = false; peek = false; msgK = 'bk.lead';
  }

  // ===== 描く =====
  function pieceSvg(p, size, cls) {
    var id = 'bk' + (uid++);
    return '<svg class="' + (cls || '') + '" width="' + (p.w * size) + '" height="' + (p.h * size) + '" viewBox="' + p.c0 + ' ' + p.r0 + ' ' + p.w + ' ' + p.h + '" aria-hidden="true">' +
      '<clipPath id="' + id + '"><path d="' + p.d + '"/></clipPath><image href="' + url + '" width="' + N + '" height="' + N + '" clip-path="url(#' + id + ')" preserveAspectRatio="none"/><path class="bk-seam" d="' + p.d + '"/></svg>';
  }
  function baseSvg() {
    var g = ''; for (var i = 1; i < N; i++) g += 'M' + i + ' 0V' + N + 'M0 ' + i + 'H' + N;
    return '<svg class="bk-base" viewBox="0 0 ' + N + ' ' + N + '" aria-hidden="true">' +
      (showing ? '<image class="bk-ghost" href="' + url + '" width="' + N + '" height="' + N + '" preserveAspectRatio="none"/>' : '') +
      '<path d="' + g + '" stroke="#CDB9A2" stroke-width=".025" stroke-dasharray=".08 .08" fill="none"/>' +
      P.filter(function (p) { return p.inp; }).map(function (p) { var id = 'bb' + (uid++); return '<clipPath id="' + id + '"><path d="' + p.d + '"/></clipPath><image href="' + url + '" width="' + N + '" height="' + N + '" clip-path="url(#' + id + ')" preserveAspectRatio="none"/><path class="bk-seam" d="' + p.d + '"/>'; }).join('') +
      '<g class="bk-hl"></g></svg>';
  }
  function cellsHtml() {   // 置く場所（タップ・キーボード）：盤の上の見えないマス
    var h = '';
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) h += '<button type="button" class="bk-cell" data-r="' + r + '" data-c="' + c + '" tabindex="' + (sel >= 0 ? 0 : -1) + '" aria-label="' + esc(T('bk.cell', { r: r + 1, c: c + 1 })) + '" style="left:' + (c * 100 / N) + '%;top:' + (r * 100 / N) + '%;width:' + (100 / N) + '%;height:' + (100 / N) + '%"></button>';
    return h;
  }
  function head() {
    return '<p class="bk-shop">' + esc(cur.name) + (cur.meta ? '<small>' + esc(cur.meta) + '</small>' : '') + '</p>' +
      (!cur.machi && cur.name !== cur.orig ? '<p class="omk-orig" lang="ja">' + esc(cur.orig) + '</p>' : '');
  }
  function board(done) {
    return '<div class="bk-wrap' + (done ? ' is-done' : '') + '"><div class="bk-board" role="group" aria-label="' + esc(T('bk.board')) + '">' + (done ? '' : baseSvg() + cellsHtml()) + '</div>' +
      '<button type="button" class="pz-peek bk-full' + (done || peek ? ' is-on' : '') + '" data-bk-peekimg tabindex="-1" aria-label="' + esc(T('pz.back')) + '" style="background-image:url(\'' + esc(url) + '\')"></button></div>';
  }
  function showPlay() {
    inner.classList.remove('is-result');
    var lv = level();
    inner.innerHTML = '<div class="bk-top"><h2 class="bk-ttl">' + esc(T('bk.name')) + '</h2>' + '<button type="button" class="gm-snd" data-snd="mini" data-game="ブロックパズル"></button>' +   // 音あり／音なし（sound.js・2026-12-29）
      '<div class="pz-level bk-level" role="group" aria-label="' + esc(T('pz.level')) + '">' + ['easy', 'normal'].map(function (k) { return '<button type="button" data-bk-level="' + k + '" aria-pressed="' + (lv === k) + '">' + esc(T('pz.' + k)) + '</button>'; }).join('') + '</div></div>' +
      head() + '<p class="bk-msg" aria-live="polite">' + esc(T(msgK)) + '</p>' + board(false) +
      '<div class="bk-tray' + (N === 5 ? ' n5' : '') + '">' + P.map(function (p, i) { return '<button type="button" class="bk-pc' + (p.inp ? ' is-in' : '') + (sel === i ? ' is-sel' : '') + '" data-p="' + i + '" aria-pressed="' + (sel === i) + '" aria-label="' + esc(T('bk.block', { n: i + 1 })) + '"' + (p.inp ? ' disabled' : '') + '></button>'; }).join('') + '</div>' +
      '<div class="pz-tools bk-tools"><button type="button" class="pz-tool" data-bk-peek aria-pressed="' + peek + '">' + (peek ? BACK + '<span>' + esc(T('pz.back')) + '</span>' : EYE + '<span>' + esc(T('bk.peek')) + '</span>') + '</button>' +
      '<button type="button" class="pz-tool" data-bk-hint>' + BULB + '<span>' + esc(T('pz.hint')) + '</span></button>' +
      '<button type="button" class="pz-tool pz-tool-s" data-bk-solve><span>' + esc(T('pz.solve')) + '</span></button></div>';
    fillTray(); snd('btns');
  }
  function fillTray() {   // 手もとのブロックの大きさは、いちばん大きいブロックが入る大きさにそろえる
    var b0 = $('.bk-pc'); if (!b0) return;
    var mw = Math.max.apply(null, P.map(function (p) { return p.w; })), mh = Math.max.apply(null, P.map(function (p) { return p.h; }));
    var s = Math.min((b0.clientWidth - 6) / mw, (b0.clientHeight - 8) / mh, 28);
    inner.querySelectorAll('.bk-pc').forEach(function (b, i) { b.innerHTML = pieceSvg(P[i], s); });
  }
  function say(k) { msgK = k; var m = $('.bk-msg'); if (m) m.textContent = T(k); }
  function pcEl(i) { return $('.bk-pc[data-p="' + i + '"]'); }
  function select(i) {
    sel = i;
    inner.querySelectorAll('.bk-pc').forEach(function (b, k) { b.classList.toggle('is-sel', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    inner.querySelectorAll('.bk-cell').forEach(function (c) { c.tabIndex = i >= 0 ? 0 : -1; });
    say(i < 0 ? 'bk.lead' : 'bk.where');
  }
  function cell() { var b = $('.bk-board'); return b ? b.clientWidth / N : 0; }
  function home(p) { var b = $('.bk-board').getBoundingClientRect(); return [b.left + p.c0 * cell(), b.top + p.r0 * cell()]; }
  function flyer(p) { var d = document.createElement('div'); d.innerHTML = pieceSvg(p, cell(), 'bk-fly'); var f = d.firstChild; document.body.appendChild(f); return f; }
  function at(f, x, y) { f.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function glide(f, from, to, ms, cb) {
    f.style.transformOrigin = '0 0';
    var tr = function (a) { return 'translate(' + a[0] + 'px,' + a[1] + 'px) scale(' + (a[2] || 1) + ')'; };
    f.style.transform = tr(to);
    if (CALM || !f.animate) return cb();
    var a = f.animate([{ transform: tr(from) }, { transform: tr(to) }], { duration: ms, easing: 'cubic-bezier(.3,.8,.3,1)' }), fired = false;
    var end = function () { if (!fired) { fired = true; cb(); } };
    a.onfinish = end; setTimeout(end, ms + 150);
  }
  function trayPos(i, p) { var s = pcEl(i).querySelector('svg').getBoundingClientRect(); return [s.left, s.top, s.width / (p.w * cell())]; }

  // ===== はめる・戻す =====
  function land(i, f, from) {
    var p = P[i]; busy = true; pcEl(i).classList.add('is-lift');
    glide(f, from, home(p), 260, function () {
      f.remove(); busy = false; p.inp = true; sel = -1; msgK = 'bk.fit'; snd('drop', P.filter(function (q) { return q.inp; }).length - 1);
      var all = P.every(function (q) { return q.inp; });
      showPlay(); sparkle(p);
      if (navigator.vibrate) try { navigator.vibrate(5); } catch (e) {}
      if (all) finish(false); else { idle(); var nx = inner.querySelector('.bk-pc:not([disabled])'); if (nx && document.activeElement === document.body) nx.focus({ preventScroll: true }); }
    });
  }
  function goBack(i, f, from) {
    var p = P[i]; busy = true; snd('back');
    glide(f, from, trayPos(i, p), 420, function () { f.remove(); busy = false; var b = pcEl(i); if (b) b.classList.remove('is-lift'); select(-1); say('bk.back'); idle(); });
  }
  function sparkle(p) { if (CALM) return; var h = $('.bk-hl'); if (h) h.innerHTML = '<path class="bk-lit" d="' + p.d + '"/>'; }
  function hint(how) {
    if (over || peek || busy) return;
    var left = P.map(function (p, i) { return i; }).filter(function (i) { return !P[i].inp; }), i = sel >= 0 ? sel : left[0];
    if (i == null) return;
    var b = pcEl(i); if (b) { b.classList.remove('is-glow'); void b.offsetWidth; b.classList.add('is-glow'); }
    var h = $('.bk-hl'); if (h) h.innerHTML = '<path class="bk-spot" d="' + P[i].d + '"/>';
    if (CALM) later(function () { var h2 = $('.bk-hl'); if (h2) h2.innerHTML = ''; }, 2500);
    if (how) ga('block_hint', { shop_name: gaName(cur), how: how });
  }
  function idle() { clearTimeout(idleT); idleT = setTimeout(function () { if (!over && !drag && !box.hidden) { hint('auto'); idle(); } }, IDLE_MS); }
  function guide() {   // はじめての方だけ：ブロックが行き先の方へ少しすべって戻り、行き先も光る（2回）
    if (CALM || over) return;
    var i = -1; P.some(function (p, k) { if (!p.inp) { i = k; return true; } return false; }); if (i < 0) return;
    var b = pcEl(i); if (!b) return;
    var s = b.querySelector('svg'), a = s.getBoundingClientRect(), h = home(P[i]), dx = (h[0] - a.left) * .34, dy = (h[1] - a.top) * .34;
    if (s.animate) s.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', offset: .55 }, { transform: 'translate(0,0)' }], { duration: 1800, iterations: 2, easing: 'ease-in-out' });
    hint(''); later(function () { hint(''); }, 1800);
  }
  function tryPlace(i, r, c, from) {   // タップ・キーボード：そのブロックが入るマスのどれかなら収まる
    var p = P[i], f = flyer(p), t = from || trayPos(i, p);
    if (p.c.some(function (x) { return x[0] === r && x[1] === c; })) return land(i, f, t);
    var b = $('.bk-board').getBoundingClientRect();
    var to = [b.left + Math.max(0, Math.min(N - p.w, c - Math.floor(p.w / 2))) * cell(), b.top + Math.max(0, Math.min(N - p.h, r - Math.floor(p.h / 2))) * cell()];
    busy = true; pcEl(i).classList.add('is-lift');
    glide(f, t, to, 260, function () { goBack(i, f, to); });
  }
  function setPeek(on) {
    peek = on;
    var full = $('.bk-full'), b = $('[data-bk-peek]');
    if (full) full.classList.toggle('is-on', on);
    if (b) { b.innerHTML = on ? BACK + '<span>' + esc(T('pz.back')) + '</span>' : EYE + '<span>' + esc(T('bk.peek')) + '</span>'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (on) ga('block_peek', { shop_name: gaName(cur) });
  }

  // ===== ドラッグ =====
  var drag = null, skipClick = false;
  inner.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.bk-pc'); if (!b || b.disabled || busy || peek || over || e.button || drag) return;
    drag = { i: +b.getAttribute('data-p'), x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse', f: null };
    clearTimeout(idleT);
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var p = P[drag.i];
    if (!drag.f) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.f = flyer(p); snd('pick'); pcEl(drag.i).classList.add('is-lift'); var h = $('.bk-hl'); if (h) h.innerHTML = '';
    }
    if (e.cancelable) e.preventDefault();
    drag.px = e.clientX - p.w * cell() / 2; drag.py = e.clientY - p.h * cell() / 2 - (drag.touch ? p.h * cell() / 2 + 18 : 0);
    at(drag.f, drag.px, drag.py);
  }, { passive: false });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; idle();
    if (!d.f) return;
    skipClick = true; setTimeout(function () { skipClick = false; }, 60);
    var h = home(P[d.i]), near = Math.hypot(d.px - h[0], d.py - h[1]) < cell() * .62;
    if (near && e.type !== 'pointercancel') land(d.i, d.f, [d.px, d.py]); else goBack(d.i, d.f, [d.px, d.py]);
  }
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  // 盤やブロックの上で指を動かしても、ページが動かないように
  inner.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });

  // ===== 完成 =====
  function todayCount() {
    var d = jstDay(), v = getLS('gururi_block_today', {}) || {}, n = v.d === d ? (v.n || 0) + 1 : 1;
    putLS('gururi_block_today', { d: d, n: n }); return n;
  }
  var CL = ['#D46A3C', '#F2B84B', '#5E9A4E', '#9CC3E0', '#EBA3A0', '#B85C38'];
  function celebrate(hostEl) {   // 左下と右下から、紙吹雪がクロスして上がり、ひらひら降りてくる（スライドパズルと同じ）
    if (CALM || !hostEl || !document.body.animate) return;
    var lay = document.createElement('div'); lay.className = 'pz-fx'; hostEl.appendChild(lay);
    var W = hostEl.clientWidth, H = hostEl.clientHeight, shapes = ['pz-paper', 'pz-paper', 'pz-petal', 'pz-star', 'pz-paper', 'pz-ribbon'];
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
    shoot(-1, 44, 0); shoot(1, 44, 0); shoot(-1, 24, 320); shoot(1, 24, 320);
    if (navigator.vibrate) try { navigator.vibrate([18, 60, 26]); } catch (e) {}
    later(function () { lay.remove(); }, 3700);
  }
  function finish(byButton) {
    if (over) return;
    over = true; clearTimeout(idleT); clearTimeout(gT);
    if (byButton) { P.forEach(function (p) { p.inp = true; }); peek = false; showPlay(); }
    countN = todayCount(); praiseNo = 1 + Math.floor(Math.random() * 4);
    ga('block_complete', { shop_name: gaName(cur), method: byButton ? 'button' : 'play' });
    var tools = $('.bk-tools'), tray = $('.bk-tray'), lvl = $('.bk-level');
    if (tools) tools.style.visibility = 'hidden';
    if (tray) tray.style.visibility = 'hidden';
    if (lvl) lvl.style.visibility = 'hidden';
    var h = $('.bk-hl');   // 継ぎ目が順に金色に光って消え、1枚の写真になる
    if (h && !CALM) h.innerHTML = P.map(function (p, i) { return '<path class="bk-lit" style="animation-delay:' + (i * 90) + 'ms" d="' + p.d + '"/>'; }).join('');
    later(function () { var f = $('.bk-full'); if (f) { f.style.transitionDuration = '.9s'; f.classList.add('is-on'); } }, CALM ? 0 : 700);
    later(function () { showResult(); celebrate(box.querySelector('.omk-box')); }, CALM ? 100 : 1900);
    later(function () { snd('done'); }, CALM ? 100 : 350);
  }
  function resultHtml() {
    return '<div class="pz-res"><p class="pz-praise">' + T('pz.praise' + praiseNo) + '</p>' +
      (countN > 1 ? '<p class="pz-count">' + esc(T('pz.count', { n: countN })) + '</p>' : '') +
      (cur.machi ? (cur.spot ? '<button type="button" class="omk-btn" data-bk-spot>' + esc(T('spot.more')) + '</button>' : '<a class="omk-btn" href="index.html#shops" data-bk-shops>' + esc(T('mn.back')) + ' ›</a>') : '<button type="button" class="omk-btn" data-bk-go>' + esc(T('omk.card')) + '</button>') +
      '<div class="gr-acts' + (cur.machi ? ' gr-acts-2' : '') + '">' + (cur.machi ? '' : '<button type="button" class="gr-act" data-kini="' + cur.i + '" data-bk-kini aria-pressed="' + (kiniOn() ? 'true' : 'false') + '">' + HEART + '<span>' + esc(T('omk.kini')) + '</span></button>') +
      '<button type="button" class="gr-act" data-bk-save>' + DL + '<span>' + esc(T('omk.save')) + '</span></button>' +
      '<button type="button" class="gr-act" data-bk-share>' + SHARE + '<span>' + esc(T('omk.share')) + '</span></button></div>' +
      '<button type="button" class="pz-next" data-bk-next><span>' + esc(T('pz.next')) + '</span><span class="pz-next-s">' + esc(T('pz.nextSub')) + '</span></button></div>';
  }
  function showResult() {
    inner.classList.add('is-result');
    inner.innerHTML = '<p class="pz-yay"><span>' + esc(T('pz.yay')) + '</span></p>' + board(true) + head() + resultHtml();
  }

  // ===== はじめる =====
  var last = '', lastShop = '', machiTried = false, machiList = [];
  // まちの写真（2026-12-29・G）：お店が何軒でも、いつも「お店1軒」と同じ重みの候補（machiWeight・config.js・ふつう1）。
  //   2軒なら、お店A・お店B・まちが3分の1ずつ。10軒なら、まちは11分の1。お店どうしは同じ確率（写真の枚数やお金で変えない）。
  //   0軒ならまちの写真だけ。まちが選ばれたら、まちの写真の中から1枚（前と同じ写真はなるべく続けない）。スポットが何枚でも、まちの重みは同じ。
  function machiW() { var a = api(); return a && a.machiWeight ? a.machiWeight() : 1; }
  function shopCount(l) { var s = {}, n = 0; l.forEach(function (o) { if (!s[o.orig]) { s[o.orig] = 1; n++; } }); return n; }
  function pool() {   // お店の写真（[{ i, orig, name, meta, photo }]）
    var a = api(), out = [];
    if (a && a.puzzle) a.puzzle('ブロックパズル').forEach(function (o) { o.photos.forEach(function (p) { out.push({ i: o.i, orig: o.orig, name: o.name, meta: o.meta, photo: p }); }); });
    return out;
  }
  function needMachi() { return machiW() > 0 || shopCount(pool()) === 0; }
  function pick() {   // まずお店（とまち）を同じ確率で選び、その中から写真を1枚（前と違うお店・写真を）
    var l = pool(), n = shopCount(l), by = {}, names = [];
    l.forEach(function (o) { if (!by[o.orig]) { by[o.orig] = []; names.push(o.orig); } by[o.orig].push(o); });
    var mw = n === 0 ? 1 : machiW();
    if (machiList.length && mw > 0) { by['\u0000machi'] = machiList.map(function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }); names.push('\u0000machi'); }
    if (!names.length) return null;
    var ns = names.length > 1 ? names.filter(function (k) { return k !== lastShop; }) : names;
    var wt = function (k) { return k === '\u0000machi' ? mw : 1; }, sum = 0; ns.forEach(function (k) { sum += wt(k); });
    var rr = Math.random() * sum, pickKey = ns[ns.length - 1];
    for (var q = 0; q < ns.length; q++) { rr -= wt(ns[q]); if (rr < 0) { pickKey = ns[q]; break; } }
    var key = pickKey, ph = by[key], others = ph.filter(function (o) { return o.photo !== last; }), o = rnd(others.length ? others : ph);
    last = o.photo; lastShop = key; return o;
  }
  function nfd(src) { try { var d = decodeURIComponent(src), n = d.normalize('NFD'); return n === d ? null : n.split('/').map(encodeURIComponent).join('/'); } catch (e) { return null; } }
  function begin() {
    clearLater(); deal(); showing = level() === 'easy';
    showPlay(); idle();
    if (showing) gT = setTimeout(function () {   // やさしい：盤の写真は、はじめに2秒見えて、1.5秒かけて消える
      showing = false; var g = inner.querySelector('.bk-ghost');
      if (g) { if (CALM) g.remove(); else { g.style.opacity = 0; gT = setTimeout(function () { g.remove(); }, 1600); } }
    }, 2000);
  }
  function start() {
    clearLater();
    if (!machiTried && api() && api().machi && needMachi()) { machiTried = true; api().machi().then(function (l) { machiList = l; start(); }); return; }   // まちの写真を使うときは、先に一覧を読む
    cur = pick();
    if (!cur) { inner.classList.remove('is-result'); inner.innerHTML = '<h2 class="bk-ttl bk-ttl-c">' + esc(T('bk.name')) + '</h2><p class="pz-lead">' + esc(T('pz.none')) + '</p>'; return; }
    inner.classList.remove('is-result');
    inner.innerHTML = '<h2 class="bk-ttl bk-ttl-c">' + esc(T('bk.name')) + '</h2><p class="pz-lead">' + esc(T('pz.loading')) + '</p>';
    var im = new Image(), tried = false;
    if (/^https?:/i.test(cur.photo)) im.crossOrigin = 'anonymous';
    im.onload = function () {
      var m = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = Math.min(900, m);   // 真ん中を正方形に
      c.getContext('2d').drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, c.width, c.height);
      img = c;
      try { url = c.toDataURL('image/jpeg', .9); } catch (e) { url = im.src; }
      begin();
      ga('block_start', { shop_name: gaName(cur) });
      if (!getLS('gururi_block_howto', 0)) { putLS('gururi_block_howto', 1); later(guide, showing ? 3700 : 900); }
    };
    im.onerror = function () {
      var alt = !tried && nfd(cur.photo); tried = true;
      if (alt) { im.src = alt; return; }
      inner.innerHTML = '<h2 class="bk-ttl bk-ttl-c">' + esc(T('bk.name')) + '</h2><p class="pz-lead">' + esc(T('pz.loadErr')) + '</p>';
    };
    im.src = cur.photo;
  }
  var opened = false;
  function open() {
    if (opened || !api()) return;
    opened = true; box.hidden = false; start(); ga('block_open', {});
  }

  // ===== 画像で保存・共有する（スライドパズルと同じ形。ブロックの跡をうっすら） =====
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function rr(x, X, y, w, h, r) { x.beginPath(); x.moveTo(X + r, y); x.arcTo(X + w, y, X + w, y + h, r); x.arcTo(X + w, y + h, X, y + h, r); x.arcTo(X, y + h, X, y, r); x.arcTo(X, y, X + w, y, r); x.closePath(); }
  function wrapName(ctx, text, maxW) {
    var out = [], line = '';
    String(text).split(/([\s　]+)/).forEach(function (part) {
      if (!part) return;
      if (/^[\s　]+$/.test(part)) { if (line) line += ' '; return; }
      if (ctx.measureText(line + part).width <= maxW) { line += part; return; }
      if (line.trim()) { out.push(line.trim()); line = ''; }
      if (ctx.measureText(part).width <= maxW) { line = part; return; }
      Array.from(part).forEach(function (ch) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; });
    });
    if (line.trim()) out.push(line.trim());
    return out;
  }
  function dateText() {
    var loc = { ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' }[I18N.lang] || 'ja-JP';
    try { return new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' }).format(new Date()); } catch (e) { return jstDay(); }
  }
  function makeImage() {
    var o = cur, W = 1080, F = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 56px "Zen Maru Gothic"'), document.fonts.load('700 30px "Zen Maru Gothic"')]).catch(function () {}) : Promise.resolve();
    return fonts.then(function () { return loadImg('assets/' + (I18N.lang === 'ja' ? 'logo' : 'logo-en') + '.svg'); }).then(function (logo) {
      var c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = '900 54px ' + F;
      var lines = wrapName(x, o.name, W - 220).slice(0, 3), ps = 760, px = (W - ps) / 2, py = 262;
      var nameY = py + ps + 92, LH = 66, metaY = nameY + (lines.length - 1) * LH + 50, by = metaY + (o.meta ? 96 : 50), H = Math.max(1350, by + 104);
      c.width = W; c.height = H; x = c.getContext('2d');
      x.fillStyle = '#F7F2EA'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#FFFFFF'; rr(x, 50, 50, W - 100, H - 100, 44); x.fill(); x.strokeStyle = '#EAD9C8'; x.lineWidth = 4; x.stroke();
      var ttl = T('bk.imgTitle');
      x.textAlign = 'center'; x.fillStyle = '#9C4A2A'; x.font = '900 56px ' + F; x.fillText(ttl, W / 2, 168);
      var dx = W / 2 - x.measureText(ttl).width / 2 - 44;
      x.fillStyle = 'rgba(212,106,60,.55)'; x.beginPath(); x.arc(dx, 138, 12, 0, 7); x.fill();
      x.fillStyle = 'rgba(94,154,78,.5)'; x.beginPath(); x.arc(dx + 22, 126, 12, 0, 7); x.fill();
      x.fillStyle = '#7A6A60'; x.font = '700 28px ' + F; x.fillText(dateText(), W / 2, 218);
      x.save(); x.shadowColor = 'rgba(242,184,75,.55)'; x.shadowBlur = 40; x.fillStyle = '#F2D28A'; rr(x, px - 10, py - 10, ps + 20, ps + 20, 40); x.fill(); x.restore();
      x.save(); rr(x, px, py, ps, ps, 32); x.clip();
      if (img) x.drawImage(img, px, py, ps, ps); else { x.fillStyle = '#EFE3D0'; x.fillRect(px, py, ps, ps); }
      x.translate(px, py); x.scale(ps / N, ps / N); x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = .02; x.lineJoin = 'round';   // ブロックだった跡を、うっすら
      if (window.Path2D) P.forEach(function (p) { x.stroke(new Path2D(p.d)); });
      x.restore();
      x.fillStyle = '#3A2A24'; x.font = '900 54px ' + F;
      lines.forEach(function (l, i) { x.fillText(l, W / 2, nameY + i * LH); });
      if (o.meta) { x.fillStyle = '#7A6A60'; x.font = '700 30px ' + F; x.fillText(o.meta, W / 2, metaY); }
      var u = 'gururi.torimich.com'; x.font = '700 28px ' + F; var tw = x.measureText(u).width;
      var lh = 50, lw = logo && logo.width && logo.height ? lh * logo.width / logo.height : 0, gap = lw ? 18 : 0, x0 = (W - (lw + gap + tw)) / 2;
      if (logo) x.drawImage(logo, x0, by - lh + 10, lw, lh);
      x.textAlign = 'left'; x.fillStyle = '#9C4A2A'; x.fillText(u, x0 + lw + gap, by);
      return c;
    });
  }
  function toFile(c, name) { return new Promise(function (ok) { try { c.toBlob(function (b) { var f = null; try { f = b && new File([b], name, { type: 'image/png' }); } catch (e) {} ok(f); }, 'image/png'); } catch (e) { ok(null); } }); }
  function preview(c, name, o) {
    var u; try { u = c.toDataURL('image/png'); } catch (e) { return; }
    var pv = document.createElement('div'); pv.className = 'omk-pv';
    pv.innerHTML = '<div class="omk-pv-in" role="dialog" aria-modal="true"><img src="' + u + '" alt="' + esc(T('bk.imgTitle') + ' ' + o.name) + '"><p>' + esc(T('omk.pvHelp')) + '</p>' +
      '<a class="omk-btn" href="' + u + '" download="' + esc(name) + '" data-bk-dl>' + esc(T('omk.pvSave')) + '</a><button type="button" class="omk-pv-x">' + esc(T('omk.close')) + '</button></div>';
    document.body.appendChild(pv);
    pv.addEventListener('click', function (e) {
      if (e.target.closest('[data-bk-dl]')) ga('block_save', { shop_name: gaName(o), method: 'download' });
      if (e.target === pv || e.target.closest('.omk-pv-x')) pv.remove();
    });
    var x = pv.querySelector('.omk-pv-x'); if (x) x.focus();
  }
  var SITE = 'https://gururi.torimich.com/';
  function saveImage() {
    var o = cur, name = 'gururi_block_' + jstDay() + '.png';
    makeImage().then(function (c) {
      return toFile(c, name).then(function (file) {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file] }).then(function () { ga('block_save', { shop_name: gaName(o), method: 'share' }); }).catch(function (e) { if (!e || e.name !== 'AbortError') { preview(c, name, o); ga('block_save', { shop_name: gaName(o), method: 'preview' }); } });
        } else { preview(c, name, o); ga('block_save', { shop_name: gaName(o), method: 'preview' }); }
      });
    });
  }
  function shareIt() {
    var o = cur, name = 'gururi_block_' + jstDay() + '.png', text = T('bk.shareText', { name: o.name });
    makeImage().then(function (c) {
      return toFile(c, name).then(function (file) {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], text: text + '\n' + SITE }).then(function () { ga('block_share', { shop_name: gaName(o), method: 'share_image' }); }).catch(function () {});
        }
        if (navigator.share) return navigator.share({ title: T('bk.name'), text: text, url: SITE }).then(function () { ga('block_share', { shop_name: gaName(o), method: 'share_link' }); }).catch(function () {});
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + '\n' + SITE).then(function () { toast(T('omk.copied')); ga('block_share', { shop_name: gaName(o), method: 'copy' }); }, function () { preview(c, name, o); });
        else preview(c, name, o);
      });
    });
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'gr-toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    setTimeout(function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 400); }, 2400);
  }

  // ===== 操作 =====
  inner.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t || skipClick || busy) return;
    var b;
    if ((b = t.closest('[data-bk-level]'))) {
      var lv = b.getAttribute('data-bk-level'); if (lv === level()) return;
      putLS('gururi_block_level', lv); ga('block_level', { level: lv }); begin(); return;
    }
    if ((b = t.closest('.bk-pc'))) { if (peek || over || b.disabled) return; var i = +b.getAttribute('data-p'); var h = $('.bk-hl'); if (h) h.innerHTML = ''; if (sel !== i) snd('pick'); select(sel === i ? -1 : i); idle(); return; }
    if (t.closest('[data-bk-peek]')) { setPeek(!peek); return; }
    if (t.closest('[data-bk-peekimg]')) { if (!over) setPeek(false); return; }
    if (t.closest('[data-bk-hint]')) { hint('button'); idle(); return; }
    if (t.closest('[data-bk-solve]')) { finish(true); return; }
    if ((b = t.closest('.bk-cell'))) { if (over || peek || sel < 0) return; tryPlace(sel, +b.getAttribute('data-r'), +b.getAttribute('data-c')); return; }
    if (!cur) return;
    if (t.closest('[data-bk-next]')) { ga('block_next', { shop_name: gaName(cur) }); start(); window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + window.scrollY - 70), behavior: CALM ? 'auto' : 'smooth' }); return; }
    if (t.closest('[data-bk-save]')) { saveImage(); return; }
    if (t.closest('[data-bk-share]')) { shareIt(); return; }
    if (t.closest('[data-bk-kini]')) { ga('block_kininaru', { shop_name: gaName(cur) }); return; }   // 気になるの切りかえは app.js の仕組みで（カードのハートと連動）
    if (t.closest('[data-bk-spot]')) { api().spotOpen(cur, 'block'); return; }   // まちの写真：このスポットをくわしく（2026-12-29）
    if (t.closest('[data-bk-shops]')) { ga('block_card', { shop_name: gaName(cur) }); return; }
    if (t.closest('[data-bk-go]')) { ga('block_card', { shop_name: gaName(cur) }); if (api().cardOpen) api().cardOpen(cur.i, 'game', cur.photo); else api().go(cur.i); }   // 2026-12-30・G：お店のカードは、その場に窓で
  });
  inner.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sel >= 0) { select(-1); var b = pcEl(0); if (b) b.focus(); }
  });
  document.addEventListener('gururi:lang', function () {   // 言語を切りかえたとき：盤はそのまま、ことばだけ描き直す
    if (!cur || !url) return;
    var redraw = function () { var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('bk.name')); if (over) { if (inner.querySelector('.pz-res')) showResult(); } else showPlay(); };
    if (cur.machi && api() && api().machi) { api().machi().then(function (l) { machiList = l; var m = l.filter(function (x) { return x.photo === cur.photo; })[0]; if (m) { cur.name = m.name; cur.orig = m.orig; cur.meta = m.meta; cur.spot = m.spot; } redraw(); }); return; }
    var a = pool().filter(function (x) { return x.photo === cur.photo; })[0]; if (a) { cur.name = a.name; cur.meta = a.meta; }
    redraw();
  });
  var rz = 0;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (!over && cur && url && !busy && !drag) fillTray(); }, 150); });
  document.addEventListener('gururi:shops', open);   // お店を読み込んだら開く（GURURI_SHOPS は読み込みが終わってからできる）
  if (api()) open();
})();
