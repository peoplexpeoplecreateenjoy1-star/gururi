/* ぽこぽこ写真（2026-12-30・G決定）
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_まちあかり_ぽこぽこ写真_くるくる写真_v1.md／動く見本：アーティファクト「気持ちいいゲームの試作」（見た目・動き・音はこれが正）
   - 名前：ぽこぽこ写真（「プチプチ」は他社の登録商標なので、名前・説明に「ぷちぷち／プチプチ」「Bubble Wrap」は使わない）。
   - 写真の上の気泡シート。押すか、なぞると、つぶれる。つぶれた所は写真が少し見える。最後の5粒は、そっと動いて知らせる。
     全部つぶすと、シートがふわっと外れて写真と名前。「もう1枚」と「お店のカードを見る」（まちの写真は「このスポットをくわしく」）。
   - 写真の選び方：くもりまどと同じ（puzzle('ぽこぽこ写真')＋まちの写真）。時間・点数・数は出さない。
   - 音：つぶす＝pop／シートが外れる＝fuwa／出る＝鈴が2つ（lid）。ふるえは「音あり」のときだけ。
   - GA4：poko_open・poko_clear・poko_next・poko_card（open 以外は shop_name。まちの写真は「まちの写真」＋spot_name） */
(function () {
  'use strict';
  var G = window.GURURI_GK, host = document.getElementById('game');
  if (!G || !host) return;
  var T = G.T, esc = G.esc, P = G.picker('ぽこぽこ写真');
  var box = document.createElement('div'); box.className = 'omk pz pk omk-inline'; box.hidden = true;
  host.innerHTML = ''; host.appendChild(box);
  box.innerHTML = '<div class="omk-box" role="region" aria-label="' + esc(T('pk.name')) + '"><div class="omk-in"></div></div>';
  var inner = box.querySelector('.omk-in');
  var cur = null, fr = null, bs = [], left = 0, finished = false;

  function shell(body) { inner.innerHTML = G.top('pk.name', 'ぽこぽこ写真') + body; G.snd('btns'); }
  function cap(html) { var c = inner.querySelector('.km-cap'); if (c) c.innerHTML = html; }
  function lead() { return '<p class="km-lead pk-lead">' + T('pk.lead') + '</p>'; }

  function start() {
    P.ready(function () {
      cur = P.pick();
      if (!cur) { shell('<p class="pz-lead">' + esc(T('pz.none')) + '</p>'); return; }
      shell('<p class="pz-lead">' + esc(T('pz.loading')) + '</p>');
      G.loadImg(cur.photo, function (im) { cur.src = im.src; build(); },
        function () { shell('<p class="pz-lead">' + esc(T('pz.loadErr')) + '</p><div class="km-cap"><div class="km-acts"><button type="button" class="km-next" data-gk="next">' + esc(T('pk.more')) + '</button></div></div>'); });
    });
  }
  function build() {
    finished = false;
    var d = 100 / 7, rows = 10, pit = (125 - d) / (rows - 1), w = 14, url = 'url("' + String(cur.src).replace(/"/g, '%22') + '")';
    bs = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < 7 - r % 2; c++) bs.push({ x: d * (c + 0.5 + (r % 2) / 2), y: d / 2 + r * pit });
    left = bs.length;
    var dots = bs.map(function (b) {
      var l = b.x - 7, t = (b.y - 7) / 125 * 100;
      return '<span class="pk-b" style="left:' + l.toFixed(3) + '%;top:' + t.toFixed(3) + '%;--bs:' + (1e4 / w).toFixed(2) + '% ' + (125 / w * 100).toFixed(2) + '%;--bp:' + (l / (100 - w) * 100).toFixed(2) + '% ' + ((b.y - 7) / (125 - w) * 100).toFixed(2) + '%;--a:' + (Math.random() * 360 | 0) + 'deg"></span>';
    }).join('');
    shell(lead() + '<div class="pk-fr" tabindex="0" role="button" aria-label="' + esc(T('pk.sheet')) + '" style="--im:' + esc(url) + '"><img src="' + esc(cur.src) + '" alt=""><div class="pk-sh"><div class="pk-film"></div>' + dots + '</div></div>' +
      '<div class="km-cap" aria-live="polite"></div>');
    fr = inner.querySelector('.pk-fr');
    inner.querySelectorAll('.pk-b').forEach(function (e, i) { bs[i].e = e; });
    G.trace(fr, function (x, y) { hit(x, y, true); }, function (x, y) { hit(x, y, false); });
    fr.addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault(); var b = bs.filter(function (k) { return !k.d; })[0]; pop(b);
    });
  }
  function pop(b) {
    if (!b || b.d) return;
    b.d = 1; b.e.className = 'pk-b x'; G.snd('pop'); G.buzz(12); left--;
    if (left && left <= 5) bs.forEach(function (k) { if (!k.d) k.e.classList.add('w'); });
    if (!left && !finished) {
      finished = true;
      G.ga('poko_clear', { shop_name: G.gaName(cur) }, cur);
      G.later(function () { var s = fr.querySelector('.pk-sh'); if (s) s.classList.add('off'); G.snd('fuwa'); }, 380);
      G.later(function () { fr.classList.add('ok'); fr.removeAttribute('role'); fr.removeAttribute('tabindex'); G.snd('lid'); var ld = inner.querySelector('.pk-lead'); if (ld) ld.style.visibility = 'hidden'; cap(G.capHtml(cur, 'pk.more')); }, 1450);
    }
  }
  function hit(x, y, near) {
    if (!fr) return;
    var r = fr.getBoundingClientRect(), u = (x - r.left) / r.width * 100, v = (y - r.top) / r.height * 125, m = null, q = near ? 9.5 : 7;
    for (var i = 0; i < bs.length; i++) { var b = bs[i]; if (b.d) continue; var dd = Math.hypot(b.x - u, b.y - v); if (dd < q) { q = dd; m = b; } }
    pop(m);
  }
  G.taps(inner, '[data-gk]', function (b) {
    var k = b.getAttribute('data-gk');
    if (k === 'next') { G.ga('poko_next', { shop_name: G.gaName(cur) }, cur); start(); return; }
    if (k === 'card' && cur) { G.ga('poko_card', { shop_name: G.gaName(cur) }, cur); G.openCard(cur, 'poko'); }
  });
  document.addEventListener('gururi:lang', function () {
    var r = box.querySelector('.omk-box'); if (r) r.setAttribute('aria-label', T('pk.name'));
    if (!cur) return;
    P.rename(cur, function () {
      var tt = inner.querySelector('.km-ttl'); if (tt) tt.textContent = T('pk.name');
      var ld = inner.querySelector('.pk-lead'); if (ld) ld.innerHTML = T('pk.lead');
      if (fr && fr.getAttribute('role')) fr.setAttribute('aria-label', T('pk.sheet'));
      if (finished && fr && fr.classList.contains('ok')) cap(G.capHtml(cur, 'pk.more'));
      G.snd('btns');
    });
  });
  var opened = false;
  function open() { if (opened || !G.api()) return; opened = true; box.hidden = false; start(); G.ga('poko_open', {}); }
  document.addEventListener('gururi:shops', open);
  if (G.api()) open();
})();
