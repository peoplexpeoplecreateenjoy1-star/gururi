(function () {
  var CFG = window.GURURI_CONFIG || {};
  var I18N = window.GURURI_I18N || { lang: 'ja', t: function (k) { return k; }, word: function (w) { return w; } };
  function T(k, v) { return I18N.t(k, v); }
  function W(w) { return I18N.word(w); }

  if (CFG.showWazanohito === true) document.documentElement.classList.add('show-waza');
  // config.js のリンク先を、data-link="..." のついたリンクに入れる
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var url = CFG[a.getAttribute('data-link')];
    if (url) a.href = url;
  });
  // 2027-01-01・G：あとから出る部分（1月1日からの「お申し込みとお支払い」など）のリンクにも、押したときに入れる
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[data-link]');
    if (!a) return;
    var url = CFG[a.getAttribute('data-link')];
    if (url && a.getAttribute('href') !== url) a.href = url;
  }, true);

  /* ───── 右上の三本線のメニュー（2026-11-26・G依頼） ─────
     どのページでも、言語の選択のとなりに出す。押すと右からメニューが出る（トップ・お店をさがす・クーポン・
     マルシェ（載るお店があるときだけ）・ニュース・おみくじ・ゲーム・行ってきました・井戸端会議・ぐるりについて・わざのひと・掲載について・協賛について・お問い合わせ・プライバシーポリシー・Instagram（公式のロゴ））。通り道へのリンクは置かない（2026-11-26・G）。 */
  (function () {
    var hdIn = document.querySelector('.hd-in');
    if (!hdIn) return;
    // 並び（2026-12-13 夜・G）：トップ・お店をさがす・クーポンのあるお店・ぐるりマルシェ・おみくじ・パズル・行ってきました・ニュース・井戸端会議・ぐるりについて ほか
    //   （小見出しは置かない：ぐるりは全部みんなでつくっているため。'g' を足せば小見出し、'sep' から下は淡い枠の小さめの並び）
    var ITEMS = [
      ['menu.top', 'index.html'], ['menu.shops', 'index.html#shops'], ['menu.coupons', 'index.html#coupons'],
      ['nav.album', 'album.html'],   // 写真でさがす（2026-12-23・G）
      ['nav.marche', 'marche.html', 'marche'],   // ぐるりマルシェ（2026-12-13・G）：載るお店があるときだけ（marche.js が html に has-marche を付ける）
      // 2026-12-23・G：写真でさがすのあとに、ニュース・おみくじ・ゲーム・行ってきました・井戸端会議の順
      ['nav.news', 'news.html'], ['omk.name', 'omikuji.html'], ['nav.games', 'games.html'],
      ['nav.visit', 'visit.html'], ['nav.ido', 'idobata.html'],
      ['nav.kyujin', 'kyujin.html', 'kyujin'],   // ぐるり求人（2027-01-01・G）：掲載中の求人があるときだけ（下の読み込みが html に has-kyujin を付ける）
      ['', '', 'sep'],   // ここから下（ぐるりについて ほか）は、説明のページ。淡い色の枠に、少し小さく並べて分ける（2026-12-13 夜・G）
      ['nav.about', 'concept.html'], ['nav.waza', CFG.wazanohito || '#', 'waza'], ['nav.join', 'join.html'],
      ['menu.sponsor', 'join.html#jn-guide'], ['menu.contact', 'contact.html'], ['nav.privacy', 'privacy.html']
    ];
    var IG = '<img src="assets/instagram.png" alt="" width="22" height="22">';   // Instagram の公式のロゴ（2026-11-26・G指示）
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'gm');
    btn.innerHTML = '<span></span><span></span><span></span>';
    hdIn.appendChild(btn);
    var gm = document.createElement('div');
    gm.className = 'gm'; gm.id = 'gm'; gm.hidden = true;
    document.body.appendChild(gm);
    var here = (location.pathname.split('/').pop() || 'index.html');
    function draw() {
      btn.setAttribute('aria-label', T('menu.open'));
      gm.innerHTML = '<div class="gm-back" data-gm-close></div><nav class="gm-panel" aria-label="' + T('nav.menu') + '">'
        + '<button type="button" class="gm-close" data-gm-close aria-label="' + T('menu.close') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
        + '<ul>' + ITEMS.filter(function (it) { return (it[2] !== 'marche' || document.documentElement.classList.contains('has-marche')) && (it[2] !== 'kyujin' || document.documentElement.classList.contains('has-kyujin')); }).map(function (it) {
          if (it[2] === 'g') return '<li class="gm-g" role="presentation">' + T(it[0]) + '</li>';
          if (it[2] === 'sep') return '</ul><ul class="gm-about">';
          var cur = it[1] === here ? ' aria-current="page"' : '';
          var ext = it[2] === 'waza' ? ' target="_blank" rel="noopener" data-waza' : '';
          return '<li' + (it[2] === 'waza' ? ' data-waza' : '') + '><a href="' + it[1] + '"' + cur + ext + '>' + T(it[0]) + '</a></li>';
        }).join('') + '</ul>'
        + '<p class="gm-sub">'
        + (CFG.instagram ? '<a href="' + CFG.instagram + '" target="_blank" rel="noopener" class="gm-ig">' + IG + '<span>' + T('menu.ig') + '<small>@gururi_hibarigaoka</small></span></a>' : '')
        + '</p></nav>';
    }
    function open() {
      draw(); gm.hidden = false; btn.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('gm-open');
      requestAnimationFrame(function () { gm.classList.add('is-on'); var f = gm.querySelector('.gm-panel a'); if (f) f.focus(); });
    }
    function close(back) {
      if (gm.hidden) return;
      gm.classList.remove('is-on'); btn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('gm-open');
      setTimeout(function () { gm.hidden = true; }, 220);
      if (back) btn.focus();
    }
    btn.addEventListener('click', function () { if (gm.hidden) open(); else close(true); });
    gm.addEventListener('click', function (e) {
      if (e.target.closest('[data-gm-close]')) { close(true); return; }
      var a = e.target.closest('a');
      if (a) {
        try { if (typeof gtag === 'function') gtag('event', 'menu_click', { link_url: a.href, page: document.body.getAttribute('data-page') || '' }); } catch (x) {}
        close(false);
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    document.addEventListener('gururi:lang', function () { btn.setAttribute('aria-label', T('menu.open')); if (!gm.hidden) draw(); });
    btn.setAttribute('aria-label', T('menu.open'));
  })();

  // 「掲載について」ページ：数字で見るぐるり（config.js の joinStats.show が true のときだけ出す）
  var stats = document.getElementById('jn-stats'), JS = CFG.joinStats || {};
  if (stats && JS.show === true) {
    stats.querySelectorAll('[data-stat]').forEach(function (el) { var v = JS[el.getAttribute('data-stat')]; if (v) el.textContent = v; });
    stats.hidden = false;
  }
  // 「掲載を申し込む」が押された回数を GA4 で数える（イベント名 join_click）
  document.querySelectorAll('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { if (typeof gtag === 'function') gtag('event', a.getAttribute('data-track'), { link_url: a.href, page: document.body.getAttribute('data-page') || '' }); } catch (e) {}
    });
  });


  /* ───── 協賛（2026-11-21、2026-11-22 改：プラン・業種・上限・計測の印） ─────
     config.js の sponsors に1社1行。
       plan "support"＝応援（ページ下の「ぐるりを応援してくれている会社」の欄だけ）
       plan "card"   ＝応援＋協賛カード（応援の欄にも自動で載り、お店一覧の中の協賛カードにも出る）
       （古い書き方の slot "A" は support、slot "B" は card として扱う）
     協賛カードの枠の上限は、いまはなし（2026-11-26・G：その都度決める。前は掲載店11軒につき1枠）。同じ業種が重なっても外さず、注意だけ出す。
       枠を超えたときはカードを外さず、注意だけ出す（ご契約中の会社を途中で外さないため）。
       CFG.sponsorCardMax が "auto"（ふだん）なら、お店の数から自動で決める。数字を入れると、その数に固定する。
       超えたときは config.js の上に書いてある会社から順に出し、残りはカードに出さない（応援の欄には出る）。
       気づけるように、ブラウザの開発者向けの表示に注意を出し、URLの末尾に ?check=sponsors を付けて開くと、画面の上にも出す。
     リンクには、ぐるりから来たことが分かる印（utm_source=gururi&utm_medium=sponsor、欄かカードかを utm_content）を自動で付ける。
     開始日より前・終了日のあとは出さない。0社なら枠ごと出さない。
     編集の独立：協賛していても、掲載店の並び順・紹介・表示は変えない。お店のカードに広告の印は付けない。
     計測：sponsor_view（枠が画面の半分以上に入ったとき、1回の表示につき1回）／sponsor_click。パラメータ sponsor_name・slot（A／B）・position（カードの何番目の枠か） */
  var SP_MAX = { A: 40, B: 80, T: 40 };   // ひとことの文字数の目安（超えた分は、Aは3行・Bは4行で「…」に）
  var SP_PER_SHOPS = 11;   // お店11軒につき協賛カード1枠
  var SP_CARD_FIXED = Number(CFG.sponsorCardMax) > 0 ? Number(CFG.sponsorCardMax) : 0;   // 0＝自動
  function spCardMaxFor(n) { return SP_CARD_FIXED || Infinity; }   // 2026-11-26・G：上限なし（前は掲載店11軒につき1枠）。config の sponsorCardMax に数字を入れたときだけ、その数を目安に
  var spIssues = [];
  function spEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function spToday() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // 2026-11-26・G決定：プランは「ぐるり協賛者プラン」ひとつ。協賛者は全員、上の横長の帯（T）・一覧の協賛カード（B）・下の応援の欄（A）の3か所に出る。
  //   古い plan（"support"／"card"）や slot が書いてあっても、同じ扱い
  function spPlan(s) { return 'card'; }
  // 期間内の協賛者（config.js に書いた順）
  var spAll = (Array.isArray(CFG.sponsors) ? CFG.sponsors : []).filter(function (s) {
    var today = spToday();
    if (!s || !s.name) return false;
    if (s.start && today < String(s.start)) return false;
    if (s.end && today > String(s.end)) return false;
    return true;
  });
  // 協賛カードに出す会社：全員（同じ業種が重なったら注意だけ）
  var spCards = (function () {
    var out = [], cats = {};
    spAll.filter(function (s) { return spPlan(s) === 'card'; }).forEach(function (s) {
      var cat = String(s.category || '').trim();
      if (!cat) spIssues.push('「' + s.name + '」の業種（category）が空です。同じ業種の確認ができません。');
      // 2026-11-26・G：上限はその都度決めるので、同じ業種でもカードから外さない（気づけるよう、注意だけ出す）
      if (cat && cats[cat]) spIssues.push('同じ業種「' + cat + '」の協賛者がいます：「' + cats[cat] + '」と「' + s.name + '」（どちらもカードに出しています）。');
      if (cat) cats[cat] = s.name;
      out.push(s);
    });
    return out;
  })();
  var spCardsAll = spCards;
  // お店の数がわかったら、協賛カードの枠の数を確かめる。
  //   枠は「新しくお受けできるか」の目安。お店が閉店などで減って枠を超えても、ご契約中の会社のカードは外さない（約束を守る）。
  //   超えているときは注意だけ出す（新しいお申し込みは、空きが出るまで応援の欄からご案内する）。
  function spApplyCap(n) {
    var max = spCardMaxFor(n);
    spCards = spCardsAll.slice();
    // 2026-11-26・G：「掲載店11軒につき1枠」の上限は、いったんなし（上限はその都度決める）。注意も出さない
    spOrderB = null;
    spReport(n, max);
  }
  function spReport(n, max) {
    if (spIssues.length) {
      if (window.console) spIssues.forEach(function (m) { console.warn('【ぐるり協賛】' + m); });
      if (/[?&]check=sponsors\b/.test(location.search)) (function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); })(function () {
        var bar = document.createElement('div');
        bar.setAttribute('role', 'alert');
        bar.style.cssText = 'position:sticky;top:0;z-index:999;background:#FFF3CD;color:#5A4300;border-bottom:2px solid #E0B200;padding:12px 16px;font-size:14px;line-height:1.7';
        bar.innerHTML = '<b>協賛の設定の確認</b><br>' + spIssues.map(spEsc).join('<br>');
        document.body.insertBefore(bar, document.body.firstChild);
      });
    } else if (/[?&]check=sponsors\b/.test(location.search) && window.console) {
      console.info('【ぐるり協賛】設定に問題はありません（応援の欄 ' + spAll.length + '社・協賛カード ' + spCards.length + '社／枠 ' + (max == null ? '?' : max) + '社' + (n == null ? '' : '・掲載店' + n + '軒') + '）');
    }
  }
  function spActive(slot) { return slot === 'B' ? spCards.slice() : spAll.slice(); }
  // リンクに、ぐるりから来たことが分かる印を付ける（すでに utm_source があるときは、そのまま）
  function spUrl(url, slot) {
    url = String(url || '');
    if (!/^https?:\/\//i.test(url) || /[?&]utm_source=/i.test(url)) return url;
    var hash = '', i = url.indexOf('#');
    if (i >= 0) { hash = url.slice(i); url = url.slice(0, i); }
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=gururi&utm_medium=sponsor&utm_content=' + (slot === 'B' ? 'card' : slot === 'T' ? 'top' : 'support') + hash;
  }
  function spText(s, slot) {
    var t = slot === 'B' && s.cardText ? s.cardText : s.text;   // カードのひとことは cardText（なければ応援の欄と同じ text）
    if (t && typeof t === 'object') t = t[I18N.lang] || t.ja || '';   // 訳がなければ、どの言語の画面でも日本語
    t = String(t || '');
    if (t.length > SP_MAX[slot] && window.console) console.warn('協賛のひとことが長めです（' + s.name + '：' + t.length + '文字。目安は' + SP_MAX[slot] + '文字）');
    return t;
  }
  function spMark(s, cls) {
    if (s.logo) return '<span class="' + cls + ' has-logo"><img src="' + spEsc(s.logo) + '" alt="" loading="lazy"></span>';
    var n = String(s.name).replace(/^(株式会社|有限会社|合同会社|一般社団法人|医療法人(社団|財団)?|社会福祉法人)\s*|[（(][株有][）)]\s*/g, '').replace(/^[〇○◯\s]+/, '');
    return '<span class="' + cls + '" aria-hidden="true">' + spEsc(n.charAt(0)) + '</span>';
  }
  function spLink(s, slot, label, cls, pos) {
    return '<a class="' + cls + '" href="' + spEsc(spUrl(s.url, slot)) + '" target="_blank" rel="noopener sponsored" data-sp="' + spEsc(s.name) + '" data-slot="' + slot + '"' + (pos ? ' data-pos="' + pos + '"' : '') + '>' + spEsc(label) +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>';
  }
  var spSeen = {}, spIO = null;
  function spGa(ev, el) {
    var p = { sponsor_name: el.getAttribute('data-sp'), slot: el.getAttribute('data-slot') };
    if (el.getAttribute('data-pos')) p.position = Number(el.getAttribute('data-pos'));   // 案Bの何番目の枠か（1＝最初の12枚の中）
    try { if (typeof gtag === 'function') gtag('event', ev, p); } catch (e) {}
  }
  function spWatch(root) {
    root.querySelectorAll('[data-sp-box]').forEach(function (el) {
      if (!('IntersectionObserver' in window)) return;
      if (!spIO) spIO = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          if (!x.isIntersecting) return;
          var k = x.target.getAttribute('data-slot') + '|' + x.target.getAttribute('data-sp') + '|' + (x.target.getAttribute('data-pos') || '');
          spIO.unobserve(x.target);
          if (spSeen[k]) return; spSeen[k] = true; spGa('sponsor_view', x.target);
        });
      }, { threshold: 0.5 });
      spIO.observe(el);
    });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-sp]'); if (a) spGa('sponsor_click', a); });
  var spOrderA = null;
  // 案A：ぐるりを応援してくれている会社
  function spRenderA() {
    var box = document.getElementById('sp-a'); if (!box) return;
    if (!spOrderA) spOrderA = spShuffle(spActive('A'));   // 並びは訪問ごとにランダム（左上ばかり目立たないように）
    var list = spOrderA;
    box.hidden = !list.length;
    if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="spa-in"><div class="spa-hd"><span class="sp-pr">' + spEsc(T('sp.label')) + '</span>' +
      '<h2 id="sp-a-title">' + T('sp.a.h') + '</h2><p>' + T('sp.a.p') + '</p></div><ul class="spa-grid">' +
      list.map(function (s) {
        return '<li class="spa-c" data-sp-box data-sp="' + spEsc(s.name) + '" data-slot="A">' + spMark(s, 'sp-mark') +
          '<div class="spa-tx"><h3>' + spEsc(s.name) + '</h3>' + (spText(s, 'A') ? '<p class="spa-msg">' + spEsc(spText(s, 'A')) + '</p>' : '') +
          (s.url ? spLink(s, 'A', T('sp.link'), 'sp-link') : '') + '</div></li>';
      }).join('') + '</ul></div>';
    spWatch(box);
  }
  // 案B：一覧の中の協賛カード（2026-11-21 改：12枚ずつのまとまりごとに1枠。「もっと見る」で枠も増える）
  // 1回の訪問（ページを開くたび）に、協賛者の並びをランダムに入れ替え、上の枠から順に1社ずつ入れる。
  // 同じ訪問の中で同じ協賛者は2回出ない。協賛者が枠より少ないときは、残りの枠はお店のカードになる。
  var spOrderB = null;
  function spShuffle(arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function spListB() { if (!spOrderB) spOrderB = spShuffle(spActive('B')); return spOrderB; }
  function spCardB(s, pos) {
    return '<article class="spb" data-sp-box data-sp="' + spEsc(s.name) + '" data-slot="B" data-pos="' + pos + '" aria-label="' + spEsc(T('sp.label')) + '">' +
      '<div class="spb-pic">' + spMark(s, 'spb-mark') + '<span class="sp-pr">' + spEsc(T('sp.label')) + '</span></div>' +
      '<div class="spb-body"><p class="spb-kick">' + T('sp.b.kick') + '</p><h3>' + spEsc(s.name) + '</h3>' +
      (spText(s, 'B') ? '<p class="spb-msg">' + spEsc(spText(s, 'B')) + '</p>' : '') +
      (s.url ? spLink(s, 'B', T('sp.link'), 'spb-btn', pos) : '') + '</div></article>';
  }
  // 上の横長の帯（T・2026-11-26）：お店をさがすの写真のすぐ下に、1社（2社以上なら訪問ごとにランダムで1社）。帯ぜんたいがリンク
  var spT = null;
  function spRenderT() {
    var box = document.getElementById('sp-t'); if (!box) return;
    var list = spActive('T');
    if (!spT && list.length) spT = list[Math.floor(Math.random() * list.length)];
    box.hidden = !spT;
    document.documentElement.classList.toggle('has-spt', !!spT);
    if (!spT) { box.innerHTML = ''; return; }
    var s = spT, msg = spText(s, 'T');
    var inner = '<span class="sp-pr">' + spEsc(T('sp.label')) + '</span>' + spMark(s, 'spt-mark') +
      '<span class="spt-tx"><b>' + spEsc(s.name) + '</b>' + (msg ? '<span>' + spEsc(msg) + '</span>' : '') + '</span>' +
      (s.url ? '<svg class="spt-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>' : '');
    box.innerHTML = s.url
      ? '<a class="spt-in" href="' + spEsc(spUrl(s.url, 'T')) + '" target="_blank" rel="noopener sponsored" data-sp-box data-sp="' + spEsc(s.name) + '" data-slot="T" aria-label="' + spEsc(T('sp.label') + '：' + s.name) + '">' + inner + '</a>'
      : '<div class="spt-in" data-sp-box data-sp="' + spEsc(s.name) + '" data-slot="T">' + inner + '</div>';
    spWatch(box);
  }
  spRenderT();
  spRenderA();
  document.addEventListener('gururi:lang', function () { spRenderT(); spRenderA(); });

  /* ===== ぐるり求人（2027-01-01・G） =====
     掲載中の求人があるときだけ、メニュー（≡）とページの下に入口を出す（どのページでも）。お店のカードの「このお店の求人 ›」は下で。
     data/kyujin.json は受付のスクリプト（ぐるり求人.gs）が書く。期限（until）を過ぎた求人は、ここでも数えない */
  (function () {
    var kk = function (t) { return String(t || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); };
    function active(j) {
      var today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      return (j && Array.isArray(j.jobs) ? j.jobs : []).filter(function (x) { return x && x.shop && x.title && (!x.until || x.until >= today); });
    }
    var n = {}, KEY = 'gururi_kyujin', got = null;
    try { var c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < 10 * 60e3) got = Promise.resolve(c.j); } catch (e) {}
    var ready = (got || fetch('data/kyujin.json?v=' + Math.floor(Date.now() / 600e3), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (j) { try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), j: j })); } catch (e) {} return j; }))
      .then(function (j) {
        var list = active(j);
        list.forEach(function (x) { var k = kk(x.shop); n[k] = (n[k] || 0) + 1; });
        var on = list.length > 0;
        document.documentElement.classList.toggle('has-kyujin', on);
        document.querySelectorAll('[data-kyujin]').forEach(function (el) { el.hidden = !on; });
        return on;
      });
    window.GURURI_KYUJIN = { active: active, n: n, ready: ready };
  })();

  var grid = document.getElementById('shop-grid');
  if (!grid) return;

  var GENRES = ['パン・お菓子', '食事・カフェ', '雑貨・ギフト', '教室・体験', '暮らし'];
  /* ───────── 一覧の並び順（2026-11-14・G決定：案1と案2の組み合わせ） ─────────
     1. 新着・更新のお店がいちばん上（その中では飲食系が先、あとは新しい日付の順）
     2. 先頭は飲食系：飲食系の軒数の半分（多くても6軒＝パソコンの最初の2段）。新着・更新の飲食系も数に入れる
     3. そのあとは、上ほど飲食系がやや多く、下ほど少なくなるように、なだらかに混ぜる
        （全体では、飲食系の割合はだいたい掲載店の割合どおり）
     同じ種類のお店どうしの順は「月替わりのくじ」。同じ月なら同じ並びで、毎月1日に入れ替わる（更新の公開と同じ日）
     ※ 2026-11-14 から：ふだんはシートの「並び順」タブの順（公開用の「並び順」の列の番号）で並べる。
        毎月1日に、受付のスクリプトが下と同じルールで並び順タブを並べ替え、手で直すときはタブの行をドラッグする。
        下の自動の並びは、「並び順」の列がまだないときの予備 */
  var TOP_GENRES = ['パン・お菓子', '食事・カフェ'];
  var LEAD_MAX = 6;       // 先頭に並べる飲食系の上限
  var GRADIENT = 0.2;     // なだらかさ：上の端で＋20%、下の端で－20%
  function isTop(s) { return TOP_GENRES.indexOf(s.genre) >= 0; }
  function monthRandom() {
    var d = new Date(), seed = d.getFullYear() * 100 + (d.getMonth() + 1);
    return function () {   // mulberry32
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function orderShops(list) {
    // 「並び順」の番号があれば、その順（番号のないお店は上に。並び順タブに入れ忘れたお店に気づけるように）
    if (list.some(function (s) { return s.order; })) {
      return list.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) {
        return (a.s.order || 0) - (b.s.order || 0) || a.i - b.i;
      }).map(function (x) { return x.s; });
    }
    // お店ごとのくじの値（同じ月は同じ値。シートの並びに左右されないよう、店名の順で配る）
    var allFood = list.filter(isTop).length;
    var rnd = monthRandom(), key = {};
    list.map(function (s) { return s.name; }).slice().sort().forEach(function (n) { key[n] = rnd(); });
    var byKey = function (a, b) { return key[b.name] - key[a.name]; };

    var fresh = list.filter(isFresh).sort(function (a, b) {
      if (isTop(a) !== isTop(b)) return isTop(a) ? -1 : 1;
      if (a.freshDate.getTime() !== b.freshDate.getTime()) return b.freshDate - a.freshDate;
      return byKey(a, b);
    });
    var food = list.filter(function (s) { return !isFresh(s) && isTop(s); }).sort(byKey);
    var other = list.filter(function (s) { return !isFresh(s) && !isTop(s); }).sort(byKey);
    var out = fresh.slice();

    // 先頭の飲食系
    var lead = Math.min(Math.ceil(allFood / 2), LEAD_MAX) - fresh.filter(isTop).length;
    while (lead-- > 0 && food.length) out.push(food.shift());

    // 残りを、上ほど飲食系が多めになるように混ぜる
    var M = food.length + other.length, r = M ? food.length / M : 0, want = 0, placed = 0;
    for (var i = 0; i < M; i++) {
      var p = r + GRADIENT * (1 - 2 * (i + 0.5) / M);
      want += Math.max(0, Math.min(1, p));
      var takeFood = food.length && (!other.length || placed < Math.round(want));
      if (takeFood) { out.push(food.shift()); placed++; } else out.push(other.shift());
    }
    return out;
  }
  var STYLE = {
    'パン・お菓子': { bg: '#E4B54A', fg: '#3A2A24', icon: 'bread' },
    '食事・カフェ': { bg: '#D46A3C', fg: '#FFFFFF', icon: 'cup' },
    '雑貨・ギフト': { bg: '#5E9A4E', fg: '#FFFFFF', icon: 'bag' },
    '教室・体験': { bg: '#8DB4D4', fg: '#3A2A24', icon: 'brush' },
    '暮らし': { bg: '#EFE3D0', fg: '#3A2A24', icon: 'home' }
  };
  var ICONS = {
    bread: '<path d="M4 11.5C4 7.5 7.6 5 12 5s8 2.5 8 6.5c0 1.1-.7 2-1.6 2.3V19H5.6v-5.2C4.7 13.5 4 12.6 4 11.5z"/><path d="M9 8.5l1 2M12 8l0 2.3M15 8.5l-1 2"/>',
    cup: '<path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.3 1 1.3 1 2.8M12 3.5c0 1.3 1 1.3 1 2.8"/><path d="M3 21h15"/>',
    bag: '<path d="M5 9h14l-1.2 11H6.2z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/>',
    brush: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/><path d="M5 19l-1.5 1.5"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>'
  };
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  var state = { genre: 'all', area: 'all', q: '', coupon: false, kini: false };

  // キーワード検索（2026-11-27 作り直し）：くわしいしくみは search.js。
  // ひらがな・カタカナ・漢字・英語・カタカナ英語・ローマ字のどれでも、店名・紹介文・くわしい情報・訳の文から探す
  var GS = window.GURURI_SEARCH;
  function words(q) { return GS ? GS.words(q) : String(q || '').split(/\s+/).filter(Boolean); }
  function haystack(s) {
    if (s._hay) return s._hay;
    var parts = [s.name, s.sub, s.kind, s.genre, s.city, s.text, s.info.join(' '), s.tag, s.abroadNote, s.coupon ? s.couponGift + ' クーポン coupon' : '', s.yomi];
    ['en', 'ko', 'zh'].forEach(function (lg) {
      var t = s.tr && s.tr[lg]; if (!t) return;
      parts.push(t.name, t.sub, t.kind, t.text, t.info, t.abroadNote, t.couponGift);
    });
    // ジャンル・市・札・リンク名・お店の名前の訳（i18n.js）も、4つの言語で探せるようにする
    parts.push(W(s.genre), W(s.city), W(s.tag));
    if (I18N.allWords) parts.push(I18N.allWords([s.genre, s.city, s.tag]));
    if (I18N.allNames) parts.push(I18N.allNames(s.name));
    s.links.forEach(function (l) { parts.push(l.label); });
    s._hay = parts.filter(Boolean).join(' ');
    return s._hay;
  }
  function ensureIx(s) {
    if (!s.ix && GS) s.ix = GS.makeIndex(haystack(s), GS.ALIAS[s.name.replace(/\s+/g, '')] || GS.ALIAS[s.name] || '');
    return s;
  }
  // 探す：{ list, level }（level 1＝そのまま／2＝近い言葉で／3＝どれかの言葉で／0＝なし）
  function searchShops(list, q) {
    if (!words(q).length) return { list: list, level: 1 };
    if (!GS) { var f = String(q).toLowerCase(); return { list: list.filter(function (s) { return haystack(s).toLowerCase().indexOf(f) >= 0; }), level: 1 }; }
    list.forEach(ensureIx);
    return GS.search(list, q);
  }
  var shops = [];

  // CSV（改行やカンマを含むセルにも対応）
  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    text = text.replace(/^﻿/, '');
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  /* ───────── 新着・更新 ─────────
     公開した日から FRESH_DAYS 日のあいだ、カードの写真に小さな札を付け、一覧の上の方に並べる */
  var FRESH_DAYS = 30;
  function freshKind(v) {
    if (/新着|新規|^new$/i.test(v)) return 'new';
    if (/更新|^update/i.test(v)) return 'upd';
    return '';
  }
  function parseDay(v) {
    var m = String(v || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }
  function isFresh(s) {
    if (!s.fresh || !s.freshDate) return false;
    var days = (Date.now() - s.freshDate.getTime()) / 86400000;
    return days >= -1 && days < FRESH_DAYS;
  }

  function toShops(rows) {
    var head = rows.shift().map(function (h) { return h.trim(); });
    var col = function (r, name) { var i = head.indexOf(name); return i < 0 ? '' : (r[i] || '').trim(); };
    return rows.filter(function (r) {
      return col(r, '店名') && col(r, '公開') !== '非公開' && col(r, '公開') !== 'FALSE';
    }).map(function (r) {
      var links = [];
      [1, 2, 3].forEach(function (n) {
        var u = col(r, 'リンク' + n + 'のURL');
        if (u) links.push({ label: col(r, 'リンク' + n + 'の名前') || 'くわしく見る', url: u });
      });
      var genre = col(r, 'ジャンル');
      return {
        name: col(r, '店名'), sub: col(r, 'サブ名'),
        omikuji: col(r, 'おみくじ'),   // 寄り道おみくじ：空欄＝参加。「出さない」と書いたお店は出ない（2026-12-06）
        // スライドパズル（2026-12-07）：「パズル」の列に「参加」と書いたお店だけ出る。
        // 「パズルの写真」の列：空欄か「カードと同じ」＝カードの写真（最大5枚）。別の写真のときは、写真の列と同じ書き方で最大5枚
        puzzle: col(r, 'パズル'), puzzlePhotos: col(r, 'パズルの写真'), gameSkip: col(r, 'ゲームに出さない'),   // ゲームに出さない（2026-12-23・G）：「ブロックパズル」など、そのゲームには写真を出さない（空＝全部のゲームに出る）
        // ぐるりメンバープラス（2026-12-20）：寄り道おみくじに、お店の紹介文のはじめを少し出す（並び順・出やすさは変えない）
        plus: /^(○|〇|◯|はい|yes|true|on|1|プラス|メンバープラス|ぐるりメンバープラス|加入|加入中|参加)$/i.test(col(r, 'ぐるりメンバープラス')),
        genre: STYLE[genre] ? genre : '暮らし',
        kind: col(r, '種類'), city: col(r, '市'), text: col(r, '紹介文'),
        info: col(r, 'くわしい情報').split(/\n/).filter(Boolean), tag: col(r, 'タグ'),
        // 検索だけに使う、よみがな・ほかの呼び方（シートに「よみがな」の列を足したときだけ。サイトには出ない）
        yomi: col(r, 'よみがな') || col(r, '検索用のことば'),
        links: links,
        // 写真は1〜5枚。改行・カンマ・読点で区切って書く
        photos: col(r, '写真').split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(Boolean),
        // ページ冒頭の入れ替え用に選んだ写真（「トップの写真」の列）
        top: col(r, 'トップの写真').split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(Boolean),
        // お店の場所（Googleマップ）。「地図のURL」の列が空なら、店名で地図を検索するリンクにする
        map: col(r, '地図のURL'),
        // 海外の方の対応（「可能」「不可」）。不可のお店は、日本語のときだけ表示する
        abroad: abroadOf(col(r, '海外の方の対応')),
        // お客様対応の備考（例：簡単な日本語が話せる方だと安心です）
        abroadNote: col(r, 'お客様対応の備考'),
        // クーポン（「クーポン」の列が「出す」で、特典が書いてあるお店だけ、カードにボタンを出す）
        // 新着・更新の札（受付と公開のスクリプトが、公開した日と一緒に書き込む）
        // 並び順（シートの「並び順」タブで何番目か。公開用の「並び順」の列に式で入る）
        order: (function (v) { v = parseInt(String(v).replace(/[^0-9]/g, ''), 10); return v > 0 ? v : 0; })(col(r, '並び順')),
        fresh: freshKind(col(r, '新着・更新')),
        freshDate: parseDay(col(r, '新着・更新の日')),
        coupon: /出す|あり|^yes$|^true$/i.test(col(r, 'クーポン')) && !!col(r, 'クーポンの特典'),
        couponGift: col(r, 'クーポンの特典'),
        couponCond: col(r, 'クーポンの条件'),
        // お店がすすめるお店（2026-12-03・G）：ぐるりに載っているお店の名前と、店主さんのひとこと。3軒まで
        //   列「おすすめのお店1〜3」「おすすめのひとこと1〜3」（番号なしの列は1軒目として読む）
        recs: [1, 2, 3].map(function (n) {
          return { to: col(r, 'おすすめのお店' + n) || (n === 1 ? col(r, 'おすすめのお店') : ''),
            note: col(r, 'おすすめのひとこと' + n) || (n === 1 ? col(r, 'おすすめのひとこと') : ''),
            tr: ['en', 'ko', 'zh'].reduce(function (o, lg) { o[lg] = col(r, 'おすすめのひとこと' + n + '_' + lg) || (n === 1 ? col(r, 'おすすめのひとこと_' + lg) : ''); return o; }, {}) };
        }).filter(function (x) { return x.to; }),
        // 英語・韓国語・中国語の訳（「紹介文_en」などの列）。空なら日本語のまま
        tr: ['en', 'ko', 'zh'].reduce(function (o, lg) {
          o[lg] = { name: col(r, '店名_' + lg), sub: col(r, 'サブ名_' + lg), kind: col(r, '種類_' + lg), text: col(r, '紹介文_' + lg), info: col(r, 'くわしい情報_' + lg), abroadNote: col(r, 'お客様対応の備考_' + lg),
            couponGift: col(r, 'クーポンの特典_' + lg), couponCond: col(r, 'クーポンの条件_' + lg) };
          return o;
        }, {})
      };
    });
  }

  // 「海外の方の対応」の書き方を読み取る。空欄は「まだ回答がない」として、これまでどおり全部の言語で表示する
  function abroadOf(v) {
    if (/不可|できない|×|✕|^no$/i.test(v)) return 'no';
    if (/可能|できる|○|◯|^ok$|^yes$/i.test(v)) return 'yes';
    return '';
  }
  // いまの言語で表示するお店か（日本語ならすべて、ほかの言語なら「不可」のお店を除く）
  function shownInLang(s) { return I18N.lang === 'ja' || s.abroad !== 'no'; }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return /^(https?:)?\/\//i.test(u) ? u : '#'; }
  function photoSrc(p) {
    // GitHubのファイル画面のURL（…/blob/main/photos/…）を貼っても表示できるようにする
    var gh = p.match(/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/photos\/(.+)$/i);
    if (gh) return 'photos/' + gh[1];
    if (/^https?:\/\//i.test(p)) return p;
    return 'photos/' + p.replace(/^\/?photos\//, '').split('/').map(encodeURIComponent).join('/');
  }

  // Macからアップロードしたフォルダ名は、濁点・半濁点（ぺ・ブ など）が分かれた形で保存されることがある。
  // シートに書いた名前で見つからなかったら、もう一方の形（分かれた形／ひとつの形）の名前でもう一度探す。
  // 2026-12-21：シートが分かれた形・フォルダがひとつの形のときにも出るように、両方向にした
  function nfdSrc(src) {
    try {
      var d = decodeURIComponent(src), n = d.normalize('NFD');
      if (n === d) n = d.normalize('NFC');
      if (n === d) return null;
      return n.split('/').map(encodeURIComponent).join('/');
    } catch (e) { return null; }
  }
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.nfd) {
      var alt = nfdSrc(t.getAttribute('src'));
      if (alt) { t.dataset.nfd = '1'; t.src = alt; }
    }
  }, true);

  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4l7 7-7 7v-4.2c-5.2 0-8.4 1.6-11 5.2 1-5.4 4-10.3 11-11.3V4z"/></svg>';
  // 気になるの印（ハート。2026-12-05 しおりから変更）。押したときは、ぐるりのオレンジで塗られる（CSS の .kini-btn[aria-pressed="true"]）
  var BOOKMARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bm" d="M12 20.3c-.3 0-7.6-4.5-9.3-9.4C1.5 7.4 3.7 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.6 0 5.8 3.4 4.6 6.9-1.7 4.9-9 9.4-9.3 9.4z"/></svg>';
  var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';

  // いまの言語の訳があれば使い、なければ日本語
  function loc(s, field) {
    var lg = I18N.lang, v = lg !== 'ja' && s.tr && s.tr[lg] ? s.tr[lg][field] : '';
    return v || s[field];
  }

  /* 紹介文を畳む（2026-12-15・G：2週間の試し。UI・UXの点検 12/14 の案）
     ・カードの紹介文を TEXT_CLAMP 行までにし、続きは「続きを読む」で開く（もう一度押すと閉じる）
     ・確かめる数字：お店をさがすの75%まで見た割合／お店へのリンクが押された回数／text_more（shop_name）
     ・やめるときは TEXT_CLAMP を 0 にする（全文が出る今までの形に戻る） */
  var TEXT_CLAMP = 4;
  function setupTextMore(root) {
    if (!TEXT_CLAMP || !root) return;
    root.querySelectorAll('.text-wrap').forEach(function (w) {
      var p = w.querySelector('.text'), b = w.querySelector('.text-more');
      if (!p || !b || b.getAttribute('aria-expanded') === 'true') return;
      p.classList.add('is-clamp');
      b.hidden = p.scrollHeight <= p.clientHeight + 2;
    });
  }
  function openText(w, open) {
    var p = w.querySelector('.text'), b = w.querySelector('.text-more');
    if (!p || !b) return;
    p.classList.toggle('is-clamp', !open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.textContent = T(open ? 'text.less' : 'text.more');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.text-more');
    if (!b) return;
    var w = b.closest('.text-wrap'), open = b.getAttribute('aria-expanded') !== 'true';
    openText(w, open);
    if (open) {
      var c = b.closest('article'), si = c ? Number(c.getAttribute('data-shop-i')) : -1;
      try { if (typeof gtag === 'function') gtag('event', 'text_more', { shop_name: shops[si] ? shops[si].name : '' }); } catch (x) {}
    } else {
      var art = b.closest('article'); if (art && art.getBoundingClientRect().top < 0) art.scrollIntoView({ block: 'start' });
    }
  });
  var clampTimer;
  window.addEventListener('resize', function () { clearTimeout(clampTimer); clampTimer = setTimeout(function () { setupTextMore(document.getElementById('shop-grid')); }, 200); });

  function card(s) {
    var st = STYLE[s.genre];
    var sub = loc(s, 'sub'), kind = loc(s, 'kind'), text = loc(s, 'text');
    // お店の名前：シートの「店名_en」など → i18n.js の訳 → 日本語のまま。訳したときは、元の名前を小さく添える（看板を探す手がかりに）
    var lg = I18N.lang;
    // 韓国語・中国語の名前がないときは、英語・ローマ字の名前（「店名_en」）を使う
    var nameTr = (lg !== 'ja' && s.tr && s.tr[lg] && s.tr[lg].name) || (I18N.shopName ? I18N.shopName(s.name) : '') ||
      (lg !== 'ja' && s.tr && s.tr.en && s.tr.en.name) || '';
    var shownName = nameTr || s.name;
    var infoTr = I18N.lang !== 'ja' && s.tr && s.tr[I18N.lang] ? s.tr[I18N.lang].info : '';
    var info = infoTr ? infoTr.split(/\n/).filter(Boolean) : s.info;
    var pic;
    if (!s.photos.length) {
      pic = '<svg viewBox="0 0 24 24" fill="none" stroke="' + st.fg + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[st.icon] + '</svg>';
    } else {
      var n = s.photos.length;
      pic = s.photos.map(function (p, i) {
        return '<img class="slide' + (i === 0 ? ' is-on' : '') + '" src="' + esc(photoSrc(p)) + '" alt="' + esc(T('photo.alt', { name: s.name })) + (n > 1 ? ' (' + (i + 1) + '/' + n + ')' : '') + '"' + (i === 0 ? '' : ' aria-hidden="true"') + ' loading="lazy">';
      }).join('');
    }
    var badge = isFresh(s) ? '<span class="fresh fresh-' + s.fresh + '">' + esc(T('fresh.' + s.fresh)) + '</span>' : '';
    // クーポンのあるお店は、写真の左下に「クーポンあり」の札（2026-12-03・G：スクロール中に写真でひと目で分かるように）
    if (s.coupon) badge += '<span class="cp-tag">' + TICKET + '<span>' + esc(T('coupon.tag')) + '</span></span>';
    var ctrl = '';
    if (s.photos.length > 1) {
      // 前後の写真ボタンと、何枚目かの点（2026-11-20：見逃した写真をすぐ見返せるように）
      ctrl = '<button type="button" class="ph-nav ph-prev" aria-label="' + esc(T('photo.prev')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
        + '<button type="button" class="ph-nav ph-next" aria-label="' + esc(T('photo.next')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'
        + '<span class="ph-dots" aria-hidden="true">' + s.photos.map(function (p, i) { return '<i' + (i === 0 ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span>';
    }
    var h = '<article class="card" data-shop-i="' + shops.indexOf(s) + '"><div class="card-pic' + (s.photos.length > 1 ? ' is-slider' : '') + '" style="background:' + st.bg + '">' + pic + badge + ctrl + '</div><div class="card-body">';
    var mapUrl = /^https?:\/\//i.test(s.map) ? s.map
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([s.name, s.sub, s.city].filter(Boolean).join(' '));
    var place = s.city
      ? '<a class="map-link" href="' + esc(mapUrl) + '" target="_blank" rel="noopener" aria-label="' + esc(T('map.aria', { name: s.name, city: W(s.city) })) + '">' + PIN + esc(W(s.city)) + '</a>'
      : '';
    // このお店を家族や友だちに送る（2026-11-20：「あの人と行きたいな」で誘いやすく）。矢印のマーク
    // 気になる（2026-12-03・G）：しおりの印と、押した人の数（Instagramの「いいね」の数のように。0のときは数を出さない）。右に「送る」
    //   写真の右上は、季節の飾り（12月のリボンなど）と重なるので使わない
    var kOn = kiniHas(s.name);
    var act = '<div class="card-act"><span class="kini-wrap"><button type="button" class="kini-btn" data-kini="' + shops.indexOf(s) + '" aria-pressed="' + (kOn ? 'true' : 'false') + '" aria-label="' + esc(T('kini.aria', { name: shownName })) + '">' + BOOKMARK + '</button>' +
      kiniCountHtml(s.name) + '</span>' +
      '<button type="button" class="share-ic" data-share="' + shops.indexOf(s) + '" aria-label="' + esc(T('share.aria', { name: shownName })) + '">' + SHARE + '</button></div>';
    // いちばん上はお店の名前。そのとなり（右）に、気になるの印・数・送る（2026-12-03 v3・G：A案）。その下にジャンル・まち
    h += '<div class="card-head"><h3>' + esc(shownName) + '</h3>' + act + '</div>';
    if (nameTr && nameTr !== s.name) h += '<p class="origname" lang="ja">' + esc(s.name) + '</p>';
    if (sub) h += '<p class="subname">' + esc(sub) + '</p>';
    h += '<p class="meta">' + esc(kind || W(s.genre)) + (place ? '｜' + place : '') + '</p>';
    // 2026-12-15（UI・UXの点検・G：2週間の試し）：紹介文は4行までにして「続きを読む」で開く。4行に収まるときはボタンを出さない
    if (text) h += '<div class="text-wrap"><p class="text' + (TEXT_CLAMP ? ' is-clamp' : '') + '">' + esc(text) + '</p>' +
      (TEXT_CLAMP ? '<button type="button" class="text-more" aria-expanded="false" hidden>' + esc(T('text.more')) + '</button>' : '') + '</div>';
    if (info.length) h += '<ul class="info">' + info.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    // お客様対応の備考は、日本語以外のときだけ出す（「歓迎」などの表示はしない）
    if (I18N.lang !== 'ja' && s.abroad !== 'no') {
      var note = loc(s, 'abroadNote');
      if (note) h += '<p class="abroad-note">' + esc(note) + '</p>';
    }
    if (s.tag) h += '<span class="tag">' + esc(W(s.tag)) + '</span>';
    if (s.coupon) {
      // 2026-12-03・G：テラコッタの地に白い文字（反転）。特典の文は2行目に全部出す
      h += '<button type="button" class="coupon-btn" data-coupon="' + shops.indexOf(s) + '">' + TICKET +
        '<span class="cp-t"><b>' + esc(T('coupon.btn')) + '</b><small>' + esc(loc(s, 'couponGift')) + '</small></span>' +
        '<svg class="cp-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    }
    if (s.links.length) {
      h += '<div class="links">' + s.links.map(function (l) {
        return '<a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + esc(W(l.label)) + ARROW + '</a>';
      }).join('') + '</div>';
    }
    h += albumHtml(s);
    h += kyujinHtml(s);
    h += recHtml(s);
    return h + '</div></article>';
  }

  /* ===== 写真でさがすへ（2026-12-23・G） =====
     ぐるりのInstagramでご紹介した投稿があるお店は、カードに「このお店の投稿（写真でさがす）」。押すと、写真でさがすのそのお店の投稿へ */
  var ALBUM_N = {};
  if (document.body.getAttribute('data-page') === 'index') {
    fetch('data/album.json?v=' + Math.floor(Date.now() / 600e3), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (j) {
        (j && Array.isArray(j.posts) ? j.posts : []).forEach(function (p) { (p.shops || []).forEach(function (n) { var k = recKey(n); ALBUM_N[k] = (ALBUM_N[k] || 0) + 1; }); });
        if (shops.length && Object.keys(ALBUM_N).length) render();
      });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.al-from a'); if (!a) return;
    try { if (typeof gtag === 'function') gtag('event', 'album_from_card', { shop_name: decodeURIComponent((a.getAttribute('href').split('shop=')[1] || '')) }); } catch (x) {}
  });
  function albumHtml(s) {
    if (!ALBUM_N[recKey(s.name)]) return '';
    return '<p class="al-from"><a href="album.html?shop=' + encodeURIComponent(s.name) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="12" cy="12" r="3.4"/><path d="M8 5l1.4-2h5.2L16 5"/></svg>' +
      '<span>' + esc(T('al.fromCard')) + '</span>' + ARROW + '</a></p>';
  }

  /* ===== ぐるり求人：お店のカードの「このお店の求人 ›」（2027-01-01・G）。読み込みは上の共通の部分（どのページでも） ===== */
  var KYUJIN_N = window.GURURI_KYUJIN.n;
  window.GURURI_KYUJIN.ready.then(function (on) { if (on && shops.length) render(); });
  function kyujinHtml(s) {
    if (!KYUJIN_N[recKey(s.name)]) return '';
    return '<p class="al-from kj-from"><a href="kyujin.html?shop=' + encodeURIComponent(s.name) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="17" height="12.5" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12h17"/></svg>' +
      '<span>' + esc(T('kj.fromCard')) + '</span>' + ARROW + '</a></p>';
  }

  /* ===== お店がすすめるお店（2026-12-03・G） =====
     ・お店が、ぐるりに載っているほかのお店を3軒まですすめ、店主さんのひとことを添える。カードのいちばん下に
       「おすすめのお店（札）・写真・店名 ›」と、その下に吹き出しのひとこと。押すと、そのお店のカードへ
     ・すすめられたお店のカードには「〇〇 さんのおすすめです ›」。押すと、すすめたお店のカードへ
     ・名前は、ぐるりに載っているお店と照らし合わせて（空白・全角半角・大小文字の違いは同じとみなす）、合ったときだけ出す
     見る人に、お店同士のつながり＝地域の中のめぐりを感じてもらうため */
  var REC_GO = '<svg class="rec-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function recKey(t) { return String(t || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
  function recFind(name) {
    var k = recKey(name); if (!k) return -1;
    for (var i = 0; i < shops.length; i++) if (recKey(shops[i].name) === k && shownInLang(shops[i])) return i;
    return -1;
  }
  function nameIn(t) {
    var lg = I18N.lang;
    return (lg !== 'ja' && t.tr && t.tr[lg] && t.tr[lg].name) || (lg !== 'ja' && I18N.shopName ? I18N.shopName(t.name) : '') ||
      (lg !== 'ja' && t.tr && t.tr.en && t.tr.en.name) || t.name;
  }
  function recHtml(s) {
    var out = '', me = shops.indexOf(s), seen = {};
    var items = s.recs.map(function (r) {
      var ti = recFind(r.to);
      if (ti < 0 || ti === me || seen[ti]) return '';
      seen[ti] = 1;
      var t = shops[ti], tn = nameIn(t);
      var thumb = t.photos.length ? '<img src="' + esc(photoSrc(t.photos[0])) + '" alt="" loading="lazy">'
        : '<span class="rec-noimg" style="background:' + STYLE[t.genre].bg + ';color:' + STYLE[t.genre].fg + '">' + esc(tn.slice(0, 1)) + '</span>';
      var note = (I18N.lang !== 'ja' && r.tr[I18N.lang]) || r.note;
      return { ti: ti, html: '<span class="rec-th">' + thumb + '</span><b>' + esc(tn) + '</b>' + REC_GO, tn: tn, note: note };
    }).filter(Boolean);
    if (items.length) {
      // 2026-12-08・G「A案」：上に「（このお店）さんの おすすめのお店」の札。軒ごとに「写真・店名 ›」と、
      // その下にひとことを「」つきの引用で（吹き出しにすると、すすめられたお店が話しているように見えるため）
      var ja = I18N.lang === 'ja', q1 = ja ? '「' : '“', q2 = ja ? '」' : '”';
      // 2026-12-25・G（デザイン相談で「並ぶと長い」）：はじめは閉じておき、札の下に写真と店名を小さく並べて「〇軒を見る」。
      // 押すと、写真・店名とひとことが開く。何軒すすめているかは、閉じていても分かるように
      var peek = items.map(function (x) { return '<span class="rec-pk-th">' + x.html.replace(/<b>[\s\S]*$/, '').replace(/^<span class="rec-th">|<\/span>$/g, '') + '</span>'; }).join('');
      var names = items.map(function (x) { return esc(x.tn); }).join('・');
      var bid = 'rec-b-' + me;
      out += '<div class="rec"><button type="button" class="rec-sum" aria-expanded="false" aria-controls="' + bid + '">' +
        '<span class="rec-lbl rec-lbl-top">' + esc(T('rec.labelBy', { name: nameIn(s) })) + '</span>' +
        '<span class="rec-row"><span class="rec-peek"><span class="rec-pk">' + peek + '</span><span class="rec-pk-names">' + names + '</span></span>' +   // 2026-12-25・G：写真・店名と同じ行に「〇軒を見る」
        '<span class="rec-more"><span class="rec-more-t" data-open="' + esc(T('rec.open', { n: items.length })) + '" data-close="' + esc(T('rec.close')) + '">' + esc(T('rec.open', { n: items.length })) + '</span>' +
        '<svg class="rec-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></span>' +
        '</button><div class="rec-body" id="' + bid + '" hidden>' +
        items.map(function (x) {
          var note = String(x.note || '').trim().replace(/^[「『“"]+|[」』”"]+$/g, '');
          return '<div class="rec-item"><button type="button" class="rec-line" data-rec="' + x.ti + '" data-rec-from="' + me + '" aria-label="' + esc(T('rec.aria', { name: x.tn })) + '">' +
            x.html + '</button>' +
            (note ? '<p class="rec-quote">' + esc(q1 + note + q2) + '</p>' : '') + '</div>';
        }).join('') + '</div></div>';
    }
    // このお店をすすめているお店
    var fromOnes = shops.filter(function (x, i) {
      return i !== me && shownInLang(x) && x.recs.some(function (r) { return recFind(r.to) === me; });
    });
    if (fromOnes.length) {
      out += '<div class="rec-froms">' + fromOnes.map(function (x) {
        var fi = shops.indexOf(x);
        return '<button type="button" class="rec-from" data-rec="' + fi + '" data-rec-from="' + me + '">' + esc(T('rec.from', { name: nameIn(x) })) + REC_GO + '</button>';
      }).join('') + '</div>';
    }
    return out;
  }
  // おすすめのお店を開く・閉じる（2026-12-25）
  document.addEventListener('click', function (e) {
    var sb = e.target.closest && e.target.closest('.rec-sum'); if (!sb) return;
    // 2027-01-01・G：ゲームのカードの窓では、同じお店のカードがページにもあり、同じ id が2つになる。押したカードの中の開く部分を使う
    var body = (sb.parentNode && sb.parentNode.querySelector('.rec-body')) || document.getElementById(sb.getAttribute('aria-controls')); if (!body) return;
    var open = sb.getAttribute('aria-expanded') !== 'true';
    sb.setAttribute('aria-expanded', open ? 'true' : 'false'); body.hidden = !open;
    var t = sb.querySelector('.rec-more-t'); if (t) t.textContent = t.getAttribute(open ? 'data-close' : 'data-open');
  });
  /* 2026-12-25・G（デザイン相談）：検索（例「そろばん」）→ おすすめのお店 → ブラウザの「戻る」で、ほかのページへ出てしまっていた。
     おすすめのお店へ移るときに、いまの検索・絞り込み・見ていた位置を「戻る」の記録に残し、「戻る」で元の検索結果と位置に戻す */
  function viewSnap(fromI) { return { from: fromI, q: state.q, genre: state.genre, area: state.area, coupon: state.coupon, kini: state.kini, y: window.scrollY || window.pageYOffset || 0 }; }
  function restoreView(v) {
    state.genre = v.genre || 'all'; state.area = v.area || 'all'; state.coupon = !!v.coupon; state.kini = !!v.kini; widened = null;
    state.q = v.q || ''; if (qIn) qIn.value = state.q; if (qX) qX.hidden = !state.q;
    render();
    // 開いていた「おすすめのお店」も開いた形に戻してから、見ていた位置へ
    var card = typeof v.from === 'number' ? grid.querySelector('[data-shop-i="' + v.from + '"]') : null;
    var sb = card && card.querySelector('.rec-sum');
    if (sb && sb.getAttribute('aria-expanded') !== 'true') sb.click();
    var y = v.y || 0;
    window.scrollTo(0, y); setTimeout(function () { window.scrollTo(0, y); }, 60);
  }
  function goRec(i, b, from) {
    // 絞り込みや検索で、そのお店が見えていないときだけ外す
    var el = grid.querySelector('[data-shop-i="' + i + '"]');
    if (!el && (state.q || !inFilter(shops[i]))) {
      state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false; widened = null;
      if (qIn && qIn.value) { qIn.value = ''; state.q = ''; if (qX) qX.hidden = true; }
      render();
    }
    el = revealShop(i); if (!el) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.classList.add('is-target');
    setTimeout(function () { el.classList.remove('is-target'); }, 4000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rec]'); if (!b) return;
    var i = Number(b.getAttribute('data-rec')), from = shops[Number(b.getAttribute('data-rec-from'))];
    if (!shops[i]) return;
    try { if (typeof gtag === 'function') gtag('event', 'rec_click', { from_shop: from ? from.name : '', to_shop: shops[i].name, back: b.classList.contains('rec-from') ? 1 : 0 }); } catch (e2) {}
    try {
      var st = history.state && typeof history.state === 'object' ? history.state : {};
      history.replaceState(Object.assign({}, st, { gururiView: viewSnap(from ? shops.indexOf(from) : null) }), '');
      history.pushState({ gururiRec: shops[i].name }, '');
    } catch (e3) {}
    goRec(i, b, from);
  });
  window.addEventListener('popstate', function (e) {
    if (cw || cwSkipPop) return;   // お店のカードの窓を閉じたときの「戻る」では、一覧を動かさない（2026-12-30）
    var st = e.state || {};
    if (st.gururiView) return restoreView(st.gururiView);
    if (st.gururiRec) { var nk = recKey(st.gururiRec); for (var k = 0; k < shops.length; k++) if (recKey(shops[k].name) === nk) return goRec(k); }
  });

  function chips(el, list, key, allLabel, label) {
    el.innerHTML = '';
    ['all'].concat(list).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip';
      b.textContent = v === 'all' ? allLabel : (label ? label(v) : v);
      b.setAttribute('aria-pressed', state[key] === v ? 'true' : 'false');
      b.addEventListener('click', function () { state[key] = v; render(); });
      el.appendChild(b);
    });
  }

  // ぐるりクーポン（2026-12-25・G「2案」）：小さなスイッチと大きな帯を1つにまとめた。一覧の直前の帯の中に、大きなボタン
  //   押す前：「ぐるりクーポン／割引やサービスなどが受け取れます」＋「クーポンのある〇軒を見る ›」
  //   押したあと：「いまは、クーポンのあるお店（〇軒）を表示しています。」＋「すべてのお店に戻す」（ほかのしぼり込みがあるときは「クーポンのしぼり込みをやめる」）
  function couponChip(show) {
    var bn = document.getElementById('cp-banner'); if (!bn) return;
    bn.hidden = !show;
    if (!show) { bn.innerHTML = ''; return; }
    var n = shops.filter(function (s) { return s.coupon && shownInLang(s); }).length;
    var other = state.kini || state.genre !== 'all' || state.area !== 'all' || !!state.q;
    bn.classList.toggle('is-on', !!state.coupon);
    bn.innerHTML = '<p class="cp-banner-hd">' + TICKET.replace('<svg ', '<svg class="cp-banner-ic" ') + '<b>' + esc(T('coupon.banner.h')) + '</b></p>' +
      '<p class="cp-banner-p" aria-live="polite">' + esc(state.coupon ? T('coupon.banner.now', { n: n }) : T('coupon.banner.what')) + '</p>' +
      '<button type="button" class="cp-banner-btn" aria-pressed="' + (state.coupon ? 'true' : 'false') + '">' +
      esc(state.coupon ? T(other ? 'coupon.banner.off' : 'coupon.banner.all') : T('coupon.banner.see', { n: n })) + (state.coupon ? '' : ' ›') + '</button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cp-banner-btn'); if (!b) return;
    state.coupon = !state.coupon; if (state.coupon) state.kini = false;
    widened = null; render();
    var bn = document.getElementById('cp-banner');
    if (bn && state.coupon) { var r = bn.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) bn.scrollIntoView({ block: 'start', behavior: 'auto' }); }
  });
  // 上の「ぐるりクーポン」ボタン：クーポンありだけにして、お店のカードのところまでスクロールする
  function showCouponShops(smooth) {
    state.coupon = true; state.kini = false; state.genre = 'all'; state.area = 'all';
    if (qIn && qIn.value) { qIn.value = ''; state.q = ''; if (qX) qX.hidden = true; }
    render();
    var target = document.getElementById('cp-banner');   // 2026-12-25：クーポンの帯（一覧の直前）へ
    if (!target || target.hidden) target = grid;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    try { grid.focus({ preventScroll: true }); } catch (e) {}
  }


  /* ===== 気になる（2026-12-03・G） =====
     ・カードの上の行の、しおりの印を押すと「気になる」に入る。この端末（ブラウザ）の中だけに残り、次に来たときも見られる。名前や連絡先は使わない
     ・お店をさがすの「気になるお店を表示」（オン／オフ）で、気になるをつけたお店だけを出す。ジャンル・まち・クーポン・検索と組み合わせられる
     ・印のとなりに、そのお店に「気になる」をつけている人の数（config の kininaruCountUrl があるとき。2026-12-03 v2・G：Instagramのいいねの数のように）
       ひとつの端末は、ひとつのお店に1つまで（入れたら+1、外したら-1）。数でお店を並べ替えることはしない */
  var KINI_KEY = 'gururi_kininaru', KINI_SENT = 'gururi_kininaru_sent';
  var BOOKMARK_S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.3c-.3 0-7.6-4.5-9.3-9.4C1.5 7.4 3.7 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.6 0 5.8 3.4 4.6 6.9-1.7 4.9-9 9.4-9.3 9.4z"/></svg>';
  function kiniRead(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function kiniWrite(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var kiniList = kiniRead(KINI_KEY);   // 店名の一覧（入れた順）
  function kiniHas(name) { return kiniList.indexOf(name) >= 0; }
  function kiniCount() { return shops.filter(function (s) { return shownInLang(s) && kiniHas(s.name); }).length; }
  function kiniChip() {
    var el = document.getElementById('kini-chips'); if (!el) return;
    var n = kiniCount();
    el.innerHTML = '<button type="button" class="chip chip-coupon chip-kini" role="switch" aria-checked="' + (state.kini ? 'true' : 'false') + '">' +
      BOOKMARK_S + '<span>' + esc(T('kini.only')) + (n ? '<em class="kini-n">' + n + '</em>' : '') + '</span><span class="sw" aria-hidden="true"><i></i><b>' + esc(T(state.kini ? 'sw.on' : 'sw.off')) + '</b></span></button>';
    el.firstChild.addEventListener('click', function () {
      state.kini = !state.kini; widened = null; render();
      try { if (typeof gtag === 'function') gtag('event', 'kininaru_filter', { on: state.kini ? 1 : 0, saved: kiniCount() }); } catch (e) {}
    });
  }
  // 押したことを、短い文で知らせる（画面の下にそっと出て消える。読み上げにも伝わる）
  var kiniToastEl = null, kiniToastT = null;
  // msgs：1つ、または順に出す文の並び（2026-12-03・G：初めてのときは2回に分けて、ぽん、ぽんと出す）
  var kiniToastT2 = null;
  function kiniToast(msgs) {
    if (!kiniToastEl) {
      kiniToastEl = document.createElement('div'); kiniToastEl.className = 'kini-toast'; kiniToastEl.setAttribute('role', 'status');
      document.body.appendChild(kiniToastEl);
    }
    msgs = [].concat(msgs);
    clearTimeout(kiniToastT); clearTimeout(kiniToastT2);
    (function step(i) {
      kiniToastEl.textContent = msgs[i]; kiniToastEl.classList.add('is-on');
      kiniToastT = setTimeout(function () {
        kiniToastEl.classList.remove('is-on');
        if (i + 1 < msgs.length) kiniToastT2 = setTimeout(function () { step(i + 1); }, 260);
      }, i ? 3400 : 2600);
    })(0);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kini]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var s = shops[Number(b.getAttribute('data-kini'))]; if (!s) return;
    var on = !kiniHas(s.name);
    kiniList = kiniRead(KINI_KEY);   // ほかのタブで変えていたときのため、読み直してから
    if (on) { if (!kiniHas(s.name)) kiniList.push(s.name); } else kiniList = kiniList.filter(function (x) { return x !== s.name; });
    var saved = kiniWrite(KINI_KEY, kiniList);
    // 同じお店のカードが2枚あっても、そろえる。いまの一覧から消すのは、次に条件を変えたとき（押した手もとでカードが消えないように）
    document.querySelectorAll('[data-kini="' + b.getAttribute('data-kini') + '"]').forEach(function (x) { x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (on) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    kiniChip();
    // この端末で初めて入れたときだけ、どこに残るかを1文そえる（2026-12-03・G：プライベートモードでは閉じると消えるため）
    var first = false;
    if (on && saved) { try { first = !localStorage.getItem('gururi_kininaru_hint'); if (first) localStorage.setItem('gururi_kininaru_hint', '1'); } catch (e3) {} }
    var msg = T(on ? (saved ? 'kini.added' : 'kini.addedTmp') : 'kini.removed');
    kiniToast(first ? [msg, T('kini.where')] : msg);
    try { if (typeof gtag === 'function') gtag('event', 'kininaru', { shop_name: s.name, on: on ? 1 : 0 }); } catch (e2) {}
    kiniSend(s.name, on);
  }, true);
  // ほかのタブで気になるを変えたら、こちらにも映す
  window.addEventListener('storage', function (e) { if (e.key === KINI_KEY) { kiniList = kiniRead(KINI_KEY); if (shops.length) render(); } });

  // 気になるの数（お店ごと。押した人の数）。config の kininaruCountUrl があるときだけ出す
  //   ひとつの端末は、ひとつのお店に1つだけ（入れたら+1、外したら-1。何度押しても、その端末の分は1つまで）
  var kiniCounts = {};
  function kiniUrl() { var u = (window.GURURI_CONFIG || {}).kininaruCountUrl; return /^https:\/\//.test(u || '') ? u : ''; }
  function kiniNum(n) { return Number(n).toLocaleString('en-US'); }
  function kiniCountHtml(name) {
    var n = kiniCounts[name] || 0;
    return '<span class="kini-c" data-kc="' + esc(name) + '"' + (n ? '' : ' hidden') + '><span class="sr-only">' + esc(T('kini.count')) + '</span>' + (n ? kiniNum(n) : '') + '</span>';
  }
  function kiniPaint(name) {
    var n = kiniCounts[name] || 0;
    document.querySelectorAll('.kini-c').forEach(function (el) {
      if (el.getAttribute('data-kc') !== name) return;
      el.hidden = !n;
      el.innerHTML = '<span class="sr-only">' + esc(T('kini.count')) + '</span>' + (n ? kiniNum(n) : '');
    });
  }
  function kiniFetch(qs, cb) {
    var u = kiniUrl(); if (!u || !window.fetch) return;
    fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + qs, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d) cb(d); })
      .catch(function () {});
  }
  function kiniLoad() {
    kiniFetch('a=get', function (d) {
      if (!d.counts) return;
      kiniCounts = d.counts;
      Object.keys(kiniCounts).forEach(kiniPaint);
    });
  }
  function kiniSend(name, on) {
    if (!kiniUrl()) return;
    var sent = kiniRead(KINI_SENT), had = sent.indexOf(name) >= 0;
    if (on === had) return;   // この端末の分は、もう数えてある（またはもう引いてある）
    if (on) sent.push(name); else sent = sent.filter(function (x) { return x !== name; });
    kiniWrite(KINI_SENT, sent);
    kiniCounts[name] = Math.max(0, (kiniCounts[name] || 0) + (on ? 1 : -1));
    kiniPaint(name);
    kiniFetch('a=' + (on ? 'add' : 'remove') + '&shop=' + encodeURIComponent(String(name).slice(0, 80)), function (d) {
      if (typeof d.n === 'number') { kiniCounts[name] = d.n; kiniPaint(name); }
      // 上限で数えられなかったとき（受け口 v3・2026-12-03）：この端末の分は「まだ数えていない」に戻す
      //   （外したときに、数えていない分まで引かないように。「気になる」の保存そのものは、そのまま残る）
      if (d.capped) kiniWrite(KINI_SENT, kiniRead(KINI_SENT).filter(function (x) { return x !== name; }));
    });
  }
  kiniLoad();

  var BATCH = 12, FIRST_BATCHES = 2, STEP_BATCHES = 2, batches = FIRST_BATCHES, batchKey = '', shownCount = 0; // 最初も「もっと見る」も2まとまり（24枚）ずつ
  // 12枚のまとまりごとに、協賛カードを1枚（6軒目のあと）。協賛があるまとまりは、お店11軒＋協賛1枚
  function layoutTiles(list, nb) {
    var order = spListB(), out = [], idx = 0, pos = 0;
    for (var b = 0; b < nb && idx < list.length; b++) {
      var sp = order[b] || null;
      var take = sp ? BATCH - 1 : BATCH;
      var part = list.slice(idx, idx + take);
      var at = -1;
      if (sp && part.length >= 6) {
        at = 6;
        // 協賛者が掲載店でもあるときは、そのお店のカードと隣り合わないようにずらす
        var own = sp.shop ? part.findIndex(function (x) { return x.name === sp.shop; }) : -1;
        if (own >= 0 && (own === 5 || own === 6)) at = part.length >= 10 ? 9 : 3;
      } else if (sp) { take = BATCH; part = list.slice(idx, idx + take); }
      part.forEach(function (s, k) {
        if (k === at) { pos++; out.push(spCardB(sp, pos)); }
        out.push(card(s));
      });
      if (at === part.length) { pos++; out.push(spCardB(sp, pos)); }
      idx += part.length;
    }
    return { html: out.join(''), shown: idx };
  }
  var moreBtn = document.getElementById('shop-more');
  if (moreBtn) moreBtn.addEventListener('click', function () {
    var before = shownCount;
    batches += STEP_BATCHES; render();
    try { if (typeof gtag === 'function') gtag('event', 'more_click', { batch: batches / STEP_BATCHES }); } catch (e) {}
    // 足したカードの先頭へ、操作の位置を移す（キーボードや読み上げで続きから読めるように）
    var first = grid.querySelectorAll('[data-shop-i]')[before];
    if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); }
  });
  // あるお店のカードを、一覧に出す（まだ「もっと見る」の先にあるときは、そこまで広げる）
  // 目当てのお店の写真を先に読む（2026-12-30：?shop= のリンクで来た方の写真が、6秒以上出ないことがあったため。
  //   一覧の写真は loading="lazy" なので、目当ての1枚目は lazy をやめて、いちばん先に読む）
  function eagerPhoto(el) {
    var ims = el.querySelectorAll('.card-pic .slide');
    ims.forEach(function (im, j) { im.removeAttribute('loading'); if (j === 0) im.setAttribute('fetchpriority', 'high'); });
  }
  function revealShop(i) {
    var el = grid.querySelector('[data-shop-i="' + i + '"]');
    while (!el && shownCount < shops.length && batches < 50) { batches++; render(); el = grid.querySelector('[data-shop-i="' + i + '"]'); }
    return el;
  }
  function render() {
    var vis = shops.filter(shownInLang);
    var cities = [];
    vis.forEach(function (s) { if (s.city && cities.indexOf(s.city) < 0) cities.push(s.city); });
    var genres = GENRES.filter(function (g) { return vis.some(function (s) { return s.genre === g; }); });
    // 言語を切り替えて、選んでいたジャンル・まちのお店がなくなったときは「すべて」に戻す
    if (state.genre !== 'all' && genres.indexOf(state.genre) < 0) state.genre = 'all';
    if (state.area !== 'all' && cities.indexOf(state.area) < 0) state.area = 'all';
    chips(document.getElementById('genre-chips'), genres, 'genre', T('chip.all'), W);
    chips(document.getElementById('area-chips'), cities, 'area', T('chip.allArea'), W);
    // クーポンありのお店がある言語だけ、「クーポンあり」の絞り込みと、上の「ぐるりクーポン」ボタンを出す
    var anyCoupon = vis.some(function (s) { return s.coupon; });
    if (!anyCoupon) state.coupon = false;
    couponChip(anyCoupon);
    kiniChip();
    var ws = words(state.q);
    // 条件（クーポン・ジャンル・まち）で0軒になったときは、条件を外して、すべてのお店から出す（2026-11-27・お客様が「出てこない」で離れないように）
    if (ws.length && !noWiden[state.q.trim()] && (state.genre !== 'all' || state.area !== 'all' || state.coupon || state.kini)) {
      var inF = searchShops(vis.filter(inFilter), state.q).list.length;
      if (!inF && searchShops(vis, state.q).list.length) {
        widened = { q: state.q.trim(), genre: state.genre, area: state.area, coupon: state.coupon, kini: state.kini, label: scopeLabel() };
        state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false;
        chips(document.getElementById('genre-chips'), genres, 'genre', T('chip.all'), W);
        chips(document.getElementById('area-chips'), cities, 'area', T('chip.allArea'), W);
        couponChip(anyCoupon);
        kiniChip();
      }
    }
    if (widened && (!ws.length || widened.q !== state.q.trim() || state.genre !== 'all' || state.area !== 'all' || state.coupon || state.kini)) widened = null;
    var filtered = vis.filter(function (s) {
      return inFilter(s);
    });
    var res = searchShops(filtered, state.q);
    var list = orderShops(res.list);
    // しぼり込みの中に見つからないとき、すべてのお店では何軒あるか
    var wider = 0, narrowed = state.genre !== 'all' || state.area !== 'all' || state.coupon || state.kini;
    if (ws.length && !list.length && narrowed) wider = searchShops(vis, state.q).list.length;
    lastScope = narrowed ? scopeLabel() : '';
    // 「もっと見る」：24枚ずつ。絞り込み・検索・言語が変わったら、最初の24枚に戻す
    var key = [I18N.lang, state.genre, state.area, state.coupon, state.kini, state.q].join('|');
    if (key !== batchKey) { batchKey = key; batches = FIRST_BATCHES; }
    var tiles = layoutTiles(list, batches);
    grid.innerHTML = tiles.html;
    setupTextMore(grid);
    shownCount = tiles.shown;
    spWatch(grid);
    setupSliders();
    var more = document.getElementById('shop-more');
    if (more) {
      more.hidden = tiles.shown >= list.length;
      more.querySelector('span').textContent = T('more.btn', { n: list.length - tiles.shown });
    }
    document.getElementById('shop-count').textContent = T('shops.count', { n: list.length, t: vis.length });
    var note = document.getElementById('mt-note');
    if (note) note.hidden = I18N.lang === 'ja';
    var near = document.getElementById('shop-near');
    if (near) { near.textContent = T('search.near', { q: state.q.trim() }); near.hidden = !(ws.length && list.length && res.level > 1); }
    // 条件の中で見つかっても、条件の外にもあるときは、その数も添える
    var more = 0;
    if (ws.length && narrowed && list.length) more = Math.max(0, searchShops(vis, state.q).list.length - list.length);
    scopeBar(narrowed, more);
    var empty = document.getElementById('shop-empty');
    empty.hidden = list.length > 0;
    if (!list.length) emptyBox(empty, ws.length ? state.q.trim() : '', wider, vis);
    searchLog(state.q.trim(), list.length, res.level);
  }

  // いまの条件（クーポン・ジャンル・まち）を、言葉にする
  var widened = null, noWiden = {}, lastScope = '';
  function inFilter(s) { return (state.genre === 'all' || s.genre === state.genre) && (state.area === 'all' || s.city === state.area) && (!state.coupon || s.coupon) && (!state.kini || kiniHas(s.name)); }
  function scopeLabel() {
    var f = [];
    if (state.kini) f.push(T('scope.kini'));
    if (state.coupon) f.push(T('scope.coupon'));
    if (state.genre !== 'all') f.push(W(state.genre));
    if (state.area !== 'all') f.push(W(state.area));
    return f.join(T('scope.sep'));
  }
  // 検索窓のすぐ下と、一覧のすぐ上に「いまは〇〇の中から表示しています」＋「すべてのお店に戻す」。検索窓の中の案内の文字も変える
  function scopeBar(narrowed, more) {
    var label = narrowed ? scopeLabel() : '';
    ['shop-scope2'].forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      // 条件を外して、すべてのお店から出したとき：そのことと「〇〇だけに戻す」（検索窓のすぐ下と、一覧のすぐ上）
      el.classList.toggle('is-widened', !!widened);
      if (widened) {
        el.hidden = false;
        el.innerHTML = '<span class="scope-t"><span>' + esc(T('search.widened', { f: widened.label, q: widened.q })) + '</span></span><button type="button" class="scope-x near-back">' + esc(T('search.back', { f: widened.label })) + '</button>';
        return;
      }
      // クーポンだけでしぼっているときは、クーポンの帯が「いまは…表示しています」を出すので、ここは出さない（2026-12-25）
      if (state.coupon && !state.kini && state.genre === 'all' && state.area === 'all' && !more) label = '';
      el.hidden = !label;
      if (label) el.innerHTML = '<span class="scope-t">' + (state.kini ? BOOKMARK_S : state.coupon ? TICKET : '') + '<span>' + esc(T('scope.now', { f: label })) + (more ? '<br><small>' + esc(T('scope.more', { q: state.q.trim(), n: more })) + '</small>' : '') + '</span></span><button type="button" class="scope-x" data-scope-clear="1">' + esc(T('scope.clear')) + '</button>';
    });
    if (qIn) qIn.placeholder = state.kini ? T('search.ph.kini') : state.coupon ? T('search.ph.coupon') : T('search.ph');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-scope-clear],.near-back');
    if (!t) return;
    if (t.classList.contains('near-back') && widened) {
      noWiden[widened.q] = 1;
      state.genre = widened.genre; state.area = widened.area; state.coupon = widened.coupon; state.kini = !!widened.kini; widened = null;
    } else { state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false; widened = null; }
    render();
  });

  // 見つからないとき：前向きな一文と、いま探せる言葉の候補（押すとその言葉で探す）。しぼり込みの外にあるときは、その案内も
  var SUGGEST = {
    ja: ['カフェ', 'パン', 'お菓子', 'コーヒー', 'ランチ', '雑貨', 'ギフト', '教室', 'テイクアウト', '子ども', 'お花', '発酵', 'クーポン'],
    en: ['cafe', 'bakery', 'sweets', 'coffee', 'lunch', 'gift', 'class', 'takeout', 'kids', 'flower'],
    ko: ['카페', '빵', '과자', '커피', '점심', '선물', '교실', '꽃'],
    zh: ['咖啡', '麵包', '甜點', '午餐', '禮物', '課程', '花']
  };
  function emptyBox(el, q, wider, vis) {
    // 文ごとに改行（「。」のあと）して、読みやすく
    var lines = function (t) { return t.split(/(?<=。)/).map(esc).join('<br>'); };
    var html = q && wider
      ? '<p class="empty-msg">' + lines(T('search.wider', { f: lastScope, q: q, n: wider })) + '</p><button type="button" class="empty-all" data-all="1">' + esc(T('search.all')) + '</button>'
      : '<p class="empty-msg">' + lines(q ? T('empty.q', { q: q }) : (state.kini && !kiniCount() ? T('kini.empty') : state.kini ? T('kini.emptyF') : T('empty'))) + '</p>';
    var cand = (SUGGEST[I18N.lang] || SUGGEST.ja).filter(function (w) { return w !== q && searchShops(vis, w).list.length; }).slice(0, 8);
    if (q && cand.length) {
      html += '<p class="empty-try">' + esc(T('search.try')) + '</p><div class="empty-sug">' +
        cand.map(function (w) { return '<button type="button" class="chip" data-q="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>';
    }
    el.innerHTML = html;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#shop-empty button');
    if (!b) return;
    if (b.getAttribute('data-all')) { state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false; widened = null; render(); return; }
    var w = b.getAttribute('data-q');
    if (w && qIn) { qIn.value = w; state.q = w; state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false; if (qX) qX.hidden = false; render(); try { if (typeof gtag === 'function') gtag('event', 'search_suggest', { search_term: w }); } catch (e2) {} }
  });

  // GA4：どんな言葉で探されたか（見つかった数・近い言葉で出したか）。打ち終わって少し待ってから1回だけ
  var logTimer = null, lastLogged = '';
  function searchLog(q, n, level) {
    clearTimeout(logTimer);
    if (!q) return;
    logTimer = setTimeout(function () {
      var key = q + '|' + n; if (key === lastLogged) return; lastLogged = key;
      try { if (typeof gtag === 'function') gtag('event', 'search', { search_term: q.slice(0, 100), results: n, match_level: n ? level : 0 }); } catch (e) {}
    }, 1500);
  }

  /* 検索エンジン向け（2026-11-28）：
     1) フッターの「掲載中のお店」を、いまのお店の一覧に入れかえる（新しいお店も自動で入る）
     2) お店の一覧を、構造化データ（schema.org の ItemList）としてページに入れる */
  // 構造化データでの、お店の細かい種類（2026-12-04）。「種類」の言葉から決める。迷うものは LocalBusiness（お店）のまま
  var BIZ_TYPES = [
    [/焙煎|豆/, 'Store'],
    [/パン|ベーカリー|ブーランジェリー/, 'Bakery'],
    [/カフェ|珈琲|コーヒー|喫茶/, 'CafeOrCoffeeShop'],
    [/美容室|ヘアサロン|理容|床屋/, 'HairSalon'],
    [/レンタカー/, 'AutoRental'],
    [/空手|道場|ヨガ|ジム|ダンス/, 'SportsActivityLocation'],
    [/レストラン|食堂|定食|ラーメン|そば|うどん|寿司|居酒屋/, 'Restaurant'],
    [/飲食|お菓子|焼き菓子|洋菓子|和菓子|スイーツ|テイクアウト/, 'FoodEstablishment'],
    [/雑貨|ギフト|小売|かばん|ショップ|販売|書店|花屋|生花/, 'Store']
  ];
  function bizType(s) {
    var k = String(s.kind || '');
    for (var i = 0; i < BIZ_TYPES.length; i++) if (BIZ_TYPES[i][0].test(k)) return BIZ_TYPES[i][1];
    return 'LocalBusiness';
  }
  // sameAs に入れるのは、お店そのものを指すページ（公式サイト・SNS）だけ。予約フォーム・地図・短縮リンク・ぐるり／TORIMICH のページは入れない
  function isSameAs(u) {
    var h = (String(u || '').match(/^https?:\/\/([^\/?#]+)/i) || [])[1];
    if (!h) return false;
    h = h.toLowerCase();
    if (/(^|\.)(google\.[a-z.]+|goo\.gl|forms\.gle|maps\.app\.goo\.gl|s\.gy|bit\.ly|short\.io|lin\.ee|torimich\.com|tabelog\.com|hotpepper\.jp)$/.test(h)) return false;
    if (/^(docs|sites|forms|maps)\./.test(h)) return false;
    return true;
  }

  function seoAfterLoad() {
    if (document.body.getAttribute('data-page') !== 'index') return;   // おみくじ・パズルのページには、お店の一覧の構造化データを入れない
    var all = shops.filter(function (s) { return s.name; });
    if (!all.length) return;
    var base = location.origin + location.pathname.replace(/[^\/]*$/, '');
    var ul = document.getElementById('ft-shop-list');
    if (ul) ul.innerHTML = all.map(function (s) {
      var n = s.name.replace(/\s*\n\s*/g, ' ');
      return '<li><a href="index.html?shop=' + encodeURIComponent(n) + '">' + esc(n) + '</a></li>';
    }).join('');
    try {
      var ld = {
        '@context': 'https://schema.org', '@type': 'ItemList',
        name: 'ぐるり ひばりヶ丘に掲載中のお店（ひばりヶ丘・西東京市・新座市）',
        numberOfItems: all.length,
        itemListElement: all.map(function (s, i) {
          var n = s.name.replace(/\s*\n\s*/g, ' ');
          var item = { '@type': bizType(s), name: n, url: base + 'index.html?shop=' + encodeURIComponent(n), description: String(s.text || '').replace(/\s+/g, ' ').slice(0, 160) };
          var addr = (s.info || []).filter(function (l) { return /[都道府県市区町村]/.test(l) && /\d/.test(l) && !/営業|定休|時間/.test(l); })[0];
          item.address = { '@type': 'PostalAddress', addressLocality: s.city || '', addressRegion: /新座/.test(s.city) ? '埼玉県' : '東京都', addressCountry: 'JP' };
          if (addr) item.address.streetAddress = addr.replace(/^〒?\s*\d{3}-?\d{4}\s*/, '');
          var same = (s.links || []).map(function (l) { return l.url; }).filter(isSameAs);
          if (same.length) item.sameAs = same;
          if (s.photos && s.photos[0]) { var ps = photoSrc(s.photos[0]); item.image = /^https?:/.test(ps) ? ps : base + ps; }
          return { '@type': 'ListItem', position: i + 1, item: item };
        })
      };
      var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.id = 'ld-shops';
      sc.textContent = JSON.stringify(ld);
      var old = document.getElementById('ld-shops'); if (old) old.remove();
      document.head.appendChild(sc);
    } catch (e) {}
  }

  /* 検索の点検（URLの末尾に ?check=search）：試す言葉の一覧（search.js の TESTS）と、お店ごとの名前・よみで探して、
     出るべきお店が出るかを確かめる。よみの表にない漢字の一覧も出す。結果は画面と window.__gururiSearchReport に */
  function runSearchCheck() {
    if (!GS) return;
    var all = shops.filter(function (s) { return s.name; });
    all.forEach(ensureIx);
    var lines = [], bad = [], near = [], none = [], n = 0;
    var short = function (s) { return s.name.replace(/\s+/g, ''); };
    var test = function (q, expect, why) {
      n++;
      var r = GS.search(all, q), names = r.list.map(short);
      var ok = !expect || names.some(function (x) { return x.indexOf(expect.replace(/\s+/g, '')) >= 0; });
      var line = (ok ? (r.level > 1 ? '△' : (r.list.length ? '○' : '・')) : '×') + ' ' + q + '（' + r.list.length + '軒' + (r.level > 1 ? '・近い言葉で' : '') + '）' + (names.length ? '：' + names.slice(0, 5).join('、') + (names.length > 5 ? ' ほか' : '') : '') + (why ? '　［' + why + '］' : '');
      lines.push(line);
      if (!ok) bad.push(line); else if (r.level > 1) near.push(line); else if (!r.list.length) none.push(q);
    };
    GS.TESTS.forEach(function (t) { test(t[0], t[1], ''); });
    all.forEach(function (s) {
      var nm = short(s);
      test(s.name.split(/\s+/)[0], nm, 'お店の名前');
      String((GS.ALIAS[nm] || GS.ALIAS[s.name] || '') + ' ' + (s.yomi || '')).split(/[\s、,]+/).filter(Boolean).forEach(function (a) { test(a, nm, 'よみ・ほかの呼び方'); });
      if (s.sub) test(s.sub, nm, 'サブ名');
      if (s.kind) test(s.kind, nm, '種類');
    });
    var miss = {};
    all.forEach(function (s) {
      var m = GS.missingKanji([s.name, s.sub, s.kind, s.text, s.info.join(' '), s.tag, s.couponGift].join(' '));
      Object.keys(m).forEach(function (k) { (miss[k] = miss[k] || []).indexOf(short(s)) < 0 && miss[k].push(short(s)); });
    });
    var noYomi = Object.keys(GS.ALIAS).length ? all.filter(function (s) { return /[A-Za-z]/.test(s.name) && !GS.ALIAS[short(s)] && !GS.ALIAS[s.name] && !s.yomi; }).map(short) : [];
    var d = new Date(), stamp = d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
    var text = ['ぐるり ひばりヶ丘　検索の点検（' + stamp + '）', 'お店：' + all.length + '軒／試した言葉：' + n + '件',
      '要対応（出るはずのお店が出ない）：' + bad.length + '件', '近い言葉で出したもの：' + near.length + '件', 'まだ当てはまるお店がない言葉：' + none.length + '件', '',
      '■ 要対応', bad.length ? bad.join('\n') : 'なし', '',
      '■ 英字の名前で、よみ（カタカナ・ひらがな）が登録されていないお店（search.js の ALIAS か、シートの「よみがな」の列に）', noYomi.length ? noYomi.join('、') : 'なし', '',
      '■ よみの表にない漢字（search.js の YOMI に足す候補。言葉：出てくるお店）',
      Object.keys(miss).length ? Object.keys(miss).map(function (k) { return k + '：' + miss[k].slice(0, 3).join('、'); }).join('\n') : 'なし', '',
      '■ まだ当てはまるお店がない言葉', none.length ? none.join('、') : 'なし', '',
      '■ すべての結果（○ そのまま見つかった／△ 近い言葉で／・ まだお店がない／× 要対応）', lines.join('\n')].join('\n');
    // 点検のときだけ：好きな言葉で試せる（定期点検で、新しい言葉を試すため）。返り値 { n, level, shops }
    window.__gururiTry = function (q) { var r = GS.search(all, q); return { n: r.list.length, level: r.level, shops: r.list.map(short) }; };
    window.__gururiSearchReport = { text: text, bad: bad.length, near: near.length, none: none.length, tested: n, shops: all.length, missingKanji: Object.keys(miss).length, noYomi: noYomi };
    var box = document.createElement('div');
    box.className = 'sc-box';
    box.innerHTML = '<div class="sc-head"><b>検索の点検</b><button type="button" class="sc-copy">結果をコピー</button><button type="button" class="sc-x" aria-label="閉じる">×</button></div><pre class="sc-pre"></pre>';
    box.querySelector('.sc-pre').textContent = text;
    box.querySelector('.sc-x').addEventListener('click', function () { box.remove(); });
    box.querySelector('.sc-copy').addEventListener('click', function () { try { navigator.clipboard.writeText(text); this.textContent = 'コピーしました'; } catch (e) {} });
    document.body.appendChild(box);
  }

  // 検索窓：入力するたびに少し待ってから絞り込む。×で消す。?q=… でも開ける
  var qIn = document.getElementById('shop-q'), qX = document.getElementById('shop-q-x'), qTimer = null;
  if (qIn) {
    try {
      var up0 = new URLSearchParams(location.search), q0 = up0.get('q');
      if (q0) { qIn.value = q0; state.q = q0; }
      // フッターの「ジャンルから」「まちから」のリンク（?genre=…・?area=…）
      if (up0.get('genre')) state.genre = up0.get('genre');
      if (up0.get('area')) state.area = up0.get('area');
    } catch (e) {}
    var sync = function () { if (qX) qX.hidden = !qIn.value; };
    sync();
    qIn.addEventListener('input', function () {
      sync(); clearTimeout(qTimer);
      qTimer = setTimeout(function () { state.q = qIn.value; if (shops.length) render(); }, 180);
    });
    qIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); qIn.blur(); } });
    if (qX) qX.addEventListener('click', function () {
      qIn.value = ''; state.q = ''; sync(); if (shops.length) render(); qIn.focus();
    });
  }

  // 写真の切り替え（約4秒ごとに、ゆっくり重ねるように切り替える。カードごとに少しずつずらす）
  var INTERVAL = 3200;   // 1枚を見せる時間（2026-11-20：4.5秒→3.2秒。ゆっくりすぎて複数あると気づかれにくかったため）
  var FIRST = 1800;      // 画面に入ってから、最初に切り替わるまで
  var HOLD = 12000;   // 手で動かしたあと、自動の切り替えを待つ時間
  var sliders = [];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupSliders() {
    sliders.forEach(function (sl) { clearTimeout(sl.timer); if (sl.io) sl.io.disconnect(); });
    sliders = [];
    grid.querySelectorAll('.card-pic.is-slider').forEach(function (box, idx) { sliders.push(makeSlider(box, idx)); });
  }
  // 写真の切り替え1つ分（2026-12-30：ゲームの中で開くお店のカードの窓でも使うため、1枚のカードの分を切り出した）
  function makeSlider(box, idx) {
      var imgs = box.querySelectorAll('.slide');
      var dots = box.querySelectorAll('.ph-dots i');
      var sl = { i: 0, timer: null, visible: false, io: null, held: 0 };
      // dir：0＝自動（今までどおりふわっと重ねる）／1＝次へ（右から入る）／-1＝前へ（左から入る）
      function show(k, dir) {
        var prev = sl.i;
        sl.i = (k + imgs.length) % imgs.length;
        imgs.forEach(function (im, j) {
          im.classList.remove('from-r', 'from-l');
          im.classList.toggle('is-prev', j === prev && j !== sl.i);
          im.classList.toggle('is-on', j === sl.i);
          if (j === sl.i) im.removeAttribute('aria-hidden'); else im.setAttribute('aria-hidden', 'true');
        });
        if (dir && !reduceMotion) { void imgs[sl.i].offsetWidth; imgs[sl.i].classList.add(dir > 0 ? 'from-r' : 'from-l'); }
        dots.forEach(function (d, j) { d.classList.toggle('is-on', j === sl.i); });
      }
      function schedule(delay) {
        clearTimeout(sl.timer);
        if (reduceMotion || !sl.visible || document.hidden) return;
        sl.timer = setTimeout(function () { show(sl.i + 1, 0); schedule(INTERVAL); }, delay);
      }
      // 手で動かしたら、しばらく自動の切り替えを止めて、ゆっくり見られるようにする
      function go(dir) { show(sl.i + dir, dir); schedule(HOLD); }
      sl.schedule = schedule;
      box.querySelector('.ph-prev').addEventListener('click', function (e) { e.preventDefault(); go(-1); });
      box.querySelector('.ph-next').addEventListener('click', function (e) { e.preventDefault(); go(1); });
      // 指で左右にすべらせて切り替え（縦のスクロールはそのまま）
      var sx = null, sy = 0;
      box.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      box.addEventListener('touchend', function (e) {
        if (sx === null) return;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
      }, { passive: true });
      if ('IntersectionObserver' in window) {
        sl.io = new IntersectionObserver(function (es) {
          sl.visible = es[0].isIntersecting;
          if (sl.visible) schedule(FIRST + (idx % 3) * 400); else clearTimeout(sl.timer);
        }, { threshold: 0.4 });
        sl.io.observe(box);
      } else { sl.visible = true; schedule(FIRST + (idx % 3) * 400); }
      sl.show = show;
      return sl;
  }
  document.addEventListener('visibilitychange', function () {
    sliders.forEach(function (sl) { if (document.hidden) clearTimeout(sl.timer); else sl.schedule(INTERVAL); });
  });


  // いちばん上の色のブロック：「トップの写真」に選んだ写真と色のイラストを、市松模様で入れ替える
  // 同じお店の写真が同時に並ばないように選ぶ。約4秒ごと、少しずつずらしてふわっと切り替える
  var HERO_INTERVAL = 4000;
  function startHero() {
    var wrap = document.querySelector('.tiles');
    if (!wrap) return;
    var tiles = [].slice.call(wrap.querySelectorAll('.tile'));
    var illus = tiles.map(function (t) {
      return { bg: t.style.background || t.style.backgroundColor, html: t.innerHTML };
    });
    // 「トップの写真」の列に書いた写真だけを使う（お店のカードの写真は使わない）
    var pool = shops.filter(function (s) { return s.top.length; });
    if (!pool.length) return;
    tiles.forEach(function (t, i) {
      var layer = document.createElement('div');
      layer.className = 'tile-layer is-on';
      layer.style.background = illus[i].bg;
      layer.innerHTML = illus[i].html;
      t.innerHTML = ''; t.style.background = '';
      t.appendChild(layer);
    });
    var cycle = 0, shown = [], next = null, timer = null, visible = true;

    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
      return a;
    }
    function photoSlots() {
      var cols = getComputedStyle(wrap).gridTemplateColumns.split(' ').length || 3;
      var out = [];
      tiles.forEach(function (t, i) {
        var r = Math.floor(i / cols), c = i % cols;
        if ((r + c + cycle) % 2 === 0) out.push(i);
      });
      return out;
    }
    function swap(i, makeLayer, delay) {
      setTimeout(function () {
        var t = tiles[i];
        var old = [].slice.call(t.querySelectorAll('.tile-layer'));
        var layer = makeLayer();
        t.appendChild(layer);
        requestAnimationFrame(function () { requestAnimationFrame(function () { layer.classList.add('is-on'); }); });
        setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 1900);
      }, delay);
    }
    function step() {
      var slots = photoSlots();
      var picks = next || plan(slots.length);
      shown = picks.map(function (x) { return x.shop; });
      next = null;
      var illOrder = shuffle(illus);
      var order = shuffle(tiles.map(function (t, i) { return i; }));
      var k = 0, n = 0;
      order.forEach(function (i, idx) {
        var slot = slots.indexOf(i);
        var shop = slot >= 0 ? picks[slot] : null;
        var ill = shop ? null : illOrder[n++ % illOrder.length];
        swap(i, function () {
          var layer = document.createElement('div');
          layer.className = 'tile-layer';
          if (shop) {
            var src = shop.src;
            layer.style.background = STYLE[shop.shop.genre].bg;
            var img = new Image(); img.src = src; img.alt = ''; img.decoding = 'async';
            img.onerror = function () { if (this.dataset.nfd === '1') { this.dataset.nfd = '2'; return; } layer.innerHTML = illus[k++ % illus.length].html; };
            layer.appendChild(img);
          } else {
            layer.style.background = ill.bg;
            layer.innerHTML = ill.html;
          }
          return layer;
        }, idx * 140);
      });
      cycle++;
      // 次に出す写真だけを先に読み込んでおく（全部を一度に読み込まない）
      next = plan(photoSlots().length);
      next.forEach(function (x) { var im = new Image(); im.src = x.src; });
    }
    // いま並んでいるお店を避けて、同じお店が重ならないように選ぶ
    function plan(count) {
      var ok = pool.filter(shownInLang);
      var fresh = shuffle(ok.filter(function (s) { return shown.indexOf(s) < 0; }));
      var rest = shuffle(ok.filter(function (s) { return shown.indexOf(s) >= 0; }));
      return fresh.concat(rest).slice(0, count).map(function (sh) {
        return { shop: sh, src: photoSrc(sh.top[Math.floor(Math.random() * sh.top.length)]) };
      });
    }
    function schedule(d) {
      clearTimeout(timer);
      if (reduceMotion || !visible || document.hidden) return;
      timer = setTimeout(function () { step(); schedule(HERO_INTERVAL); }, d);
    }
    step();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) schedule(HERO_INTERVAL); else clearTimeout(timer);
      }, { threshold: 0.2 }).observe(wrap);
    } else schedule(HERO_INTERVAL);
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else schedule(HERO_INTERVAL); });
  }

  // 言語が切り替わったら、お店のカードと絞り込みのボタンを描き直す
  /* ───────── クーポン画面 ─────────
     お会計の前に、お店の方に見せてもらう画面。開いたときに GA4 へ coupon_open（shop_name：日本語の店名）を送る */
  var TICKET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.2"/></svg>';
  var LOCALE = { ja: 'ja-JP', en: 'en-US', ko: 'ko-KR', zh: 'zh-TW' };
  function fmtDate(d, withDay) {
    var o = { year: 'numeric', month: 'long', day: 'numeric' };
    if (withDay) o.weekday = 'short';
    try { return new Intl.DateTimeFormat(LOCALE[I18N.lang] || 'ja-JP', o).format(d); }
    catch (e) { return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate(); }
  }
  var cpBox = null, cpLastFocus = null, cpOpenIdx = -1, cpPushed = false;
  function couponHtml(s) {
    var lg = I18N.lang;
    var nameTr = (lg !== 'ja' && s.tr && s.tr[lg] && s.tr[lg].name) || (I18N.shopName ? I18N.shopName(s.name) : '') ||
      (lg !== 'ja' && s.tr && s.tr.en && s.tr.en.name) || '';
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth() + 1, 0);   // その月の末日
    var own = (loc(s, 'couponCond') || '').split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var common = ['coupon.c1', 'coupon.c2', 'coupon.c3', 'coupon.c4', 'coupon.c5'].map(function (k) { return T(k); });
    return '<div class="cp-sheet" role="dialog" aria-modal="true" aria-labelledby="cp-shop">' +
      '<button type="button" class="cp-close" data-cp-close aria-label="' + esc(T('coupon.close')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="cp-ticket">' +
        '<div class="cp-head"><img src="assets/' + (lg === 'ja' ? 'logo-white.svg' : 'logo-en-white.svg') + '" alt="' + esc(T('brand')) + '" width="64" height="31"><span>' + esc(T('coupon.title')) + '</span></div>' +
        '<div class="cp-main">' +
          '<p class="cp-shop" id="cp-shop">' + esc(nameTr || s.name) + '</p>' +
          (nameTr && nameTr !== s.name ? '<p class="cp-orig" lang="ja">' + esc(s.name) + '</p>' : '') +
          '<p class="cp-gift">' + esc(loc(s, 'couponGift')) + '</p>' +
        '</div>' +
        '<div class="cp-tear" aria-hidden="true"></div>' +
        '<dl class="cp-dates">' +
          '<div class="cp-today"><dt>' + esc(T('coupon.today')) + '</dt><dd>' + esc(fmtDate(now, true)) + '</dd></div>' +
          '<div><dt>' + esc(T('coupon.until')) + '</dt><dd>' + esc(T('coupon.untilv', { d: fmtDate(end, false) })) + '</dd></div>' +
        '</dl>' +
        '<p class="cp-show">' + esc(T('coupon.show')) + '</p>' +
      '</div>' +
      // 使い方（いつ・どうやって）2026-12-06：スクショ・ぐるりのInstagramのストーリーでもOK。予約のあるお店もないお店も同じ書き方。予約のあるお店もないお店も同じ書き方
      '<div class="cp-how"><h3>' + esc(T('coupon.how')) + '</h3><ol>' +
        '<li><b>' + esc(T('coupon.whenH')) + '</b><span>' + esc(T('coupon.when')) + '</span></li>' +
        '<li><b>' + esc(T('coupon.wayH')) + '</b><span>' + esc(T('coupon.way')) + '</span>' +
          '<ul class="cp-ways"><li>' + esc(T('coupon.w1')) + '</li><li>' + esc(T('coupon.w2')) + '</li><li>' + esc(T('coupon.w3')) + '</li></ul></li>' +
      '</ol></div>' +
      '<div class="cp-cond"><h3>' + esc(T('coupon.cond')) + '</h3><ul>' +
        own.map(function (l) { return '<li class="cp-own">' + esc(l) + '</li>'; }).join('') +
        common.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') +
      '</ul></div>' +
    '</div>';
  }
  function openCoupon(idx, fromHistory) {
    var s = shops[idx]; if (!s || !s.coupon) return;
    if (!cpBox) {
      cpBox = document.createElement('div'); cpBox.className = 'cp-overlay'; cpBox.hidden = true;
      document.body.appendChild(cpBox);
      cpBox.addEventListener('click', function (e) {
        if (e.target === cpBox || e.target.closest('[data-cp-close]')) closeCoupon();
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpBox.hidden) closeCoupon(); });
    }
    cpOpenIdx = idx;
    cpLastFocus = document.activeElement;
    cpBox.innerHTML = couponHtml(s);
    cpBox.hidden = false;
    document.documentElement.classList.add('cp-lock');
    var x = cpBox.querySelector('.cp-close'); if (x) x.focus();
    cpPushed = false;
    if (!fromHistory) { try { history.pushState({ coupon: idx }, '', location.pathname + location.search + '#coupon=' + encodeURIComponent(s.name)); cpPushed = true; } catch (e) {} }
    // 開かれた記録（GA4）
    try { if (typeof gtag === 'function') gtag('event', 'coupon_open', { shop_name: s.name }); } catch (e) {}
  }
  function closeCoupon(fromHistory) {
    if (!cpBox || cpBox.hidden) return;
    cpBox.hidden = true; cpOpenIdx = -1;
    document.documentElement.classList.remove('cp-lock');
    // サイトの中で開いたときは「戻る」で閉じる。Instagramのストーリーなど、クーポン画面のURLから直接来たときは、
    // 「戻る」を使うとサイトから出てしまうので、URLから #coupon=… を外すだけにして、ホームの一覧を見せる
    if (!fromHistory && /^#coupon=/.test(location.hash)) {
      try { if (cpPushed) history.back(); else history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    cpPushed = false;
    if (cpLastFocus && cpLastFocus.focus) cpLastFocus.focus();
  }
  // 2026-12-25：クーポンの帯の中のボタンは、上の couponChip のところで受ける
  /* お店のカードのリンクが押された回数（2026-11-25・依頼 claude/ぐるりサイト開発依頼_お店へのリンクの計測_v1.md）
     GA4 へ shop_link（shop_name：日本語の店名／link_type：map・instagram・web・phone・other）。協賛カードのリンクは数えない（sponsor_click のまま）。
     リンクの動きは今のまま（beacon で送るので、移動を遅らせない） */
  function shopLinkType(a) {
    var u = String(a.getAttribute('href') || '');
    if (a.classList.contains('map-link') || /^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(u)) return 'map';
    if (/^tel:/i.test(u)) return 'phone';
    if (/^https?:\/\/(www\.)?instagram\.com/i.test(u)) return 'instagram';
    if (/^https?:\/\//i.test(u)) return 'web';
    return 'other';
  }
  function shopLinkTrack(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var c = a.closest('.card[data-shop-i]');
    if (!c || !(c.querySelector('.links') && c.querySelector('.links').contains(a)) && !a.classList.contains('map-link')) return;
    var s = shops[Number(c.getAttribute('data-shop-i'))];
    if (!s) return;
    try { if (typeof gtag === 'function') gtag('event', 'shop_link', { shop_name: s.name, link_type: shopLinkType(a), transport_type: 'beacon' }); } catch (x) {}
  }
  if (grid) { grid.addEventListener('click', shopLinkTrack); grid.addEventListener('auxclick', shopLinkTrack); }
  if (grid) grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-coupon]'); if (b) openCoupon(Number(b.getAttribute('data-coupon')));
    var sb = e.target.closest('[data-share]'); if (sb) shareShop(shops[Number(sb.getAttribute('data-share'))]);
  });

  /* ── お店のカードを窓で開く（2026-12-30・G） ──
     依頼書：claude/ぐるりサイト開発依頼_ゲームの中でお店のカードを窓で開く_v1.md
     ・ゲーム（くもりまど・写真のしまいもの・ブロックパズル・スライドパズル）とおみくじの「お店のカードを見る」で、ページを移らずに、
       「お店をさがす」と同じカード（card(s)）を、その場に窓で出す。×・「ゲームにもどる」・窓の外・Esc・スマホの「戻る」で閉じて、押す前の画面に戻る。
     ・写真：窓の1枚目は、いまゲームで見ていた写真（もう読みこんである）。ほかの写真も、窓を開いたときに読む（lazy をやめる）。
     ・窓の中：クーポン・送るは窓の上に重ねて開く。「お店がすすめるお店」は窓の中身を入れかえ、「‹ 〇〇にもどる」で1つ前のお店へ。
       写真でさがす・求人・外のリンクは新しいタブ（ゲームが消えないように）。
     ・スマホの「戻る」：開くときに履歴を1つ足し、×で閉じたときは、その分を戻して余分な履歴を残さない */
  var cw = null, cwSkipPop = false;
  // ゲーム用の写真：シートの「パズルの写真」のうち、カードの写真にない写真（「カードと同じ」やカードの写真を選んだお店は、なし）
  function gameOnlyPhotos(s) {
    var raw = String(s.puzzlePhotos || '').trim();
    if (!raw || /^カードと同じ/.test(raw)) return [];
    var card = s.photos.map(function (p) { return photoSrc(p).split('?')[0]; });
    return raw.split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(function (p) { return p && card.indexOf(photoSrc(p).split('?')[0]) < 0; }).slice(0, 5);
  }
  function cwPhotoIdx(s, photo) {
    if (!photo) return 0;
    var want = String(photo).split('?')[0], list = s.photos.map(function (p) { return String(photoSrc(p)).split('?')[0]; });
    var k = list.indexOf(want);
    if (k < 0) { var tail = decodeURIComponent(want).split('/').pop(); list.forEach(function (x, j) { if (k < 0 && decodeURIComponent(x).split('/').pop() === tail) k = j; }); }
    return k < 0 ? 0 : k;
  }
  function cwLabels() {
    if (!cw) return;
    var bk = cw.ov.querySelector('.cw-back'); bk.textContent = T(cw.from === 'omikuji' ? 'cw.backOmk' : 'cw.backGame');
    cw.ov.querySelector('.cw-more').textContent = T('cw.more') + ' ›';
    cw.ov.querySelector('.cw-x').setAttribute('aria-label', T('cw.close'));
    var pv = cw.ov.querySelector('.cw-prev'), prev = cw.stack.length > 1 ? shops[cw.stack[cw.stack.length - 2]] : null;
    pv.hidden = !prev; if (prev) pv.textContent = '‹ ' + T('cw.prev', { name: String(nameIn(prev)).replace(/\s*\n\s*/g, ' ') });
  }
  function cwFill(i, photo) {
    var s = shops[i]; if (!s || !cw) return;
    if (cw.sl) { clearTimeout(cw.sl.timer); if (cw.sl.io) cw.sl.io.disconnect(); cw.sl = null; }
    var body = cw.ov.querySelector('.cw-body');
    // ゲームから開いたときは、はじめにゲーム用の写真（押した写真が先頭）、横へすべらせるとカードの写真（2027-01-01・G）
    var gp = (cw.from === 'game' && i === cw.stack[0]) ? gameOnlyPhotos(s) : [], orig = s.photos;
    if (gp.length) {
      var want = photo ? String(photo).split('?')[0] : '', at = 0;
      gp.forEach(function (p, j) { if (want && photoSrc(p).split('?')[0] === want) at = j; });
      s.photos = gp.slice(at).concat(gp.slice(0, at)).concat(orig);
    }
    try { body.innerHTML = card(s); } finally { s.photos = orig; }
    var art = body.querySelector('.card'), k = gp.length ? 0 : cwPhotoIdx(s, photo);
    if (gp.length) art.querySelectorAll('.card-pic .ph-dots i').forEach(function (d, j) { if (j < gp.length) d.classList.add('is-gm'); });
    art.querySelectorAll('.card-pic .slide').forEach(function (im, j) {
      im.removeAttribute('loading');
      if (j === k) { im.setAttribute('fetchpriority', 'high'); im.removeAttribute('aria-hidden'); } else { im.setAttribute('fetchpriority', 'low'); im.setAttribute('aria-hidden', 'true'); }
      im.classList.toggle('is-on', j === k);
    });
    art.querySelectorAll('.card-pic .ph-dots i').forEach(function (d, j) { d.classList.toggle('is-on', j === k); });
    art.querySelectorAll('.al-from a').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
    var box = art.querySelector('.card-pic.is-slider');
    if (box) { cw.sl = makeSlider(box, 0); cw.sl.i = k; }
    var dlg = cw.ov.querySelector('.cw-card'); dlg.setAttribute('aria-label', nameIn(s)); dlg.scrollTop = 0;
    cwLabels();
    setupTextMore(body);
  }
  function cwOpen(i, from, photo) {
    if (!shops[i]) return;
    if (cw) cwClose(true);
    var ov = document.createElement('div');
    ov.className = 'spot-ov cw-ov';
    ov.innerHTML = '<div class="cw-card" role="dialog" aria-modal="true" tabindex="-1">' +
      '<button type="button" class="spot-x cw-x" data-cw-x>×</button>' +
      '<div class="cw-body"></div>' +
      '<div class="cw-foot"><button type="button" class="cw-prev" data-cw-prev hidden></button>' +
      '<button type="button" class="omk-btn cw-back" data-cw-x></button>' +
      '<a class="cw-more" href="index.html#shops" data-cw-more></a></div></div>';
    cw = { ov: ov, stack: [i], from: from || 'game', back: document.activeElement, pushed: false, sl: null };
    document.body.appendChild(ov);
    document.documentElement.classList.add('cw-lock');
    cwFill(i, photo);
    ov.addEventListener('click', cwClick); ov.addEventListener('auxclick', shopLinkTrack);
    window.addEventListener('keydown', cwKey, true);
    try { history.pushState({ gcard: shops[i].name }, ''); cw.pushed = true; } catch (e) {}
    try { ov.querySelector('.cw-card').focus({ preventScroll: true }); } catch (e) {}
  }
  function cwClose(fromPop, then) {
    if (!cw) return;
    var c = cw; cw = null;
    if (c.sl) { clearTimeout(c.sl.timer); if (c.sl.io) c.sl.io.disconnect(); }
    c.ov.remove();
    window.removeEventListener('keydown', cwKey, true);
    document.documentElement.classList.remove('cw-lock');
    if (!fromPop && c.pushed && history.state && history.state.gcard) {
      cwSkipPop = true;
      if (then) cwThen = then;
      try { history.back(); } catch (e) { cwSkipPop = false; }
    } else if (then) then();
    try { if (c.back && c.back.focus && document.contains(c.back)) c.back.focus({ preventScroll: true }); } catch (e) {}
  }
  var cwThen = null;
  function cwClick(e) {
    var t = e.target;
    if (t === cw.ov || (t.closest && t.closest('[data-cw-x]'))) { cwClose(false); return; }
    shopLinkTrack(e);
    var more = t.closest('[data-cw-more]');
    if (more) { e.preventDefault(); cwClose(false, function () { location.href = 'index.html#shops'; }); return; }
    if (t.closest('[data-cw-prev]')) { cw.stack.pop(); cwFill(cw.stack[cw.stack.length - 1]); return; }
    var rb = t.closest('[data-rec]');
    if (rb) {
      e.stopPropagation();   // 「お店をさがす」の一覧の中で移る動き（document の受け口）は使わない
      var ti = Number(rb.getAttribute('data-rec')), fr = shops[Number(rb.getAttribute('data-rec-from'))];
      if (!shops[ti]) return;
      try { if (typeof gtag === 'function') gtag('event', 'rec_click', { from_shop: fr ? fr.name : '', to_shop: shops[ti].name, back: rb.classList.contains('rec-from') ? 1 : 0, in_window: 1 }); } catch (x) {}
      cw.stack.push(ti); cwFill(ti); return;
    }
    var cb = t.closest('[data-coupon]'); if (cb) { openCoupon(Number(cb.getAttribute('data-coupon'))); return; }
    var sb = t.closest('[data-share]'); if (sb) { shareShop(shops[Number(sb.getAttribute('data-share'))]); return; }
  }
  function cwKey(e) {
    if (!cw || e.key !== 'Escape') return;
    if ((cpBox && !cpBox.hidden) || (shBox && !shBox.hidden)) return;   // クーポン・送るの画面が上にあるときは、そちらを閉じる
    e.stopImmediatePropagation(); e.preventDefault(); cwClose(false);
  }
  window.addEventListener('popstate', function (e) {
    if (cwSkipPop) { cwSkipPop = false; var f = cwThen; cwThen = null; if (f) setTimeout(f, 0); return; }
    if (cw && !(e.state && e.state.gcard)) cwClose(true);
  });
  document.addEventListener('gururi:lang', function () { if (cw) cwFill(cw.stack[cw.stack.length - 1]); });

  /* ── お店を送る ──
     スマホでは、LINE・メッセージ・メールなどを選べる画面（端末の共有画面）を出す。
     その画面がない端末（パソコンなど）では、リンクをコピーして「貼り付けて送れます」と知らせる。
     送るリンクは ?shop=店名 。開いた人には、そのお店のカードまで移動して、少しのあいだ枠を光らせる */
  function shopLink(s) {
    var u = location.origin + location.pathname + '?shop=' + encodeURIComponent(s.name);
    return I18N.lang !== 'ja' ? u + '&lang=' + I18N.lang : u;
  }
  function track(method, s) { try { if (typeof gtag === 'function') gtag('event', 'share', { method: method, content_type: 'shop', item_id: s.name }); } catch (e) {} }
  function toast(msg) {
    var t = document.getElementById('gr-toast');
    if (!t) { t = document.createElement('div'); t.id = 'gr-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  }
  /* 送り先を選ぶ画面（下から出る）。LINE をいちばん先に。端末の共有画面は「そのほか」から */
  var shBox = null, shShop = null, shLastFocus = null;
  var IC = {
    line: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 4C7 4 3 7.3 3 11.4c0 3.6 3.2 6.7 7.6 7.3.3.1.7.2.8.5.1.2.1.6 0 .8l-.1.8c0 .2-.2.9.8.5s5.3-3.1 7.2-5.4c1.3-1.4 1.9-2.9 1.9-4.5C21 7.3 17 4 12 4z"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
  };
  function shName(s) { return String(loc(s, 'name') || s.name).replace(/\s*\n\s*/g, ' '); }
  // 送る文は「店名｜ぐるり ひばりヶ丘」とリンクだけ（2026-11-20・G指示：決まった一言は入れず、誘う・自分用に取っておく、どちらにも使えるように）
  function shText(s) { return T('share.title', { name: shName(s) }); }
  function shareHtml(s) {
    var img = s.photos && s.photos.length ? '<img src="' + esc(photoSrc(s.photos[0])) + '" alt="">' : '<span class="sh-noimg" style="background:' + (STYLE[s.genre] ? STYLE[s.genre].bg : '#EFE8E4') + '"></span>';
    var t = function (key, ic, label, extra) { return '<button type="button" class="sh-t sh-' + key + '" data-sh="' + key + '"' + (extra || '') + '><span class="sh-ic">' + ic + '</span><span class="sh-l">' + esc(label) + '</span></button>'; };
    return '<div class="sh-sheet" role="dialog" aria-modal="true" aria-labelledby="sh-title">' +
      '<span class="sh-grip" aria-hidden="true"></span>' +
      '<div class="sh-head"><h2 id="sh-title">' + esc(T('share.title2')) + '</h2>' +
      '<button type="button" class="sh-x" data-sh-close aria-label="' + esc(T('coupon.close')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="sh-shop">' + img + '<div><b>' + esc(shName(s)) + '</b><small>' + esc(W(s.city || '')) + '</small></div></div>' +
      '<div class="sh-row">' +
        t('line', IC.line, 'LINE') + t('sms', IC.sms, T('share.sms')) + t('mail', IC.mail, T('share.mail')) + t('copy', IC.copy, T('share.copy')) +
        (navigator.share ? t('more', IC.more, T('share.more')) : '') +
      '</div></div>';
  }
  function shareShop(s) {
    if (!s) return;
    shShop = s; shLastFocus = document.activeElement;
    if (!shBox) {
      shBox = document.createElement('div'); shBox.className = 'sh-overlay'; shBox.hidden = true;
      document.body.appendChild(shBox);
      shBox.addEventListener('click', function (e) {
        if (e.target === shBox || e.target.closest('[data-sh-close]')) return closeShare();
        var b = e.target.closest('[data-sh]'); if (b) sendVia(b.getAttribute('data-sh'));
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shBox && !shBox.hidden) closeShare(); });
    }
    shBox.innerHTML = shareHtml(s);
    shBox.hidden = false;
    document.documentElement.classList.add('sh-open');
    requestAnimationFrame(function () { shBox.classList.add('is-on'); });
    var first = shBox.querySelector('.sh-line'); if (first) first.focus();
    track('open', s);
  }
  function closeShare() {
    if (!shBox || shBox.hidden) return;
    shBox.classList.remove('is-on');
    document.documentElement.classList.remove('sh-open');
    setTimeout(function () { shBox.hidden = true; }, 220);
    if (shLastFocus && shLastFocus.focus) shLastFocus.focus();
  }
  function sendVia(way) {
    var s = shShop, url = shopLink(s), text = shText(s), all = text + '\n' + url;
    if (way === 'line') { track('line', s); window.open('https://line.me/R/share?text=' + encodeURIComponent(all), '_blank', 'noopener'); return closeShare(); }
    if (way === 'sms') { track('sms', s); location.href = 'sms:?&body=' + encodeURIComponent(all); return closeShare(); }
    if (way === 'mail') { track('mail', s); location.href = 'mailto:?subject=' + encodeURIComponent(T('share.title', { name: shName(s) })) + '&body=' + encodeURIComponent(all); return closeShare(); }
    if (way === 'more' && navigator.share) {
      navigator.share({ title: text, url: url }).then(function () { track('share_sheet', s); closeShare(); }).catch(function () {});
      return;
    }
    if (way === 'copy') {
      var done = function () { track('copy', s); closeShare(); toast(T('share.copied')); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(done, function () { window.prompt(T('share.copyThis'), url); });
      else window.prompt(T('share.copyThis'), url);
    }
  }
  // ?shop=店名 で開いたとき：絞り込みを外して、そのお店のカードへ
  function openShopFromQuery() {
    if (document.body.getAttribute('data-page') === 'album') return;   // アルバムの ?shop= は、アルバムが使う（2026-12-23）
    var name;
    try { name = new URLSearchParams(location.search).get('shop'); } catch (e) { return; }
    if (!name) return;
    var nk = function (t) { return String(t).replace(/\s+/g, ''); };
    var i = shops.findIndex(function (s) { return s.name === name || nk(s.name) === nk(name); });
    try { var q = new URLSearchParams(location.search); q.delete('shop'); var rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); } catch (e) {}
    if (i < 0) return;
    state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false;
    if (qIn && qIn.value) { qIn.value = ''; state.q = ''; if (qX) qX.hidden = true; }
    render();
    var el = revealShop(i); if (!el) return;
    eagerPhoto(el);
    var tw = el.querySelector && el.querySelector('.text-wrap'); if (tw) openText(tw, true);   // 送るリンクで来た方には、紹介文を全部見せる
    setTimeout(function () {
      // 2026-12-30：すっと移る（なめらかに送ると、途中のお店の写真まで読みにいき、目当ての写真が6秒以上出ないことがあったため）
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      el.classList.add('is-target');
      setTimeout(function () { el.classList.remove('is-target'); }, 4000);
    }, 300);
  }
  window.addEventListener('popstate', function () {
    var m = location.hash.match(/^#coupon=(.+)$/);
    if (!m) return closeCoupon(true);
    var name = decodeURIComponent(m[1]);
    var nk = function (t) { return String(t).replace(/\s+/g, ''); };
    var i = shops.findIndex(function (s) { return s.name === name || nk(s.name) === nk(name); });
    if (i >= 0) openCoupon(i, true);
  });
  // #coupon=店名 のリンクで開いたとき（お店の一覧が読み込まれてから開く）
  // Short.io などの短いリンクを通ると「#」から後ろが消えることがあるため、?coupon=店名・?list=coupons でも開けるようにする。
  // 開いたらURLは #coupon=… / #coupons の形にそろえる（そのあとの「閉じる」などの動きは同じ）
  (function () {
    try {
      var q = new URLSearchParams(location.search), c = q.get('coupon'), l = q.get('list');
      if (!c && l !== 'coupons') return;
      q.delete('coupon'); q.delete('list');
      var rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + (c ? '#coupon=' + encodeURIComponent(c) : '#coupons'));
    } catch (e) {}
  })();
  function openCouponFromHash() {
    var m = location.hash.match(/^#coupon=(.+)$/); if (!m) return;
    var name = decodeURIComponent(m[1]);
    var nk = function (t) { return String(t).replace(/\s+/g, ''); };
    var i = shops.findIndex(function (s) { return s.name === name || nk(s.name) === nk(name); });
    if (i >= 0) openCoupon(i, true);
  }
  // 言語を切り替えたら、開いているクーポン画面もその言語にする
  document.addEventListener('gururi:lang', function () { if (cpBox && !cpBox.hidden && cpOpenIdx >= 0) cpBox.innerHTML = couponHtml(shops[cpOpenIdx]); });

  document.addEventListener('gururi:lang', function () { if (shops.length) render(); });

  function load(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    });
  }

  // 2026-12-13 夜：ページを移るたびにお店のデータを読み直して待たせないよう、この画面を開いているあいだ（30分まで）は
  // 一度読んだデータを使う（おみくじ・パズルのページがすぐ開くように）。トップは毎回新しく読む
  var CSV_KEY = 'gururi_csv', csvOnTop = document.body.getAttribute('data-page') === 'index', cachedCsv = null;
  if (!csvOnTop) { try { var cc = JSON.parse(sessionStorage.getItem(CSV_KEY) || 'null'); if (cc && Date.now() - cc.t < 30 * 60e3 && cc.text) cachedCsv = cc.text; } catch (e) {} }
  var primary = cachedCsv ? Promise.resolve(cachedCsv) : (CFG.sheetCsvUrl ? load(CFG.sheetCsvUrl) : Promise.reject());
  primary.catch(function () { return load('data/shops.csv'); })
    .then(function (text) {
      if (text !== cachedCsv) { try { sessionStorage.setItem(CSV_KEY, JSON.stringify({ t: Date.now(), text: text })); } catch (e) {} }
      window.GURURI_CSV_TEXT = text;   // ぐるりマルシェ（marche.js）が、読み直さずに数えられるように（2026-12-13）
      shops = toShops(parseCSV(text));
      if (/[?&]check=search\b/.test(location.search)) setTimeout(runSearchCheck, 300);
      seoAfterLoad();
      spApplyCap(shops.filter(function (x) { return x.name; }).length);
      document.getElementById('shop-loading').hidden = true;
      render();
      startHero();
      openCouponFromHash();
      openShopFromQuery();
      // お店の一覧の背景（2026-12-07・G）：カードの色は変えず、背景だけが、そのあたりのお店のジャンルの色へ、ゆっくり移ろう。
      // 動きはなし（スクロールした位置で色が変わるだけ）。カードの真ん中の高さに、そのお店のジャンルの淡い色を置き、間はなめらかにつなぐ。
      // パソコンなど横に並ぶときは、その行のいちばん左のお店の色。絞り込み・並びかえ・画面の幅が変わったら描き直す。
      (function () {
        var sec = document.getElementById('shops'); if (!sec || !grid) return;
        // 色の濃さは、ブランドの淡色（素焼きの淡色 #F2DDD0）と同じくらいまで（2026-12-07・ぐるりのトーンに合わせて、生成りへ寄せた）
        var BG = { 'パン・お菓子': '#F8EEDA', '食事・カフェ': '#F8E4DA', '雑貨・ギフト': '#E8EEDE', '教室・体験': '#E1EAF2', '暮らし': '#F2EADF' };
        var busy = false;
        function paint() {
          busy = false;
          var cards = grid.querySelectorAll('[data-shop-i]');
          if (!cards.length) { sec.style.background = ''; return; }
          var r0 = sec.getBoundingClientRect(), H = sec.offsetHeight || 1, stops = [], lastY = -999;
          for (var k = 0; k < cards.length; k++) {
            var r = cards[k].getBoundingClientRect(), y = r.top - r0.top + r.height / 2;
            if (Math.abs(y - lastY) < 8) continue;   // 同じ行は、いちばん左のお店だけ
            lastY = y;
            var s = shops[Number(cards[k].getAttribute('data-shop-i'))];
            stops.push((BG[s && s.genre] || BG['暮らし']) + ' ' + Math.max(0, Math.min(100, y / H * 100)).toFixed(2) + '%');
          }
          sec.style.background = 'linear-gradient(180deg,#F7F2EA 0%,' + stops.join(',') + ',#F7F2EA 100%)';
        }
        function later() { if (!busy) { busy = true; requestAnimationFrame(paint); } }
        if (window.ResizeObserver) new ResizeObserver(later).observe(grid);
        if (window.MutationObserver) new MutationObserver(later).observe(grid, { childList: true });
        window.addEventListener('resize', later);
        later();
      })();
      // 寄り道おみくじ（omikuji.js）が、お店の一覧を使えるように（2026-12-06）
      var machiP = null;   // まちの写真の一覧（GURURI_SHOPS.machi）
      window.GURURI_SHOPS = {
        // ぐるり求人（kyujin.js・2027-01-01）：お店のまち（求人の構造化データの「働く場所」に。市の名前だけ）
        cityOf: function (name) { var k = recKey(name), s = shops.filter(function (x) { return recKey(x.name) === k; })[0]; return s ? String(s.city || '') : ''; },
        // トップのニュースのカード（minna.js・2026-12-23）：お店の1枚目の写真（トップの写真があればそれ）
        photoOf: function (name) {
          var k = recKey(name), s = shops.filter(function (x) { return recKey(x.name) === k; })[0];
          if (!s) return '';
          var p = (s.topPhotos && s.topPhotos[0]) || s.photos[0];
          return p ? photoSrc(p) : '';
        },
        // 写真でさがす（album.js・2026-12-23）：投稿のお店の、見ている言葉の名前・ジャンル・まち（さがすため）
        album: function () {
          return shops.filter(function (s) { return s.name; }).map(function (s) {
            var lg = I18N.lang;
            var nameTr = (lg !== 'ja' && s.tr && s.tr[lg] && s.tr[lg].name) || (I18N.shopName ? I18N.shopName(s.name) : '') || (lg !== 'ja' && s.tr && s.tr.en && s.tr.en.name) || '';
            return { orig: s.name, name: (nameTr || s.name).replace(/\s*\n\s*/g, ' '), genre: s.genre, city: s.city, kind: loc(s, 'kind') || '', yomi: s.yomi || '' };
          });
        },
        omikuji: function () {
          return shops.map(function (s, i) { return { s: s, i: i }; }).filter(function (o) {
            return o.s.name && shownInLang(o.s) && !/^(出さない|不参加|しない|×|✕|no|off)$/i.test(String(o.s.omikuji || '').trim());
          }).map(function (o) {
            var s = o.s, lg = I18N.lang;
            var nameTr = (lg !== 'ja' && s.tr && s.tr[lg] && s.tr[lg].name) || (I18N.shopName ? I18N.shopName(s.name) : '') || (lg !== 'ja' && s.tr && s.tr.en && s.tr.en.name) || '';
            return { i: o.i, orig: s.name, name: nameTr || s.name, meta: [loc(s, 'kind') || W(s.genre), W(s.city)].filter(Boolean).join('・'), photo: s.photos[0] ? photoSrc(s.photos[0]) : '', genre: s.genre, kind: s.kind || '', text: s.text || '', intro: s.plus ? (loc(s, 'text') || s.text || '') : '' };   // genre・kind・text：おみくじのラッキーアイテムを、お店の情報から決めるため（2026-12-19）
          });
        },
        // スライドパズル（puzzle.js）：参加しているお店と、パズルに使う写真（2026-12-07）
        // game：ゲームの名前（「スライドパズル」「ブロックパズル」）。シートの「ゲームに出さない」にその名前があるお店は、そのゲームには出さない（2026-12-23・G）
        puzzle: function (game) {
          return shops.map(function (s, i) { return { s: s, i: i }; }).filter(function (o) {
            if (game && String(o.s.gameSkip || '').split(/[\s、,，・\/]+/).indexOf(game) >= 0) return false;
            return o.s.name && shownInLang(o.s) && /^(参加|参加する|する|出す|○|〇|yes|on)$/i.test(String(o.s.puzzle || '').trim());
          }).map(function (o) {
            var s = o.s, lg = I18N.lang, raw = String(s.puzzlePhotos || '').trim();
            var list = (!raw || /^カードと同じ/.test(raw)) ? s.photos : raw.split(/[\n,、，]+/).map(function (p) { return p.trim(); }).filter(Boolean);
            var nameTr = (lg !== 'ja' && s.tr && s.tr[lg] && s.tr[lg].name) || (I18N.shopName ? I18N.shopName(s.name) : '') || (lg !== 'ja' && s.tr && s.tr.en && s.tr.en.name) || '';
            return { i: o.i, orig: s.name, name: nameTr || s.name, meta: [loc(s, 'kind') || W(s.genre), W(s.city)].filter(Boolean).join('・'), photos: list.slice(0, 5).map(photoSrc) };
          }).filter(function (o) { return o.photos.length; });
        },
        // ゲームの「まちの写真」（2026-12-23・G、12-29 に変更）：お店が何軒でも、いつも「お店1軒分」の重みで出す（machiWeight）
        //   一覧は photos/machi/machi.json（受付のスクリプト「まちの写真.gs」が、「公開してOK」にしたスポットだけを書き出す）。
        //   { spots: [{ id, photo, name: {ja,en,ko,zh}, desc: {ja,en,ko,zh}, city, map, page }] }
        //   machi.json がないときは、前の machi.txt（1行に1枚：ファイル名 | 日本語の名前 | 英語 | 韓国語 | 中国語）も読む。開いたときに1回だけ読む
        machi: function () {
          var v = Math.floor(Date.now() / 600e3);   // 10分ごとに読み直す（「止める」をすぐ反映するため）
          if (!machiP) machiP = fetch('photos/machi/machi.json?v=' + v, { cache: 'no-cache' })
            .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
            .then(function (j) {
              if (j && j.spots) return j.spots.filter(function (o) { return o && o.photo && o.name && o.name.ja; });
              return fetch('photos/machi/machi.txt?v=' + v, { cache: 'no-cache' })
                .then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
                .then(function (t) {
                  return String(t || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(function (l) { return l.trim(); })
                    .filter(function (l) { return l && l.charAt(0) !== '#'; })
                    .map(function (l) { var c = l.split(/\s*[|｜]\s*/); return { photo: c[0], name: { ja: c[1] || '', en: c[2] || '', ko: c[3] || '', zh: c[4] || '' } }; })
                    .filter(function (o) { return o.photo && /\.(jpe?g|png|webp)$/i.test(o.photo); });
                });
            });
          return machiP.then(function (list) {
            var lg = I18N.lang;
            return list.map(function (o) {
              var nm = (o.name && (o.name[lg] || o.name.ja)) || T('gm.machi');
              return { i: -1, machi: true, orig: T('gm.machi'), name: nm, meta: o.city ? W(o.city) : '', spot: o,
                photo: /^https?:\/\//.test(o.photo) ? o.photo : 'photos/machi/' + String(o.photo).split('/').map(encodeURIComponent).join('/') };
            });
          });
        },
        // まちの写真の重み（2026-12-29・G）：お店1軒を1とした重み。config.js の machiWeight で変えられる（ないときは 1）。
        //   0 にすると、ゲームに出るお店がないときだけ、まちの写真を出す
        machiWeight: function () { var n = parseFloat(CFG.machiWeight); return isNaN(n) || n < 0 ? 1 : n; },
        // 「このスポットをくわしく」（2026-12-29・G）：まちの写真のスポットの、小さな画面（お店のカードのような形）
        //   o：machi() の1つ／game：GA4 に送るゲームの名前（'puzzle'・'block'）
        spotOpen: function (o, game) {
          if (!o || !o.spot) return;
          var sp = o.spot, lg = I18N.lang, ja = (sp.name && sp.name.ja) || '';
          var name = (sp.name && (sp.name[lg] || sp.name.ja)) || '', desc = (sp.desc && (sp.desc[lg] || sp.desc.ja)) || '';
          function gaS(ev) { try { if (typeof gtag === 'function') gtag('event', ev, { spot_name: ja, game: game || '' }); } catch (e) {} }
          function e(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
          function okUrl(u) { return /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }
          var map = okUrl(sp.map), page = okUrl(sp.page);
          var old = document.querySelector('.spot-ov'); if (old) old.remove();
          var back = document.activeElement;
          var ov = document.createElement('div');
          ov.className = 'spot-ov';
          ov.innerHTML = '<div class="spot-card" role="dialog" aria-modal="true" aria-labelledby="spot-ttl" tabindex="-1">' +
            '<button type="button" class="spot-x" data-spot-x aria-label="' + e(T('spot.close')) + '">×</button>' +
            '<div class="spot-ph" style="background-image:url(\'' + e(o.photo) + '\')" role="img" aria-label="' + e(name) + '"></div>' +
            '<div class="spot-body"><p class="spot-kicker">' + e(T('spot.kicker')) + (sp.city ? '<span>' + e(W(sp.city)) + '</span>' : '') + '</p>' +
            '<h2 class="spot-ttl" id="spot-ttl">' + e(name) + '</h2>' +
            (lg !== 'ja' && name !== ja ? '<p class="spot-orig" lang="ja">' + e(ja) + '</p>' : '') +
            (desc ? '<p class="spot-desc">' + e(desc).replace(/\n/g, '<br>') + '</p>' : '') +
            '<div class="spot-links">' +
            (map ? '<a class="spot-link" href="' + e(map) + '" target="_blank" rel="noopener" data-spot-map>' + e(T('spot.map')) + ' ↗</a>' : '') +
            (page ? '<a class="spot-link" href="' + e(page) + '" target="_blank" rel="noopener">' + e(T('spot.page')) + ' ↗</a>' : '') +
            '</div><a class="omk-btn spot-shops" href="index.html#shops">' + e(T('mn.back')) + ' ›</a></div></div>';
          function close() { ov.remove(); document.removeEventListener('keydown', key); try { if (back && back.focus) back.focus(); } catch (x) {} }
          function key(ev) { if (ev.key === 'Escape') close(); }
          ov.addEventListener('click', function (ev) {
            if (ev.target === ov || ev.target.closest('[data-spot-x]')) { close(); return; }
            if (ev.target.closest('[data-spot-map]')) gaS('machi_map');
          });
          document.addEventListener('keydown', key);
          document.body.appendChild(ov);
          ov.querySelector('.spot-card').focus();
          gaS('machi_spot_open');
        },
        // お店のカードを窓で開く（2026-12-30・G：ゲームとおみくじの「お店のカードを見る」。依頼書 claude/ぐるりサイト開発依頼_ゲームの中でお店のカードを窓で開く_v1.md）
        //   i：お店の番号／from：'game'（ゲーム）・'omikuji'（おみくじ）。閉じるボタンの言葉と GA4 の from に使う／photo：いま見ていた写真（1枚目にする）
        cardOpen: function (i, from, photo) { cwOpen(i, from, photo); },
        isKini: function (name) { return kiniHas(name); },
        go: function (i) {   // 「お店がすすめるお店」と同じ動き：カードへ移動して光る
          if (!shops[i]) return;
          // おみくじ・パズルのページ（2026-12-13 夜）では、トップのそのお店のカードへ移る
          if (document.body.getAttribute('data-page') !== 'index') { location.href = 'index.html?shop=' + encodeURIComponent(shops[i].name) + '#shops'; return; }
          var el = grid.querySelector('[data-shop-i="' + i + '"]');
          if (!el && (state.q || !inFilter(shops[i]))) {
            state.genre = 'all'; state.area = 'all'; state.coupon = false; state.kini = false; widened = null;
            if (qIn && qIn.value) { qIn.value = ''; state.q = ''; if (qX) qX.hidden = true; }
            render();
          }
          el = revealShop(i); if (!el) return;
          eagerPhoto(el);
          var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
          el.classList.add('is-target');
          setTimeout(function () { el.classList.remove('is-target'); }, 4000);
        }
      };
      document.dispatchEvent(new Event('gururi:shops'));
      // index.html#coupons で開いたときは、クーポンありのお店を出す（チラシやInstagramからのリンク用）
      if (location.hash === '#coupons' && shops.some(function (s) { return s.coupon && shownInLang(s); })) showCouponShops(false);
      // 同じページでメニューの「クーポンのあるお店」を押したとき（2026-11-26）
      window.addEventListener('hashchange', function () {
        if (location.hash === '#coupons' && shops.some(function (s) { return s.coupon && shownInLang(s); })) showCouponShops(true);
      });
    })
    .catch(function () {
      spApplyCap(0);
      var ld = document.getElementById('shop-loading'); ld.setAttribute('data-i18n', 'error'); ld.textContent = T('error');
    });
})();

// スマホで、見出しは真ん中・文は左ぞろえのまとまりを、まとまりごと真ん中に置く（2026-12-19・G「左に寄りすぎ？」）
// 行の折り返しは変えない：いちばん長い行の右と左の空きをそろえるだけ（左右の margin を同じだけずらす。幅は変わらない）
// 対象：ぐるりについての「こんなお店、あったんだ。」の文・「目指している景色」の文・「大切にしていること」の3つのカード
(function () {
  // カードは1枚ずつ（離れて並ぶので、01・02・03 の位置が数px ちがっても目立たない。1枚ごとの釣り合いを優先）
  var GROUPS = ['.intro-c .intro-body', '.view-tx', '.vcard-body'];
  function shiftOf(e) {
    var cs = window.getComputedStyle(e);
    if ((cs.writingMode || '').indexOf('vertical') === 0) return 0;   // 縦書きのときはしない
    var r = e.getBoundingClientRect();
    var cl = r.left + (parseFloat(cs.paddingLeft) || 0), cr = r.right - (parseFloat(cs.paddingRight) || 0);
    var minL = Infinity, maxR = -Infinity, w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var rg = document.createRange(); rg.selectNodeContents(n);
      var qs = rg.getClientRects();
      for (var i = 0; i < qs.length; i++) { if (qs[i].width < 1) continue; if (qs[i].left < minL) minL = qs[i].left; if (qs[i].right > maxR) maxR = qs[i].right; }
    }
    return isFinite(maxR) ? Math.floor(((cr - maxR) - (minL - cl)) / 2) : 0;
  }
  function run() {
    GROUPS.forEach(function (sel) {
      var els = [].slice.call(document.querySelectorAll(sel)); if (!els.length) return;
      els.forEach(function (e) { e.style.marginLeft = ''; e.style.marginRight = ''; });
      if (window.innerWidth > 720) return;
      var shs = els.map(shiftOf);
      els.forEach(function (e, i) { var sh = shs[i]; if (sh > 2) { e.style.marginLeft = sh + 'px'; e.style.marginRight = (-sh) + 'px'; } });
    });
  }
  var tm = null;
  function later() { clearTimeout(tm); tm = setTimeout(run, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  window.addEventListener('resize', later);
  document.addEventListener('gururi:lang', later);
})();
