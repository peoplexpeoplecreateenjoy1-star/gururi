/* ゲームの共通の道具（2026-12-30・G：まちあかり・ぽこぽこ写真・くるくる写真で使う）
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_まちあかり_ぽこぽこ写真_くるくる写真_v1.md
   - 写真の選び方（くもりまどと同じ：お店1軒ずつ＋まちの写真を machiWeight の重みで。前と同じお店・写真はなるべく続けない）
   - なぞる（指で続けて押す）・ボタンのタップ（iPhone で、なぞったあとの1回目のタップが取りこぼされないように）
   - GA4・音・ふるえ（ふるえは「音あり」のときだけ） */
window.GURURI_GK = (function () {
  'use strict';
  var I18N = window.GURURI_I18N;
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function T(k, v) { return I18N ? I18N.t(k, v) : k; }
  function api() { return window.GURURI_SHOPS || null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function later(f, t) { return setTimeout(f, CALM ? Math.min(t, 60) : t); }
  function gaName(o) { return o && o.machi ? 'まちの写真' : (o ? o.orig : ''); }
  function ga(name, p, o) {
    p = p || {};
    if (o && o.machi && o.spot && o.spot.name) p.spot_name = o.spot.name.ja;
    try { if (typeof gtag === 'function') gtag('event', name, p); } catch (e) {}
  }
  function snd(k, n) { var S = window.GURURI_SND; if (!S) return; if (k === 'btns') S.btns(); else S.play(k, n); }
  function buzz(n) { var S = window.GURURI_SND; if (!S || !S.on) return; try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} }   // 使える端末だけ（iPhone では動かない）
  function nfd(src) { try { var d = decodeURIComponent(src), x = d.normalize('NFD'); return x === d ? null : x.split('/').map(encodeURIComponent).join('/'); } catch (e) { return null; } }
  // 写真を読む（ファイル名の濁点などの書き方の違いも1回だけ試す）
  function loadImg(src, ok, ng) {
    var im = new Image(), tried = false;
    im.onload = function () { ok(im); };
    im.onerror = function () { var alt = !tried && nfd(src); tried = true; if (alt) { im.src = alt; return; } if (ng) ng(); };
    im.src = src;
  }

  // ===== 写真の選び方（くもりまど・ブロックパズルと同じ） =====
  function picker(game) {
    var last = '', lastShop = '', machiTried = false, machiList = [];
    function machiW() { var a = api(); return a && a.machiWeight ? a.machiWeight() : 1; }
    function pool() {
      var a = api(), out = [];
      if (a && a.puzzle) a.puzzle(game).forEach(function (o) { o.photos.forEach(function (p) { out.push({ i: o.i, orig: o.orig, name: o.name, meta: o.meta, photo: p }); }); });
      return out;
    }
    function shopCount(l) { var s = {}, n = 0; l.forEach(function (o) { if (!s[o.orig]) { s[o.orig] = 1; n++; } }); return n; }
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
    // まちの写真が要るときは、先に一覧を読んでから cb
    function ready(cb) {
      var a = api();
      if (!machiTried && a && a.machi && (machiW() > 0 || shopCount(pool()) === 0)) { machiTried = true; a.machi().then(function (l) { machiList = l || []; cb(); }); return; }
      cb();
    }
    // 言葉を切りかえたとき、名前を見ている言葉に
    function rename(o, cb) {
      var a = api();
      if (o.machi && a && a.machi) { a.machi().then(function (l) { var m = (l || []).filter(function (x) { return x.photo === o.photo; })[0]; if (m) { o.name = m.name; o.orig = m.orig; o.meta = m.meta; o.spot = m.spot; } cb(); }); return; }
      var p = pool().filter(function (x) { return x.photo === o.photo; })[0]; if (p) { o.name = p.name; o.meta = p.meta; }
      cb();
    }
    return { pick: pick, ready: ready, pool: pool, rename: rename };
  }

  // ===== お店のカード・スポット（窓で開く） =====
  function openCard(o, gameKey) {
    var a = api(); if (!a || !o) return;
    if (o.machi) { if (o.spot && a.spotOpen) a.spotOpen(o, gameKey); return; }
    if (a.cardOpen) a.cardOpen(o.i, 'game', o.photo); else a.go(o.i);
  }

  // ===== なぞる：押したところと、指が通ったところを細かく（12px おき）知らせる =====
  function trace(el, down, move, up) {
    var on = false, px = 0, py = 0, id = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      on = true; id = e.pointerId; px = e.clientX; py = e.clientY;
      try { el.setPointerCapture(id); } catch (x) {}
      down(px, py, e);
    });
    el.addEventListener('pointermove', function (e) {
      if (!on || e.pointerId !== id) return;
      var d = Math.hypot(e.clientX - px, e.clientY - py), n = Math.ceil(d / 12);
      for (var i = 1; i <= n; i++) move(px + (e.clientX - px) * i / n, py + (e.clientY - py) * i / n);
      px = e.clientX; py = e.clientY;
    });
    function end(e) { if (!on || (e && e.pointerId !== id)) return; on = false; id = null; if (up) up(e); }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', function (e) { if (on) end(e); });
  }

  // ===== ボタンのタップ：指は「置いて離したとき」に動かす（2026-12-30・くもりまどで、なぞったあとの1回目の click を iPhone が出さなかったため）。
  //   sel に合うボタン。キーボード・マウスの click も受ける。1回のタップで2回は動かさない
  function taps(root, sel, act) {
    var down = null, at = 0;
    root.addEventListener('touchstart', function (e) {
      var b = e.target && e.target.closest ? e.target.closest(sel) : null, t = e.touches[0];
      down = b && e.touches.length === 1 && root.contains(b) ? { b: b, x: t.clientX, y: t.clientY } : null;
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
      var d = down; down = null; if (!d) return;
      var t = e.changedTouches[0], el = document.elementFromPoint(t.clientX, t.clientY), b = el && el.closest ? el.closest(sel) : null;
      if (b !== d.b || Math.abs(t.clientX - d.x) > 12 || Math.abs(t.clientY - d.y) > 12) return;
      e.preventDefault(); at = Date.now(); act(b);
    }, { passive: false });
    root.addEventListener('touchcancel', function () { down = null; });
    root.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest(sel) : null; if (!b || !root.contains(b)) return;
      if (Date.now() - at < 800) return;
      act(b);
    });
  }

  // ===== 上の段（題と音のボタン） =====
  function top(key, gameJa, extra) {
    return '<div class="km-top"><h2 class="km-ttl">' + esc(T(key)) + '</h2>' + (extra || '') +
      '<button type="button" class="gm-snd gm-snd-w" data-snd="wide" data-game="' + esc(gameJa) + '"></button></div>';
  }
  // 名前と、つぎへ・お店のカード（まちの写真はスポット）
  function capHtml(o, nextKey) {
    var nm = esc(o.name) + (o.meta ? '<small>' + esc(o.meta) + '</small>' : '') + (!o.machi && o.name !== o.orig ? '<span class="km-orig" lang="ja">' + esc(o.orig) + '</span>' : '');
    var card = o.machi ? (o.spot ? '<button type="button" class="km-card" data-gk="card">' + esc(T('spot.more')) + '</button>' : '') :
      '<button type="button" class="km-card" data-gk="card">' + esc(T('omk.card')) + '</button>';
    return '<p class="km-nm is-on">' + nm + '</p><div class="km-acts"><button type="button" class="km-next" data-gk="next">' + esc(T(nextKey)) + '</button>' + card + '</div>';
  }

  return { T: T, api: api, esc: esc, rnd: rnd, shuf: shuf, later: later, CALM: CALM, gaName: gaName, ga: ga, snd: snd, buzz: buzz, loadImg: loadImg,
    picker: picker, openCard: openCard, trace: trace, taps: taps, top: top, capHtml: capHtml };
})();
