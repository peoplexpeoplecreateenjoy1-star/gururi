/*
  ぐるりマルシェ（お取り寄せ・ご予約のページ）2027-01-01 公開予定（2026-12-13・G決定）
  原点：たらいの水の原理とお客様第一主義。見る方が、おうちから、ひばりヶ丘のお店で買ったり予約したりできるように。

  ・載るのは、公開用シートで次をすべて満たすお店だけ：
      「ぐるりメンバープラス」の列が ○（はい・プラス など）／「マルシェ」の列が「載せない」でない／
      「マルシェのボタン1のURL」か「マルシェのボタン2のURL」がある
  ・2026-12-13 G：お店を「マルシェの屋台」として見せる（ひさし・看板・買うためのボタン）。
      ボタンはお店のカードのリンクと同じく2つまで。ボタンの名前はお店が決める（例：焼き菓子を買う／教室を予約する）。
      名前が空のときは「お店のページへ」。昔の列（ネットショップのURL・予約のURL）にだけ書いてあるときも出す
  ・見る方向けのページには、プランの名前や「有料のお店」のような説明は書かない（G）
  ・ぐるりは代金を預からない。手数料もない。ボタンはお店のページへ飛ぶだけ
  ・並び順は開くたびに入れ替え（お金や数で順位をつけない）
  ・載るお店が0店のあいだは、上のタブ・メニュー・フッターの「ぐるりマルシェ」を出さない（G 2026-12-13）。
      トップ（index.html）でお店のデータを読んだときに数を覚え（localStorage）、ほかのページはそれを見て出す。
      覚えていないとき・半日たったときだけ、ほかのページでも静かに読み直す
  ・config.js の marche を "show" にすると0店でも出す、"hide" にすると出さない（ふだんは "auto"）
  ・GA4：marche_click（shop_name・link_type＝button1／button2・link_url）、marche_card（shop_name）
*/
(function () {
  var CFG = window.GURURI_CONFIG || {};
  var I18N = window.GURURI_I18N || { lang: 'ja', t: function (k) { return k; }, word: function (w) { return w; } };
  var T = function (k, v) { return I18N.t(k, v); };
  var KEY = 'gururi_marche';
  var STALE = 12 * 3600 * 1000;

  /* ───── お店のデータ（サイトと同じCSV）からマルシェのお店を選ぶ ───── */
  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    text = String(text || '').replace(/^﻿/, '');
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  var YES = /^(○|〇|◯|はい|yes|true|on|1|プラス|メンバープラス|ぐるりメンバープラス|加入|加入中|参加)$/i;
  var NO = /^(載せない|出さない|×|✕|no|false|off|しない|休み|お休み)$/i;
  function url(v) { v = String(v || '').trim(); return /^https?:\/\/\S+$/i.test(v) ? v : ''; }
  function photoSrc(p) {
    var gh = p.match(/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/photos\/(.+)$/i);
    if (gh) return 'photos/' + gh[1];
    if (/^https?:\/\//i.test(p)) return p;
    return 'photos/' + p.replace(/^\/?photos\//, '').split('/').map(encodeURIComponent).join('/');
  }
  // ボタン（2つまで）：[{ n: 番号, name: お店が決めた名前, url }]
  function btns(r, col) {
    var out = [];
    [1, 2].forEach(function (i) {
      var u = url(col(r, 'マルシェのボタン' + i + 'のURL'));
      if (u) out.push({ n: i, name: col(r, 'マルシェのボタン' + i + 'の名前'), url: u });
    });
    if (!out.length) {   // 昔の列（2026-12-13 午前の v49）にだけ書いてあるとき
      var s = url(col(r, 'ネットショップのURL')), v = url(col(r, '予約のURL'));
      if (s) out.push({ n: 1, name: '', url: s, legacy: 'shop' });
      if (v) out.push({ n: out.length + 1, name: '', url: v, legacy: 'reserve' });
    }
    return out;
  }
  function pick(text) {
    var rows = parseCSV(text);
    if (!rows.length) return [];
    var head = rows.shift().map(function (h) { return String(h).trim(); });
    var col = function (r, n) { var i = head.indexOf(n); return i < 0 ? '' : String(r[i] || '').trim(); };
    return rows.filter(function (r) {
      return col(r, '店名') && col(r, '公開') !== '非公開' && col(r, '公開') !== 'FALSE' &&
        YES.test(col(r, 'ぐるりメンバープラス')) && !NO.test(col(r, 'マルシェ')) &&
        btns(r, col).length;
    }).map(function (r) {
      var photos = col(r, '写真').split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(Boolean);
      var top = col(r, 'トップの写真').split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(Boolean);
      return {
        name: col(r, '店名'), genre: col(r, 'ジャンル'), kind: col(r, '種類'), city: col(r, '市'),
        btns: btns(r, col),
        text: col(r, 'マルシェのひとこと'),
        photo: (top[0] || photos[0]) ? photoSrc(top[0] || photos[0]) : '',
        tr: ['en', 'ko', 'zh'].reduce(function (o, lg) {
          o[lg] = { name: col(r, '店名_' + lg), kind: col(r, '種類_' + lg), text: col(r, 'マルシェのひとこと_' + lg),
            b1: col(r, 'マルシェのボタン1の名前_' + lg), b2: col(r, 'マルシェのボタン2の名前_' + lg) };
          return o;
        }, {})
      };
    });
  }

  /* ───── 上のタブ・メニュー・フッターの「ぐるりマルシェ」を出す／しまう ───── */
  function remember(n) { try { localStorage.setItem(KEY, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {} }
  function recall() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function show(on) {
    if (CFG.marche === 'show') on = true;
    if (CFG.marche === 'hide') on = false;
    document.documentElement.classList.toggle('has-marche', !!on);
    document.querySelectorAll('[data-marche]').forEach(function (el) { el.hidden = !on; });
  }
  function load() {
    var u = CFG.sheetCsvUrl;
    var get = function (x) { return fetch(x, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); };
    return (u ? get(u) : Promise.reject()).catch(function () { return get('data/shops.csv'); });
  }

  var page = document.body.getAttribute('data-page');
  var mem = recall();
  show(mem && mem.n > 0);

  // トップ：app.js が読んだお店のデータから数える（読み直さない）
  if (page === 'index') {
    var fromIndex = function () { if (window.GURURI_CSV_TEXT) { var n = pick(window.GURURI_CSV_TEXT).length; remember(n); show(n > 0); } };
    if (window.GURURI_CSV_TEXT) fromIndex(); else document.addEventListener('gururi:shops', fromIndex);
  } else if (page !== 'marche' && (!mem || Date.now() - mem.t > STALE)) {
    // ほかのページ：覚えていないとき・半日たったときだけ、ページが落ち着いてから静かに読み直す
    var later = window.requestIdleCallback || function (f) { setTimeout(f, 1500); };
    window.addEventListener('load', function () { later(function () { load().then(function (t) { var n = pick(t).length; remember(n); show(n > 0); }).catch(function () {}); }); });
  }

  /* ───── ぐるりマルシェのページ ───── */
  if (page !== 'marche') return;
  var list = document.getElementById('mk-list');
  var empty = document.getElementById('mk-empty');
  var loading = document.getElementById('mk-loading');
  if (!list) return;
  var shops = [];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function loc(s, k) { var lg = I18N.lang; return (lg !== 'ja' && s.tr[lg] && s.tr[lg][k]) || ''; }
  function nameOf(s) {
    var lg = I18N.lang;
    return (lg !== 'ja' && (s.tr[lg].name || (I18N.shopName && I18N.shopName(s.name)) || s.tr.en.name)) || s.name;
  }
  function ga(ev, p) { try { if (typeof gtag === 'function') gtag('event', ev, p); } catch (e) {} }
  var ICON_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';

  // ひさしの色：テラコッタ・緑・はちみつ色を順に（並び順は毎回入れ替わるので、色でお店を区別しない）
  var AWN = ['terra', 'green', 'honey'];
  function btnLabel(s, b) {
    var lg = I18N.lang, tr = lg !== 'ja' && s.tr[lg] && s.tr[lg]['b' + b.n];
    if (tr) return tr;
    if (b.name) return b.name;
    if (b.legacy === 'shop') return T('mk.toShop');
    if (b.legacy === 'reserve') return T('mk.toReserve');
    return T('mk.toPage');
  }
  function card(s, i) {
    var nm = nameOf(s), orig = nm !== s.name ? '<span class="mk-orig">' + esc(s.name) + '</span>' : '';
    var meta = [loc(s, 'kind') || I18N.word(s.genre), I18N.word(s.city)].filter(Boolean).join('・');
    var text = loc(s, 'text') || s.text;
    var btns = s.btns.map(function (b, k) {
      return '<a class="mk-btn' + (k ? ' mk-btn-2' : '') + '" href="' + esc(b.url) + '" target="_blank" rel="noopener" data-mk-go="' + b.n + '">'
        + '<span>' + esc(btnLabel(s, b)) + '</span>' + ICON_OUT + '</a>';
    }).join('');
    return '<article class="mk-stall mk-awn-' + AWN[i % AWN.length] + '" data-mk-name="' + esc(s.name) + '">'
      + '<div class="mk-awning" aria-hidden="true"></div>'
      + '<div class="mk-sign"><h2 class="mk-name">' + esc(nm) + orig + '</h2>' + (meta ? '<p class="mk-meta">' + esc(meta) + '</p>' : '') + '</div>'
      + '<div class="mk-pic">' + (s.photo ? '<img src="' + esc(s.photo) + '" alt="" loading="lazy" decoding="async">' : '') + '</div>'
      + '<div class="mk-body">'
      + (text ? '<p class="mk-text">' + esc(text) + '</p>' : '')
      + '<div class="mk-btns">' + btns + '</div>'
      + '<a class="mk-card-link" href="index.html?shop=' + encodeURIComponent(s.name) + '" data-mk-card>' + esc(T('mk.toCard')) + '</a>'
      + '</div></article>';
  }
  function render() {
    list.innerHTML = shops.map(card).join('');
    empty.hidden = !!shops.length;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  list.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var box = a.closest('[data-mk-name]'), name = box ? box.getAttribute('data-mk-name') : '';
    if (a.hasAttribute('data-mk-go')) ga('marche_click', { shop_name: name, link_type: 'button' + a.getAttribute('data-mk-go'), link_url: a.href });
    else if (a.hasAttribute('data-mk-card')) ga('marche_card', { shop_name: name });
  });
  document.addEventListener('gururi:lang', function () { if (shops.length) render(); });

  load().then(function (t) {
    shops = shuffle(pick(t));
    remember(shops.length); show(shops.length > 0);
    // 2026-12-15（SEOの点検）：載るお店が0軒のあいだは、marche.html の head に noindex がある。
    // 1軒目が載ったら、ここで外す（Google が読み直すときのため）。ただし Google は最初の HTML の noindex を見て
    // 読むのをやめることがあるので、1軒目が載ったら marche.html の noindex の1行を消し、sitemap.xml に戻す（手順はノート）。
    var rb = document.querySelector('meta[name="robots"][data-until-marche]');
    if (rb && shops.length) { rb.parentNode.removeChild(rb); try { console.info('[ぐるりマルシェ] お店が載ったので noindex を外しました。marche.html の noindex の行を消し、sitemap.xml に戻してください。'); } catch (e) {} }
    loading.hidden = true;
    render();
  }).catch(function () {
    loading.textContent = T('error');
  });
})();
