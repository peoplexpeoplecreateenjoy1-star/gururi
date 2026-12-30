/* ぐるりのゲームの音（2026-12-29・G決定）。7つのゲーム（くもりまど・ぽこぽこ写真・まちあかり・写真のしまいもの・くるくる写真・ブロックパズル・スライドパズル）で共通。
   依頼書：claude/ぐるりサイト開発依頼_ゲーム_しまいものとくもりまどと音_v1.md／見本：アーティファクト「無心のゲームの試作」の sound.js（音はこれが正）
   - 録音は使わず、その場で作る音（Web Audio。木の箱・小さな鈴のような音）。
   - はじめは「音なし」。選んだほうを端末に覚え（localStorage「gururi_sound」が '1' なら音あり）、4つのゲームで同じに。
   - 音なしのあいだは、音のしくみ（AudioContext）を作らない・動かさない（聴いている音楽のじゃまをしない）。
     音ありのときは navigator.audioSession.type = 'ambient'（使える端末だけ）で、ほかの音楽と重ねて鳴らす。
   - ボタン：data-snd を付けた button（data-snd="mini" はパズル用の小さな形：スピーカーの絵と「音あり／音なし」）。data-game にゲームの名前（GA4 用）。
     押すと切りかわり、GA4 に game_sound（state：on／off・game）。
   - 使い方：GURURI_SND.play('drop', n) など。GURURI_SND.btns() でボタンの見た目をそろえる（ゲームの画面を描き直したあとに呼ぶ）。 */
window.GURURI_SND = (function () {
  'use strict';
  var on = false, ac = null, out = null, buf = null;
  try { on = localStorage.getItem('gururi_sound') === '1'; } catch (e) {}
  function T(k, d) { var I = window.GURURI_I18N; return I && I.t ? I.t(k) : d; }
  function ready() {
    if (!on) return false;
    if (!ac) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}   // iPhone：ほかの音楽と重ねて鳴らす
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ac = new AC(); out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
      buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.4), ac.sampleRate);
      var d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume();
    return true;
  }
  function env(v, t, d, a) { a = a || 0.004; var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(out); return g; }
  function noise(f0, f1, v, d, w) {
    var t = ac.currentTime + (w || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter();
    s.buffer = buf; b.type = 'bandpass'; b.Q.value = 0.9; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d);
    s.connect(b); b.connect(env(v, t, d, d * 0.25)); s.start(t, Math.random() * 0.1, d + 0.02);
  }
  function wood(f, v, w) {
    v = v == null ? 0.13 : v; var t = ac.currentTime + (w || 0), o = ac.createOscillator();
    o.frequency.setValueAtTime(f * 1.4, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.045);
    o.connect(env(v, t, 0.2)); o.start(t); o.stop(t + 0.22); noise(1100, 700, v * 0.55, 0.035, w);
  }
  function bell(f, v, w) {
    v = v == null ? 0.06 : v; var t = ac.currentTime + (w || 0);
    [[1, 1, 1.3], [2.76, 0.22, 0.5]].forEach(function (k) { var o = ac.createOscillator(); o.frequency.value = f * k[0]; o.connect(env(v * k[1], t, k[2], 0.008)); o.start(t); o.stop(t + k[2] + 0.02); });
  }
  /* くもりまどの「さらさら」（2026-12-30・G：見本の音は、短いザッという音が75ミリ秒ごとに重なり「ジジジ」と聞こえたため作り直し）。
     ・やわらかい雑音（高い音を抑えた、布でガラスをなでるような音）を1本だけ流し続け、指が動く速さに合わせて、音の大きさをなめらかに上げ下げする。
     ・同じ音のくり返しに聞こえないよう、雑音は2秒分作り、少しずつ音色をゆらす。指を止めると、すっと消える。 */
  var rub = null, rubT = 0;
  function rubBuf() {
    var n = Math.floor(ac.sampleRate * 2), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;   // ピンクノイズ（高い音ほど小さい雑音）
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    var f = Math.floor(ac.sampleRate * 0.05);   // つなぎ目で「プツッ」と鳴らないよう、はじめと終わりをなめらかに
    for (var j = 0; j < f; j++) { var k = j / f; d[n - f + j] = d[n - f + j] * (1 - k) + d[j] * k; }
    return b;
  }
  function rubOn(v) {
    v = Math.max(0, Math.min(1, v == null ? 0.5 : v));
    var t = ac.currentTime;
    if (!rub) {
      var s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = rubBuf(); s.loop = true; s.loopEnd = s.buffer.duration - 0.05;
      hp.type = 'highpass'; hp.frequency.value = 380; hp.Q.value = 0.5;
      lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = 0.4;
      g.gain.value = 0.0001; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out);
      s.start(t, Math.random() * 1.5);
      rub = { s: s, lp: lp, g: g };
    }
    rub.g.gain.cancelScheduledValues(t); rub.g.gain.setTargetAtTime(0.04 + 0.1 * v, t, 0.035);
    rub.lp.frequency.setTargetAtTime(1500 + 1400 * v, t, 0.06);   // 速くなでると、少し明るく
    clearTimeout(rubT); rubT = setTimeout(rubOff, 110);
  }
  function rubOff() {
    clearTimeout(rubT); if (!rub || !ac) return;
    var r = rub, t = ac.currentTime; r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(0.0001, t, 0.07);
    rubT = setTimeout(function () { if (rub === r) { try { r.s.stop(); } catch (e) {} rub = null; } }, 1500);   // しばらく動かなければ止める
  }
  var N = [262, 294, 330, 392, 440];
  var K = {
    slide: function () { noise(1500, 650, 0.07, 0.15); wood(310, 0.1, 0.11); },   // スライドパズル：動かす
    home: function () { bell(784, 0.045, 0.16); },                                // スライドパズル：正しい場所
    pick: function () { wood(440, 0.045); },                                     // ブロックパズル：持つ
    drop: function (n) { wood(N[(n || 0) % 5], 0.15); },                          // はまる・しまう（少しずつ高く）
    back: function () { wood(190, 0.09); },                                      // 違う場所・違う箱
    lid: function () { bell(392, 0.06); bell(523, 0.055, 0.13); },                // ふたが閉まる・ふき終わる（鈴が2つ）
    rub: function (v) { rubOn(v); },                                              // くもりまど：さらさら（指の速さに合わせて、つながった音）
    rubEnd: function () { rubOff(); },                                           // くもりまど：指を離した
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { bell(f, 0.06, i * 0.15); }); },   // パズルの完成（鈴がゆっくり4つ）
    // 2026-12-30・G：まちあかり・ぽこぽこ写真・くるくる写真の音（見本「気持ちいいゲームの試作」の sound.js から。「さらさら」はサイトの作り直したもののまま）
    pop: function () { var f = 520 + Math.random() * 320, t = ac.currentTime, o = ac.createOscillator(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.05); o.connect(env(0.16, t, 0.075, 0.002)); o.start(t); o.stop(t + 0.09); noise(2100, 1200, 0.05, 0.03); },   // ぽこぽこ写真：つぶす
    fuwa: function () { noise(500, 1500, 0.05, 0.5); },                           // ぽこぽこ写真：シートが外れる
    light: function (n) { var P = [392, 440, 523, 587, 659, 784, 880, 1047]; wood(230, 0.05); bell(P[(n || 0) % 8], 0.05, 0.02); },   // まちあかり：灯り（少しずつ高く）
    rare: function () { [1047, 1319, 1568, 2093].forEach(function (f, i) { bell(f, 0.035, i * 0.09); }); },   // まちあかり：まれに出る絵
    turn: function () { noise(1200, 800, 0.035, 0.07); wood(260, 0.05); },        // くるくる写真：回る
    kachi: function (n) { var f = N[(n || 0) % 5]; wood(f * 1.5, 0.12); bell(f * 2, 0.03, 0.03); }   // くるくる写真：合う
  };
  var SPK = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>';
  function btns() {
    document.querySelectorAll('[data-snd]').forEach(function (b) {
      var mini = b.getAttribute('data-snd') === 'mini', lab = T(on ? 'snd.on' : 'snd.off', on ? '音あり' : '音なし');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', T(on ? 'snd.ariaOn' : 'snd.ariaOff', lab));
      b.innerHTML = (mini ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + SPK + (on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11"/>' : '<path d="M16 10l4.5 4.5M20.5 10L16 14.5"/>') + '</svg>' : '') + '<span>' + lab + '</span>';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-snd]'); if (!b) return;
    on = !on; try { localStorage.setItem('gururi_sound', on ? '1' : '0'); } catch (x) {}
    btns();
    try { if (typeof gtag === 'function') gtag('event', 'game_sound', { state: on ? 'on' : 'off', game: b.getAttribute('data-game') || '' }); } catch (x) {}
    if (on) { if (ready()) K.drop(2); } else if (ac) { rubOff(); ac.suspend(); }
  });
  document.addEventListener('gururi:lang', btns);
  return { play: function (k) { var a = Array.prototype.slice.call(arguments, 1); try { if (ready() && K[k]) K[k].apply(null, a); } catch (e) {} }, btns: btns, get on() { return on; } };
})();
