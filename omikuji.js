/* 寄り道おみくじ（2026-12-06・G決定）
   原点：たらいの水の原理とお客様第一主義。見る人が、まだ知らなかったお店にふと出会えるように。
   - 入り口：上のメニューの2段目（横にスライドできる帯。項目は下の STRIP に足す）と、右上のメニュー（≡）の中。
   - 開き方：まん中の窓。押すと、筒を振る → ひっくり返す → トントン → くじの棒が出る → 紙が開く（約4.5秒）。
   - 1日1回（端末ごと・日本時間の0時で切りかえ）。localStorage「gururi_omikuji」に { d: 日付, name: 店名 } を残す。
   - 出し方：毎回まったくのランダム。おみくじに出るお店すべてが同じ確率（プランで出やすさを変えることはしない）。
   - シートの「おみくじ」列：空欄＝参加。「出さない」と書いたお店は出ない。
   - 出たあと：お店のカードへ／気になる（カードのハートと同じ仕組み）・画像で保存・共有する（3つを同じ大きさで1列に。パズルと同じ並び。2026-12-07）。
   - お店の一覧があるのはトップ（index.html）だけ。ほかのページの入り口は index.html#omikuji へ移って開く。
   - 2026-12-19・G：ほんとうのおみくじに。運勢（大吉〜末吉。凶はなし）→ 今日のことば → 寄り道・出会い・ひと休み →
     ラッキーカラーとラッキーアイテム →「◯◯にちなんで」おすすめのお店。
     ・お店は今までどおり全店が同じ確率。運勢とは別々に決める（運勢でお店を比べない）
     ・ラッキーアイテムは、そのお店の店名・種類・紹介文に書いてあるものだけ（下の ITEMS）。見つからないときはジャンルの言葉。
       間違った情報は出さない（G）。ラッキーカラーは運勢の一部で、お店のことは言わない
     ・その日の結果（運勢・ことば・色・アイテム）は localStorage にいっしょに残し、開きなおしても同じものを出す */
(function () {
  var I18N = window.GURURI_I18N;
  if (!I18N) return;
  function T(k, v) { return I18N.t(k, v); }
  var KEY = 'gururi_omikuji';
  var PAGE = document.body.getAttribute('data-page');
  var onIndex = PAGE === 'index';
  // 2026-12-13 夜・G：まん中の窓ではなく、おみくじのページ（omikuji.html）で開く。ほかのページの入口は omikuji.html へ移るだけ
  var INLINE = PAGE === 'omikuji';
  var HERE_KEY = { visit: 'visit', news: 'news', idobata: 'ido', omikuji: 'omikuji', puzzle: 'games', block: 'games', games: 'games' }[PAGE] || '';   // スライドパズルのページでも「ゲーム」をいまいる色に
  function ga(name, p) { try { if (typeof gtag === 'function') gtag('event', name, p || {}); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function saved() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.d === jstDay() ? v : null; } catch (e) { return null; } }
  function reduceMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  var ICON = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M11 2.5v6"/><path d="M6.5 8.5 12 7l5.5 1.5V20q-5.5 2-11 0z"/><path d="M9.5 12h5"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bm" d="M12 20.3c-.3 0-7.6-4.5-9.3-9.4C1.5 7.4 3.7 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.6 0 5.8 3.4 4.6 6.9-1.7 4.9-9 9.4-9.3 9.4z"/></svg>';
  var DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4l7 7-7 7v-4.2c-5.2 0-8.4 1.6-11 5.2 1-5.4 4-10.3 11-11.3V4z"/></svg>';   // カードの共有と同じ形
  var PZ = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><path d="M14.5 17h5" stroke-linecap="round" stroke-dasharray="1.5 2.5"/></svg>';
  function tube() {
    var tag = T('omk.tube').split('');
    return '<svg class="omk-tube" viewBox="0 0 110 150" aria-hidden="true">' +
      '<path d="M24 44 L55 36 L86 44 L86 136 Q55 146 24 136 Z" fill="#D46A3C"/><path d="M24 44 L55 52 L86 44 L55 36 Z" fill="#B85C38"/>' +
      '<ellipse cx="55" cy="44" rx="7" ry="3" fill="#3A2A24" opacity=".55"/><path d="M55 52 L55 141" stroke="#B85C38" stroke-width="1.2"/>' +
      '<rect x="33" y="64" width="44" height="60" rx="4" fill="#FFF8F0"/>' +
      tag.slice(0, 3).map(function (ch, i) { return '<text x="55" y="' + (80 + i * 17) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#3A2A24" font-family="Zen Maru Gothic, sans-serif">' + esc(ch) + '</text>'; }).join('') +
      '<circle cx="40" cy="70" r="2" fill="#5E9A4E"/><circle cx="70" cy="118" r="2" fill="#D46A3C"/></svg>';
  }

  // ===== 入り口：上のメニューの2段目（横にスライドできる帯） =====
  // 項目が増えたら、ここに足す（例：パズル、オンラインショップ）。押したときの動きは attr で決める
  var CPN = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h14a1.5 1.5 0 0 1 1.5 1.5V10a2 2 0 0 0 0 4v2.5A1.5 1.5 0 0 1 19 18H5a1.5 1.5 0 0 1-1.5-1.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6.5v11" stroke-dasharray="1.6 2.2" stroke-linecap="round"/></svg>';
  // 並び：クーポン・寄り道おみくじ・スライドパズル（2026-12-07・G。いちばん良い場所に、まず役に立つクーポンを）
  // 2026-12-13 夜・G：みんなでつくる ぐるり の3つを足す。並び：クーポン・行ってきました・おみくじ・スライドパズル・ニュース・井戸端会議
  //   （6つになると、スマホで最初に見えるのは前の3つほど。参加の入口の「行ってきました」を前の方に混ぜた）。href のあるものはページへ移る
  var VISIT = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 3.5c1.7 0 2.6 1.8 2.6 4s-.9 4.5-2.6 4.5S4.9 9.7 4.9 7.5s.9-4 2.6-4z"/><path d="M5.6 14.2h3.8M5.9 15.8c0 1.4.7 2.2 1.6 2.2s1.6-.8 1.6-2.2"/><path d="M16.5 7c1.7 0 2.6 1.8 2.6 4s-.9 4.5-2.6 4.5-2.6-2.3-2.6-4.5.9-4 2.6-4z"/><path d="M14.6 17.7h3.8M14.9 19.3c0 1.4.7 2.2 1.6 2.2s1.6-.8 1.6-2.2"/></svg>';
  var NEWS = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h13v12a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v9a2 2 0 0 1-4 0"/><path d="M7 9h7M7 12h7M7 15h4"/></svg>';
  var IDO = '<svg class="omk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h14v6.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5z"/><path d="M5 16h14"/><path d="M6 13V8M18 13V8M4 8h16"/><path d="M12 8v3"/><path d="M8.5 2.5h4a1.5 1.5 0 0 1 1.5 1.5v.5a1.5 1.5 0 0 1-1.5 1.5H11l-1.5 1.2V6H8.5A1.5 1.5 0 0 1 7 4.5V4a1.5 1.5 0 0 1 1.5-1.5z"/></svg>';
  var STRIP = [
    // 2026-12-19・G：行ってきましたがまだ0件のあいだは、更新のあるニュースを2番目に（クーポン・ニュース・おみくじ…）
    { key: 'coupon', label: 'strip.coupon', icon: CPN, attr: 'data-strip-coupon' },
    { key: 'news', label: 'nav.news', icon: NEWS, href: 'news.html' },
    { key: 'omikuji', label: 'strip.omikuji', icon: ICON, href: 'omikuji.html' },   // 2026-12-13 夜：ページに
    { key: 'games', label: 'nav.games', icon: PZ, href: 'games.html' },              // ゲーム（2026-12-23・G：スライドパズルの入口を「ゲーム」ひとつに。選ぶページ games.html へ）
    { key: 'visit', label: 'nav.visit', icon: VISIT, href: 'visit.html' },
    { key: 'ido', label: 'nav.ido', icon: IDO, href: 'idobata.html' }
  ];
  var nav = document.querySelector('.hd-in .nav'), row = null;
  function edge() {
    if (!row) return;
    row.classList.toggle('has-more', row.scrollWidth - row.clientWidth - row.scrollLeft > 4);
    row.classList.toggle('has-less', row.scrollLeft > 4);
  }
  function drawStrip() {
    if (!row) return;
    row.setAttribute('aria-label', T('omk.strip'));
    row.innerHTML = STRIP.map(function (it) {
      if (it.href) return '<a href="' + it.href + '" data-strip="' + it.key + '"' + (it.key === HERE_KEY ? ' aria-current="page"' : '') + '>' + it.icon + '<span>' + esc(T(it.label)) + '</span></a>';
      return '<button type="button" ' + it.attr + ' data-strip="' + it.key + '">' + it.icon + '<span>' + esc(T(it.label)) + '</span></button>';
    }).join('');
    edge();
  }
  if (nav) {
    row = document.createElement('div'); row.className = 'omk-nav2'; row.setAttribute('role', 'group');
    nav.appendChild(row);
    row.addEventListener('scroll', edge, { passive: true }); window.addEventListener('resize', edge);
    drawStrip();
    // 帯の位置を、ページを移っても同じに（2026-12-13 夜・G：右へすべらせてニュースを押したら、ニュースのページでもそのまま）
    // 位置はこの画面を開いているあいだだけ覚える（sessionStorage）。覚えていないときは、いまのページの項目が見えるところへ
    var SK = 'gururi_strip_x';
    var keep = function () { try { sessionStorage.setItem(SK, String(Math.round(row.scrollLeft))); } catch (x) {} };
    var x0 = null; try { x0 = sessionStorage.getItem(SK); } catch (x) {}
    // 2026-12-20・G：いま開いているページの項目（おみくじ・パズル・ニュースなど）があるときは、いつもその項目を真ん中へ
    //   （右上のメニューから開いたときも、帯の外に隠れないように）。端の項目は、すべれるところまで。ないページ（お店をさがすなど）は、覚えた位置へ
    var put = function () {
      var h = row.querySelector('[aria-current="page"]');
      if (h) row.scrollLeft = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, h.offsetLeft - (row.clientWidth - h.offsetWidth) / 2));
      else if (x0 !== null) row.scrollLeft = Number(x0) || 0;
      edge();
    };
    put(); requestAnimationFrame(put);
    window.addEventListener('load', put);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(put);   // 文字の読み込みで幅が変わったあとも
    row.addEventListener('scroll', keep, { passive: true });
    row.addEventListener('click', keep);
  }

  // ===== 窓 =====
  var box = document.createElement('div'); box.className = INLINE ? 'omk omk-inline' : 'omk'; box.hidden = true;
  (INLINE && document.getElementById('game') || document.body).appendChild(box);
  function frame() {
    box.innerHTML = '<div class="omk-back" data-omk-close></div><div class="omk-box" role="dialog" aria-modal="true" aria-label="' + esc(T('omk.name')) + '">' +
      '<button type="button" class="omk-x" data-omk-close aria-label="' + esc(T('omk.close')) + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="omk-in"></div></div>';
    return box.querySelector('.omk-in');
  }
  var inner = null, cur = null, curF = null, busy = false, lastFocus = null;

  function api() { return window.GURURI_SHOPS || null; }
  function pool() { var a = api(); return a ? a.omikuji() : []; }
  function byName(n) { var l = pool(); for (var i = 0; i < l.length; i++) if (l[i].name === n) return l[i]; return null; }


  // ===== 運勢（2026-12-19・G）=====
  // 出やすさ：大吉2割・中吉2割・小吉2割・吉2.5割・末吉1.5割（凶はなし）
  var RANKW = [20, 20, 20, 25, 15];
  // ラッキーアイテム：[日本語, English, 한국어, 中文, 探すことば…]。上ほど先に、店名・種類から探す。
  // 店名・種類になければ、紹介文の中でいちばん先に出てくるもの（お店のいちばんの話題）を選ぶ
  var ITEMS = [
    ['米粉パン', 'Rice flour bread', '쌀가루 빵', '米粉麵包', '米粉パン'],
    ['ベーグル', 'Bagels', '베이글', '貝果', 'ベーグル'],
    ['たい焼き', 'Taiyaki', '붕어빵(다이야키)', '鯛魚燒', 'たい焼き', 'たいやき'],
    ['豚汁', 'Pork miso soup', '돼지고기 된장국', '豬肉味噌湯', '豚汁'],
    ['ジビエ', 'Game meat', '지비에', '野味', 'ジビエ', 'じびえ'],
    ['国産の鶏', 'Japanese chicken', '국산 닭', '日本國產雞', '国産鶏', '国産の鶏'],
    ['麹', 'Koji', '누룩(코지)', '麴', '麹', '麴'],
    ['焼き菓子', 'Baked sweets', '구움과자', '烘焙點心', '焼き菓子', '焼菓子'],
    ['パン', 'Bread', '빵', '麵包', 'パン'],
    ['お菓子', 'Sweets', '과자', '點心', 'お菓子'],
    ['ジェラート', 'Gelato', '젤라토', '義式冰淇淋', 'ジェラート'],
    ['コーヒー', 'Coffee', '커피', '咖啡', 'コーヒー', '珈琲'],
    ['野菜', 'Vegetables', '채소', '蔬菜', '野菜'],
    ['器', 'Tableware', '그릇', '器皿', '器', '陶芸'],
    ['かばん', 'Bags', '가방', '包包', 'かばん', '鞄', 'バッグ'],
    ['花', 'Flowers', '꽃', '花', 'お花', '花屋', '花に', '花を', '生花', 'フラワー'],
    ['ハンドメイド', 'Handmade things', '핸드메이드', '手作物', 'ハンドメイド'],
    ['筆', 'Brush', '붓', '毛筆', '書道'],
    ['暗算', 'Mental math', '암산', '心算', '暗算'],
    ['そろばん', 'Abacus', '주판', '算盤', 'そろばん'],
    ['空手', 'Karate', '가라테', '空手道', '空手'],
    ['記念の写真', 'A memorial photo', '기념사진', '紀念照', 'フォトスタジオ', '写真館'],
    ['クルマ', 'A car', '자동차', '汽車', 'レンタカー'],
    ['ヘアスタイル', 'Hairstyle', '헤어스타일', '髮型', '美容室', 'ヘアサロン', '美容院'],
    ['日用品', 'Daily goods', '생활용품', '日用品', '日用品']
  ];
  // 店名・種類・紹介文に何も見つからないとき：ジャンルの言葉（そのジャンルのお店なら、まちがいにならない言葉）
  var GITEMS = {
    'パン・お菓子': ['パンやお菓子', 'Bread or sweets', '빵이나 과자', '麵包或點心'],
    '食事・カフェ': ['ごはんやお茶', 'A meal or a cup of tea', '식사나 차', '餐點或茶'],
    '雑貨・ギフト': ['雑貨や贈りもの', 'Goods or a gift', '잡화나 선물', '雜貨或禮物'],
    '教室・体験': ['習いごと', 'Learning something new', '배우기', '學習才藝'],
    '暮らし': ['暮らしの手助け', 'A helping hand for daily life', '생활의 도움', '生活的好幫手']
  };
  var COLORS = ['#C8473D', '#C8873A', '#8DB255', '#7FB2DA', '#F0B3C2', '#E8B032', '#2E4A7A', '#EDE3CF'];
  var NG = /フライパン|パンケーキ|パンダ|パンツ|パンフ|パンチ/g;   // 「パン」とまちがえないように
  function itemFor(o) {
    var strong = String(o.orig || '') + ' ' + String(o.kind || ''), text = String(o.text || '');
    strong = strong.replace(NG, '　'); text = text.replace(NG, '　');
    for (var i = 0; i < ITEMS.length; i++) for (var k = 4; k < ITEMS[i].length; k++) if (strong.indexOf(ITEMS[i][k]) >= 0) return i;
    var best = -1, at = Infinity;
    for (i = 0; i < ITEMS.length; i++) for (k = 4; k < ITEMS[i].length; k++) { var p = text.indexOf(ITEMS[i][k]); if (p >= 0 && p < at) { at = p; best = i; } }
    return best >= 0 ? best : 'g';
  }
  function itemText(o) {
    var n = { ja: 0, en: 1, ko: 2, zh: 3 }[I18N.lang] || 0, it = itemFor(o);
    if (it === 'g') return (GITEMS[o.genre] || GITEMS['暮らし'])[n];
    return ITEMS[it][n];
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function newFortune() {
    var x = Math.random() * 100, r = 0, acc = 0;
    for (; r < RANKW.length; r++) { acc += RANKW[r]; if (x < acc) break; }
    if (r >= RANKW.length) r = RANKW.length - 1;
    return { r: r, m: rnd(2), l: [rnd(3), rnd(3), rnd(3)], c: rnd(COLORS.length) };
  }
  function okFortune(f) { return f && f.r >= 0 && f.r < 5 && f.l && f.l.length === 3 && f.c >= 0 && f.c < COLORS.length; }
  function store(o, f) { try { localStorage.setItem(KEY, JSON.stringify({ d: jstDay(), name: o.orig, f: f })); } catch (e) {} }
  function rankText(f) { return T('omk.r' + f.r); }
  function fortuneHtml(o, f) {
    var ab = 'abc';
    return '<p class="omk-date">' + esc(T('omk.date', { date: dateText() })) + '</p>' +
      '<div class="omk-rank omk-rank-' + f.r + '"><span>' + esc(rankText(f)) + '</span></div>' +
      '<p class="omk-fmsg">' + esc(T('omk.m' + f.r + ab[f.m])) + '</p>' +
      '<dl class="omk-lines">' + [1, 2, 3].map(function (n, j) { return '<div><dt>' + esc(T('omk.l' + n)) + '</dt><dd>' + esc(T('omk.l' + n + ab[f.l[j]])) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="omk-lucky"><div><p>' + esc(T('omk.color')) + '</p><b><i style="background:' + COLORS[f.c] + '"></i>' + esc(T('omk.c' + f.c)) + '</b></div>' +
      '<div><p>' + esc(T('omk.item')) + '</p><b>' + esc(itemText(o)) + '</b></div></div>' +
      '<p class="omk-via">' + esc(T('omk.via', { item: itemText(o) })) + '</p>';
  }

  function showReady() {
    inner.innerHTML = '<p class="omk-ttl">' + esc(T('omk.name')) + '</p><p class="omk-lead">' + T('omk.lead') + '</p>' +
      '<div class="omk-stage">' + tube() + '</div>' +
      '<button type="button" class="omk-btn" data-omk-draw>' + esc(T('omk.draw')) + '</button><p class="omk-note">' + esc(T('omk.note')) + '</p>';
  }
  function showNone() {
    inner.innerHTML = '<p class="omk-ttl">' + esc(T('omk.name')) + '</p><p class="omk-lead">' + esc(T('omk.none')) + '</p>';
  }
  // 店名は、空白のところで折り返す（「米粉パンの店 コイガクボ保谷店」が途中で切れないように）
  function nameHtml(n) { return String(n).split(/[\s\u3000]+/).filter(Boolean).map(function (w) { return '<span class="nw">' + esc(w) + '</span>'; }).join(' '); }
  // ぐるりメンバープラスのお店は、紹介文のはじめ（約40字）も出す（2026-12-20）。文はお店の紹介文のまま、言いかえない
  function introHtml(o) {
    var t = String(o.intro || '').replace(/\s+/g, ' ').trim(); if (!t) return '';
    var max = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(t) ? 40 : 90;
    var cut = Array.from(t); if (cut.length > max) t = cut.slice(0, max).join('').replace(/[、。,.\s]+$/, '') + '…';
    return '<p class="omk-intro">' + esc(t) + '</p>';
  }
  function showResult(o, again, unfold, f) {
    cur = o; curF = f;
    inner.innerHTML = '<p class="omk-ttl">' + esc(T('omk.name')) + '</p>' +
      '<div class="omk-paper omk-paper-f' + (unfold ? ' is-unfold' : '') + '">' + fortuneHtml(o, f) +
      '<div class="omk-shop"><div class="omk-pic">' + (o.photo ? '<img src="' + esc(o.photo) + '" alt="' + esc(T('photo.alt', { name: o.orig })) + '">' : '<img class="omk-nopic" src="assets/logo.svg" alt="">') + '</div>' +
      '<div class="omk-shop-tx"><p class="omk-name">' + nameHtml(o.name) + '</p>' + (o.name !== o.orig ? '<p class="omk-orig" lang="ja">' + esc(o.orig) + '</p>' : '') +
      '<p class="omk-meta">' + esc(o.meta) + '</p>' + introHtml(o) + '</div></div>' +
      '<button type="button" class="omk-btn" data-omk-go>' + esc(T('omk.card')) + '</button>' +
      '<div class="gr-acts"><button type="button" class="gr-act" data-kini="' + o.i + '" data-omk-kini aria-pressed="' + (api().isKini(o.orig) ? 'true' : 'false') + '">' + HEART + '<span>' + esc(T('omk.kini')) + '</span></button>' +
      '<button type="button" class="gr-act" data-omk-save>' + DL + '<span>' + esc(T('omk.save')) + '</span></button>' +
      '<button type="button" class="gr-act" data-omk-share>' + SHARE + '<span>' + esc(T('omk.share')) + '</span></button></div>' +
      '<p class="omk-again">' + esc(T(again ? 'omk.nextAgain' : 'omk.next')) + '</p></div>';
  }

  function open() {
    if (!INLINE) { location.href = 'omikuji.html'; return; }
    if (!api()) { pendingOpen = true; return; }
    inner = frame();
    var v = saved(), o = v && byName(v.name);
    if (o) { var f = okFortune(v.f) ? v.f : newFortune(); if (!okFortune(v.f)) store(o, f); showResult(o, true, false, f); }   // 前の形で残っていた今日の結果にも、運勢を足す
    else if (pool().length) showReady(); else showNone();
    box.hidden = false;
    // 押したところに自動で枠（緑の丸）が出ないよう、ボタンに自動で操作の位置を移さない（2026-12-13 夜・G）
    requestAnimationFrame(function () { box.classList.add('is-on'); });
    ga('omikuji_open', { again: o ? 1 : 0 });
  }
  function close() {
    if (INLINE || box.hidden) return;
    box.classList.remove('is-on'); document.documentElement.classList.remove('omk-open');
    setTimeout(function () { box.hidden = true; box.innerHTML = ''; busy = false; }, 250);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function anim(el, kf, opt) { var a = el.animate(kf, Object.assign({ fill: 'forwards' }, opt)); return a.finished.catch(function () {}); }
  function draw() {
    if (busy) return;
    var l = pool(); if (!l.length) return;
    busy = true;
    var o = l[Math.floor(Math.random() * l.length)];   // 全店が同じ確率（運勢とは別々に決める）
    var f = newFortune();
    store(o, f);
    ga('omikuji_draw', { shop_name: o.orig, fortune: ['daikichi', 'chukichi', 'shokichi', 'kichi', 'suekichi'][f.r], lucky_item: itemText(o) });
    var b = inner.querySelector('[data-omk-draw]'); if (b) b.disabled = true;
    var lead = inner.querySelector('.omk-lead'); if (lead) lead.textContent = T('omk.shaking');
    var stage = inner.querySelector('.omk-stage'), tb = stage && stage.querySelector('.omk-tube');
    if (reduceMotion() || !tb || !tb.animate) { showResult(o, false, false, f); busy = false; return; }
    tb.style.transformOrigin = '50% 50%'; tb.style.position = 'relative'; tb.style.zIndex = '2';
    var fall = document.createElement('div'); fall.className = 'omk-fall'; stage.insertBefore(fall, tb);
    var glow = document.createElement('div'); glow.className = 'omk-glow'; stage.insertBefore(glow, stage.firstChild);
    var R = function (deg, y) { return { transform: 'translateY(' + (y || 0) + 'px) rotate(' + deg + 'deg)' }; };
    // 1. 振る（だんだん大きく）
    anim(tb, [R(0), R(-16, -4), R(16, -8), R(-22, -10), R(22, -12), R(-26, -14), R(24, -12), R(-18, -8), R(0, -6)], { duration: 1300, easing: 'ease-in-out' })
      .then(function () { if (lead) lead.textContent = ''; return anim(tb, [R(0, -6), R(200, -40), R(180, -34)], { duration: 650, easing: 'cubic-bezier(.3,.7,.4,1)' }); })   // 2. ひっくり返す
      .then(function () { return anim(tb, [R(180, -34), R(180, -46), R(180, -30), R(180, -46), R(180, -34)], { duration: 520, easing: 'ease-in-out' }); })   // 3. トントン
      .then(function () {   // 4. くじの棒が出る
        return anim(fall, [{ opacity: 1, transform: 'translateY(-70px)' }, { opacity: 1, transform: 'translateY(10px) rotate(2deg)', offset: .6 }, { opacity: 1, transform: 'translateY(24px) rotate(-4deg)', offset: .8 }, { opacity: 1, transform: 'translateY(18px) rotate(0)' }], { duration: 750, easing: 'cubic-bezier(.4,1.4,.6,1)' });
      })
      .then(function () {   // 5. 筒が消え、棒がまん中で光る
        anim(tb, [R(180, -34), { transform: 'translateY(-70px) rotate(180deg) scale(.8)', opacity: 0 }], { duration: 420, easing: 'ease-in' });
        anim(glow, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)' }], { duration: 500, easing: 'ease-out' });
        return anim(fall, [{ opacity: 1, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0) rotate(90deg) scale(1.3)' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.3,1)' });
      })
      .then(function () { return wait(180); })
      .then(function () { if (!box.hidden) showResult(o, false, true, f); busy = false; });   // 6. 紙が開く（CSS）
  }

  // ===== 画像で保存 =====
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function wrap(ctx, text, maxW) { var out = [], line = ''; Array.from(text).forEach(function (ch) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; }); if (line) out.push(line); return out; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function dateText() {
    var loc = { ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' }[I18N.lang] || 'ja-JP';
    try { return new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' }).format(new Date()); } catch (e) { return jstDay(); }
  }
  // 店名を、空白のところを優先して折り返す（長い語は文字で折り返す）
  function wrapName(ctx, text, maxW) {
    var out = [], line = '';
    String(text).split(/([\s　]+)/).forEach(function (part) {
      if (!part) return;
      if (/^[\s　]+$/.test(part)) { if (line) line += ' '; return; }
      if (ctx.measureText(line + part).width <= maxW) { line += part; return; }
      if (line.trim()) { out.push(line.trim()); line = ''; }
      if (ctx.measureText(part).width <= maxW) { line = part; return; }
      wrap(ctx, part, maxW).forEach(function (l, i, arr) { if (i < arr.length - 1) out.push(l); else line = l; });
    });
    if (line.trim()) out.push(line.trim());
    return out;
  }
  function makeImage(o) {
    var W = 1080, F = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 60px "Zen Maru Gothic"'), document.fonts.load('700 30px "Zen Maru Gothic"')]).catch(function () {}) : Promise.resolve();
    return fonts.then(function () { return Promise.all([loadImg(o.photo), loadImg('assets/' + (I18N.lang === 'ja' ? 'logo' : 'logo-en') + '.svg')]); })
      .then(function (r) {
        var ph = r[0], logo = r[1];
        // 先に店名の行数を測って、画像の高さを決める（店名が長くても、下のロゴと重ならないように）
        var c = document.createElement('canvas'), ctx = c.getContext('2d');
        ctx.font = '900 60px ' + F;
        var lines = wrapName(ctx, o.name, W - 240).slice(0, 3);
        // 並び（2026-12-19・G）：題・日にち → 運勢 → ことば → ラッキーカラーとアイテム → お店の写真・名前（文字の見た目は変えず、順番だけ）
        var f = curF, top = f ? 270 : 0;      // 運勢・ことば・ラッキーの分だけ、写真を下げる
        var px = 190, py = 290 + top, ps = W - 380;
        var nameY = py + ps + 92, LH = 74;
        var metaY = nameY + (lines.length - 1) * LH + 62;
        var by = metaY + 110;                 // ロゴとアドレスの行
        var H = Math.max(1440, by + 130);
        c.width = W; c.height = H; ctx = c.getContext('2d');
        ctx.fillStyle = '#F7F2EA'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#FFFFFF'; rr(ctx, 60, 60, W - 120, H - 120, 44); ctx.fill();
        ctx.strokeStyle = '#EAD9C8'; ctx.lineWidth = 4; ctx.stroke();
        ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(110, 112); ctx.lineTo(W - 110, 112); ctx.stroke(); ctx.setLineDash([]);
        ctx.textAlign = 'center'; ctx.fillStyle = '#3A2A24'; ctx.font = '900 52px ' + F; ctx.fillText(T('omk.name'), W / 2, 196);
        ctx.fillStyle = '#7A6A60'; ctx.font = '700 30px ' + F; ctx.fillText(dateText(), W / 2, 246);
        if (f) {   // 運勢（朱の丸の中に）と、ことば
          ctx.strokeStyle = '#C8362E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W / 2, 330, 62, 0, Math.PI * 2); ctx.stroke();
          var rk = rankText(f); ctx.fillStyle = '#C8362E'; ctx.font = '900 ' + (I18N.lang === 'ja' || I18N.lang === 'zh' ? (rk.length > 2 ? 40 : 52) : 22) + 'px ' + F;
          ctx.textBaseline = 'middle'; ctx.fillText(rk, W / 2, 332); ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = '#3A2A24'; ctx.font = '700 30px ' + F; ctx.fillText(T('omk.m' + f.r + 'abc'[f.m]), W / 2, 436);
          // ラッキーカラーとラッキーアイテム（前と同じ1行の文字のまま、ことばのすぐ下へ。2026-12-19・G）
          ctx.fillStyle = '#9C4A2A'; ctx.font = '700 30px ' + F; ctx.fillText(T('omk.color') + '：' + T('omk.c' + f.c) + '　' + T('omk.item') + '：' + itemText(o), W / 2, 500);
        }
        ctx.save(); rr(ctx, px, py, ps, ps, 36); ctx.clip();
        if (ph) { var m = Math.min(ph.width, ph.height); ctx.drawImage(ph, (ph.width - m) / 2, (ph.height - m) / 2, m, m, px, py, ps, ps); }
        else { ctx.fillStyle = '#EFE3D0'; ctx.fillRect(px, py, ps, ps); }
        ctx.restore();
        ctx.fillStyle = '#3A2A24'; ctx.font = '900 60px ' + F;
        lines.forEach(function (l, i) { ctx.fillText(l, W / 2, nameY + i * LH); });
        ctx.fillStyle = '#7A6A60'; ctx.font = '700 32px ' + F; ctx.fillText(o.meta, W / 2, metaY);
        // 区切りの点線
        ctx.strokeStyle = '#EAD9C8'; ctx.lineWidth = 3; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(260, by - 62); ctx.lineTo(W - 260, by - 62); ctx.stroke(); ctx.setLineDash([]);
        var url = 'gururi.torimich.com';
        ctx.font = '700 28px ' + F; var tw = ctx.measureText(url).width;
        var lh = 54, lw = logo && logo.width && logo.height ? lh * logo.width / logo.height : 0, gap = lw ? 18 : 0, x0 = (W - (lw + gap + tw)) / 2;
        if (logo) ctx.drawImage(logo, x0, by - lh + 10, lw, lh);
        ctx.textAlign = 'left'; ctx.fillStyle = '#9C4A2A'; ctx.fillText(url, x0 + lw + gap, by);
        return c;
      });
  }
  function saveImage(o) {
    makeImage(o).then(function (c) {
      var name = 'gururi_omikuji_' + jstDay() + '.png';
      c.toBlob(function (blob) {
        var file = null; try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {   // スマホ：共有の画面から「画像を保存」
          navigator.share({ files: [file] }).then(function () { ga('omikuji_save', { shop_name: o.orig, method: 'share' }); }).catch(function (e) { if (!e || e.name !== 'AbortError') preview(c, name, o); });
        } else preview(c, name, o);
      }, 'image/png');
    });
  }
  function preview(c, name, o) {   // 共有が使えないとき：画像を大きく見せて、長押し・右クリック・「保存する」で残してもらう
    var url = c.toDataURL('image/png');
    var pv = document.createElement('div'); pv.className = 'omk-pv';
    pv.innerHTML = '<div class="omk-pv-in" role="dialog" aria-modal="true"><img src="' + url + '" alt="' + esc(T('omk.name') + ' ' + o.name) + '"><p>' + esc(T('omk.pvHelp')) + '</p>' +
      '<a class="omk-btn" href="' + url + '" download="' + esc(name) + '" data-omk-dl>' + esc(T('omk.pvSave')) + '</a><button type="button" class="omk-pv-x">' + esc(T('omk.close')) + '</button></div>';
    document.body.appendChild(pv);
    pv.addEventListener('click', function (e) {
      if (e.target.closest('[data-omk-dl]')) ga('omikuji_save', { shop_name: o.orig, method: 'download' });
      if (e.target === pv || e.target.closest('.omk-pv-x')) pv.remove();
    });
    ga('omikuji_save', { shop_name: o.orig, method: 'preview' });
  }

  // ===== 共有する（おみくじの画像に、ことばとアドレスを添えて。スマホは共有の画面、パソコンはコピー）=====
  var SITE = 'https://gururi.torimich.com/';
  function shareImage(o) {
    var name = 'gururi_omikuji_' + jstDay() + '.png', text = T('omk.shareText', { name: o.name, rank: curF ? rankText(curF) : '', item: itemText(o) });
    makeImage(o).then(function (c) {
      c.toBlob(function (blob) {
        var file = null; try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: text + '\n' + SITE }).then(function () { ga('omikuji_share', { shop_name: o.orig, method: 'share_image' }); }).catch(function () {});
          return;
        }
        if (navigator.share) { navigator.share({ title: T('omk.name'), text: text, url: SITE }).then(function () { ga('omikuji_share', { shop_name: o.orig, method: 'share_link' }); }).catch(function () {}); return; }
        var all = text + '\n' + SITE, ng = function () { preview(c, name, o); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(function () { toast(T('omk.copied')); ga('omikuji_share', { shop_name: o.orig, method: 'copy' }); }, ng); else ng();
      }, 'image/png');
    });
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'gr-toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    setTimeout(function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 400); }, 2400);
  }

  // ===== 操作 =====
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var op = t.closest('[data-omk-open], a[href$="#omikuji"]');
    if (op) { e.preventDefault(); if (!INLINE) location.href = 'omikuji.html'; return; }
    if (t.closest('[data-strip-coupon]')) {   // クーポンのあるお店へ（メニューの「クーポンのあるお店」と同じ動き）
      ga('strip_click', { item: 'coupon' });
      if (!onIndex) { location.href = 'index.html#coupons'; return; }
      if (location.hash === '#coupons') try { history.replaceState(history.state, '', location.pathname + location.search); } catch (x) {}
      location.hash = 'coupons';
      return;
    }
    if (box.hidden) return;
    if (t.closest('[data-omk-close]')) { close(); return; }
    if (t.closest('[data-omk-draw]')) { draw(); return; }
    if (t.closest('[data-omk-save]') && cur) { saveImage(cur); return; }
    if (t.closest('[data-omk-share]') && cur) { shareImage(cur); return; }
    if (t.closest('[data-omk-kini]') && cur) { ga('omikuji_kininaru', { shop_name: cur.orig }); return; }   // 気になるの切りかえは app.js の仕組みで
    if (t.closest('[data-omk-go]') && cur) {
      var i = cur.i; ga('omikuji_card', { shop_name: cur.orig });
      if (api().cardOpen) { api().cardOpen(i, 'omikuji', cur.photo); return; }   // 2026-12-30・G：お店のカードは、その場に窓で（閉じると、ひいたおみくじの結果のまま）
      close(); setTimeout(function () { api().go(i); }, INLINE ? 0 : 260);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  document.addEventListener('gururi:lang', function () {
    drawStrip();
    if (!box.hidden && cur && !busy) { var a = byName(cur.orig); if (a) showResult(a, !!saved(), false, curF); }
  });
  // トップで、お店を読み込んだあと：index.html#omikuji で来たときは開く
  var pendingOpen = false;
  if (onIndex && location.hash === '#omikuji') location.replace('omikuji.html');   // 前のリンク（index.html#omikuji）で来たとき
  document.addEventListener('gururi:shops', function () {
    if (INLINE || pendingOpen) { pendingOpen = false; open(); }
  });
  if (INLINE && window.GURURI_SHOPS) open();   // お店のデータを先に読み終えていたとき
})();

// スライドパズルは、開くときにはじめて読み込む（2026-12-08・G「重くなるのは避けたい」）。
// ページを開くたびに puzzle.js を読まなくてよいように。puzzle.js を直したら、ここの版の数字も上げる。
(function () {
  var SRC = 'puzzle.js?v=20261230c';
  var onIndex = document.body.getAttribute('data-page') === 'index';
  var HERE = document.body.getAttribute('data-page') === 'puzzle';   // 2026-12-13 夜：パズルのページ（puzzle.html）
  var loading = null;
  if (onIndex && location.hash === '#puzzle') location.replace('puzzle.html');
  function load() {
    if (window.GURURI_PUZZLE) return Promise.resolve();
    if (!loading) loading = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = function () { loading = null; ng(); }; document.body.appendChild(s); });
    return loading;
  }
  function openIt() { load().then(function () { if (window.GURURI_PUZZLE) window.GURURI_PUZZLE.open(); }, function () {}); }
  function entry(t) { return t && t.closest && t.closest('[data-pz-open], a[href$="#puzzle"]'); }
  // 指がふれた時点で読み込みを始めておく（押してから開くまでを短く）
  if (HERE) load().catch(function () {});
  document.addEventListener('click', function (e) {
    if (window.GURURI_PUZZLE) return;   // 読み込んだあとは puzzle.js が受け持つ
    var op = entry(e.target); if (!op) return;
    if (!HERE) { e.preventDefault(); location.href = 'puzzle.html'; return; }
    e.preventDefault(); openIt();
  });
  document.addEventListener('gururi:shops', function () {   // パズルのページで、お店を読み込んだら開く
    if (HERE) openIt();
  });
  if (HERE && window.GURURI_SHOPS) openIt();
})();

