/* くるくる写真（2026-12-30・G決定）
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_まちあかり_ぽこぽこ写真_くるくる写真_v1.md／動く見本：アーティファクト「気持ちいいゲームの試作」（見た目・動き・音はこれが正）
   - 写真の真ん中の正方形を3×3に分け、9枚ともばらばらの向きに。押すたびに90度回り、合うとその場で止まる（それ以上は回らない＝行きすぎがない）。
   - 全部合うと、すき間が閉じて1枚の写真に。名前、「つぎの写真へ」と「お店のカードを見る」（まちの写真は「このスポットをくわしく」）。
   - 四角の9枚だけ（見本のまるい輪は入れない）。写真の選び方：くもりまどと同じ（puzzle('くるくる写真')＋まちの写真）。
   - 音：回る＝turn／合う＝kachi（少しずつ高く）／できた＝鈴が4つ（done）。ふるえは「音あり」のときだけ。
   - GA4：kuru_open・kuru_clear・kuru_next・kuru_card（open 以外は shop_name。まちの写真は「まちの写真」＋spot_name） */
(function () {
  'use strict';
  var G = window.GURURI_GK, host = document.getElementById('game');
  if (!G || !host) return;
  var T = G.T, esc = G.esc, P = G.picker('くるくる写真'), N = 3;
  var box = document.createElement('div'); box.className = 'omk pz kr omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('kr.name')) + '"><div class="omk-in"></div></div>';
  var inner = box.querySelector('.omk-in');
  var cur = null, sq = null, fits = 0, finished = false;

  function shell(body) { inner.innerHTML = G.top('kr.name', 'くるくる写真') + body; G.snd('btns'); }
  function cap(html) { var c = inner.querySelector('.km-cap'); if (c) c.innerHTML = html; }

  function start() {
    P.ready(function () {
      cur = P.pick();
      if (!cur) { shell('<p class="pz-lead">' + esc(T('pz.none')) + '</p>'); return; }
      shell('<p class="pz-lead">' + esc(T('pz.loading')) + '</p>');
      G.loadImg(cur.photo, function (im) { cur.src = im.src; cur.ar = im.naturalHeight / im.naturalWidth; build(); },
        function () { shell('<p class="pz-lead">' + esc(T('pz.loadErr')) + '</p><div class="km-cap"><div class="km-acts"><button type="button" class="km-next" data-gk="next">' + esc(T('kr.next')) + '</button></div></div>'); });
    });
  }
  function build() {
    fits = 0; finished = false;
    var url = 'url("' + String(cur.src).replace(/"/g, '%22') + '")';
    // 写真の真ん中の正方形を使う（横長の写真は横を、縦長の写真は縦を切る）
    var ar = cur.ar || 1.25, sizeX = ar >= 1 ? N * 100 : N * 100 / ar, sizeY = ar >= 1 ? N * 100 * ar : N * 100;
    var tiles = '';
    for (var i = 0; i < N * N; i++) {
      var c = i % N, r = Math.floor(i / N), t = -(1 + Math.floor(Math.random() * 3));
      // 1枚の大きさを 100% として、正方形の切り取り位置を % で
      var offX = (sizeX - N * 100) / 2, offY = (sizeY - N * 100) / 2;
      var posX = sizeX === 100 ? 0 : (offX + c * 100) / (sizeX - 100) * 100, posY = sizeY === 100 ? 0 : (offY + r * 100) / (sizeY - 100) * 100;
      tiles += '<button type="button" class="kr-tl" data-t="' + t + '" aria-label="' + esc(T('kr.tile', { r: r + 1, c: c + 1 })) + '" style="--t:' + t + ';background-size:' + sizeX.toFixed(2) + '% ' + sizeY.toFixed(2) + '%;background-position:' + posX.toFixed(3) + '% ' + posY.toFixed(3) + '%"></button>';
    }
    var bgX = ar >= 1 ? 100 : 100 / ar, bgY = ar >= 1 ? 100 * ar : 100;
    shell('<p class="km-lead kr-lead">' + T('kr.lead') + '</p>' +
      '<div class="kr-sq" style="--im:' + esc(url) + ';--bgs:' + bgX.toFixed(2) + '% ' + bgY.toFixed(2) + '%"><div class="kr-gr" style="--n:' + N + '">' + tiles + '</div></div>' +
      '<div class="km-cap" aria-live="polite"></div>');
    sq = inner.querySelector('.kr-sq');
    inner.querySelectorAll('.kr-tl').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { if (e.button) return; turn(b); });
      b.addEventListener('click', function (e) { if (e.detail) return; turn(b); });   // キーボード（Enter・スペース）
    });
  }
  function turn(b) {
    var t = +b.getAttribute('data-t'); if (t === 0 || finished) return;
    t++; b.setAttribute('data-t', t); b.style.setProperty('--t', t); G.buzz(8);
    if (t) { G.snd('turn'); return; }
    b.classList.add('fit'); b.setAttribute('aria-disabled', 'true'); G.snd('kachi', fits); fits++;
    if (fits === N * N) {
      finished = true;
      G.ga('kuru_clear', { shop_name: G.gaName(cur) }, cur);
      G.later(function () { sq.classList.add('ok'); G.snd('done'); var ld = inner.querySelector('.kr-lead'); if (ld) ld.style.visibility = 'hidden'; cap(G.capHtml(cur, 'kr.next')); }, 450);
    }
  }
  G.taps(inner, '[data-gk]', function (b) {
    var k = b.getAttribute('data-gk');
    if (k === 'next') { G.ga('kuru_next', { shop_name: G.gaName(cur) }, cur); start(); return; }
    if (k === 'card' && cur) { G.ga('kuru_card', { shop_name: G.gaName(cur) }, cur); G.openCard(cur, 'kuru'); }
  });
  document.addEventListener('gururi:lang', function () {
    var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('kr.name'));
    if (!cur) return;
    P.rename(cur, function () {
      var tt = inner.querySelector('.km-ttl'); if (tt) tt.textContent = T('kr.name');
      var ld = inner.querySelector('.kr-lead'); if (ld) ld.innerHTML = T('kr.lead');
      inner.querySelectorAll('.kr-tl').forEach(function (b, i) { b.setAttribute('aria-label', T('kr.tile', { r: Math.floor(i / N) + 1, c: i % N + 1 })); });
      if (finished && sq && sq.classList.contains('ok')) cap(G.capHtml(cur, 'kr.next'));
      G.snd('btns');
    });
  });
  var opened = false;
  function open() { if (opened || !G.api()) return; opened = true; box.hidden = false; start(); G.ga('kuru_open', {}); }
  document.addEventListener('gururi:shops', open);
  if (G.api()) open();
})();
