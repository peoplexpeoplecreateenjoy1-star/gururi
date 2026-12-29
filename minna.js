/* 行ってきました・ニュース・井戸端会議（2026-12-13 夜・G決定）。ぐるりは全部みんなでつくっているので、区分けの見出しは置かない
   原点：たらいの水の原理とお客様第一主義。見る方もお店も、どなたでも、ぐるりに加われるように。
   - データ：data/minna.json（受付のスクリプトが、Gさんの確認のあとに自動で書きかえる。サイトのファイルとして手で上げない）
       { updated, visits:[{d（送られてきた日）, name（ぐるりネーム）, shop, text}], news:[{d, title, body, link, linkText, photo}], ido:[{at, end, link, theme}] }
   - 件数・順位・いいねの数は出さない（人やお店を比べない）。並びは新しい順。
   - 中身がないあいだは、ひと言だけ出す（行ってきました：最初の「行ってきました」を、お待ちしています。／ニュース：最新ニュースを随時お知らせします。／井戸端会議：次の日にちは、決まりしだい…）
   - 行ってきましたの「寄せる」ボタンの行き先は config.js の visitForm。空のあいだは押せない形で「準備しています」
   - トップ（index.html）では、クーポンの上の3枚のカードの点（いま何枚目か）だけを動かす */
(function () {
  var I18N = window.GURURI_I18N;
  if (!I18N) return;
  var CFG = window.GURURI_CONFIG || {};
  function T(k, v) { return I18N.t(k, v); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ga(name, p) { try { if (typeof gtag === 'function') gtag('event', name, p || {}); } catch (e) {} }
  var page = document.body.getAttribute('data-page');

  /* ───── トップ：カード（スマホは横にすべらせる・5秒ごとに自動で右へ。2026-12-13 夜・G） ─────
     2026-12-16（G）：ぐるっと回る形に。最後のカードの次は1枚目（指でも自動でも）。最初のカードから左へも、最後のカードへ回る。
     しくみ：カードの写し（見えるが読み上げ・Tabでは止まらない）を前と後ろにひとそろいずつ置き、すべり終わったら、
     まん中のひとそろいの同じカードへ、見た目の変わらない位置に移る。カードの枚数が増えても、そのまま回る（点の数もカードの数に合わせる）。
     指でさわったり、画面から外れているあいだは止める。動きを減らす設定の方には自動で動かさない。パソコン（横並び）では写しを出さず、動かさない */
  var row = document.getElementById('mn-row'), dots = document.getElementById('mn-dots');
  if (row && dots) {
    var real = Array.prototype.slice.call(row.querySelectorAll('.mn-c'));
    var N = real.length;
    if (dots.children.length !== N) dots.innerHTML = real.map(function (c, i) { return '<span' + (i ? '' : ' class="is-on"') + '></span>'; }).join('');
    var spans = dots.querySelectorAll('span');
    var clone = function (c) {
      var k = c.cloneNode(true);
      k.classList.add('is-clone'); k.setAttribute('aria-hidden', 'true'); k.setAttribute('tabindex', '-1');
      k.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
      return k;
    };
    if (N > 1) {
      var before = document.createDocumentFragment(), after = document.createDocumentFragment();
      real.forEach(function (c) { before.appendChild(clone(c)); after.appendChild(clone(c)); });
      row.insertBefore(before, real[0]);
      row.appendChild(after);
    }
    var all = function () { return Array.prototype.slice.call(row.querySelectorAll('.mn-c')).filter(function (c) { return c.offsetParent !== null; }); };
    var timer = null, resume = null, visible = true, touching = false, settle = null;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var slides = function () { return N > 1 && row.scrollWidth > row.clientWidth + 4; };
    var near = function () {
      var mid = row.getBoundingClientRect().left + row.clientWidth / 2, best = 0, bd = 1e9, cs = all();
      cs.forEach(function (c, i) { var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    var leftOf = function (c) { return c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; };
    var jump = function (c) {   // 見た目を変えずに移る（すべらせない）
      var sb = row.style.scrollBehavior; row.style.scrollBehavior = 'auto';
      row.scrollLeft = leftOf(c);
      row.style.scrollBehavior = sb;
    };
    var mark = function () { var i = near() % N; spans.forEach(function (s, j) { s.classList.toggle('is-on', j === i); }); };
    var home = function () {   // 写しのところで止まっていたら、まん中のひとそろいの同じカードへ
      if (!slides()) return;
      var cs = all(); if (cs.length < N * 3) return;
      var i = near(); if (i >= N && i < N * 2) return;
      jump(cs[N + (i % N)]);
    };
    var go = function (i) {
      var cs = all(), c = cs[i]; if (!c) return;
      row.scrollTo({ left: leftOf(c), behavior: still ? 'auto' : 'smooth' });
    };
    var first = true;
    var stop = function () { clearTimeout(timer); timer = null; };
    var start = function () {
      stop();
      if (still || !slides() || !visible || document.hidden) return;
      // 2026-12-25・G：いちばん上に置いたので、気づいてもらえるよう、はじめは2.5秒で1枚目から動き、そのあとは3.5秒ごと
      timer = setTimeout(function tick() { home(); go(near() + 1); timer = setTimeout(tick, 3500); }, first ? 2500 : 3500); first = false;
    };
    var pause = function () { stop(); clearTimeout(resume); resume = setTimeout(start, 8000); };
    var settled = function () { if (!touching) { home(); mark(); } };
    row.addEventListener('scroll', function () {
      window.requestAnimationFrame(mark);
      clearTimeout(settle); settle = setTimeout(settled, 160);
    }, { passive: true });
    if ('onscrollend' in window) row.addEventListener('scrollend', function () { clearTimeout(settle); settled(); });
    row.addEventListener('touchstart', function () { touching = true; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) { row.addEventListener(ev, function () { touching = false; clearTimeout(settle); settle = setTimeout(settled, 160); }, { passive: true }); });
    ['touchstart', 'pointerdown', 'wheel', 'focusin'].forEach(function (ev) { row.addEventListener(ev, pause, { passive: true }); });
    row.addEventListener('mouseenter', stop); row.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', start);
    var place = function () { if (slides()) { var cs = all(); if (cs.length >= N * 3) jump(cs[N + (near() % N)]); } mark(); };
    window.addEventListener('resize', function () { place(); start(); });
    window.addEventListener('load', place);
    place();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }, { threshold: 0.3 }).observe(row);
    } else start();
    row.addEventListener('click', function (e) {
      var a = e.target.closest('.mn-c'); if (a) ga('minna_card', { link_type: a.getAttribute('data-mn') });
    });
  }
  /* ───── 「近くのお店を見てみる」など #shops へのリンク：カード3枚は飛ばして、ぐるりクーポンがいちばん上に来るところへ（2026-12-13 夜・G） ─────
     クーポンの帯が出ていないときは「お店をさがす」の見出しへ。お店の一覧の背景の色づけ（app.js）が #shops の section を使うので、id はそのまま */
  if (page === 'index') {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shopsTop = function () {
      var b = document.getElementById('cp-banner');
      return b && !b.hidden ? b : document.querySelector('.shops-hd');
    };
    var toShops = function (smooth) {
      var t = shopsTop(); if (!t) return;
      t.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href');
      if (h !== '#shops' && h !== 'index.html#shops') return;
      e.preventDefault();
      try { history.pushState(null, '', location.pathname + location.search + '#shops'); } catch (er) {}
      toShops(true);
    });
    if (location.hash === '#shops' && !/[?&]shop=/.test(location.search)) {
      var once = function () { toShops(false); };
      setTimeout(once, 0);
      document.addEventListener('gururi:shops', function () { setTimeout(once, 50); }, { once: true });
    }
  }

  if (page === 'index') gamesCard();   // ゲームのカードの絵（2026-12-23・G。2026-12-29・G：くもった窓をなでる絵）
  if (['visit', 'news', 'idobata', 'index'].indexOf(page) < 0) return;   // index：ニュースのカード（2026-12-23）

  /* ───── トップのニュースのカード：いちばん新しいお知らせに合わせて、写真と文が変わる（2026-12-23・G） ─────
     見るたびに同じサムネだと「前と同じ」と思われるので、新しいお知らせが出たらカードも新しくする。
     写真：お知らせの写真（Instagramの投稿）→ お知らせのお店の写真（新しく載ったお店・情報が新しくなったお店）→ なければ、いまの絵のまま
     文：日付と、お知らせのタイトル（日本語のとき。ほかの言葉では日付と、いまの説明）。7日のあいだは「新着」の札。順位や数は出さない */
  /* トップ（お店をさがす）の「ニュース」のカード：いちばん新しいお知らせに合わせて変わる（G 2026-12-23）
     ・Instagramの投稿／お店のお知らせ：そのお知らせの写真（なければお店の写真）＋下に日付と見出し
     ・運営からの文字のお知らせ：写真（ニュースのタブの「写真」→ なければ町の写真）の上に、白い札で見出しを重ねる
     ・「新着」の札は付けない（G と相談：投稿が多く、いつも付いて意味がなくなるため。日付と写真の変化で伝える） */
  function newsCard() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mn-c[data-mn="news"]'));
    if (!cards.length) return;
    var items = list('news').slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
    var n = items[0]; if (!n) return;
    var link = String(n.link || '');
    var shopName = '';
    var m = link.match(/[?&]shop=([^&#]+)/);
    if (m) { try { shopName = decodeURIComponent(m[1]); } catch (e) {} }
    else if (/ の情報が新しくなりました/.test(n.body || '')) shopName = String(n.body).split(' の情報')[0].split('、')[0];
    var isIg = /instagram\.com|album\.html\?p=/.test(link);
    var isNote = !isIg && !shopName;   // 運営からの文字のお知らせ
    var apply = function (src) {
      cards.forEach(function (c) {
        var img = c.querySelector('.mn-pic img');
        if (src && img && img.getAttribute('src') !== src) { img.src = src; img.removeAttribute('srcset'); c.classList.add('is-news-photo'); }
        var pic = c.querySelector('.mn-pic');
        var note = c.querySelector('.mn-note');
        if (isNote && pic) {
          if (!note) { note = document.createElement('span'); note.className = 'mn-note'; pic.appendChild(note); }
          note.innerHTML = '<span class="mn-note-k">' + esc(T('mn.news.note')) + '</span><span class="mn-note-h">' + esc(n.title) + '</span>';
        } else if (note) note.remove();
        var p = c.querySelector('.mn-p');
        if (p) {
          var head = '<span class="mn-d">' + esc(T('mn.news.on', { date: dateText(n.d, false, true) })) + '</span>';
          var body = (!isNote && I18N.lang === 'ja') ? '<span class="mn-h">' + esc(n.title) + '</span>' : T('mn.news.p');
          p.innerHTML = head + body;
          p.removeAttribute('data-i18n');
        }
      });
      ga('news_card_view', { kind: isNote ? 'note' : (isIg ? 'instagram' : 'shop'), has_photo: src ? 1 : 0 });
    };
    if (n.photo) return apply(photo(n.photo));
    if (!shopName) return apply('');
    var tries = 0;
    (function wait() {   // お店の写真は、お店の情報を読み終わってから（app.js）
      var api = window.GURURI_SHOPS;
      if (api && api.photoOf) return apply(api.photoOf(shopName));
      if (++tries < 40) setTimeout(wait, 150); else apply('');
    })();
  }

  /* トップ（お店をさがす）の「ゲーム」のカード（2026-12-29・G：絵は「くもった窓をなでる」。見本「ゲームの入口の見本」のA）
     くもった写真に、指でなでた跡が左右に走り、下の写真が見えてくる。カードがカルーセルの真ん中に来たら始め、約3秒でなで終わり、晴れたまま止まる。
     次に真ん中へ来たとき、もう一度。見えていないあいだは動かさない。動きを減らす設定の方には、なで終わった絵を止めて出す。
     写真の選び方：開くたびに、くもりまどに参加しているお店から同じ確率で1軒、その中から1枚（GURURI_SHOPS.puzzle('くもりまど')）。
     お店が0軒ならまちの写真。読めないときは、はじめの絵（assets/minna/games-wide.jpg）のまま。店名の札は出さない。
     カードの中では、なでて遊べるようにはしない（カルーセルのスワイプとぶつかるため）。押すと、いまどおり games.html へ */
  var WIPE_D = 'M70 120C230 64 380 78 578 108C470 172 250 160 76 222C240 226 420 196 580 244C430 300 250 290 130 304';
  function gamesCard() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mn-c[data-mn="games"]'));
    if (!cards.length || !document.createElement('canvas').getContext) return;
    var tries = 0;
    (function wait() {
      var api = window.GURURI_SHOPS;
      if (!(api && api.puzzle)) { if (++tries < 60) setTimeout(wait, 150); return; }
      var shops = api.puzzle('くもりまど');
      var go = function (src) {
        if (!src) return;
        var im = new Image();
        im.onload = function () { var fog = ''; try { fog = fogOf(im); } catch (e) { return; } if (fog) paint(cards, src, fog); };
        im.src = src;
      };
      if (shops.length) { var o = shops[Math.floor(Math.random() * shops.length)]; return go(o.photos[Math.floor(Math.random() * o.photos.length)]); }
      if (api.machi) api.machi().then(function (l) { if (l && l.length) go(l[Math.floor(Math.random() * l.length)].photo); });
    })();
  }
  function fogOf(im) {   // くもった窓：写真を小さく描いてから広げ（ぼかし）、生成りをうっすら重ねて、しずくを散らす（640×400）
    var W = 640, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), iw = im.naturalWidth, ih = im.naturalHeight, r = W / H, sw = iw, sh = ih;
    if (iw / ih > r) sw = ih * r; else sh = iw / r;
    var t = document.createElement('canvas'); t.width = 24; t.height = 15;
    t.getContext('2d').drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, 24, 15);
    x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, W, H);
    x.fillStyle = 'rgba(243,240,235,.62)'; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 110; i++) {
      var X = Math.random() * W, Y = Math.random() * H, R = 1 + Math.random() * 3.2;
      x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill();
      x.fillStyle = 'rgba(120,125,130,.2)'; x.beginPath(); x.arc(X, Y + R * .4, R * .8, 0, 3.14); x.fill();
    }
    return c.toDataURL('image/jpeg', .82);
  }
  var wipeUid = 0;
  function paint(cards, src, fog) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var row = document.getElementById('mn-row');
    cards.forEach(function (c) {   // 写しのカードも同じ絵に
      var pic = c.querySelector('.mn-pic'), img = pic && pic.querySelector('img'); if (!img) return;
      var id = 'mnw' + (++wipeUid);
      var svg = '<svg class="mn-fog' + (still ? ' is-done' : '') + '" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<filter id="' + id + 'f" filterUnits="userSpaceOnUse" x="-60" y="-60" width="760" height="600"><feGaussianBlur stdDeviation="5"/></filter>' +
        '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="400"><rect width="640" height="400" fill="#fff"/><path class="mn-wipe" pathLength="100" d="' + WIPE_D + '" fill="none" stroke="#000" stroke-width="92" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + id + 'f)"/></mask></defs>' +
        '<image href="' + esc(src) + '" width="640" height="400" preserveAspectRatio="xMidYMid slice"/>' +
        '<image href="' + fog + '" width="640" height="400" preserveAspectRatio="xMidYMid slice" mask="url(#' + id + 'm)"/></svg>';
      img.insertAdjacentHTML('afterend', svg); img.style.visibility = 'hidden';
    });
    if (still) return;
    var play = function (svg) { svg.classList.remove('is-wiping'); void svg.getBoundingClientRect(); svg.classList.add('is-wiping'); };
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.mn-fog').forEach(play); return; }
    var io = new IntersectionObserver(function (es) {   // 真ん中に来たら（カードの8割以上が見えたら）なで始める。外れたら、くもった絵に戻しておく
      es.forEach(function (e) { var svg = e.target.querySelector('.mn-fog'); if (!svg) return; if (e.intersectionRatio >= .8) { if (!svg.classList.contains('is-wiping')) play(svg); } else if (e.intersectionRatio < .2) svg.classList.remove('is-wiping'); });
    }, { root: row && row.scrollWidth > row.clientWidth + 4 ? row : null, threshold: [0, .2, .8] });
    cards.forEach(function (c) { io.observe(c); });
  }

  /* ───── データ ───── */
  var DATA = null;
  function load(done) {
    // 1時間ごとに読み直す（GitHub Pages の都合で、書きかえてから出るまで数分かかることがある）
    var v = Math.floor(Date.now() / 3600e3);
    fetch('data/minna.json?v=' + v, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; }).then(function (j) { DATA = j || {}; done(); });
  }
  function list(k) { return (DATA && Array.isArray(DATA[k])) ? DATA[k] : []; }
  var LOC = { ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' };
  function dateText(d, withTime, noDow) {
    var t = Date.parse(String(d).replace(' ', 'T') + (String(d).length <= 10 ? 'T12:00:00+09:00' : (/[+Z]/.test(String(d).slice(10)) ? '' : '+09:00')));
    if (isNaN(t)) return esc(d);
    var o = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' };
    if (!noDow) o.weekday = 'short';
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; o.hour12 = false; }
    return new Intl.DateTimeFormat(LOC[I18N.lang] || 'ja-JP', o).format(t);
  }
  // ニュースのリンクの決まった文言は、見ている言葉に合わせる（2026-12-21・UI・UXの点検。ほかの文言はそのまま）
  var LT = { 'Instagramで見る': { en: 'See on Instagram', ko: 'Instagram에서 보기', zh: '在 Instagram 查看' },
    '井戸端会議について': { en: 'About the neighborhood chat', ko: '동네 수다 모임 안내', zh: '關於鄰里閒聊會' },
    'お店のカードを見る': { en: "See the shop's card", ko: '가게 카드 보기', zh: '查看店家卡片' },   // 新しく載ったお店・情報が新しくなったお店のお知らせ（2026-12-23）
    'お店をさがす': { en: 'Find shops', ko: '가게 찾기', zh: '尋找店家' },
    'ブロックパズルで遊ぶ': { en: 'Play the block puzzle', ko: '블록 퍼즐 하기', zh: '玩方塊拼圖' },   // 運営からのお知らせ（2026-12-23）
    'ゲームをえらぶ': { en: 'Choose a game', ko: '게임 고르기', zh: '選擇遊戲' } };
  function ltext(t) { var m = LT[String(t || '').trim()]; return (m && m[I18N.lang]) || t; }
  function sname(ja) { return (I18N.shopName && I18N.shopName(ja)) || ja; }
  function photo(p) { return /^https?:\/\//i.test(p) ? p : 'photos/' + String(p).replace(/^\/?photos\//, '').split('/').map(encodeURIComponent).join('/'); }
  function safe(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  function jaNote(key) { var n = T(key); return n ? '<p class="mnp-note">' + esc(n) + '</p>' : ''; }
  var box = document.getElementById('mnp-list');
  var loading = document.getElementById('mnp-loading');

  /* ───── 行ってきました ───── */
  function drawVisit() {
    var send = document.getElementById('vs-send');
    if (send) {
      var url = safe(CFG.visitForm);
      if (url) { send.href = url; send.removeAttribute('aria-disabled'); send.querySelector('span').innerHTML = T('vs.send'); }
      else { send.removeAttribute('href'); send.setAttribute('aria-disabled', 'true'); send.querySelector('span').innerHTML = T('vs.sendSoon'); }
    }
    var shop = new URLSearchParams(location.search).get('shop') || '';
    var all = list('visits').slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
    var items = shop ? all.filter(function (v) { return v.shop === shop; }) : all;
    var head = shop ? '<div class="vs-filter"><span>' + esc(T('vs.of', { shop: sname(shop) })) + '</span><a href="visit.html">' + esc(T('vs.all')) + '</a></div>' : '';
    if (!items.length) { box.innerHTML = head + '<p class="mnp-empty">' + T('vs.empty') + '</p>'; return; }
    box.innerHTML = head + jaNote('vs.ja') + '<div class="vs-list">' + items.map(function (v) {
      var name = sname(v.shop), href = 'index.html?shop=' + encodeURIComponent(v.shop) + '#shops';
      // ぐるりネーム・お店・ひとこと・送られてきた日（2026-12-13 夜・G：写真は受け取らない。日付も出す）
      return '<article class="vs-c"><div class="vs-b">' +
        '<h2 class="vs-shop"><a href="' + href + '">' + esc(name) + '</a></h2>' +
        '<p class="vs-text">' + esc(v.text) + '</p>' +
        '<p class="vs-by">' + esc(T('vs.san', { name: v.name || '' })) + (v.d ? '・<time datetime="' + esc(v.d) + '">' + dateText(v.d, false, true) + '</time>' : '') +
        '<a href="' + href + '">' + esc(T('vs.toCard')) + '</a></p></div></article>';
    }).join('') + '</div>';
  }

  /* ───── ニュース ───── */
  function drawNews() {
    var items = list('news').slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
    if (!items.length) { box.innerHTML = '<p class="mnp-empty">' + T('nw.empty') + '</p>'; return; }
    box.innerHTML = jaNote('nw.ja') + '<div class="nw-list">' + items.map(function (n, i) {
      var link = safe(n.link) || (/^[\w\-]+\.html/.test(n.link || '') ? n.link : '');
      // Instagramの投稿は、ぐるりアルバムの中で開く（2026-12-23・G：サイトの中で見られるように）
      var ig = String(link).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/), lt = ltext(n.linkText);
      if (ig) { link = 'album.html?p=' + ig[1]; lt = T('al.inAlbum'); }
      return '<article class="nw-c" id="n' + (items.length - i) + '"><p class="nw-d"><time datetime="' + esc(n.d) + '">' + dateText(n.d) + '</time></p>' +
        '<h2 class="nw-t">' + esc(n.title) + '</h2>' + (n.body ? '<p class="nw-body">' + esc(n.body) + '</p>' : '') +
        // ニュースは文字だけ（2026-12-23・G：写真はぐるりアルバムに並ぶので、見分けがつくように）
        (link ? '<p class="nw-link"><a href="' + esc(link) + '"' + (/^https?:/.test(link) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(lt || link) + ' ›</a></p>' : '') +
        '</article>';
    }).join('') + '</div>';
  }

  /* ───── 井戸端会議 ───── */
  function ts(s) { var t = Date.parse(String(s).replace(' ', 'T') + (/[+Z]/.test(String(s).slice(10)) ? '' : '+09:00')); return isNaN(t) ? null : t; }
  function drawIdo() {
    var now = Date.now();
    var up = list('ido').map(function (m) { var a = ts(m.at); return { m: m, a: a, e: ts(m.end) || (a ? a + 3600e3 : null) }; })
      .filter(function (x) { return x.a && x.e > now; }).sort(function (a, b) { return a.a - b.a; });
    if (!up.length) { box.innerHTML = '<div class="id-next"><h2>' + esc(T('id.next')) + '</h2><p class="id-theme">' + T('id.none') + '</p></div>'; return; }
    var x = up[0], link = safe(x.m.link);
    var gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('ぐるり 井戸端会議') +
      '&dates=' + new Date(x.a).toISOString().replace(/[-:]|\.\d{3}/g, '') + '/' + new Date(x.e).toISOString().replace(/[-:]|\.\d{3}/g, '') +
      (link ? '&details=' + encodeURIComponent(link) : '');
    box.innerHTML = '<div class="id-next"><h2>' + esc(T('id.next')) + '</h2>' +
      '<p class="id-when">' + dateText(x.m.at, true) + '</p>' +
      (x.m.theme ? '<p class="id-theme">' + esc(x.m.theme) + '</p>' : '') +
      '<p class="mnp-cta">' + (link ? '<a class="btn" href="' + esc(link) + '" target="_blank" rel="noopener" data-ido-join><span>' + esc(T('id.join')) + '</span></a>' : '') + '</p>' +
      (link ? '' : '<p class="mnp-small">' + T('id.linkSoon') + '</p>') +
      '<p class="id-more"><a href="' + esc(gcal) + '" target="_blank" rel="noopener">' + esc(T('id.cal')) + ' ›</a></p></div>';
    var j = box.querySelector('[data-ido-join]'); if (j) j.addEventListener('click', function () { ga('ido_join', {}); });
  }

  function draw() {
    if (!DATA) return;
    if (page === 'index') { newsCard(); return; }   // トップは、ニュースのカードだけ（2026-12-23）
    if (!box) return;
    if (loading) loading.hidden = true;
    if (page === 'visit') drawVisit(); else if (page === 'news') drawNews(); else drawIdo();
  }
  load(draw);
  document.addEventListener('gururi:lang', draw);
  var sendBtn = document.getElementById('vs-send');
  if (sendBtn) sendBtn.addEventListener('click', function () { ga('visit_form', {}); });
})();
