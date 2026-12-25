/*
  ぐるり 季節の飾り（2026-11-23）
  いまのサイトはそのままに、月ごとの飾りを上から重ねるしくみです。
  - いつどの飾りを出すかは、サイトの seasons.csv（予定表）で決まります。日本時間の今日が「開始日〜終了日」に入る飾りが出ます。
    予定表は、Googleスプレッドシート「ぐるり 季節の飾り 一覧」にも自動で写ります。
  - config.js の season で決めることもできます："auto"（予定表どおり・ふだんはこれ）／"off"（飾りなし）／"december" など。
  - 公開前の確認用に、アドレスの最後に ?season=december を付けると、その月の飾りで見られます（?season=off で飾りなし）。
  - 飾りは見た目だけのものです。押したり読んだりする邪魔をしないよう、すべて「押せない・読み上げない」設定にしています。
  - 動きを減らす設定の端末では、雪やそりは動かさず、止まった飾りだけを出します。
*/
(function () {
  'use strict';
  var CFG = window.GURURI_CONFIG || {};

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    e.className = cls;
    e.setAttribute('aria-hidden', 'true');
    if (html) e.innerHTML = html;
    return e;
  }

  /* ───────── 12月：シティポップのクリスマス ───────── */
  function december() {
    // 1. ちらちら降る雪と、きらきら（画面全体。軽くするため、数は控えめ）
    var snow = el('div', 'x-snow');
    var n = window.innerWidth < 700 ? 18 : 30;
    var kinds = ['flake', 'flake', 'flake', 'dot', 'star'];
    for (var i = 0; i < n; i++) {
      var k = kinds[i % kinds.length];
      var f = el('i', 'x-f x-f-' + k);
      var size = k === 'dot' ? 5 + Math.random() * 5 : 10 + Math.random() * 10;
      f.style.left = (Math.random() * 100).toFixed(1) + '%';
      f.style.width = f.style.height = size.toFixed(0) + 'px';
      f.style.animationDuration = (11 + Math.random() * 12).toFixed(1) + 's, ' + (3 + Math.random() * 3).toFixed(1) + 's';
      f.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's, ' + (-Math.random() * 3).toFixed(1) + 's';
      snow.appendChild(f);
    }
    document.body.appendChild(snow);

    // 2. いちばん上の見出しの帯：電球のガーランド
    var hd = document.querySelector('.hd');
    if (hd) hd.appendChild(el('div', 'x-lights'));

    // 2a. いちばん上の色のブロックのイラスト（コーヒー・かばんなど）を、クリスマスの絵に（2026-11-23）
    //     写真と入れ替わるたびに新しいイラストが入るので、入ってきたイラストを見張って、そのつど入れかえる
    var tilesWrap = document.querySelector('.tiles');
    if (tilesWrap) {
      var tileMap = {}, tileNext = 0;
      var xmasTile = function (svg) {
        if (!svg || svg.getAttribute('data-x')) return;
        var key = svg.innerHTML;
        if (!(key in tileMap)) tileMap[key] = tileNext++ % XTILES.length;
        var color = svg.getAttribute('stroke') || '#3A2A24';
        var tmp = document.createElement('div');
        tmp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" data-x="1" style="color:' + color + '">' + XTILES[tileMap[key]] + '</svg>';
        svg.parentNode.replaceChild(tmp.firstChild, svg);
      };
      [].forEach.call(tilesWrap.querySelectorAll('svg'), xmasTile);
      if ('MutationObserver' in window) new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName && n.tagName.toLowerCase() === 'svg') xmasTile(n);
          else [].forEach.call(n.querySelectorAll ? n.querySelectorAll('svg') : [], xmasTile);
        }); });
      }).observe(tilesWrap, { childList: true, subtree: true });
    }

    // 3. そりが飛ぶ場所（2026-11-26・アイコンの帯をなくした）
    //    お店をさがす：写真の3段目のいちばん下のふちに沿って、右から左へ走る（開いてすぐ1回、そのあとは見えているあいだ11秒ごと）
    //    ほかのページ：最初の見出しの場所（今までどおり）。サンタはいつも1人だけ
    var hero = document.querySelector('.hero') || document.querySelector('.c-hero, .jn-hero');
    if (hero) {
      var onTiles = hero.classList.contains('hero');
      var sky = el('div', 'x-sky' + (onTiles ? ' x-sky-hero' : ''));
      if (!onTiles) for (var s = 0; s < 9; s++) {
        var st = el('i', 'x-tw');
        st.style.left = (6 + Math.random() * 88).toFixed(1) + '%';
        st.style.top = (6 + Math.random() * 70).toFixed(1) + '%';
        st.style.animationDelay = (-Math.random() * 3).toFixed(1) + 's';
        sky.appendChild(st);
      }
      var sl = el('div', 'x-sleigh' + (calm ? ' is-still' : ''), SLEIGH);
      sky.appendChild(sl);
      hero.appendChild(sky);
      // 画面に入ったときに、そりが走りはじめる（見ていないところで走り終わらないように）
      if (!calm) {
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); sl.classList.add('is-go'); } }); }, { threshold: 0.3 });
          io.observe(hero);
        } else sl.classList.add('is-go');
      }
    }

    // 4. 写真（見出し）のすぐ下に、くるくる流れるリボンの帯
    var after = document.querySelector('.hero') || document.querySelector('.c-hero, .jn-hero');   // お店をさがす：写真のすぐ下
    if (after && after.parentNode) {
      var msg = 'Merry Christmas & Happy Holidays <b>✦</b> ぐるり ひばりヶ丘 <b>✦</b> ';
      var rib = el('div', 'x-ribbon', '<div class="x-ribbon-in"><span>' + Array(7).join(msg) + '</span><span>' + Array(7).join(msg) + '</span></div>');
      after.parentNode.insertBefore(rib, after.nextSibling);
    }

    // 5. ページのいちばん下：雪の積もった、ひばりヶ丘の街並み
    var ft = document.querySelector('.ft');
    if (ft) ft.insertBefore(el('div', 'x-town', TOWN), ft.firstChild);
  }

  // そり（オリジナルの絵）：トナカイ2頭と、サンタさんのそり
  var SLEIGH = '<svg viewBox="0 0 260 90" xmlns="http://www.w3.org/2000/svg">'
    // 星のしっぽ
    + '<g fill="#E7B547"><circle cx="236" cy="62" r="2.2"/><circle cx="248" cy="58" r="1.6"/><circle cx="226" cy="70" r="1.4"/><path d="M252 70l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z"/></g>'
    // トナカイ1（進む向き＝左を向くように、左右を反転）
    + '<g transform="translate(85 0) scale(-1 1)"><g fill="#9A6A48"><ellipse cx="34" cy="44" rx="15" ry="8"/><path d="M45 40l8-10 5 2-6 12z"/><circle cx="58" cy="30" r="5"/><rect x="22" y="49" width="3" height="11" rx="1.5"/><rect x="40" y="49" width="3" height="11" rx="1.5"/></g>'
    + '<circle cx="63" cy="31" r="2.4" fill="#E23D3D"/><path d="M55 25l-3-8M56 21l-4-1M58 25l2-8M59 20l3-1" stroke="#6E4A33" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>'
    // トナカイ2（同じく左向き）
    + '<g transform="translate(177 0) scale(-1 1)"><g fill="#B07B55"><ellipse cx="82" cy="50" rx="15" ry="8"/><path d="M93 46l8-10 5 2-6 12z"/><circle cx="106" cy="36" r="5"/><rect x="70" y="55" width="3" height="11" rx="1.5"/><rect x="88" y="55" width="3" height="11" rx="1.5"/></g>'
    + '<path d="M103 31l-3-8M104 27l-4-1M106 31l2-8M107 26l3-1" stroke="#6E4A33" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>'
    // 手綱と鈴
    + '<path d="M64 44Q104 34 150 52M108 50Q130 45 150 54" stroke="#E7B547" stroke-width="1.4" fill="none"/>'
    + '<g fill="#E7B547"><circle cx="66" cy="44" r="2.6"/><circle cx="110" cy="50" r="2.6"/></g>'
    // そり
    + '<path d="M146 44h56c8 0 12 6 12 14v4h-62c-6 0-8-4-8-8z" fill="#D9413B"/>'
    + '<path d="M144 70h70c6 0 9-3 10-7" stroke="#E7B547" stroke-width="3" stroke-linecap="round" fill="none"/>'
    + '<path d="M156 62v8M200 62v8" stroke="#E7B547" stroke-width="2.4"/>'
    + '<path d="M150 50h58" stroke="#F3D27A" stroke-width="2" stroke-dasharray="3 4"/>'
    // サンタさん
    + '<circle cx="178" cy="34" r="12" fill="#D9413B"/><circle cx="178" cy="22" r="7" fill="#F6D7C3"/>'
    + '<path d="M170 23c2 7 14 7 16 0 0 6-3 11-8 11s-8-5-8-11z" fill="#fff"/>'
    + '<path d="M171 18c1-7 11-9 15-3l6 6-4 2-3-3z" fill="#D9413B"/><circle cx="191" cy="22" r="2.6" fill="#fff"/><path d="M170 18h15" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
    // プレゼントの袋
    + '<path d="M196 30c-4 6-4 14 0 16h14c3-4 2-12-3-17z" fill="#2F7A55"/><path d="M199 31c2-3 6-3 8-1" stroke="#E7B547" stroke-width="2" fill="none"/>'
    + '</svg>';

  // いちばん上の色のブロックのクリスマスの絵（線の絵。線の色は、もとのイラストと同じ＝ブロックの色に合わせた白か焦げ茶。金と赤を少しだけ）
  var XTILES = [
    // ツリー
    '<path d="M12 4.5l3.6 4.8h-2l4.4 5.6h-2.4L20 20.5H4l4.4-5.6H6l4.4-5.6h-2z"/><path d="M12 20.5V22"/><path d="M12 1.2l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z" fill="#E7B547" stroke="#E7B547" stroke-width=".6"/><circle cx="10.4" cy="12" r=".9" fill="#D9413B" stroke="none"/><circle cx="14" cy="16.6" r=".9" fill="#E7B547" stroke="none"/><circle cx="9.4" cy="18" r=".9" fill="#D9413B" stroke="none"/>',
    // プレゼント
    '<rect x="4" y="10" width="16" height="10.5" rx="1.2"/><rect x="3" y="7" width="18" height="3.4" rx="1"/><path d="M12 7v13.5"/><path d="M12 7C9.6 3.4 6.6 4.2 7.4 6s3.8 1 4.6 1zm0 0c2.4-3.6 5.4-2.8 4.6-1S12.8 7 12 7z" fill="#D9413B" stroke="#D9413B"/>',
    // くつした
    '<path d="M8.5 3.5h7v9l2.6 3.1a3.3 3.3 0 0 1-4.8 4.5L9 16.2a2 2 0 0 1-.5-1.4z"/><path d="M7.5 3.5h9v3.4h-9z" fill="currentColor" fill-opacity=".25"/><path d="M12 10.2l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z" fill="#E7B547" stroke="#E7B547" stroke-width=".5"/>',
    // ベル
    '<path d="M12 5a5.5 5.5 0 0 1 5.5 5.5v4l1.8 2.5H4.7l1.8-2.5v-4A5.5 5.5 0 0 1 12 5z"/><path d="M10.4 19.5a1.8 1.8 0 0 0 3.2 0"/><path d="M12 5C9.7 2.6 7 3.8 8.2 5.3S11.2 5.2 12 5zm0 0c2.3-2.4 5-1.2 3.8.3S12.8 5.2 12 5z" fill="#D9413B" stroke="#D9413B"/>',
    // 雪だるま
    '<circle cx="12" cy="15.6" r="5"/><circle cx="12" cy="8.2" r="3.4"/><path d="M9.2 4.4h5.6M10 4.4V2.2h4v2.2"/><path d="M8.8 11.3h6.4M14.2 11.4l1.3 3" stroke="#D9413B" stroke-width="1.6"/><circle cx="10.9" cy="7.8" r=".55" fill="currentColor" stroke="none"/><circle cx="13.1" cy="7.8" r=".55" fill="currentColor" stroke="none"/><circle cx="12" cy="14.6" r=".6" fill="currentColor" stroke="none"/><circle cx="12" cy="17" r=".6" fill="currentColor" stroke="none"/>',
    // リース
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4.4"/><path d="M6.6 8.6l1.2.9M17.4 8.6l-1.2.9M6.2 14.6l1.4-.4M17.8 14.6l-1.4-.4M12 5v1.4"/><path d="M12 18.4c-2.4-2.2-5-.9-3.7.8S11.1 18.7 12 18.4zm0 0c2.4-2.2 5-.9 3.7.8S12.9 18.7 12 18.4z" fill="#D9413B" stroke="#D9413B"/><circle cx="8" cy="10" r=".8" fill="#D9413B" stroke="none"/><circle cx="16.2" cy="10.4" r=".8" fill="#E7B547" stroke="none"/>'
  ];

  // アイコンの帯のクリスマスの絵（オリジナル）：ツリー・プレゼント・くつした・ベル・雪だるま・キャンディケイン・星・リース
  var XI = function (inner) { return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; };
  var XICONS = [
    XI('<path d="M12 3.5l3.4 4.6h-1.9l4.2 5.4h-2.2l4.5 5.8H4l4.5-5.8H6.3l4.2-5.4H8.6z" fill="#2F7A55"/><rect x="10.6" y="19.3" width="2.8" height="3" rx=".6" fill="#9A6A48"/><path d="M12 .8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#E7B547"/><circle cx="10.3" cy="11" r="1" fill="#D9413B"/><circle cx="14" cy="15" r="1" fill="#E7B547"/><circle cx="9.2" cy="17" r="1" fill="#F3A6B8"/><circle cx="13.2" cy="9.4" r=".8" fill="#E7B547"/>'),
    XI('<rect x="3.5" y="10" width="17" height="11" rx="1.5" fill="#D9413B"/><rect x="2.5" y="7.5" width="19" height="4" rx="1.2" fill="#E5534C"/><rect x="10.7" y="7.5" width="2.6" height="13.5" fill="#E7B547"/><path d="M12 7.5C9.5 3.5 6 4.5 7 6.6S11 7.6 12 7.5zM12 7.5c2.5-4 6-3 5 -0.9S13 7.6 12 7.5z" fill="#E7B547"/>'),
    XI('<path d="M8 3h8v9.5l2.8 3.2a3.6 3.6 0 0 1-5.2 5L8.6 16A2 2 0 0 1 8 14.5z" fill="#D9413B"/><rect x="7" y="2" width="10" height="4.2" rx="1.4" fill="#FFFFFF" stroke="#E6DCCB" stroke-width=".6"/><path d="M12 10.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="#E7B547"/>'),
    XI('<path d="M12 4a6 6 0 0 1 6 6v4.5l2 2.5H4l2-2.5V10a6 6 0 0 1 6-6z" fill="#E7B547"/><circle cx="12" cy="19.4" r="2" fill="#C9962E"/><path d="M12 4c-2.6-2.4-5.6-1-4.2.6S11.2 4.4 12 4zm0 0c2.6-2.4 5.6-1 4.2.6S12.8 4.4 12 4z" fill="#D9413B"/><path d="M8.4 9.5c.3-1.6 1.4-2.7 2.8-3" stroke="#FFF3CF" stroke-width="1.2" stroke-linecap="round" fill="none"/>'),
    XI('<circle cx="12" cy="16" r="5.6" fill="#FFFFFF" stroke="#A9C3DA" stroke-width="1"/><circle cx="12" cy="8.2" r="3.8" fill="#FFFFFF" stroke="#A9C3DA" stroke-width="1"/><rect x="8.6" y="2" width="6.8" height="3.4" rx=".8" fill="#3A2A24"/><rect x="7.4" y="4.8" width="9.2" height="1.4" rx=".7" fill="#3A2A24"/><path d="M8.2 11.4h7.6l-1 1.6H9.2z" fill="#D9413B"/><path d="M14.2 11.6l1.4 3.4" stroke="#D9413B" stroke-width="1.6" stroke-linecap="round"/><circle cx="10.8" cy="7.8" r=".55" fill="#3A2A24"/><circle cx="13.2" cy="7.8" r=".55" fill="#3A2A24"/><path d="M12 8.8l2.6.7-2.6.5z" fill="#F08A3C"/><circle cx="12" cy="15" r=".6" fill="#3A2A24"/><circle cx="12" cy="17.4" r=".6" fill="#3A2A24"/>'),
    XI('<path d="M9 21V8.5a3.5 3.5 0 0 1 7 0V10" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M9 21V8.5a3.5 3.5 0 0 1 7 0V10" stroke="#D9413B" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="2.2 2.2" fill="none"/><path d="M9 21V8.5a3.5 3.5 0 0 1 7 0V10" stroke="#E6DCCB" stroke-width=".5" fill="none" transform="translate(-1.9 0)"/>'),
    XI('<path d="M12 2l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.3 6.2 19.5l1.4-6.4L2.7 8.7l6.5-.7z" fill="#E7B547"/><path d="M12 5.6l1.6 3.5" stroke="#FFF3CF" stroke-width="1.2" stroke-linecap="round"/>'),
    XI('<circle cx="12" cy="12" r="7.2" stroke="#2F7A55" stroke-width="4" fill="none"/><circle cx="12" cy="12" r="7.2" stroke="#3F9468" stroke-width="1.6" stroke-dasharray="1.5 2.5" fill="none"/><circle cx="7" cy="9" r="1" fill="#D9413B"/><circle cx="17.4" cy="10" r="1" fill="#D9413B"/><circle cx="15" cy="17.6" r="1" fill="#E7B547"/><path d="M12 18.5c-2.6-2.4-5.4-1-4 .8S11 18.8 12 18.5zm0 0c2.6-2.4 5.4-1 4 .8S13 18.8 12 18.5z" fill="#D9413B"/>')
  ];

  // 雪の積もった街並み（ページのいちばん下）
  var TOWN = '<svg viewBox="0 0 1072 90" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M0 90V52h60V34l30-20 30 20v18h50V40h40v12h60V26l36-22 36 22v26h44V36h52v16h70V30l26-16 26 16v22h56V44h48v8h60V24l34-20 34 20v28h54V38h44v14h66V32l28-18 28 18v20h60v38z" fill="#4A3830"/>'
    + '<path d="M0 54h60V36l30-20 30 20v18h50V42h40v12h60V28l36-22 36 22v26h44V38h52v16h70V32l26-16 26 16v22h56V46h48v8h60V26l34-20 34 20v28h54V40h44v14h66V34l28-18 28 18v20h60" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linejoin="round"/>'
    + '<g fill="#F3D27A"><rect x="78" y="40" width="9" height="10" rx="1.5"/><rect x="304" y="34" width="10" height="11" rx="1.5"/><rect x="514" y="40" width="9" height="10" rx="1.5"/><rect x="772" y="34" width="10" height="11" rx="1.5"/><rect x="1052" y="40" width="9" height="10" rx="1.5"/><rect x="190" y="58" width="8" height="9" rx="1.5"/><rect x="640" y="58" width="8" height="9" rx="1.5"/><rect x="912" y="58" width="8" height="9" rx="1.5"/></g>'
    + '</svg>';


  /* ═════════ 2026-12-19（G）：年の瀬・お正月・1月 ═════════
     ・nenmatsu（12/26〜12/31）お正月に向けた準備：しめ縄を張りはじめ、門松・鏡餅が少しずつ。「よいお年を」
     ・shogatsu（1/1〜1/7・松の内）ザ・お正月：しめ縄・門松・鏡餅・凧・梅・初日の出・紅白。おみくじも「初みくじ」に。1月の花水木の枝も重ねる
     ・january（1/8〜1/31）冬の澄んだ空と、春を待つ花水木（冬芽と赤い実）。風に揺れる枝と、ひよどり。歌は流さない（見て感じる形）
     どれも見た目だけ・押せない・読み上げない。動きを減らす設定の方には、止まった飾りだけ */
  function fallW(cls, kinds, nPc, nSp) {
    var box = el('div', 's-fall ' + cls);
    var n = window.innerWidth < 700 ? nSp : nPc;
    for (var i = 0; i < n; i++) {
      var k = kinds[i % kinds.length];
      var f = el('i', 's-p s-p-' + k);
      var size = k === 'dot' ? 4 + Math.random() * 4 : 9 + Math.random() * 8;
      f.style.left = (Math.random() * 100).toFixed(1) + '%';
      f.style.width = f.style.height = size.toFixed(0) + 'px';
      f.style.animationDuration = (16 + Math.random() * 14).toFixed(1) + 's, ' + (3.5 + Math.random() * 3).toFixed(1) + 's';
      f.style.animationDelay = (-Math.random() * 26).toFixed(1) + 's, ' + (-Math.random() * 3).toFixed(1) + 's';
      box.appendChild(f);
    }
    document.body.appendChild(box);
  }
  function swapTiles(list) {   // いちばん上の色のブロックのイラストを、季節の絵に（12月と同じしくみ）
    var wrap = document.querySelector('.tiles'); if (!wrap) return;
    var map = {}, next = 0;
    var one = function (svg) {
      if (!svg || svg.getAttribute('data-x')) return;
      var key = svg.innerHTML;
      if (!(key in map)) map[key] = next++ % list.length;
      var color = svg.getAttribute('stroke') || '#3A2A24';
      var tmp = document.createElement('div');
      tmp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" data-x="1" style="color:' + color + '">' + list[map[key]] + '</svg>';
      svg.parentNode.replaceChild(tmp.firstChild, svg);
    };
    [].forEach.call(wrap.querySelectorAll('svg'), one);
    if ('MutationObserver' in window) new MutationObserver(function (ms) {
      ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName && n.tagName.toLowerCase() === 'svg') one(n);
        else [].forEach.call(n.querySelectorAll ? n.querySelectorAll('svg') : [], one);
      }); });
    }).observe(wrap, { childList: true, subtree: true });
  }
  function flyer(html, cls) {   // 最初の大きな見出しの下のふちを、右から左へ（開いてすぐ1回、そのあとは見えているあいだくり返す）
    var hero = document.querySelector('.hero') || document.querySelector('.c-hero, .jn-hero');
    if (!hero) return;
    var sky = el('div', 's-sky' + (hero.classList.contains('hero') ? ' s-sky-hero' : ''));
    var f = el('div', 's-fly ' + cls + (calm ? ' is-still' : ''), html);
    sky.appendChild(f); hero.appendChild(sky);
    if (calm) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); f.classList.add('is-go'); } }); }, { threshold: 0.3 });
      io.observe(hero);
    } else f.classList.add('is-go');
  }
  function ribbonW(cls, msg) {
    var after = document.querySelector('.hero') || document.querySelector('.c-hero, .jn-hero');
    if (!after || !after.parentNode) return;
    var rib = el('div', 's-ribbon ' + cls, '<div class="s-ribbon-in"><span>' + Array(7).join(msg) + '</span><span>' + Array(7).join(msg) + '</span></div>');
    after.parentNode.insertBefore(rib, after.nextSibling);
  }
  function townW(svg) { var ft = document.querySelector('.ft'); if (ft) ft.insertBefore(el('div', 's-town', svg), ft.firstChild); }
  function headW(cls, html) { var hd = document.querySelector('.hd'); if (hd) hd.appendChild(el('div', cls, html || '')); }
  function bandW(cls) {   // 写真のすぐ下の、文字のない帯
    var after = document.querySelector('.hero') || document.querySelector('.c-hero, .jn-hero');
    if (after && after.parentNode) after.parentNode.insertBefore(el('div', cls), after.nextSibling);
  }
  function markH2() {   // ページの中の見出しの上に、小さな季節の印（縦書き・ページのいちばん下・プライバシーの文などには付けない）
    [].forEach.call(document.querySelectorAll('main h2, section h2, .intro-h1 h1'), function (h) {   // 2026-12-25：お店をさがすの H1（紹介の段）にも
      if (h.closest && h.closest('.ft, footer, .pp-doc, .ct-card, .omk-box, [role="dialog"]')) return;
      var cs = window.getComputedStyle(h);
      if ((cs.writingMode || '').indexOf('vertical') === 0) return;
      h.classList.add('s-mk', cs.textAlign === 'center' ? 's-mk-c' : 's-mk-l');
    });
  }

  var SVGW = function (vb, inner, par) { return '<svg viewBox="' + vb + '"' + (par ? ' preserveAspectRatio="' + par + '"' : '') + ' xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; };

  // 花水木の枝（冬芽と赤い実）：見出しの帯の右の角から、そっと垂れる
  var DOGWOOD = SVGW('0 0 200 120',
    '<g fill="none" stroke="#6B4F3F" stroke-linecap="round">'
    + '<path d="M200 6C170 10 150 18 128 34S92 64 70 70" stroke-width="3.2"/>'
    + '<path d="M150 20c-6 10-8 22-4 34M128 34c-12 0-22 6-30 14M104 52c2 10 0 20-6 28M86 62c-10-2-20 2-26 10" stroke-width="2"/>'
    + '<path d="M176 12c2 8 8 14 16 16M146 54c4 6 4 12 2 18" stroke-width="1.6"/></g>'
    + '<g fill="#E9D7BB" stroke="#9C7A5C" stroke-width="1.1">'
    + '<path d="M146 54c-5-1-8 3-7 7 1 3 5 5 8 3 3-2 3-8-1-10z"/><path d="M98 80c-5-1-8 3-7 7 1 3 5 5 8 3 3-2 3-8-1-10z"/>'
    + '<path d="M60 72c-5-1-8 3-7 7 1 3 5 5 8 3 3-2 3-8-1-10z"/><path d="M192 28c-4 0-6 4-4 7 2 3 6 3 7 0 1-3 0-7-3-7z"/>'
    + '<path d="M70 70c-4 0-7 3-6 6 1 3 5 4 7 2s2-7-1-8z"/></g>'
    + '<g fill="#C8362E"><circle cx="112" cy="58" r="3"/><circle cx="117" cy="62" r="2.6"/><circle cx="110" cy="64" r="2.4"/>'
    + '<circle cx="160" cy="40" r="2.6"/><circle cx="164" cy="44" r="2.2"/></g>'
    + '<g fill="#fff" fill-opacity=".7"><circle cx="111" cy="57" r=".9"/><circle cx="159" cy="39" r=".8"/></g>');

  // ひよどり（花水木の実が好きな、冬の鳥）。羽ばたきは CSS
  var BIRD = SVGW('0 0 120 80',
    '<g class="s-wing-b"><path d="M56 42C62 22 78 12 94 12 84 22 78 34 72 46z" fill="#7E838E"/></g>'
    + '<path d="M76 42l36-10-2 12-32 10z" fill="#6E737D"/>'
    + '<ellipse cx="56" cy="47" rx="26" ry="15" fill="#8F95A0"/><ellipse cx="50" cy="53" rx="17" ry="8" fill="#BDC2CA"/>'
    + '<circle cx="31" cy="37" r="13" fill="#8F95A0"/><path d="M28 25l7-7 2 9z" fill="#8F95A0"/>'
    + '<ellipse cx="30" cy="42" rx="5.5" ry="3.6" fill="#B0674A"/>'
    + '<circle cx="26" cy="34" r="2.4" fill="#2E2A28"/><circle cx="25.2" cy="33.2" r=".8" fill="#fff"/>'
    + '<path d="M19 36L6 39l13 3z" fill="#4A4F58"/>'
    + '<g class="s-wing-f"><path d="M50 42C56 20 72 8 90 8 80 20 74 34 68 48z" fill="#A9AFB8"/><path d="M58 38c6-10 14-18 24-22M62 42c6-8 12-14 20-18" stroke="#8F95A0" stroke-width="1.4" fill="none"/></g>');

  // 凧（お正月の空）
  var KITE = SVGW('0 0 150 130',
    '<path d="M70 92C60 104 44 108 26 104S2 112 0 126" stroke="#3A2A24" stroke-opacity=".35" stroke-width="1.2" fill="none"/>'
    + '<path d="M84 92c4 12 0 22-8 28M84 92c10 8 20 10 30 6" stroke="#C8362E" stroke-width="3" stroke-linecap="round" fill="none"/>'
    + '<path d="M84 10l48 36-48 46-48-46z" fill="#F7F2EA" stroke="#3A2A24" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M84 10v82M36 46h96" stroke="#3A2A24" stroke-opacity=".3" stroke-width="1.2"/>'
    + '<circle cx="84" cy="48" r="18" fill="#C8362E"/>'
    + '<path d="M76 46c2-6 14-6 16 0-2 4-14 4-16 0zM78 54c4 3 8 3 12 0" stroke="#F7F2EA" stroke-width="2" fill="none" stroke-linecap="round"/>');

  // 1月：いちばん上の色のブロックの絵（花水木の冬芽・冬の陽・ひよどり・手袋・湯気・風）
  var JTILES = [
    '<path d="M4 20C8 15 11 13 14 9.5S18 5 20 4"/><path d="M14 9.5l2.6 1.8M10.2 13.4L7.6 12"/><circle cx="20.3" cy="3.7" r="1.6"/><circle cx="17.5" cy="12" r="1.4"/><circle cx="6.6" cy="11.4" r="1.4"/><circle cx="12" cy="16.6" r="1.1" fill="#C8362E" stroke="#C8362E"/><circle cx="13.7" cy="17.7" r="1.1" fill="#C8362E" stroke="#C8362E"/>',
    '<circle cx="12" cy="12" r="4.4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/>',
    '<path d="M4 14c2-4 7-6 12-4.6 2 .6 3.4 1.8 4.2 3l1.8.4-1.8.8c-1 2-3.4 3.2-6.4 3.2-4 0-7.4-1.6-9.8-2.8z"/><path d="M11 11c-2-3-5-4.6-7.6-4.2 2.4 1.4 4 3.2 4.8 5.4"/><circle cx="17.4" cy="12.2" r=".7" fill="currentColor"/><path d="M15.6 14.4c.8 1 2 1.3 2.9.8" stroke="#B0674A"/>',
    '<path d="M8 21v-3.5L5.4 13A4 4 0 0 1 6 8.5L8 7V5a2 2 0 0 1 4 0v.5a2 2 0 0 1 4 0V12l1.6-1.2a1.8 1.8 0 0 1 2.4 2.6L16 18v3z"/><path d="M8 18h8" />',
    '<path d="M5 11h12v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 12.5h1.5a2 2 0 0 1 0 4H17"/><path d="M9 8c-1-1.4 1-2.2 0-3.6M12 8c-1-1.4 1-2.2 0-3.6"/>',
    '<path d="M3 9h11a2.6 2.6 0 1 0-2.6-2.6"/><path d="M3 13h15a2.8 2.8 0 1 1-2.8 2.8"/><path d="M3 17h7"/>'
  ];
  // お正月：鏡餅・門松・凧・羽子板・梅・初日の出
  var STILES = [
    '<path d="M5 15.5h14l-1.4 4.5H6.4z"/><path d="M6.4 15.5a5.6 2.6 0 0 1 11.2 0z"/><path d="M8.4 12.6a3.6 2 0 0 1 7.2 0z" /><circle cx="12" cy="9.2" r="2.2" fill="#F2A33A" stroke="#F2A33A"/><path d="M12 7v-1.4l1.2-.6" stroke="#2F6B4A"/>',
    '<path d="M8 21V6l1.6-2.4L11.2 6v15M12.8 21V8.5l1.6-2.4L16 8.5V21"/><path d="M6.5 21c0-4 1.2-6 5.5-6.6 4.3.6 5.5 2.6 5.5 6.6z"/><path d="M5 13.5c2-1 3.4-.6 4 .8M19 13.5c-2-1-3.4-.6-4 .8" stroke="#2F6B4A"/><path d="M6.5 18h11" stroke="#C8362E"/>',
    '<path d="M12 3l7 5.4L12 15 5 8.4z"/><circle cx="12" cy="8.8" r="2.4" fill="#C8362E" stroke="#C8362E"/><path d="M12 15c0 2.2-1.2 3.8-3 4.6M12 15c1.6 1.4 3.4 1.8 5 1.2"/>',
    '<path d="M9 3.5h6l1.2 10.5a4.2 4.2 0 0 1-8.4 0z"/><path d="M11 18.5v3h2v-3"/><circle cx="12" cy="9.4" r="1.6" fill="#C8362E" stroke="#C8362E"/><circle cx="18.4" cy="5.6" r="1.4" fill="#F2A33A" stroke="#F2A33A"/>',
    '<path d="M12 9.2a2 2 0 1 1 1.9-2.6 2 2 0 1 1 1.2 3.6 2 2 0 1 1-1.2 3.6 2 2 0 1 1-3.8 0 2 2 0 1 1-1.2-3.6 2 2 0 1 1 1.2-3.6A2 2 0 0 1 12 9.2z" fill="#F4B9C6" stroke="#E58AA0"/><circle cx="12" cy="10.4" r="1" fill="#D9A93B" stroke="#D9A93B"/><path d="M4 20c4-1 7-3.4 8-6.4" />',
    '<path d="M3 17h18"/><path d="M6.6 17a5.4 5.4 0 0 1 10.8 0" fill="#F2A33A" fill-opacity=".35"/><path d="M12 5v2.2M6 7.6l1.4 1.6M18 7.6l-1.4 1.6M3.6 12.4l1.8.6M20.4 12.4l-1.8.6"/><path d="M5 20.5h14" stroke-opacity=".5"/>'
  ];
  // 年の瀬：鏡餅・ほうき・年越しそば・みかん・しめ飾り・門松
  var NTILES = [
    STILES[0],
    '<path d="M15.5 3.5l-5 9"/><path d="M10.5 12.5L6 14.6 4.5 20.5l5.6-2.4 2.6-4.4z"/><path d="M6.6 16.4l3.6-1.8M7.6 18.6l2.8-1.4"/>',
    '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M6.5 12c1.2-1.4 2.4-1.4 3.6 0s2.4 1.4 3.6 0 2.4-1.4 3.6 0"/><path d="M15 4l-5 7M19 5l-6.4 6.4"/><path d="M8 21h8"/>',
    '<circle cx="12" cy="13.5" r="6.5" fill="#F2A33A" fill-opacity=".3"/><path d="M12 7c0-1.6 1-2.6 2.6-3M12 7c-1.4-1-3-1-4.2.2 1.2.8 2.8.8 4.2-.2z" stroke="#2F6B4A"/>',
    '<path d="M5 8c4-2 10-2 14 0"/><path d="M6.5 8.6c0 4 2.4 7 5.5 8.4 3.1-1.4 5.5-4.4 5.5-8.4"/><path d="M12 17v4M9.6 9.6l1 2.4-1.4 1.6M14.4 9.6l-1 2.4 1.4 1.6"/><circle cx="12" cy="12" r="1.3" fill="#C8362E" stroke="#C8362E"/>',
    STILES[1]
  ];

  // しめ縄と紙垂（見出しの帯の下に張る）
  var SHIME = '<i class="s-rope"></i>';

  // ページのいちばん下の街並み
  var TOWN_J = SVGW('0 0 1072 120',   // 1月：冬の夕方の空と、葉を落とした並木
    '<defs><linearGradient id="sj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD7EA"/><stop offset=".7" stop-color="#F3DCCB"/></linearGradient></defs>'
    + '<rect width="1072" height="120" fill="url(#sj)"/>'
    + '<circle cx="720" cy="62" r="22" fill="#F7E2B0" fill-opacity=".9"/>'
    + '<path d="M0 120V82h60V64l30-20 30 20v18h50V70h40v12h60V56l36-22 36 22v26h44V66h52v16h70V60l26-16 26 16v22h56V74h48v8h60V54l34-20 34 20v28h54V68h44v14h66V62l28-18 28 18v20h60v38z" fill="#4A3830"/>'
    + '<g stroke="#4A3830" stroke-width="2.4" stroke-linecap="round" fill="none">'
    + '<path d="M140 84V44M140 60l-12-12M140 54l14-14M140 68l12-8M128 48l-6 2M154 40l6-2"/>'
    + '<path d="M470 84V40M470 58l-14-14M470 50l14-14M470 66l12-8M456 44l-6 2M484 36l6-2"/>'
    + '<path d="M760 84V46M760 62l-12-12M760 56l14-14M760 70l12-8"/>'
    + '<path d="M1010 84V44M1010 60l-12-12M1010 54l14-14M1010 68l12-8"/></g>'
    + '<g fill="#C8362E"><circle cx="152" cy="44" r="2.4"/><circle cx="482" cy="40" r="2.4"/><circle cx="772" cy="48" r="2.4"/><circle cx="1022" cy="46" r="2.4"/></g>'
    + '<g fill="#F3D27A"><rect x="78" y="70" width="9" height="10" rx="1.5"/><rect x="304" y="64" width="10" height="11" rx="1.5"/><rect x="514" y="70" width="9" height="10" rx="1.5"/><rect x="900" y="64" width="10" height="11" rx="1.5"/></g>', 'xMidYMax slice');
  var TOWN_S = SVGW('0 0 1072 120',   // お正月：初日の出と、門松の立つ街
    '<defs><linearGradient id="ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7E3C4"/><stop offset=".75" stop-color="#F4B98A"/></linearGradient></defs>'
    + '<rect width="1072" height="120" fill="url(#ss)"/>'
    + '<circle cx="670" cy="84" r="40" fill="#E8613C"/><circle cx="670" cy="84" r="54" fill="#F2A33A" fill-opacity=".25"/>'
    + '<path d="M0 120V82h60V64l30-20 30 20v18h50V70h40v12h60V56l36-22 36 22v26h44V66h52v16h70V60l26-16 26 16v22h56V74h48v8h60V54l34-20 34 20v28h54V68h44v14h66V62l28-18 28 18v20h60v38z" fill="#4A3830"/>'
    + '<g><path d="M104 120V96l3-5 3 5v24M112 120V99l3-5 3 5v21" fill="#6E9E54"/><path d="M98 120c0-8 4-12 12-13 8 1 12 5 12 13z" fill="#D8B565"/><path d="M96 104c4-3 8-3 10 0M124 104c-4-3-8-3-10 0" stroke="#2F6B4A" stroke-width="2" fill="none"/></g>'
    + '<g><path d="M954 120V96l3-5 3 5v24M962 120V99l3-5 3 5v21" fill="#6E9E54"/><path d="M948 120c0-8 4-12 12-13 8 1 12 5 12 13z" fill="#D8B565"/><path d="M946 104c4-3 8-3 10 0M974 104c-4-3-8-3-10 0" stroke="#2F6B4A" stroke-width="2" fill="none"/></g>'
    + '<g fill="#F3D27A"><rect x="78" y="70" width="9" height="10" rx="1.5"/><rect x="304" y="64" width="10" height="11" rx="1.5"/><rect x="772" y="64" width="10" height="11" rx="1.5"/><rect x="900" y="64" width="10" height="11" rx="1.5"/></g>', 'xMidYMax slice');
  var TOWN_N = SVGW('0 0 1072 120',   // 年の瀬：静かな夜と、玄関のしめ飾り
    '<rect width="1072" height="120" fill="#2E3A5C"/>'
    + '<circle cx="880" cy="40" r="16" fill="#F7E7B6"/><circle cx="888" cy="36" r="14" fill="#2E3A5C"/>'
    + '<g fill="#F7E7B6"><circle cx="120" cy="26" r="1.4"/><circle cx="330" cy="18" r="1.2"/><circle cx="610" cy="30" r="1.4"/><circle cx="740" cy="16" r="1.1"/><circle cx="990" cy="28" r="1.3"/></g>'
    + '<path d="M0 120V82h60V64l30-20 30 20v18h50V70h40v12h60V56l36-22 36 22v26h44V66h52v16h70V60l26-16 26 16v22h56V74h48v8h60V54l34-20 34 20v28h54V68h44v14h66V62l28-18 28 18v20h60v38z" fill="#4A3830"/>'
    + '<g fill="#F3D27A"><rect x="78" y="70" width="9" height="10" rx="1.5"/><rect x="304" y="64" width="10" height="11" rx="1.5"/><rect x="514" y="70" width="9" height="10" rx="1.5"/><rect x="772" y="64" width="10" height="11" rx="1.5"/><rect x="900" y="64" width="10" height="11" rx="1.5"/></g>'
    + '<g stroke="#D8B565" stroke-width="2.4" fill="none"><path d="M300 92c6-4 14-4 20 0M510 96c6-4 14-4 20 0M768 92c6-4 14-4 20 0"/></g>'
    + '<g fill="#C8362E"><circle cx="310" cy="96" r="2.4"/><circle cx="520" cy="100" r="2.4"/><circle cx="778" cy="96" r="2.4"/></g>', 'xMidYMax slice');

  function january(withNewYear) {
    headW('s-dogwood', DOGWOOD);
    if (!withNewYear) {
      fallW('s-fall-j', ['flake', 'dot', 'saz', 'flake', 'glint', 'dot', 'saz'], 20, 12);
      headW('s-dogwood s-dogwood-l', DOGWOOD);
      swapTiles(JTILES);
      flyer(BIRD, 's-bird');
      bandW('s-band-j');
      markH2();
      townW(TOWN_J);
    }
  }
  function shogatsu() {
    january(true);
    fallW('s-fall-s', ['ume', 'umew', 'kin', 'ume', 'dot', 'umew', 'kin'], 20, 12);
    markH2();
    headW('s-shime', SHIME);
    swapTiles(STILES);
    flyer(KITE, 's-kite');
    ribbonW('s-ribbon-s', 'あけましておめでとうございます <b>✦</b> Happy New Year <b>✦</b> 本年もよろしくお願いいたします <b>✦</b> ぐるり ひばりヶ丘 <b>✦</b> ');
    townW(TOWN_S);
  }
  function nenmatsu() {
    fallW('s-fall-n', ['dot', 'flake', 'kin', 'dot'], 15, 9);
    markH2();
    headW('s-shime s-shime-half', SHIME);
    swapTiles(NTILES);
    flyer(BIRD, 's-bird');
    ribbonW('s-ribbon-n', '今年も一年、ありがとうございました <b>✦</b> よいお年をお迎えください <b>✦</b> See you in the New Year <b>✦</b> ぐるり ひばりヶ丘 <b>✦</b> ');
    townW(TOWN_N);
  }

  var DECOR = { december: december, nenmatsu: nenmatsu, shogatsu: shogatsu, january: function () { january(false); } };

  /* ───────── はじめに：どの飾りを出すか ───────── */
  // 予定表は、サイトの seasons.csv（列：id, デザインの名前, テーマ, 開始日, 終了日, 確認用のページ, メモ）。
  // 日本時間の今日が「開始日〜終了日」（その日を含む）に入る行の id の飾りを出す。どの行にも入らない日は飾りなし。
  // 同じ表を、Googleスプレッドシート「ぐるり 季節の飾り 一覧」が読み込んでいる（サイトを更新すると、シートにも出る）。
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function todayJst() {
    var d = new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 60000);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function normDate(v) {
    var m = String(v || '').trim().match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
  }
  function pickFromCsv(text) {
    var today = todayJst(), found = 'off';
    String(text || '').split(/\r?\n/).slice(1).forEach(function (line) {
      var c = line.split(',');
      var id = String(c[0] || '').trim().toLowerCase(), a = normDate(c[3]), b = normDate(c[4]);
      if (id && a && b && a <= today && today <= b) found = id;
    });
    return found;
  }
  function apply(name) {
    if (!name || name === 'off' || name === 'none' || !DECOR[name]) return;
    document.documentElement.classList.add('season', 'season-' + name);
    if (name !== 'december') document.documentElement.classList.add('season-w');   // 2026-12-19 からの飾りに共通の見た目
    ready(function () { DECOR[name](); });
  }

  /* ───── GA4：どの季節のデザインのときに見られたか（2026-11-28） ─────
     季節のデザインの良し悪しは、閲覧数よりも「どれだけ長く見てもらえたか」「どこまで見てもらえたか」で比べる。
     ・season_design（飾りの id。飾りなしは none）を、このあとのすべてのイベントに付ける（gtag の set）。
       GA4 が自動で数えている閲覧時間（エンゲージメント時間）も、この値で分けて見られる。
     ・season_view：飾りが決まったときに1回。確認用の ?season=… で開いたときは season_preview=1（運営の確認と分けるため）。
     ・scroll_depth：ページの25%・50%・75%・100%まで見たとき、それぞれ1回（percent）。 */
  var seasonNow = 'none';
  function report(name, preview) {
    seasonNow = name && DECOR[name] ? name : 'none';
    try {
      if (typeof window.gtag !== 'function') return;
      window.gtag('set', { season_design: seasonNow });
      window.gtag('event', 'season_view', { season_design: seasonNow, season_preview: preview ? 1 : 0 });
    } catch (e) {}
  }
  (function scrollDepth() {
    var marks = [25, 50, 75, 100], sent = {};
    function check() {
      var h = document.documentElement, max = h.scrollHeight - window.innerHeight;
      if (max < 200) return;
      var p = Math.round((window.scrollY || h.scrollTop) / max * 100);
      marks.forEach(function (m) {
        if (p >= m && !sent[m]) {
          sent[m] = 1;
          try { if (typeof window.gtag === 'function') window.gtag('event', 'scroll_depth', { percent: m, season_design: seasonNow }); } catch (e) {}
        }
      });
    }
    var t = null;
    window.addEventListener('scroll', function () { if (!t) t = setTimeout(function () { t = null; check(); }, 400); }, { passive: true });
  })();

  var q = location.search.match(/[?&]season=([a-z0-9-]+)/i);
  var fixed = q ? q[1].toLowerCase() : String(CFG.season || 'auto').toLowerCase();
  if (fixed !== 'auto') { apply(fixed); report(fixed, !!q); return; }
  fetch('seasons.csv', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) { var n = pickFromCsv(t); apply(n); report(n, false); })
    .catch(function () { report('none', false); /* 予定表が読めないときは、飾りなし（いつものサイトのまま） */ });
})();

/*
  ぐるり まれに現れるもの（2026-12-19・G）
  何度来ても、少しずつ違う。見る方の端末の時刻（朝・昼・夕方・夜）で、まれに現れるものが変わる。ページの色は変えない（G：時間で色が変わるのは見にくいのでなし）
  - 朝（5〜9時台）：すずめが2羽ちょんちょん／昼（10〜15時台）・夕方（16〜18時台）：猫が画面の下を歩く／夜（19〜4時台）：流れ星か、フクロウ（半分ずつ）
  - 1回の訪問（タブを閉じるまで）に1度まで・およそ6回に1回。季節の飾りとは別に重なる。動きを減らす設定の方には出さない
  - これから：季節ごとに、まれなものを入れかえていく（RARE の表に足す）
  - 確認用：?time=morning|day|evening|night、?rare=star|owl|sparrow|cat（かならず出る）
  - GA4：time_of_day をすべてのイベントに付ける。まれなものが出たら rare_event（kind）
*/
(function () {
  'use strict';
  var q = location.search;
  var force = (q.match(/[?&]time=(morning|day|evening|night)/) || [])[1];
  var h = new Date().getHours();
  var tod = force || (h >= 5 && h < 10 ? 'morning' : h < 16 && h >= 10 ? 'day' : h >= 16 && h < 19 ? 'evening' : 'night');
  var root = document.documentElement;
  root.classList.add('t-' + tod);
  try { if (typeof window.gtag === 'function') window.gtag('set', { time_of_day: tod }); } catch (e) {}

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function el(tag, cls, html) { var e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); if (html) e.innerHTML = html; return e; }

  ready(rare);

  // 猫（2026-12-19 G：もっとかわいく）。茶トラ・まるい顔・大きな目・ほっぺ。途中で立ち止まって、こちらを見て首をかしげる
  var CAT = '<svg viewBox="0 0 130 92" xmlns="http://www.w3.org/2000/svg">'
    + '<g class="t-heart"><path d="M112 9c-2.4-3.6-7.4-1.4-6 2.4L112 17l6-5.6c1.4-3.8-3.6-6-6-2.4z" fill="#F07C8E"/></g>'
    + '<g class="t-cat-body">'
    + '<g class="t-tail"><path d="M34 56C16 54 10 40 15 27c2.6-6.6 10-6.4 10-.6" stroke="#F2AE6B" stroke-width="8" stroke-linecap="round" fill="none"/>'
    + '<path d="M34 56C16 54 10 40 15 27c2.6-6.6 10-6.4 10-.6" stroke="#DD8A45" stroke-width="8" stroke-dasharray="3 7" fill="none"/></g>'
    + '<g class="t-legs-b" fill="#E39A57"><rect x="44" y="62" width="9" height="17" rx="4.5"/><rect x="76" y="62" width="9" height="17" rx="4.5"/></g>'
    + '<ellipse cx="60" cy="60" rx="30" ry="17" fill="#F2AE6B"/>'
    + '<path d="M48 45c2.4 5 2.4 9 0 13M58 44c2.4 5 2.4 10 0 14M68 45c2.4 5 2.4 9 0 13" stroke="#E08E48" stroke-width="3.4" stroke-linecap="round" fill="none"/>'
    + '<ellipse cx="68" cy="68" rx="16" ry="8" fill="#FFF6EC"/>'
    + '<g class="t-legs-a" fill="#F2AE6B"><rect x="36" y="64" width="9.5" height="18" rx="4.75"/><rect x="68" y="64" width="9.5" height="18" rx="4.75"/></g>'
    + '<g fill="#FFF6EC"><ellipse cx="40.8" cy="81" rx="5.4" ry="3.2"/><ellipse cx="72.8" cy="81" rx="5.4" ry="3.2"/></g>'
    + '<g class="t-cat-head">'
    + '<path d="M80 33L81 11l17 13z" fill="#F2AE6B"/><path d="M84 28l1-10 8.4 6.6z" fill="#F7B8B8"/>'
    + '<path d="M118 33l1-22-17 13z" fill="#F2AE6B"/><path d="M114 28l-1-10-8.4 6.6z" fill="#F7B8B8"/>'
    + '<ellipse cx="99" cy="40" rx="23" ry="20" fill="#F2AE6B"/>'
    + '<path d="M93 22v6M99 21v7.4M105 22v6" stroke="#E08E48" stroke-width="2.6" stroke-linecap="round"/>'
    + '<ellipse cx="99" cy="49" rx="12" ry="8.4" fill="#FFF6EC"/>'
    + '<g class="t-cat-eye"><ellipse cx="90" cy="39" rx="3.8" ry="4.8" fill="#3A2A24"/><ellipse cx="108" cy="39" rx="3.8" ry="4.8" fill="#3A2A24"/>'
    + '<circle cx="91.4" cy="37.2" r="1.6" fill="#fff"/><circle cx="109.4" cy="37.2" r="1.6" fill="#fff"/><circle cx="89" cy="41" r=".8" fill="#fff"/><circle cx="107" cy="41" r=".8" fill="#fff"/></g>'
    + '<ellipse cx="84.6" cy="47" rx="4" ry="2.4" fill="#F7A1A8" fill-opacity=".75"/><ellipse cx="113.4" cy="47" rx="4" ry="2.4" fill="#F7A1A8" fill-opacity=".75"/>'
    + '<path d="M97 45.4h4l-2 2.4z" fill="#E98A9A"/>'
    + '<path d="M99 47.8q-1.8 3-4.4 1.4M99 47.8q1.8 3 4.4 1.4" stroke="#3A2A24" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
    + '<path d="M86 50l-9 1.4M86.4 52.4l-8 3.4M112 50l9 1.4M111.6 52.4l8 3.4" stroke="#C49A74" stroke-width=".9" stroke-linecap="round"/>'
    + '</g></g></svg>';
  var OWL = '<svg viewBox="0 0 80 96" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M8 92h64" stroke="#6B4F3F" stroke-width="5" stroke-linecap="round"/>'
    + '<g class="t-owl-b"><path d="M16 30l-2-16 12 8M64 30l2-16-12 8" fill="#8A6A50"/>'
    + '<ellipse cx="40" cy="56" rx="26" ry="32" fill="#8A6A50"/><ellipse cx="40" cy="64" rx="17" ry="22" fill="#E9D7BB"/>'
    + '<path d="M30 58q4 3 8 0M42 64q4 3 8 0M30 70q4 3 8 0M42 76q4 3 8 0" stroke="#B89A78" stroke-width="1.6" fill="none"/>'
    + '<circle cx="28" cy="38" r="10" fill="#F7F2EA"/><circle cx="52" cy="38" r="10" fill="#F7F2EA"/>'
    + '<g class="t-owl-eye"><circle cx="28" cy="38" r="5" fill="#2E2A28"/><circle cx="52" cy="38" r="5" fill="#2E2A28"/><circle cx="26.5" cy="36.5" r="1.5" fill="#fff"/><circle cx="50.5" cy="36.5" r="1.5" fill="#fff"/></g>'
    + '<path d="M36 46l4 6 4-6z" fill="#D9A93B"/><path d="M30 88l-2 4M36 88v4M44 88v4M50 88l2 4" stroke="#D9A93B" stroke-width="2" stroke-linecap="round"/></g></svg>';
  var SPARROW = '<svg viewBox="0 0 60 44" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M8 26l-8 4 10 2z" fill="#7A5A44"/><ellipse cx="26" cy="26" rx="16" ry="11" fill="#A07A5A"/><ellipse cx="26" cy="31" rx="11" ry="6" fill="#EFE3D3"/>'
    + '<circle cx="40" cy="17" r="9" fill="#8A5E40"/><ellipse cx="42" cy="21" rx="5" ry="3" fill="#F7F2EA"/><circle cx="44" cy="15" r="1.6" fill="#2E2A28"/>'
    + '<path d="M48 17l6 2-6 2z" fill="#3A2A24"/><path d="M22 22c4-4 10-4 14 0" stroke="#6E4A33" stroke-width="2" fill="none"/>'
    + '<path d="M24 36v6M30 36v6" stroke="#6E4A33" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function rare() {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var want = (q.match(/[?&]rare=(star|owl|sparrow|cat)/) || [])[1];
    if (still && !want) return;
    var RARE = { morning: ['sparrow'], day: ['cat'], evening: ['cat'], night: ['star', 'owl'] };   // 季節ごとに入れかえるときは、ここに足す
    var list = RARE[tod], kind = want || list[Math.floor(Math.random() * list.length)];
    if (!want) {
      var seen = false; try { seen = sessionStorage.getItem('gururi_rare') === '1'; } catch (e) {}
      if (seen || Math.random() > 1 / 6) return;
    }
    try { sessionStorage.setItem('gururi_rare', '1'); } catch (e) {}
    setTimeout(function () {
      var box;
      if (kind === 'star') box = el('div', 't-rare t-shoot', '<i></i>');
      else if (kind === 'owl') box = el('div', 't-rare t-owl', OWL);
      else if (kind === 'sparrow') box = el('div', 't-rare t-sparrow', '<span>' + SPARROW + '</span><span>' + SPARROW + '</span>');
      else box = el('div', 't-rare t-cat', CAT);
      document.body.appendChild(box);
      if (kind === 'cat') {   // 画面のまんなかあたりで、立ち止まってこちらを見る
        setTimeout(function () { box.classList.add('is-pause'); }, 6200);
        setTimeout(function () { box.classList.remove('is-pause'); }, 9000);
      }
      try { if (typeof window.gtag === 'function') window.gtag('event', 'rare_event', { kind: kind, time_of_day: tod }); } catch (e) {}
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, kind === 'cat' ? 19000 : 16000);
    }, want ? 800 : 4000 + Math.random() * 10000);
  }
})();
