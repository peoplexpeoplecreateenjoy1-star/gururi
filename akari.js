/* まちあかり（2026-12-30・G決定）
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_まちあかり_ぽこぽこ写真_くるくる写真_v1.md／動く見本：アーティファクト「気持ちいいゲームの試作」（見た目・動き・大きさ・音はこれが正）
   - 夕暮れの町に、建物が1棟。窓を押す・なぞると灯りがつく。つくほど空が夜に変わる。
   - 建物の出る順：puzzle('まちあかり') のお店1軒ずつ＋まちのスポット1か所ずつ（machi.json を日本語の名前でまとめる）。
     どれも同じ重みで混ぜ、ひとまわりするまで同じ場所は出さない（ここだけは machiWeight を使わない）。
   - 窓：大きい窓4つ＋小さい窓4つ。写真は大きい窓だけに、その場所の写真から最大4枚（毎回選びなおす）。ほかは窓の絵（kage.js）。
     窓の絵はひとまわりするまで同じ絵を出さない。まれに出る絵（RARE）は、およそ6棟に1回、長くても12棟めまでに1つ。出たら、ひとことと鈴の音。
   - お店の建物は日よけ付き。屋根は3種類。名前は下の看板に（2行まで）。
   - 全部つくと：看板と電球が灯り、星が出て、写真の窓が2回ふくらむ。灯りのついた写真の窓を押すと大きく見る画面（前後・名前・お店のカード／スポット・とじる）。
   - つけた灯りは、遠くの丘に小さな灯りとして残る（端末に gururi_akari：0〜110の数字だけ。数は出さない）。
   2026-12-30 夜・G決定（依頼書 claude/ぐるりサイト開発依頼_まちあかりを1階ずつ近くで_v1.md／見本「まちあかり 窓を大きくする見本」の「1階ずつ、近くで」が正）：
   - 1棟は3階建て、1つの階に大きい窓が2つ（全部で6つ）。小さい窓はなし。1つの階の高さは場面の高さの64%。
   - 写真はその場所から最大4枚、残りは窓の絵（絵が必ず2つ以上）。写真と絵の場所は毎回混ぜる。写真に黄色みはかぶせない。
   - はじめは1階に近づいて見る。1つの階がつくと0.85秒おいて（まれな絵が出た階は1.7秒）、上の階へ0.85秒でのぼる。
     3階までつくと、カメラが引いて建物の全体。のぼっているあいだは窓は反応しない（なぞったままでも次の階はつかない）。大きく見ているあいだは、のぼるのを待つ。
   - キーボード：いま見えている階の窓だけにフォーカスが行く。階が変わったら次の階の窓へ。
   - GA4：akari_open・akari_clear・akari_zoom・akari_next・akari_card（open 以外は shop_name。まちの写真は「まちの写真」＋spot_name） */
(function () {
  'use strict';
  var G = window.GURURI_GK, host = document.getElementById('game');
  if (!G || !host || !window.KAGE || !window.kage) return;
  var T = G.T, esc = G.esc, KAGE = window.KAGE, RARE = window.RARE || [], kage = window.kage;
  var LOOK = [['#D9A07C', '#8E4B35'], ['#C9BFA0', '#5F7452'], ['#A9BCC2', '#4F6573'], ['#DDB9A9', '#6E7F8E'], ['#D8C08C', '#80603A'], ['#C9B4BE', '#94566A']];
  var LP = '<span class="ak-lp" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#7A4326" stroke-width="2.6" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M10 7.5v5M7.5 10h5"/></svg></span>';
  var box = document.createElement('div'); box.className = 'omk pz ak omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('ak.name')) + '"><div class="omk-in"></div></div>';
  var inner = box.querySelector('.omk-in');
  var town = null, st = null, capEl = null, zb = null;
  var fl = 0, moving = false, blockDrag = false, pendingUp = null, run = 0;
  var places = [], line = [], prev = '', kbag = [], rbag = [], since = 0, cur = null, lit = 0, tot = 0, seen = false, allLit = false, rareMsg = '';
  var far = 0; try { far = Math.min(110, +localStorage.getItem('gururi_akari') || 0); } catch (e) {}

  function h(s) { var n = 0; s = String(s); for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }
  // ===== 場所の一覧：お店1軒ずつ＋まちのスポット1か所ずつ（同じ重み） =====
  function loadPlaces(cb) {
    var a = G.api(), out = [];
    if (a && a.puzzle) a.puzzle('まちあかり').forEach(function (o) { out.push({ key: 's:' + o.orig, i: o.i, orig: o.orig, name: o.name, meta: o.meta, photos: o.photos.slice(0, 5), shop: true }); });
    var done = function (ml) {
      var by = {};
      (ml || []).forEach(function (m) {
        var ja = (m.spot && m.spot.name && m.spot.name.ja) || m.name;
        if (!by[ja]) { by[ja] = { key: 'm:' + ja, i: -1, machi: true, orig: m.orig, name: m.name, meta: m.meta, spot: m.spot, photos: [] }; out.push(by[ja]); }
        by[ja].photos.push(m.photo);
      });
      places = out; cb();
    };
    if (a && a.machi) a.machi().then(done, function () { done([]); }); else done([]);
  }
  function place() {
    if (!line.length) { line = G.shuf(places); if (line.length > 1 && line[0].key === prev) line.push(line.shift()); }
    var p = line.shift(); prev = p.key; return p;
  }
  function pic() { if (!kbag.length) kbag = G.shuf(KAGE); return kbag.pop(); }

  // ===== 町（はじめに1回） =====
  function shell() {
    inner.innerHTML = G.top('ak.name', 'まちあかり') +
      '<div class="ak-town"><div class="ak-night"></div><div class="ak-stars"></div><div class="ak-moon"></div>' +
      '<div class="ak-hill"><svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C60 4 110 6 170 16S290 6 330 8S385 16 400 22V200H0z" fill="#5C5680"/><path d="M0 40Q90 22 190 34T400 30V200H0z" fill="#4A4570"/></svg><div class="ak-far"></div></div>' +
      '<div class="ak-road"></div><svg class="ak-gar" viewBox="0 0 390 52" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q98 50 195 14T390 6"/></svg><div class="ak-st"></div></div>' +
      '<div class="km-cap ak-cap" aria-live="polite"></div>';
    G.snd('btns');
    town = inner.querySelector('.ak-town'); st = inner.querySelector('.ak-st'); capEl = inner.querySelector('.ak-cap');
    var stars = ''; for (var i = 0; i < 26; i++) stars += '<i style="left:' + (Math.random() * 98).toFixed(1) + '%;top:' + (Math.random() * 96).toFixed(1) + '%;width:' + (1.5 + Math.random() * 2).toFixed(1) + 'px;animation-delay:-' + (Math.random() * 3).toFixed(1) + 's"></i>';
    inner.querySelector('.ak-stars').innerHTML = stars;
    var g = inner.querySelector('.ak-gar');
    for (var k = 1; k < 12; k++) {
      var t = k / 12, a = t < 0.5, u = (a ? t : t - 0.5) * 2, x = a ? 195 * u : 195 + 195 * u;
      var y = a ? Math.pow(1 - u, 2) * 6 + 2 * u * (1 - u) * 50 + u * u * 14 : Math.pow(1 - u, 2) * 14 + 2 * u * (1 - u) * -22 + u * u * 6;
      g.insertAdjacentHTML('beforeend', '<circle cx="' + x.toFixed(1) + '" cy="' + (Math.max(6, y) + 4).toFixed(1) + '" r="4.5" style="transition-delay:' + (k * 0.09).toFixed(2) + 's"/>');
    }
    for (var j = 0; j < far; j++) dot(j, false);
    var rt = null;   // 画面の向き・大きさが変わったら、階の高さとカメラを合わせなおす
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var t = st && st.querySelector('.ak-tw'); if (!t) return; t.style.setProperty('--f', F() + 'px'); cam(allLit || (lit === tot && tot) ? 'all' : fl); }, 120); });
    G.trace(st, function (x, y) { moved = false; blockDrag = false; var w = winAt(x, y); was = w && !light(w) ? w : null; },
      function (x, y) { var w = winAt(x, y); if (w !== was) moved = true; if (!blockDrag) light(w); },
      function () { if (was && !moved) { var w = was; setTimeout(function () { zoom(w); }, 30); } was = null; });
    st.addEventListener('click', function (e) { if (e.detail) return; var w = e.target.closest && e.target.closest('.ak-wd'); if (w && !light(w)) zoom(w); });   // キーボード
  }
  function dot(i, anim) {
    var x = (i * 0.61803 % 1) * 96 + 2, y = 7 + ((i * 0.7549) % 1) * 17, f = inner.querySelector('.ak-far');
    if (f) f.insertAdjacentHTML('beforeend', '<i' + (anim ? ' class="ak-in"' : '') + ' style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%"></i>');
  }
  function say(html) { if (capEl) capEl.innerHTML = '<p class="km-lead ak-lead">' + html + '</p>'; }

  // ===== 建物1棟（3階建て・1つの階に大きい窓2つ） =====
  function F() { return Math.round(town.clientHeight * 0.64); }   // 1つの階の高さ：場面の高さの64%
  function cam(k) {   // 0・1・2：その階に近づく。'all'：引いて全体
    var t = st && st.querySelector('.ak-tw'); if (!t) return;
    var H = town.clientHeight, f = F();
    if (k === 'all') { var sc = (H - 46) / t.offsetHeight; t.style.transform = 'translateY(-8px) scale(' + sc.toFixed(4) + ')'; }
    else t.style.transform = 'translateY(' + (k ? Math.round(72 + k * f - (H - f) * 0.42) : 0) + 'px)';
  }
  function tabs() {   // いま見えている階の窓だけ、フォーカスが行くように
    st.querySelectorAll('.ak-fl').forEach(function (d) {
      var on = allLit || lit === tot || +d.getAttribute('data-f') === fl;
      d.querySelectorAll('.ak-wd').forEach(function (w) { if (on) w.removeAttribute('tabindex'); else w.setAttribute('tabindex', '-1'); });
    });
  }
  function street() {
    cur = place(); allLit = false; rareMsg = ''; run++; fl = 0; moving = false; blockDrag = true; pendingUp = null;
    var hv = h(cur.key), lk = LOOK[hv % 6], ph = G.shuf(cur.photos).slice(0, 4);
    var cells = G.shuf(ph.concat(new Array(6 - ph.length).fill(0))).map(function (c) { return c || pic(); });
    if (Math.random() < 1 / 6 || ++since >= 12) {   // まれに出る絵：およそ6棟に1回。長く出ないときは12棟めまでに1つ
      since = 0;
      if (!rbag.length) rbag = G.shuf(RARE.map(function (r, k) { return k; }));
      var spots = cells.map(function (c, k) { return k; }).filter(function (k) { return typeof cells[k] !== 'string'; });
      if (spots.length) { var at = G.rnd(spots), ri = rbag.pop(); cells[at] = { rare: 1, ri: ri, s: RARE[ri].s, n: RARE[ri].n }; }
    }
    town.classList.remove('on'); town.style.setProperty('--p', 0); lit = 0; tot = 6;
    var roof = ['', 'gable', 'flat'][hv % 3];
    var win = function (c) {
      var f = typeof c === 'string';
      return '<button type="button" class="ak-wd' + (c.rare ? ' rare' : '') + '" aria-label="' + esc(T('ak.win')) + '"' + (f ? ' data-src="' + esc(c) + '"' : '') + (c.rare ? ' data-ri="' + c.ri + '"' : '') + '>' +
        '<span class="ak-c"' + (f ? ' style="background-image:url(&quot;' + esc(String(c).replace(/"/g, '%22')) + '&quot;)"' : '') + '>' + (f ? LP : kage(c)) + '</span></button>';
    };
    st.innerHTML = '<div class="ak-tw" style="--f:' + F() + 'px"><div class="ak-hs ' + roof + (cur.shop ? ' shop' : '') + '" style="--w:' + lk[0] + ';--r:' + lk[1] + '"><i class="ak-ch"></i><div class="ak-rf"></div><div class="ak-wl">' +
      [2, 1, 0].map(function (k) { return '<div class="ak-fl" data-f="' + k + '">' + win(cells[k * 2]) + win(cells[k * 2 + 1]) + '</div>'; }).join('') +
      '</div><div class="ak-sg"><b></b></div></div></div>';
    signText(cur.name);
    st.className = 'ak-st come';
    cam(0); tabs();
    say(T('ak.lead'));
  }
  function climb(r0, focusIt) {   // 上の階へ。大きく見ているあいだは待つ
    if (run !== r0) return;
    if (zb && !zb.hidden) { pendingUp = function () { climb(r0, focusIt); }; return; }
    fl++; blockDrag = true; cam(fl); tabs();
    G.later(function () {
      if (run !== r0) return; moving = false;
      if (focusIt) { var w = st.querySelector('.ak-fl[data-f="' + fl + '"] .ak-wd'); if (w) try { w.focus({ preventScroll: true }); } catch (e) {} }
    }, 700);
  }
  function finish(r0) {
    if (run !== r0) return;
    if (zb && !zb.hidden) { pendingUp = function () { finish(r0); }; return; }
    cam('all'); allLit = true; tabs();
    st.querySelector('.ak-hs').classList.add('full'); G.later(function () { G.snd('lid'); }, 200);
    town.classList.add('on'); G.later(function () { if (run === r0) G.snd('done'); }, 500);
    G.later(function () {
      if (run !== r0) return; moving = false; finCap();
      var nb = capEl.querySelector('.km-next'), r = nb && nb.getBoundingClientRect();   // 「つぎの建物へ」が画面の下に隠れていたら、そっと見えるところまで
      if (r && r.bottom > window.innerHeight - 8) window.scrollBy({ top: r.bottom - window.innerHeight + 20, behavior: G.CALM ? 'auto' : 'smooth' });
    }, 900);
  }
  // 看板：2行まで。入りきらない長い名前は、字を少し小さくする（幅320でもはみ出さないように）
  function signText(t) {
    var b = st.querySelector('.ak-sg b'); if (!b) return;
    b.textContent = t; b.classList.remove('sm', 'xs');
    if (b.scrollHeight > b.clientHeight + 2) { b.classList.add('sm'); if (b.scrollHeight > b.clientHeight + 2) { b.classList.remove('sm'); b.classList.add('xs'); } }
  }
  function winAt(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.ak-wd') : null; }
  var was = null, moved = false;
  function light(w) {
    if (!w || w.classList.contains('lit') || !st.contains(w)) return false;
    if (moving) return true;   // のぼっているあいだは反応しない
    var flEl = w.closest('.ak-fl');
    if (flEl && +flEl.getAttribute('data-f') !== fl) return true;   // 見えている階だけ
    var r0 = run, kb = document.activeElement === w;
    w.classList.add('lit');
    w.setAttribute('aria-label', w.getAttribute('data-src') ? T('ak.photoWin', { name: cur.name }) : T('ak.litWin'));
    G.snd('light', lit); G.buzz(8); lit++; town.style.setProperty('--p', lit / tot);
    if (far < 110) { dot(far++, true); try { localStorage.setItem('gururi_akari', String(far)); } catch (e) {} }
    var rare = w.classList.contains('rare');
    if (rare) { rareMsg = T('ak.r' + w.getAttribute('data-ri')); G.later(function () { G.snd('rare'); }, 120); say(esc(rareMsg)); }
    var wait = rare || (flEl && flEl.querySelector('.rare.lit')) ? 1700 : 850;
    if (lit === tot) {
      G.ga('akari_clear', { shop_name: G.gaName(cur) }, cur);
      moving = true; G.later(function () { finish(r0); }, wait);
    } else if (flEl && !flEl.querySelector('.ak-wd:not(.lit)')) {
      moving = true; G.later(function () { climb(r0, kb); }, wait);
    }
    return true;
  }
  function finCap() {
    var hasPh = !!st.querySelector('.ak-wd[data-src]');
    capEl.innerHTML = '<p class="km-nm is-on">' + esc(hasPh && !seen ? T('ak.zoomHint') : T('ak.allLit')) + '</p><div class="km-acts"><button type="button" class="km-next" data-gk="next">' + esc(T('ak.next')) + '</button></div>';
  }

  // ===== 大きく見る =====
  var zl = [], zi = 0, zBack = null;
  function zdraw() {
    var w = zl[zi], m = zl.length > 1, src = w.getAttribute('data-src');
    var card = cur.machi ? (cur.spot ? '<button type="button" class="km-card ak-zcard" data-gk="card">' + esc(T('spot.more')) + '</button>' : '') : '<button type="button" class="km-card ak-zcard" data-gk="card">' + esc(T('omk.card')) + '</button>';
    zb.innerHTML = '<div class="ak-zin"><img src="' + esc(src) + '" alt="' + esc(T('photo.alt', { name: cur.name })) + '">' +
      '<div class="ak-nv">' + (m ? '<button type="button" data-gk="zp" aria-label="' + esc(T('photo.prev')) + '">‹</button>' : '') + '<b></b>' + (m ? '<button type="button" data-gk="zn" aria-label="' + esc(T('photo.next')) + '">›</button>' : '') + '</div>' +
      card + '<button type="button" class="ak-zx" data-gk="zx">' + esc(T('cw.close')) + '</button></div>';
    zb.querySelector('.ak-nv b').textContent = cur.name;
  }
  function zoom(w) {
    if (!w || !w.getAttribute('data-src') || !w.classList.contains('lit')) return;
    if (!seen) { seen = true; if (allLit) finCap(); }
    zl = Array.prototype.slice.call(st.querySelectorAll('.ak-wd.lit[data-src]')); zi = Math.max(0, zl.indexOf(w));
    if (!zb) {
      zb = document.createElement('div'); zb.className = 'ak-zoom'; zb.setAttribute('role', 'dialog'); zb.setAttribute('aria-modal', 'true'); zb.hidden = true;
      document.body.appendChild(zb);
      zb.addEventListener('click', function (e) { if (e.target === zb) zclose(); });
      G.taps(zb, '[data-gk]', zact);
    }
    zBack = w; zdraw(); zb.hidden = false; zb.setAttribute('aria-label', cur.name);
    var x = zb.querySelector('.ak-zx'); if (x) try { x.focus({ preventScroll: true }); } catch (e) {}
    G.ga('akari_zoom', { shop_name: G.gaName(cur) }, cur);
  }
  function zclose() {
    if (!zb || zb.hidden) return; zb.hidden = true; if (zBack && document.contains(zBack)) try { zBack.focus({ preventScroll: true }); } catch (e) {}
    if (pendingUp) { var f = pendingUp; pendingUp = null; G.later(f, 300); }   // 待っていた「のぼる」を続ける
  }
  function zact(b) {
    var k = b.getAttribute('data-gk');
    if (k === 'zp' || k === 'zn') { zi = (zi + (k === 'zn' ? 1 : -1) + zl.length) % zl.length; zdraw(); return; }
    if (k === 'zx') { zclose(); return; }
    if (k === 'card') {
      G.ga('akari_card', { shop_name: G.gaName(cur) }, cur);
      var src = zl[zi] && zl[zi].getAttribute('data-src');
      G.openCard({ i: cur.i, orig: cur.orig, machi: cur.machi, spot: cur.spot, photo: src, name: cur.name }, 'akari');
    }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zb && !zb.hidden && !document.querySelector('.cw-ov,.spot-ov')) zclose(); });

  G.taps(inner, '[data-gk]', function (b) {
    if (b.getAttribute('data-gk') !== 'next') return;
    G.ga('akari_next', { shop_name: G.gaName(cur) }, cur);
    run++; st.className = 'ak-st go'; G.later(street, 700);
  });
  document.addEventListener('gururi:lang', function () {
    var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('ak.name'));
    if (!cur || !st) return;
    var key = cur.key;
    loadPlaces(function () {
      var p = places.filter(function (x) { return x.key === key; })[0]; if (p) { cur.name = p.name; cur.meta = p.meta; cur.spot = p.spot; cur.orig = p.orig; }
      var tt = inner.querySelector('.km-ttl'); if (tt) tt.textContent = T('ak.name');
      signText(cur.name);
      st.querySelectorAll('.ak-wd').forEach(function (w) { w.setAttribute('aria-label', !w.classList.contains('lit') ? T('ak.win') : (w.getAttribute('data-src') ? T('ak.photoWin', { name: cur.name }) : T('ak.litWin'))); });
      if (allLit) finCap(); else if (rareMsg) { var lr = st.querySelector('.rare.lit'); say(esc(lr ? T('ak.r' + lr.getAttribute('data-ri')) : T('ak.lead'))); } else say(T('ak.lead'));
      if (zb && !zb.hidden) zdraw();
      G.snd('btns');
    });
  });
  var opened = false;
  function open() {
    if (opened || !G.api()) return; opened = true; box.hidden = false;
    loadPlaces(function () {
      if (!places.length) { inner.innerHTML = G.top('ak.name', 'まちあかり') + '<p class="pz-lead">' + esc(T('pz.none')) + '</p>'; G.snd('btns'); return; }
      shell(); street();
    });
    G.ga('akari_open', {});
  }
  document.addEventListener('gururi:shops', open);
  if (G.api()) open();
})();
