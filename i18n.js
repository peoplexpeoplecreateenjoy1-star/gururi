/*
  ぐるり の言語切り替え（日本語・English・한국어・繁體中文）
  サイトの決まった文章は、ここに4つの言語で書いてあります。
  お店ごとの紹介文は、スプレッドシートの「紹介文_en」などの列から読みます。
*/
(function () {
  var LANGS = [
    { code: 'ja', html: 'ja', label: '日本語' },
    { code: 'en', html: 'en', label: 'English' },
    { code: 'ko', html: 'ko', label: '한국어' },
    { code: 'zh', html: 'zh-Hant', label: '繁體中文' }
  ];

  // ぐるりの「いまの姿」の言い方（2026-12-28・G）：育ったら、ここだけ直せば「掲載について」などの文がそろって変わる
  var GR_NOW = {
    small: ["この地域で生まれた小さなメディア", "a small media born in this neighborhood", "이 지역에서 태어난 작은 미디어", "誕生於這個地區的小小媒體"],
    growing: ["まだ育っている途中の", "still growing,", "아직 자라는 중인", "仍在成長中的"]
  };
  var D = {
    // 寄り道おみくじ（omikuji.js・2026-12-06）
    'omk.name': ["おみくじ", "Omikuji", "오미쿠지", "御神籤"],   // 2026-12-23・G：「寄り道」は名前に出さない（おみくじを楽しんで、そこにお店の紹介が添う形）
    'strip.omikuji': ["おみくじ", "Omikuji", "오미쿠지", "御神籤"],   // 帯では短く。開いた窓の見出しは「寄り道おみくじ」のまま（2026-12-07・G）
    'strip.coupon': ["クーポン", "Coupons", "쿠폰", "優惠券"],   // 2段目の帯のいちばん左（2026-12-07・G）
    'omk.strip': ["たのしむ", "Fun", "즐기기", "玩一玩"],
    'omk.tube': ["御神籤", "御神籤", "御神籤", "御神籤"],   // 筒の札（縦に3文字）
    'omk.lead': ["今日の運勢と、<br>寄り道のお店が出ます。", "Your fortune for today,<br>and a shop to drop by.", "오늘의 운세와<br>들를 가게가 나옵니다.", "今天的運勢，<br>和順路逛逛的店家。"],
    'omk.shaking': ["筒を振っています…", "Shaking the box…", "통을 흔드는 중…", "正在搖籤筒…"],
    'omk.draw': ["おみくじをひく", "Draw", "뽑기", "抽籤"],
    'omk.note': ["1日1回ひけます。今日の寄り道の参考に。", "You can draw once a day. A little idea for today's detour.", "하루에 한 번 뽑을 수 있습니다. 오늘 들를 곳을 고를 때 참고해 보세요.", "每天可以抽一次。當作今天順路逛逛的參考。"],   // 2026-12-07・G：「同じように出ます」は、ぐるりを知らない方には分かりにくいため
    'omk.none': ["いまは、おみくじに出るお店がありません。", "No shops are available right now.", "지금은 나올 수 있는 가게가 없습니다.", "目前沒有可抽的店家。"],
    'omk.tag': ["寄り道", "Detour", "들르기", "順路"],
    'omk.lbl': ["出たのは", "You drew", "나온 가게는", "抽到的是"],
    'omk.lblAgain': ["きょう出たのは", "Today you drew", "오늘 나온 가게는", "今天抽到的是"],
    'omk.msg': ["このお店が出ました。", "This shop came up for you.", "이 가게가 나왔습니다.", "抽到了這家店。"],
    'omk.card': ["お店のカードを見る", "See the shop card", "가게 카드 보기", "查看店家卡片"],   // 2026-12-30・G：ページを移らず窓で開くので「›」を外した
    // お店のカードの窓（2026-12-30・G：ゲーム・おみくじの中で開く）
    'cw.backGame': ["ゲームにもどる", "Back to the game", "게임으로 돌아가기", "回到遊戲"],
    'cw.backOmk': ["おみくじにもどる", "Back to Omikuji", "오미쿠지로 돌아가기", "回到御神籤"],
    'cw.more': ["ほかのお店もさがす", "Find other shops", "다른 가게도 찾기", "尋找其他店家"],
    'cw.close': ["閉じる", "Close", "닫기", "關閉"],
    'cw.prev': ["{name} にもどる", "Back to {name}", "{name} 카드로 돌아가기", "回到 {name}"],
    'omk.kini': ["気になる", "Save", "찜", "收藏"],
    'omk.save': ["画像で保存", "Save image", "이미지로 저장", "存成圖片"],
    'omk.next': ["次は明日ひけます。", "You can draw again tomorrow.", "내일 다시 뽑을 수 있습니다.", "明天可以再抽。"],
    'omk.nextAgain': ["おみくじは1日1回です。次は明日ひけます。", "Omikuji is once a day. You can draw again tomorrow.", "오미쿠지는 하루에 한 번입니다. 내일 다시 뽑을 수 있습니다.", "御神籤每天一次。明天可以再抽。"],
    'omk.close': ["閉じる", "Close", "닫기", "關閉"],
    'omk.pvHelp': ["画像を長押し（パソコンは右クリック）して保存してください。", "Press and hold the image (or right-click on a computer) to save it.", "이미지를 길게 눌러(컴퓨터는 오른쪽 클릭) 저장해 주세요.", "請長按圖片（電腦請按右鍵）儲存。"],
    'omk.pvSave': ["保存する", "Save", "저장", "儲存"],
    // 共有する（おみくじ・パズル共通の3つのボタン。2026-12-07）
    'omk.share': ["共有する", "Share", "공유", "分享"],
    'omk.shareText': ["ぐるり ひばりヶ丘のおみくじは「{rank}」。ラッキーアイテムは「{item}」、出会ったお店は「{name}」でした。", "My GURURI Hibarigaoka omikuji: {rank}. Lucky item: {item}. The shop I drew: “{name}”.", "구루리 히바리가오카 오미쿠지는 「{rank}」. 행운의 아이템은 「{item}」, 만난 가게는 「{name}」이었어요.", "GURURI 雲雀丘御神籤：「{rank}」。幸運物是「{item}」，遇見的店家是「{name}」。"],
    // 2026-12-19・G：ほんとうのおみくじに。運勢 → ことば → ラッキーカラーとアイテム → そのアイテムにちなんだお店。
    // 凶は出さない。運勢とお店は別々に決める（お店は今までどおり全店が同じ確率。運勢でお店を比べない）
    'omk.r0': ["大吉", "Great blessing", "대길", "大吉"],
    'omk.r1': ["中吉", "Middle blessing", "중길", "中吉"],
    'omk.r2': ["小吉", "Small blessing", "소길", "小吉"],
    'omk.r3': ["吉", "Blessing", "길", "吉"],
    'omk.r4': ["末吉", "Future blessing", "말길", "末吉"],
    'omk.m0a': ["いつもの道に、小さなうれしいことがある日。", "A day when small joys wait on your usual path.", "늘 다니던 길에 작은 기쁨이 있는 날.", "在熟悉的路上，有小小喜事的一天。"],
    'omk.m0b': ["思いきって、気になっていた扉を開けてみて。", "Go ahead and open that door you've been curious about.", "궁금했던 문을 용기 내어 열어 보세요.", "鼓起勇氣，推開那扇一直好奇的門吧。"],
    'omk.m1a': ["ゆっくり歩くほど、いいことに出会えそう。", "The slower you walk, the more good things you'll find.", "천천히 걸을수록 좋은 일을 만날 것 같아요.", "走得越慢，越能遇見好事。"],
    'omk.m1b': ["ひと声かけると、話がはずむ日。", "A day when a simple hello leads to a good chat.", "한마디 건네면 이야기꽃이 피는 날.", "打聲招呼，就能聊得開心的一天。"],
    'omk.m2a': ["小さな寄り道が、今日をあたためてくれます。", "A small detour will warm up your day.", "작은 들르기가 오늘을 따뜻하게 해 줍니다.", "小小的繞路，會讓今天暖起來。"],
    'omk.m2b': ["いつもと少しちがう角を、曲がってみて。", "Try turning at a corner you usually pass by.", "평소와 조금 다른 모퉁이를 돌아 보세요.", "試著轉進平常不走的轉角。"],
    'omk.m3a': ["急がずに。のんびりが、いい一日をつくります。", "No need to hurry. Taking it easy makes a good day.", "서두르지 마세요. 느긋함이 좋은 하루를 만듭니다.", "不必著急，悠閒會成就美好的一天。"],
    'omk.m3b': ["身近なところに、すてきなものがあります。", "Something lovely is closer than you think.", "가까운 곳에 멋진 것이 있습니다.", "美好的事物就在身邊。"],
    'omk.m4a': ["ゆっくり育つよろこびが、もうすぐやってきます。", "A joy that grows slowly is on its way.", "천천히 자라는 기쁨이 곧 찾아옵니다.", "慢慢醞釀的喜悅，就快來了。"],
    'omk.m4b': ["今日の寄り道が、明日のたのしみにつながります。", "Today's detour leads to tomorrow's fun.", "오늘의 들르기가 내일의 즐거움으로 이어집니다.", "今天的繞路，會連結到明天的樂趣。"],
    'omk.l1': ["寄り道", "Detour", "들르기", "順路"],
    'omk.l2': ["出会い", "Encounters", "만남", "相遇"],
    'omk.l3': ["ひと休み", "A little rest", "잠깐 휴식", "小憩"],
    'omk.l1a': ["ひと駅ぶん、歩いてみると吉", "Walking one extra stop brings luck", "한 정거장쯤 걸어 보면 길", "多走一站路，有好運"],
    'omk.l1b': ["知らない道に、いい発見あり", "A good find on an unfamiliar street", "모르는 길에서 좋은 발견이 있어요", "陌生的路上有好發現"],
    'omk.l1c': ["帰り道に、ひとつだけ寄るとよし", "Stop by just one place on the way home", "돌아가는 길에 한 곳만 들르면 좋아요", "回家路上順道去一個地方吧"],
    'omk.l2a': ["話しかけてみると、話がはずむ", "Say hello, and the conversation flows", "말을 걸어 보면 이야기가 잘 통해요", "主動搭話，就能聊得愉快"],
    'omk.l2b': ["なつかしい人を、思い出す日", "A day to remember someone dear", "그리운 사람을 떠올리는 날", "想起懷念之人的一天"],
    'omk.l2c': ["笑顔を向けると、笑顔が返る", "Smile, and a smile comes back", "미소를 지으면 미소가 돌아와요", "給出笑容，笑容就會回來"],
    'omk.l3a': ["あたたかい飲みものが、よい", "Something warm to drink is good", "따뜻한 음료가 좋아요", "來杯溫暖的飲品吧"],
    'omk.l3b': ["窓ぎわの席で、ひと息を", "Take a breather by the window", "창가 자리에서 한숨 돌리기", "在窗邊的座位喘口氣"],
    'omk.l3c': ["深呼吸をひとつ。空を見上げて", "Take a deep breath and look up at the sky", "심호흡 한 번. 하늘을 올려다보세요", "深呼吸一次，抬頭看看天空"],
    'omk.color': ["ラッキーカラー", "Lucky color", "행운의 색", "幸運色"],
    'omk.item': ["ラッキーアイテム", "Lucky item", "행운의 아이템", "幸運物"],
    'omk.c0': ["あかね色", "Madder red", "꼭두서니색", "茜色"],
    'omk.c1': ["こはく色", "Amber", "호박색", "琥珀色"],
    'omk.c2': ["若草色", "Fresh green", "연둣빛", "嫩草色"],
    'omk.c3': ["空色", "Sky blue", "하늘색", "天空色"],
    'omk.c4': ["さくら色", "Cherry pink", "벚꽃색", "櫻花色"],
    'omk.c5': ["山吹色", "Golden yellow", "황매화색", "棣棠色"],
    'omk.c6': ["藍色", "Indigo", "쪽빛", "藍色"],
    'omk.c7': ["生成り色", "Natural white", "생지색", "米白色"],
    'omk.via': ["「{item}」にちなんで、今日のおすすめ", "Inspired by “{item}”, today's shop for you", "「{item}」에 이어서, 오늘의 추천 가게", "因「{item}」而推薦的今日店家"],
    'omk.date': ["{date}の運勢", "Fortune for {date}", "{date}의 운세", "{date}的運勢"],
    'omk.copied': ["共有用のことばとアドレスをコピーしました", "Copied the message and link", "공유할 문구와 주소를 복사했습니다", "已複製分享用的文字與網址"],
    // スライドパズル（puzzle.js・2026-12-07）
    'pz.name': ["スライドパズル", "Slide Puzzle", "슬라이드 퍼즐", "滑動拼圖"],
    // 2026-12-08・G：タップでもスワイプでも動く、と分かるように
    'pz.lead': ["空いているところのとなりのピースを、<br>タップかスワイプで動かせます。", "Tap or swipe a piece next to<br>the empty space to move it.", "빈칸 옆의 조각을<br>탭하거나 밀어서 움직일 수 있어요.", "點一下或滑動空格旁的拼圖片，<br>就能移動。"],
    'pz.level': ["むずかしさ", "Difficulty", "난이도", "難度"],
    'pz.easy': ["やさしい", "Easy", "쉬움", "簡單"],
    'pz.normal': ["ふつう", "Normal", "보통", "普通"],
    'pz.loading': ["パズルを用意しています…", "Getting the puzzle ready…", "퍼즐을 준비하고 있어요…", "正在準備拼圖…"],
    'pz.loadErr': ["写真を読みこめませんでした。", "The photo could not be loaded.", "사진을 불러오지 못했습니다.", "無法載入照片。"],
    'pz.none': ["いまは、パズルに参加しているお店がありません。", "No shops are in the puzzle right now.", "지금은 퍼즐에 참여한 가게가 없습니다.", "目前沒有參加拼圖的店家。"],
    'pz.board': ["パズルの盤", "Puzzle board", "퍼즐 판", "拼圖盤"],
    'pz.piece': ["ピース {n}", "Piece {n}", "조각 {n}", "拼圖片 {n}"],
    'pz.peek': ["元の写真を見る", "See the photo", "원래 사진 보기", "看原本的照片"],
    'pz.back': ["パズルに戻る", "Back to the puzzle", "퍼즐로 돌아가기", "回到拼圖"],
    'pz.hint': ["ヒント", "Hint", "힌트", "提示"],
    'pz.solve': ["完成させる", "Complete it", "완성하기", "直接完成"],
    'pz.yay': ["完成！", "Done!", "완성!", "完成！"],
    'pz.praise1': ["すてきな1枚が、<br>完成しました。", "A lovely photo,<br>all put together.", "멋진 한 장이<br>완성되었습니다.", "一張美好的照片，<br>完成了。"],
    'pz.praise2': ["ゆっくり向き合った時間が、<br>1枚の写真になりました。", "Your quiet time<br>became one photo.", "천천히 마주한 시간이<br>한 장의 사진이 되었어요.", "慢慢投入的時光，<br>成了一張照片。"],
    'pz.praise3': ["おつかれさまでした。<br>きれいに仕上がりましたね。", "Well done.<br>It came together beautifully.", "수고하셨어요.<br>예쁘게 완성되었네요.", "辛苦了。<br>拼得真漂亮。"],
    'pz.praise4': ["ひとつずつ、<br>ちゃんと形になりました。", "Piece by piece,<br>it all fell into place.", "하나씩,<br>제대로 모양을 갖췄어요.", "一片一片，<br>終於拼好了。"],
    'pz.count': ["きょう {n}枚目の完成です", "Photo no. {n} completed today", "오늘 {n}번째 완성입니다", "今天完成的第 {n} 張"],
    'pz.next': ["次のパズルへ ›", "Next puzzle ›", "다음 퍼즐 ›", "下一個拼圖 ›"],
    'pz.nextSub': ["次は、どの写真かな", "Which photo is next?", "다음은 어떤 사진일까요", "下一張會是哪張照片呢"],
    'pz.imgTitle': ["スライドパズル、完成！", "Slide puzzle complete!", "슬라이드 퍼즐 완성!", "滑動拼圖完成！"],
    'pz.shareText': ["ぐるり ひばりヶ丘のスライドパズルで、「{name}」の写真を完成させました。", "I completed a photo from “{name}” in the GURURI Hibarigaoka slide puzzle.", "구루리 히바리가오카 슬라이드 퍼즐로 「{name}」의 사진을 완성했어요.", "我在 GURURI 雲雀丘的滑動拼圖，完成了「{name}」的照片。"],
    // ページの説明文（検索結果に出る文）。?lang=en などのページで使う（2026-12-04）
    'desc.index': ["西武池袋線ひばりヶ丘駅のまわりと西東京市（田無・保谷）・新座市の、カフェやパン屋、雑貨、教室など、暮らしのそばのお店を、お店の方の言葉で紹介します。クーポンのあるお店もさがせます。", "Cafés, bakeries, pottery, gifts and calligraphy classes near Hibarigaoka Station (Seibu Ikebukuro Line) in Nishitokyo and Niiza, in the shop owners' own words.", "세이부 이케부쿠로선 히바리가오카역 주변과 니시도쿄시(다나시·호야)·니자시의 카페, 빵집, 잡화, 교실 등 생활 가까이의 가게를 가게 분들의 말로 소개합니다. 쿠폰이 있는 가게도 찾을 수 있습니다.", "以店家自己的話語，介紹西武池袋線雲雀丘車站周邊與西東京市（田無・保谷）・新座市的咖啡館、麵包店、雜貨、教室等生活周遭的店家。也能找到有優惠券的店家。"],
    'desc.concept': ["毎日通る道にも、まだ扉を開けたことのないお店があります。ぐるりは、そんなお店をひとつずつ紹介しているメディアです。", "Even along the streets you walk every day, there are shops whose doors you have yet to open. GURURI is a local media that introduces those shops, one by one.", "매일 지나는 길에도 아직 문을 열어 보지 않은 가게가 있습니다. 구루리는 그런 가게를 하나씩 소개하는 미디어입니다.", "即使是每天走過的路上，也有還沒推開過門的店。GURURI 是一家一家介紹這些店的媒體。"],
    'desc.join': ["ぐるり ひばりヶ丘は、ひばりヶ丘とその周りのお店に寄り添う、地域密着・伴走型のメディアです。ウェブ・SNS・ポスターの3つで、お店の魅力を地域の方に届けます。", "GURURI Hibarigaoka is a local media that walks alongside the shops in and around Hibarigaoka. Through our website, social media and posters, we share each shop's charm with people in the area.", "구루리 히바리가오카는 히바리가오카와 그 주변 가게에 함께하는 지역 밀착형 미디어입니다. 웹사이트, SNS, 포스터를 통해 가게의 매력을 지역 분들께 전합니다.", "GURURI 雲雀丘是陪伴雲雀丘及周邊店家的在地媒體。透過網站、社群媒體與海報，將店家的魅力傳達給地方上的人們。"],
    'desc.contact': ["ぐるり ひばりヶ丘へのお問い合わせの窓口です。掲載のこと、協賛のこと、そのほかのことも、お気軽にお寄せください。", "Contact GURURI Hibarigaoka about listings, sponsorship or anything else. Please feel free to get in touch.", "구루리 히바리가오카 문의 창구입니다. 게재, 협찬, 그 밖의 일도 편하게 문의해 주세요.", "GURURI 雲雀丘的聯絡窗口。關於刊登、贊助或其他事情，都歡迎與我們聯繫。"],
    'desc.privacy': ["ぐるり ひばりヶ丘のプライバシーポリシーです。", "Privacy policy of GURURI Hibarigaoka.", "구루리 히바리가오카의 개인정보 처리방침입니다.", "GURURI 雲雀丘的隱私權政策。"],
    'title.index': ['ぐるり ひばりヶ丘｜ひばりヶ丘・西東京市・新座市のお店さがし', 'GURURI Hibarigaoka | Cafés, bakeries & local shops in Hibarigaoka, Nishitokyo and Niiza', '구루리 히바리가오카 | 히바리가오카·니시도쿄시·니자시의 카페·빵집·가게', 'GURURI 雲雀丘｜雲雀丘・西東京市・新座市的咖啡館・麵包店・在地店家'],
    'title.privacy': ['プライバシーポリシー｜ぐるり ひばりヶ丘', 'Privacy Policy | GURURI Hibarigaoka', '개인정보 처리방침 | GURURI Hibarigaoka', '隱私權政策｜GURURI Hibarigaoka'],
    'nav.privacy': ['プライバシーポリシー', 'Privacy Policy', '개인정보 처리방침', '隱私權政策'],
    'pp.note': ['', '', '이 개인정보 처리방침은 일본어판과 영어판만 있습니다. 아래는 영어판입니다. 일본어판과 영어판의 의미가 다를 경우 일본어판이 우선합니다.', '本隱私權政策僅提供日文版與英文版。以下為英文版。日文版與英文版內容有出入時，以日文版為準。'],
    'title.join': ['掲載について｜ひばりヶ丘・西東京市・新座市のお店の方へ（現在、掲載無料）｜ぐるり ひばりヶ丘', 'For shops | Get listed on GURURI Hibarigaoka (Hibarigaoka, Nishitokyo, Niiza)', '가게 분들께 | 구루리 히바리가오카 소개 안내', '給店家｜刊登於 GURURI 雲雀丘'],
    'title.join.plus': ["掲載について｜ぐるりメンバー（無料）・ぐるりメンバープラス｜ぐるり ひばりヶ丘", "For shops | GURURI Member (free) and GURURI Member Plus | GURURI Hibarigaoka", "가게 분들께 | 구루리 멤버(무료)·구루리 멤버 플러스 | 구루리 히바리가오카", "給店家｜GURURI 會員（免費）・GURURI 會員 Plus｜GURURI 雲雀丘"],
    'jn.kicker': ["掲載をお考えのお店の方へ", "For shops considering a listing", "등록을 생각하고 계신 가게분들께", "給考慮刊登的店家"],
    'jn.h1': ["地域の方に、<wbr>お店を知ってもらう<wbr>きっかけを。", "A way for your neighbors to discover your shop.", "이웃에게 가게를 알릴 수 있는 계기를.", "讓在地的人，有機會認識您的店。"],
    // 1月1日からの書き出し（A4の資料 12-28 案Aと同じ考え・2026-12-28・G）。「小さなメディア」「まだ育っている途中」は上の GR_NOW で直す
    'jn.lead.plus': [
      "<span class=\"nw\">ぐるり ひばりヶ丘は、</span><span class=\"nw\">ひばりヶ丘のお店とまちの人をつなぐ、</span><span class=\"nw\">" + GR_NOW.small[0] + "です。</span><br><span class=\"nw\">掲載は、いまも、</span><span class=\"nw\">これからも無料です。</span><br><span class=\"nw\">" + GR_NOW.growing[0] + "ぐるりを</span><span class=\"nw\">一緒に育ててくださるお店のために、</span><span class=\"nw\">ぐるりメンバープラスを</span><span class=\"nw\">つくりました。</span>",
      "GURURI Hibarigaoka is " + GR_NOW.small[1] + ", connecting the shops of Hibarigaoka with the people of the town. Listing is free, now and in the future.<br>For shops that would like to help GURURI — " + GR_NOW.growing[1] + " — grow together with us, we created GURURI Member Plus.",
      "구루리 히바리가오카는 히바리가오카의 가게와 동네 사람들을 잇는, " + GR_NOW.small[2] + "입니다. 게재는 지금도, 앞으로도 무료입니다.<br>" + GR_NOW.growing[2] + " 구루리를 함께 키워 주시는 가게를 위해 구루리 멤버 플러스를 만들었습니다.",
      "GURURI 雲雀丘是連結雲雀丘的店家與街坊鄰居、" + GR_NOW.small[3] + "。刊登現在免費，今後也免費。<br>為了願意和我們一起培育" + GR_NOW.growing[3] + "GURURI 的店家，我們推出了 GURURI 會員 Plus。"
    ],
    'jn.lead': ["<span class=\"nw\">ぐるり ひばりヶ丘は、</span><wbr><span class=\"nw\">ひばりヶ丘とその周りの</span><span class=\"nw\">お店に寄り添う、</span><br><span class=\"nw\">地域密着・伴走型のメディアです。</span><br><span class=\"nw\">ウェブ・SNS・ポスターの3つで、</span><br><span class=\"nw\">お店の魅力を地域の方に届けます。</span>", "GURURI Hibarigaoka is a local media that stays close to the shops in and around Hibarigaoka and walks alongside them. Through our website, social media, and posters, we share what makes your shop special with people in the area.", "GURURI Hibarigaoka는 히바리가오카와 그 주변 가게에 다가가 함께 걸어가는 지역 밀착형 미디어입니다. 웹사이트, SNS, 포스터 세 가지로 가게의 매력을 지역 분들께 전합니다.", "GURURI Hibarigaoka 是貼近雲雀丘及周邊店家、與店家一起前進的在地媒體。透過網站、社群媒體與海報三種方式，把店家的魅力傳達給在地的人。"],
    'jn.flowlink': ["掲載までの流れを見る", "See how it works", "등록 절차 보기", "查看刊登流程"],
    'jn.w.h': ["こんなお悩みは<wbr>ありませんか", "Do any of these sound familiar?", "이런 고민은 없으신가요?", "您是否有這些煩惱？"],
    'jn.w1.h': ["地域の方に、<wbr>まだ知られていない", "People nearby don’t know about you yet", "지역 분들이 아직 잘 모른다", "附近的人還不認識您的店"],
    'jn.w1.p': ["近くに住んでいても、<wbr>お店の存在を<wbr>知らない方が<wbr>多い。", "Even people who live close by often don’t know your shop is there.", "가까이 살아도 가게가 있는 줄 모르는 분이 많다.", "即使住在附近，很多人也不知道您的店。"],
    'jn.w2.h': ["自分で発信する<wbr>時間がない", "No time to post on your own", "직접 알릴 시간이 없다", "沒有時間自己宣傳"],
    'jn.w2.p': ["製造や接客で<wbr>手いっぱいで、<wbr>SNSを続けるのが<wbr>難しい。", "Making and serving keep you busy, so keeping up with social media is hard.", "제조와 접객으로 바빠서 SNS를 꾸준히 하기 어렵다.", "忙於製作與接待客人，很難持續經營社群媒體。"],
    'jn.w3.h': ["外に頼むと、<wbr>費用が高く<wbr>効果も見えにくい", "Outsourcing is costly and hard to measure", "외부에 맡기면 비용이 들고 효과도 잘 안 보인다", "委託外部費用高，效果也看不清楚"],
    'jn.w3.p': ["SNS運用の代行は<wbr>費用がかかり、<wbr>効果が分からない。", "Social media agencies cost money, and it’s hard to tell if they help.", "SNS 운영 대행은 비용이 들고 효과를 알기 어렵다.", "代操社群媒體需要費用，也不知道有沒有效果。"],
    'jn.w4.h': ["ネットだけで、<wbr>近所の方に<wbr>届くか不安", "Unsure if online posts reach your neighbors", "온라인만으로 이웃에게 닿을지 불안하다", "只靠網路，不確定能否觸及附近的人"],
    'jn.w4.p': ["発信しても、<wbr>地域の方が見て、<wbr>来店につながるのか<wbr>分からない。", "Even when you post, you can’t tell whether local people see it and come by.", "알려도 지역 분들이 보고 방문으로 이어질지 모르겠다.", "即使發布了，也不知道在地的人是否看到、是否會來店。"],
    'jn.c.h': ["ぐるりが<wbr>できること", "What GURURI can do", "구루리가 할 수 있는 것", "GURURI 能做的事"],
    'jn.c.for': ["こたえるお悩み", "Helps with", "이런 고민에", "對應的煩惱"],
    'jn.c1.h': ["ウェブページ", "Website", "웹사이트", "網站"],
    'jn.c1.p': ["お店のページが、<wbr>いつでも見られる<wbr>場所に残ります。<wbr>フォームに<wbr>5分ほど記入するだけで、<wbr>内容の更新も<wbr>月1回まで自由です。", "Your shop’s page stays where anyone can see it, anytime. Just fill in a form in about 5 minutes, and you can update it up to once a month.", "가게 페이지가 언제든 볼 수 있는 곳에 남습니다. 양식에 5분 정도 적기만 하면 되고, 내용은 한 달에 한 번까지 자유롭게 바꿀 수 있습니다.", "店家頁面會留在隨時都能看到的地方。只要花約5分鐘填寫表單，每月也可以更新一次內容。"],
    'jn.c2.h': ["SNS", "Social media", "SNS", "社群媒體"],
    'jn.c2.p': ["ぐるりのInstagramで、<wbr>お店のことを<wbr>幅広い世代へ<wbr>届けます。", "On GURURI’s Instagram, we share the shops with people of all ages.", "구루리 Instagram에서 가게 이야기를 폭넓은 세대에게 전합니다.", "透過 GURURI 的 Instagram，把店家介紹給各個世代。"],
    'jn.c3.h': ["ポスター", "Posters", "포스터", "海報"],
    'jn.c3.p': ["地域のお店や施設、<wbr>高校や大学などの<wbr>学校のご協力で、<wbr>ぐるりのポスターを掲示して<wbr>いただいています。<wbr>QRコードから、<wbr>近所の方が<wbr>ページを見てくれています。", "With the help of local shops, everyday places, and schools such as high schools and universities, GURURI posters are up around town. Neighbors visit the page through the QR code.", "지역 가게와 시설, 고등학교나 대학 등 학교의 협력으로 구루리 포스터가 게시되어 있습니다. QR코드로 이웃 분들이 페이지를 보고 있습니다.", "在在地店家、設施，以及高中、大學等學校的協助下，GURURI 的海報張貼在街區各處。附近的人會透過 QR 碼來看頁面。"],
    'jn.c.close': ["ウェブ・SNS・ポスターを<wbr>組み合わせることで、<wbr>ネットだけでは<wbr>届きにくい<wbr>地域の方にも、<wbr>お店を知っていただく<wbr>機会をつくります。", "By combining the website, social media, and posters, we create chances for local people—including those hard to reach online—to learn about your shop.", "웹사이트, SNS, 포스터를 함께 활용해, 온라인만으로는 닿기 어려운 지역 분들에게도 가게를 알릴 기회를 만듭니다.", "結合網站、社群媒體與海報，讓只靠網路難以觸及的在地居民，也有機會認識您的店。"],
    'jn.s.h': ["数字で見るぐるり", "GURURI in numbers", "숫자로 보는 구루리", "數字看 GURURI"],
    'jn.s.views': ["ページが<wbr>見られた回数<small>（月間）</small>", "Page views <small>(per month)</small>", "페이지 조회수 <small>(월간)</small>", "頁面瀏覽次數<small>（每月）</small>"],
    'jn.s.posters': ["ポスターの<wbr>掲示先", "Places with our posters", "포스터 게시 장소", "海報張貼地點"],
    'jn.s.followers': ["Instagramの<wbr>フォロワー", "Instagram followers", "Instagram 팔로워", "Instagram 追蹤者"],
    'jn.s.langsN': ["4言語", "4 languages", "4개 언어", "4種語言"],
    'jn.s.langs': ["海外の方にも<wbr>読めるように", "Japanese, English, Korean, and Chinese—for visitors from abroad, too", "일본어·영어·한국어·중국어로 해외 분들께도", "日文、英文、韓文、中文，也能觸及海外旅客"],
    'jn.b.h': ["お店と一緒に歩く、<wbr>伴走型のメディアです", "A media that walks alongside your shop", "가게와 함께 걷는 동행형 미디어입니다", "與店家同行的媒體"],
    'jn.b.lead': ["ぐるりは、<wbr>載せて終わりでは<wbr>ありません。<wbr>お店の声を聞きながら、<wbr>一緒に地域を<wbr>盛り上げていきたいと<wbr>考えています。", "GURURI doesn’t end at listing your shop. We listen to you and hope to liven up the neighborhood together.", "구루리는 싣고 끝이 아닙니다. 가게의 목소리를 들으며 함께 지역을 활기차게 만들고 싶습니다.", "GURURI 不是刊登完就結束。我們傾聽店家的聲音，希望一起讓在地更熱鬧。"],
    'jn.b1.h': ["お店の声から、<wbr>仕組みを作る", "Ideas from shops become features", "가게의 목소리로 기능을 만듭니다", "從店家的聲音打造機制"],
    'jn.b1.p': ["メンバーのお店からの<wbr>ご提案をきっかけに、<wbr>クーポンの機能が<wbr>生まれました。", "Our coupon feature was born from a member shop’s suggestion.", "회원 가게의 제안을 계기로 쿠폰 기능이 생겼습니다.", "優惠券功能就是因會員店家的提議而誕生。"],
    'jn.b2.h': ["いつでも相談できる<wbr>窓口", "A contact you can always reach", "언제든 상담할 수 있는 창구", "隨時可以諮詢的窗口"],
    'jn.b2.p': ["掲載の内容や、<wbr>イベントのお知らせなど、<wbr>運営窓口に<wbr>気軽にご相談いただけます。", "Feel free to talk to us about your listing, event announcements, and more.", "게재 내용이나 이벤트 안내 등, 운영 창구에 편하게 상담하실 수 있습니다.", "關於刊登內容或活動公告等，都可以輕鬆向營運窗口諮詢。"],
    'jn.b3.h': ["毎月、一緒に見直す", "Review together every month", "매달 함께 되돌아봅니다", "每月一起檢視"],
    'jn.b3.p': ["ページがどれくらい<wbr>見られたかを<wbr>もとに、<wbr>写真や紹介文を<wbr>月1回まで<wbr>見直せます。", "Based on how often your page was viewed, you can refresh your photos and text up to once a month.", "페이지가 얼마나 보였는지를 바탕으로, 사진과 소개글을 한 달에 한 번까지 다시 다듬을 수 있습니다.", "根據頁面被瀏覽的次數，每月可調整一次照片與介紹文。"],
    'jn.b4.h': ["地域とつなぐ", "Connecting with the community", "지역과 이어 줍니다", "與在地連結"],
    'jn.b4.p': ["地域のお店や施設、<wbr>高校や大学などの<wbr>学校での<wbr>ポスター掲示、<wbr>Dream Share Atelierさんとの<wbr>連携など、<wbr>お店と地域を<wbr>つなぐ場を<wbr>広げています。", "Through posters at local shops, everyday places, and schools such as high schools and universities, and our partnership with Dream Share Atelier, we keep creating places that connect shops with the community.", "지역 가게와 시설, 고등학교나 대학 등 학교에서의 포스터 게시, Dream Share Atelier와의 연계 등 가게와 지역을 잇는 자리를 넓혀 가고 있습니다.", "透過在在地店家、設施，以及高中、大學等學校張貼海報，與 Dream Share Atelier 合作等，持續擴大連結店家與在地的場域。"],
    'jn.p.h': ["メンバー特典", "Member benefits", "회원 혜택", "會員福利"],
    'jn.p1.h': ["ウェブページへの掲載", "Your page on our website", "웹페이지 게재", "網頁刊登"],
    'jn.p1.p': ["お店のページを、<wbr>日本語・英語・韓国語・<wbr>繁体字中国語の<wbr>4つの言葉で。<wbr>内容は月1回まで<wbr>更新できます。", "A page for your shop in four languages: Japanese, English, Korean and Traditional Chinese. You can update it up to once a month.", "가게 페이지를 일본어·영어·한국어·번체 중국어의 4개 언어로. 내용은 월 1회까지 업데이트할 수 있습니다.", "以日文、英文、韓文、繁體中文四種語言呈現店家頁面。內容每月可更新一次。"],
    'jn.p2.h': ["Instagramでのご紹介", "Introduction on Instagram", "Instagram 소개", "Instagram 介紹"],
    'jn.p2.p': ["ぐるりのInstagram<br>（@gururi_hibarigaoka）で、<wbr>お店をご紹介します。", "We introduce your shop on GURURI's Instagram (@gururi_hibarigaoka).", "구루리 Instagram(@gururi_hibarigaoka)에서 가게를 소개합니다.", "在 GURURI 的 Instagram（@gururi_hibarigaoka）介紹您的店。"],
    'jn.p3.h': ["ポスター・フライヤー", "Posters and flyers", "포스터·전단지", "海報・傳單"],
    'jn.p3.p': ["地域のお店や施設、<wbr>高校や大学などの<wbr>学校に、<wbr>ぐるりのポスター・<wbr>フライヤーを<wbr>掲示します。", "We put up GURURI posters and flyers at local shops, everyday places, and schools such as high schools and universities.", "지역 가게와 시설, 고등학교나 대학 등 학교에 구루리 포스터·전단지를 게시합니다.", "在在地店家、設施，以及高中、大學等學校，張貼 GURURI 的海報與傳單。"],
    'jn.p4.h': ["ぐるりクーポン", "GURURI coupons", "구루리 쿠폰", "GURURI 優惠券"],
    'jn.p4.p': ["出すかどうかも、<wbr>内容も、<wbr>お店が自由に<wbr>決められます。", "Whether to offer one, and what it includes, is entirely up to you.", "쿠폰을 낼지, 어떤 내용으로 할지 가게에서 자유롭게 정할 수 있습니다.", "是否提供、提供什麼內容，都由店家自由決定。"],
    'jn.p5.h': ["お店がすすめるお店", "Shops recommended by shops", "가게가 추천하는 가게", "店家推薦的店家"],
    'jn.p5.p': ["つながりのあるお店を、<wbr>ひとことで<wbr>ご紹介できます。", "You can introduce shops you have ties with, in a few words of your own.", "인연이 있는 가게를 한마디로 소개할 수 있습니다.", "可以用一句話，介紹與您有緣的店家。"],
    'jn.p6.h': ["毎月のお知らせ", "Monthly updates", "매달 소식", "每月通知"],
    'jn.p6.p': ["閲覧数などの数字と、<wbr>ぐるりからの<wbr>お知らせを、<wbr>メールでお届けします。", "We email you figures such as page views, along with news from GURURI.", "조회수 등의 숫자와 구루리 소식을 메일로 보내 드립니다.", "以電子郵件寄送瀏覽次數等數據，以及 GURURI 的消息。"],
    'jn.p7.h': ["Dream Share Atelier", "Dream Share Atelier", "Dream Share Atelier", "Dream Share Atelier"],
    'jn.p7.p': ["アトリエを、<wbr>メンバー料金で<wbr>ご利用いただけます<wbr>（教室のお試し・試食会・<wbr>ワークショップなどに）。", "You can use the atelier at a member rate — for trial classes, tasting events, workshops and more.", "아틀리에를 회원 요금으로 이용하실 수 있습니다(교실 체험·시식회·워크숍 등에).", "可以會員價格使用工作室（適合體驗課程、試吃會、工作坊等）。"],
    'jn.p7.terms': ["利用規約", "Terms of use", "이용 약관", "使用規約"],
    'jn.p7.site': ["Dream Share Atelierさんのページ", "Dream Share Atelier's website", "Dream Share Atelier 페이지", "Dream Share Atelier 的網頁"],
    'jn.f.h': ["掲載までの流れ", "How listing works", "게재까지의 흐름", "刊登流程"],
    'jn.f1': ["フォームに記入<small>（5分ほど）</small>", "Fill in the form <small>(about 5 min)</small>", "양식 작성 <small>(5분 정도)</small>", "填寫表單<small>（約5分鐘）</small>"],
    'jn.f2': ["運営が内容を確認", "We review it", "운영자가 내용 확인", "營運確認內容"],
    'jn.f3': ["ページに掲載", "Your page goes live", "페이지에 게재", "刊登於頁面"],
    'jn.f4': ["内容は月1回まで<wbr>更新できます", "Update up to once a month", "내용은 한 달에 한 번까지 수정 가능", "每月可更新一次內容"],
    'jn.f4.plus': ["内容は月1回まで<wbr>更新できます<small>（ぐるりメンバープラスは<wbr>2週に1回）</small>", "Update up to once a month <small>(every 2 weeks for Member Plus)</small>", "내용은 한 달에 한 번까지 수정 가능 <small>(멤버 플러스는 2주에 1회)</small>", "每月可更新一次內容<small>（會員 Plus 為每2週1次）</small>"],
    'jn.g.h': ["ぐるりに<wbr>掲載しているお店", "The shops we feature", "구루리에 소개하는 가게", "GURURI 介紹的店家"],
    'jn.g.lead': ["ぐるり ひばりヶ丘は、<br class=\"sp-br\"><span class=\"nw\">「こんなところに、こんなすてきなお店が</span><br><span class=\"nw\">あったんだ」という出会いを</span><wbr><span class=\"nw\">大切にしています。</span><br><span class=\"nw\">そのため、</span><wbr><span class=\"nw\">次のようなお店に</span><wbr><span class=\"nw\">掲載をお願いしています。</span>", "GURURI Hibarigaoka treasures the moment of discovering “I never knew such a lovely shop was here.” That is why we ask shops like these to join us.", "구루리 히바리가오카는 \"이런 곳에 이렇게 멋진 가게가 있었구나\" 하는 만남을 소중히 여깁니다. 그래서 다음과 같은 가게에 게재를 부탁드리고 있습니다.", "GURURI Hibarigaoka 珍惜「原來這裡有這麼棒的店」的相遇，因此邀請以下這樣的店家刊登。"],
    'jn.g1.h': ["ひばりヶ丘と<wbr>その周りにあるお店", "Shops in and around Hibarigaoka", "히바리가오카와 그 주변의 가게", "位於雲雀丘及周邊的店家"],
    'jn.g1.p': ["西東京市・東久留米市・<br>新座市など、ひばりヶ丘の近くに、<br>実際に訪れることのできる<br>お店や教室があること。", "A shop or class near Hibarigaoka—in Nishitokyo, Higashikurume, Niiza and nearby—that people can actually visit.", "니시토쿄시·히가시쿠루메시·니자시 등 히바리가오카 근처에 실제로 방문할 수 있는 가게나 교실이 있을 것.", "在西東京市、東久留米市、新座市等雲雀丘附近，有可實際造訪的店舖或教室。"],
    'jn.g2.h': ["地域で営んでいる、<wbr>顔の見えるお店", "Local shops with a familiar face", "지역에서 운영하는, 얼굴이 보이는 가게", "在地經營、看得見店主的店"],
    'jn.g2.p': ["店主やお店の方の顔が見える、<br>地域に根ざしたお店。", "Shops rooted in the neighborhood, where you can see the people behind them.", "가게 주인과 직원의 얼굴이 보이는, 지역에 뿌리내린 가게.", "看得見店主與店員、扎根在地的店家。"],
    'jn.g3.h': ["ふらりと立ち寄れる・<wbr>体験できるお店", "Places to drop by or try something", "가볍게 들를 수 있고 체험할 수 있는 가게", "可以順道走走、體驗的店"],
    'jn.g3.p': ["カフェや食事、パン・お菓子、<br>雑貨、習い事や体験の教室、<br>暮らしのお店などです。", "Cafés and restaurants, bakeries and sweets, goods, lessons and hands-on classes, everyday shops—places that are a pleasure to visit.", "카페와 식사, 빵·과자, 잡화, 배움과 체험 교실, 생활 가게 등 방문해서 즐길 수 있는 곳.", "咖啡廳與餐飲、麵包甜點、雜貨、才藝與體驗教室、生活用品店等，造訪起來令人愉快的地方。"],
    'jn.g.ask': ["当てはまるか分からないときは、<br class=\"sp-br\">お気軽にご相談ください。<br class=\"sp-br\">運営から、一店ずつお話をうかがいます。", "Not sure if this fits you? Please feel free to ask—we talk with each shop individually.", "해당되는지 잘 모르시겠다면 편하게 상담해 주세요. 운영진이 한 곳씩 이야기를 듣겠습니다.", "不確定是否符合時，歡迎隨時洽詢，我們會逐一與店家聊聊。"],
    'jn.gs.h': ["協賛というかたちで<wbr>ご一緒している会社", "Companies who support us as sponsors", "협찬이라는 형태로 함께하는 회사", "以贊助形式一同支持的企業"],
    'jn.gs.p': ["不動産、医療機関（クリニック・<br class=\"sp-br\">歯科など）、学習塾、金融・保険、<br class=\"sp-br\">士業など、<br class=\"pc-br\">お店として訪れる場所とは<br class=\"sp-br\">少し性質が違う会社・団体の<br class=\"sp-br\">皆さまとは、<br class=\"pc-br\">掲載ではなく<br class=\"sp-br\">「協賛」というかたちで、ぐるりを<br class=\"sp-br\">一緒に支えていただいています。", "Companies and organizations that are a little different from shops people visit—such as real estate, clinics and dental offices, tutoring schools, finance and insurance, and professional offices—support GURURI as sponsors rather than being featured.", "부동산, 의료기관(클리닉·치과 등), 학원, 금융·보험, 전문직 사무소 등 가게로서 방문하는 곳과는 조금 성격이 다른 회사·단체 여러분은 게재가 아닌 \"협찬\"이라는 형태로 구루리를 함께 응원해 주고 계십니다.", "不動產、醫療機構（診所、牙醫等）、補習班、金融保險、專業事務所等，與一般可造訪店家性質略有不同的企業與團體，並非以刊登，而是以「贊助」的形式一同支持 GURURI。"],
    'jn.gs.link': ["協賛について<wbr>問い合わせる", "Ask about sponsorship", "협찬 문의하기", "洽詢贊助"],
    'jn.fee.h': ["費用について", "About fees", "비용 안내", "關於費用"],
    'jn.fee.p': ["掲載は、<wbr>現在は無料です。<br>今後、<wbr>有料プランの導入を<wbr>考えておりますが、<wbr>その際は、<wbr>事前に一店ずつ<wbr>ご相談に伺います。", "Listing is currently free.<br>We are considering introducing paid plans in the future. If we do, we will visit each shop to talk it over in advance.", "게재는 현재 무료입니다.<br>앞으로 유료 플랜 도입을 검토하고 있으며, 그때는 사전에 한 곳씩 찾아뵙고 상담드리겠습니다.", "目前刊登為免費。<br>今後我們考慮推出付費方案，屆時將事先逐一拜訪各店家商量。"],
    'jn.fee.p.plus': ["ぐるりメンバーは<wbr>無料です。<br>ぐるりメンバープラスは<wbr>月1,100円（税込）です。<wbr>お支払いは、<wbr>カード（Square）の<wbr>毎月のお支払いか、<wbr>請求書でお願いします。<wbr>メンバープラスは、<wbr>お申し込みの翌月の分から<wbr>始まります。<wbr>最低期間はなく、<wbr>いつでもやめられます。", "GURURI Member is free.<br>GURURI Member Plus is ¥1,100 a month (tax included). You can pay monthly by card (Square) or by invoice. Member Plus starts from the month after you apply. There is no minimum period, and you can stop at any time.", "구루리 멤버는 무료입니다.<br>구루리 멤버 플러스는 월 1,100엔(세금 포함)입니다. 결제는 카드(Square) 월 결제 또는 청구서로 부탁드립니다. 멤버 플러스는 신청한 다음 달 분부터 시작됩니다. 최소 기간은 없으며, 언제든지 그만둘 수 있습니다.", "GURURI 會員免費。<br>GURURI 會員 Plus 每月 1,100 日圓（含稅）。付款方式為信用卡（Square）每月扣款或請款單。會員 Plus 自申請月份的下個月開始。沒有最低期限，隨時都可以停止。"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.ord.h': ["並び順と、<wbr>内容の見直しのお願い", "About the order of shops: a request to keep your listing fresh", "가게 순서와 내용 수정 부탁", "關於排列順序與內容更新的請求"],
    'jn.ord.p': ["お店の並び順は、<wbr>毎月1日に<wbr>入れ替わります。<br>新しい情報を<wbr>先にお届けするため、<wbr>内容の更新から<wbr>2か月ほどたつと、<wbr>上のほうに出る回数が<wbr>少しずつ減ります。<br>季節のメニューや<wbr>新しい写真など、<wbr>写真や紹介文の<wbr>見直しを、<wbr>どうぞよろしく<wbr>お願いいたします。<wbr>毎月のお知らせメールでも、<wbr>あらためて<wbr>お願いを<wbr>お送りしています。", "The order of shops changes on the 1st of each month.<br>To show visitors the newest information first, shops that have not updated their listing for about two months appear near the top a little less often.<br>We kindly ask you to refresh your photos and introduction from time to time, such as seasonal menus or new photos. We also include this request in our monthly email to you.", "가게의 순서는 매월 1일에 바뀝니다.<br>새로운 정보를 먼저 전하기 위해, 내용을 업데이트한 지 2개월쯤 지나면 위쪽에 나오는 횟수가 조금씩 줄어듭니다.<br>계절 메뉴나 새로운 사진 등, 사진과 소개 글의 수정을 부디 잘 부탁드립니다. 매월 보내 드리는 안내 메일에서도 다시 부탁드리고 있습니다.", "店家的排列順序，每月1日更換。<br>為了優先呈現最新資訊，內容更新後約兩個月，出現在前面的次數會逐漸減少。<br>季節菜單或新照片等，懇請您適時更新照片與介紹文。每月的通知信中，我們也會再次提出這項請求。"],
    'jn.close': ["<span class=\"nw\">ぐるりは、気軽に参加できる、</span><span class=\"nw\">まちのメディアです。</span><br><span class=\"nw\">無料のままでも、</span><span class=\"nw\">ご紹介はこれまでどおり続きます。</span><br><span class=\"nw\">これからも一緒に、</span><span class=\"nw\">ひばりヶ丘をぐるりと</span><span class=\"nw\">楽しくしていきましょう。</span>", "GURURI is a neighborhood media outlet that any shop can easily join. Even if you stay free, we will keep introducing your shop just as we do now. Let's keep making Hibarigaoka more fun, all around town, together.", "구루리는 부담 없이 참여할 수 있는 동네 미디어입니다. 무료로 계속 이용하셔도 소개는 지금처럼 이어집니다. 앞으로도 함께 히바리가오카를 구석구석 즐겁게 만들어 가요.", "GURURI 是可以輕鬆參與的社區媒體。即使維持免費，介紹也會一如往常地持續下去。今後也讓我們一起，讓雲雀丘處處充滿樂趣吧。"],   // 2026-12-26・G：A4の資料（12-26版）の締めと同じ言葉。1月1日から（掲載をお申し込みのボタンのすぐ上）
    'jn.cta.h': ["<span class=\"nw\">ぐるり ひばりヶ丘で、</span><wbr>地域の方との<wbr>新しい出会いを<wbr>広げてみませんか。", "Why not open new connections with your neighbors through GURURI Hibarigaoka?", "구루리 히바리가오카에서 지역 분들과의 새로운 만남을 넓혀 보지 않으시겠어요?", "要不要透過 GURURI Hibarigaoka，拓展與在地居民的新相遇？"],
    'jn.cta.btn': ["掲載を申し込む（無料）", "Apply to be listed (free)", "게재 신청하기 (무료)", "申請刊登（免費）"],
    'jn.cta.btn.plus': ["掲載を申し込む", "Apply to be listed", "게재 신청하기", "申請刊登"],
    'jn.cta.note': ["申し込みフォームでは<wbr>写真もお送りいただくため、<wbr>Googleアカウントでの<wbr>ログインを<wbr>お願いしています。", "The form asks for photos, so you’ll be asked to sign in with a Google account.", "신청 양식에서 사진도 보내 주셔야 해서 Google 계정 로그인이 필요합니다.", "申請表單需要上傳照片，因此需要登入 Google 帳戶。"],
    'jn.cta.note.plus': ["フォームで、<wbr>ぐるりメンバー（無料）か<wbr>ぐるりメンバープラスかを<wbr>お選びいただけます。<wbr>写真もお送りいただくため、<wbr>Googleアカウントでの<wbr>ログインを<wbr>お願いしています。", "In the form, you can choose GURURI Member (free) or GURURI Member Plus. The form also asks for photos, so please sign in with a Google account.", "신청서에서 구루리 멤버(무료)와 구루리 멤버 플러스 중에서 선택하실 수 있습니다. 사진도 보내 주셔야 하므로 Google 계정 로그인을 부탁드립니다.", "在表單中，可以選擇 GURURI 會員（免費）或 GURURI 會員 Plus。由於也需要傳送照片，請使用 Google 帳戶登入。"],
    'sp.label': ["PR・協賛", "PR · Sponsor", "PR · 협찬", "PR・贊助"],
    'sp.a.h': ["ぐるりを応援して<wbr>くれている会社", "Companies supporting GURURI", "구루리를 응원해 주시는 회사", "支持 GURURI 的企業"],
    'sp.a.p': ["地域のお店と暮らしを、<wbr>一緒に応援して<wbr>くださっています。", "They support local shops and everyday life in the area, together with us.", "지역 가게와 생활을 함께 응원해 주고 있습니다.", "與我們一起支持在地的店家與生活。"],
    'sp.b.kick': ["ぐるりを応援しています", "Supporting GURURI", "구루리를 응원합니다", "支持 GURURI"],
    'sp.link': ["ウェブサイトを見る", "Visit website", "웹사이트 보기", "查看網站"],
    'more.btn': ["もっと見る（あと{n}軒）", "Show more ({n} left)", "더 보기 (남은 가게 {n}곳)", "顯示更多（還有{n}家）"],
    'title.concept': ['ぐるりについて｜ひばりヶ丘・西東京市・新座市のお店をつなぐ地域メディア｜ぐるり ひばりヶ丘', 'About | A local guide to shops in Hibarigaoka, Nishitokyo and Niiza | GURURI Hibarigaoka', '구루리에 대해 | 히바리가오카·니시도쿄시·니자시의 가게를 잇는 지역 미디어', '關於 GURURI｜連結雲雀丘・西東京市・新座市店家的地方媒體'],
    'brand': ['ぐるり ひばりヶ丘', 'GURURI Hibarigaoka', 'GURURI Hibarigaoka', 'GURURI Hibarigaoka'],
    // ロゴの右に並べる地域名（ロゴの高さの約40%・文字の底をロゴにそろえる。2026-11-15・G決定）
    'brand.area': ['ひばりヶ丘', 'Hibarigaoka', 'Hibarigaoka', 'Hibarigaoka'],
    'lang.label': ['言語', 'Language', '언어', '語言'],
    'nav.menu': ['ぐるりのメニュー', 'GURURI menu', '구루리 메뉴', 'GURURI 選單'],
    'nav.marche': ["ぐるりマルシェ", "GURURI Marché", "구루리 마르셰", "GURURI 市集"],   // 2026-12-13 夜・G：いったん「マルシェ」にしたが、「ぐるりマルシェ」に戻す（かわいい・響き・名前として覚えてもらえる）
    'nav.kyujin': ["ぐるり求人", "GURURI Jobs", "구루리 구인", "GURURI 徵才"],
    'kj.fromCard': ["このお店の求人", "Jobs at this shop", "이 가게의 구인", "這家店的徵才"],
    'kj.lead': ["ひばりヶ丘のお店が、<wbr>いま募集している仕事です。", "Jobs that shops in Hibarigaoka are hiring for now.", "히바리가오카의 가게가 지금 모집하고 있는 일입니다.", "雲雀丘的店家目前正在招募的工作。"],
    'kj.note': ["求人の内容は、お店の方が書いたものです。<wbr>応募やお問い合わせは、<wbr>各お店へ直接どうぞ。", "Each listing is written by the shop. Please apply or ask questions directly to each shop.", "구인 내용은 가게가 직접 쓴 것입니다. 지원이나 문의는 각 가게로 직접 해 주세요.", "徵才內容由店家撰寫。應徵或詢問請直接聯絡各店家。"],   // 2026-12-23 22:45・G：「応募の窓口ではなく…お預かりしません」は、かしこまった感じがするので外した（プライバシーポリシー・規約には書いてある）
    'kj.ask': ["掲載内容についてのお問い合わせ", "Questions about a listing", "게재 내용에 관한 문의", "關於刊登內容的詢問"],
    'kj.askP': ["載っている内容に誤りや気になる点があれば、<wbr>ぐるりにお知らせください。<wbr>お店に確かめて、<wbr>直していただきます。", "If you notice an error or concern in a listing, please let GURURI know. We will check with the shop and ask them to correct it.", "게재된 내용에 잘못된 점이나 마음에 걸리는 점이 있으면 구루리에 알려 주세요. 가게에 확인하여 고치도록 하겠습니다.", "若發現刊登內容有誤或有疑慮，請告訴 GURURI。我們會向店家確認並請其修正。"],
    'kj.none': ["いまは、掲載中の求人はありません。", "There are no job listings right now.", "지금은 게재 중인 구인이 없습니다.", "目前沒有刊登中的徵才。"],
    'kj.jaOnly': ["", "Job details are shown in Japanese.", "구인 내용은 일본어로 표시됩니다.", "徵才內容以日文顯示。"],
    'kj.l.desc': ["仕事の内容", "Job description", "업무 내용", "工作內容"],
    'kj.l.type': ["雇用の形", "Employment type", "고용 형태", "雇用形式"],
    'kj.l.place': ["働く場所", "Workplace", "근무지", "工作地點"],
    'kj.l.hours': ["曜日と時間", "Days and hours", "요일과 시간", "日期與時間"],
    'kj.l.wage': ["賃金", "Pay", "임금", "薪資"],
    'kj.l.benefits': ["待遇", "Benefits", "대우", "待遇"],
    'kj.l.how': ["応募の方法", "How to apply", "지원 방법", "應徵方式"],
    'kj.l.apply': ["応募先", "Apply to", "지원처", "應徵窗口"],
    'kj.l.updated': ["この情報の更新日", "Last confirmed", "정보 확인일", "資訊更新日"],
    'kj.l.until': ["掲載の期限", "Listed until", "게재 기한", "刊登期限"],
    'kj.monthly': ["（ひと月ごとに更新）", "(renewed monthly)", "(한 달마다 갱신)", "（每月更新）"],
    'kj.web': ["応募のページ", "Application page", "지원 페이지", "應徵頁面"],
    'kj.tel': ["電話", "Phone", "전화", "電話"],
    'kj.mail': ["メール", "Email", "메일", "電子郵件"],
    'kj.ext': ["（お店のページへ移ります）", "(opens the shop's page)", "(가게 페이지로 이동합니다)", "（前往店家頁面）"],
    'kj.toCard': ["お店のカードを見る ›", "See the shop card ›", "가게 카드 보기 ›", "查看店家卡片 ›"],
    'kj.count': ["{n}件の求人", "{n} job listings", "구인 {n}건", "{n} 則徵才"],
    'title.marche': ["ぐるりマルシェ｜おうちで買える、予約できる。ひばりヶ丘のお店｜ぐるり ひばりヶ丘", "GURURI Marché | Shop online or book from home — local shops in Hibarigaoka", "구루리 마르셰 | 집에서 사고 예약할 수 있는 히바리가오카의 가게", "GURURI 市集｜在家就能購買・預約的雲雀丘店家"],
    'desc.marche': ["ひばりヶ丘・西東京市・新座市のお店の、ネットショップや予約のページへの入口です。お取り寄せや手土産えらび、教室・お席のご予約を、おうちから。", "A doorway to the online shops and booking pages of local shops in Hibarigaoka, Nishitokyo and Niiza. Order goods or gifts to bring, or book a class or a table, from home.", "히바리가오카·니시도쿄시·니자시 가게의 온라인 쇼핑몰과 예약 페이지로 가는 입구입니다. 주문이나 선물 고르기, 교실·자리 예약을 집에서.", "通往雲雀丘・西東京市・新座市店家網路商店與預約頁面的入口。在家就能訂購，或預約課程與座位。"],
    'mk.kicker': ["ぐるり ひばりヶ丘", "GURURI Hibarigaoka", "구루리 히바리가오카", "GURURI 雲雀丘"],
    'mk.title': ["ぐるりマルシェ", "GURURI Marché", "구루리 마르셰", "GURURI 市集"],
    'mk.sub': ["<span class=\"nw\">おうちで買える、予約できる。</span><wbr><span class=\"nw\">ひばりヶ丘のお店</span>", "Shop or book from home — local shops of Hibarigaoka", "집에서 사고, 예약할 수 있는 히바리가오카의 가게", "在家就能購買、預約的雲雀丘店家"],
    'mk.lead': ["ひばりヶ丘のお店の、<wbr>ネットショップや<wbr>予約のページへの入口です。<wbr>お買い物・ご予約・お支払いは、<wbr>それぞれのお店のページで<wbr>行います。", "This is a doorway to the online shops and booking pages of shops in Hibarigaoka. Purchases, bookings and payments are made on each shop's own page.", "히바리가오카 가게의 온라인 쇼핑몰과 예약 페이지로 가는 입구입니다. 구매·예약·결제는 각 가게의 페이지에서 진행됩니다.", "這裡是通往雲雀丘店家網路商店與預約頁面的入口。購買、預約與付款，都在各店家的頁面上進行。"],
    'mk.voice': ["ご案内は、お店の方の言葉でご紹介しています。", "Each shop's description is written in the shop's own words.", "안내는 가게 분의 말로 소개하고 있습니다.", "介紹內容皆以店家自己的話撰寫。"],
    'mk.shops': ["お店", "Shops", "가게", "店家"],
    'mk.filter': ["しぼりこみ", "Filter", "필터", "篩選"],
    'mk.f.all': ["すべて", "All", "전체", "全部"],
    'mk.f.buy': ["買える", "Shop online", "구매 가능", "可購買"],
    'mk.f.reserve': ["予約できる", "Book", "예약 가능", "可預約"],
    'mk.toShop': ["ネットショップへ", "Online shop", "온라인 쇼핑몰", "前往網路商店"],
    'mk.toReserve': ["予約する", "Book", "예약하기", "前往預約"],
    'mk.toPage': ["お店のページへ", "Go to the shop's page", "가게 페이지로", "前往店家頁面"],
    'mk.toCard': ["ぐるりのお店のカードを見る ›", "See the shop on GURURI ›", "구루리의 가게 카드 보기 ›", "查看 GURURI 的店家卡片 ›"],
    'mk.empty': ["ひばりヶ丘のお店が、<wbr>これから少しずつ並びます。", "Shops of Hibarigaoka will appear here little by little.", "히바리가오카의 가게가 앞으로 조금씩 늘어납니다.", "雲雀丘的店家，之後會一點一點地加入。"],
    'mk.back': ["お店をさがす", "Find shops", "가게 찾기", "尋找店家"],
    'mk.note': ["並び順は、<wbr>開くたびに入れ替わります。<wbr>商品やご予約について、<wbr>くわしくはそれぞれのお店に<wbr>お問い合わせください。", "The order changes each time you open this page. For details on items or bookings, please contact each shop.", "순서는 열 때마다 바뀝니다. 상품이나 예약에 대한 자세한 내용은 각 가게에 문의해 주세요.", "每次開啟時，排列順序都會更換。商品或預約的詳細內容，請洽詢各店家。"],
    'jn.pl.h': ["ぐるりメンバーと、<wbr>ぐるりメンバープラス", "GURURI Member and GURURI Member Plus", "구루리 멤버와 구루리 멤버 플러스", "GURURI 會員與 GURURI 會員 Plus"],
    'jn.pl.lead': ["ぐるりに載っているお店を、<wbr><span class=\"nw\">「ぐるりメンバー」（無料）と</span><wbr>呼んでいます。<wbr>ぐるりを一緒に<wbr>育ててくださるお店には、<wbr><span class=\"nw\">「ぐるりメンバープラス」が</span><wbr>あります。<wbr>ゲームや<wbr>ぐるりマルシェなど、<wbr>お店が登場する場所も<wbr>増えます。", "We call the shops listed on GURURI “GURURI Members” (free). For shops that would like to help GURURI grow, there is “GURURI Member Plus” — with more places where your shop appears, such as the games and GURURI Marché.", "구루리에 실린 가게를 ‘구루리 멤버’(무료)라고 부릅니다. 구루리를 함께 키워 주시는 가게에는 ‘구루리 멤버 플러스’가 있습니다. 게임과 구루리 마르셰 등, 가게가 등장하는 곳도 늘어납니다.", "我們把刊登在 GURURI 的店家稱為「GURURI 會員」（免費）。願意和我們一起培育 GURURI 的店家，可以加入「GURURI 會員 Plus」，遊戲和 GURURI 市集等店家登場的地方也會增加。"],   // 2026-12-28・G：A4 案Aにそろえた
    'jn.pl.use': ["いただいた会費は、<wbr>ポスター・フライヤー・SNS・<wbr>インフルエンサーや<wbr>マーケターとのコラボなど、<wbr>まちの方にお店を届ける販促と、<wbr>サイトの手入れに使います。", "Membership fees go toward promotion that brings your shop to people in town — posters, flyers, social media, and collaborations with influencers and marketers — and toward looking after the website.", "받은 회비는 포스터·전단·SNS·인플루언서와 마케터와의 협업 등 동네 분들께 가게를 알리는 홍보와 사이트 관리에 사용합니다.", "收到的會費，將用於海報、傳單、社群媒體，以及與網紅和行銷人員的合作等，把店家介紹給街坊的宣傳，以及網站的維護。"],
    'jn.pl.plusSub': ["<span class=\"nw\">ぐるりを</span><span class=\"nw\">一緒に育てる</span>", "Grow GURURI together", "구루리를 함께 키우기", "一起培育 GURURI"],
    'jn.pl.item': ["内容", "What's included", "내용", "內容"],
    'jn.pl.free': ["<span class=\"nw\">ぐるり</span><wbr><span class=\"nw\">メンバー</span>", "GURURI Member", "구루리 멤버", "GURURI 會員"],
    'jn.pl.freeP': ["無料", "Free", "무료", "免費"],
    'jn.pl.plus': ["<span class=\"nw\">ぐるり</span><wbr><span class=\"nw\">メンバー</span><wbr><span class=\"nw\">プラス</span>", "GURURI Member Plus", "구루리 멤버 플러스", "GURURI 會員 Plus"],
    'jn.pl.plusP': ["月1,100円<small>（税込）</small>", "¥1,100 / month <small>(tax incl.)</small>", "월 1,100엔 <small>(세금 포함)</small>", "每月 1,100 日圓<small>（含稅）</small>"],
    'jn.pl.yes': ["あり", "Included", "있음", "有"],
    'jn.pl.no': ["なし", "Not included", "없음", "無"],
    'jn.pl.soon': ["1月中に", "From January", "1월 중", "1月內"],
    'jn.pl.r1': ["ウェブページへの掲載<small>（4つの言葉）</small>", "Your page on the website <small>(4 languages)</small>", "웹페이지 게재 <small>(4개 언어)</small>", "刊登於網站<small>（4種語言）</small>"],
    'jn.pl.r2': ["Instagramでの<wbr>順番にご紹介<small>（サイトの「写真でさがす」にも並びます）</small>", "Introduction on Instagram, in turn <small>(also shown in “Find by photo” on this site)</small>", "Instagram에서 차례로 소개 <small>(사이트의 ‘사진으로 찾기’에도 실립니다)</small>", "在 Instagram 依序介紹<small>（也會出現在本站的「用照片找」）</small>"],   // 2026-12-23・G：弁護士相談のあと（1月1日から）
    'jn.pl.r3': ["ポスター・<wbr>ぐるりクーポン", "Posters and GURURI coupons", "포스터·구루리 쿠폰", "海報・GURURI 優惠券"],
    'jn.pl.r4': ["お店がすすめるお店<small>（3軒まで）</small>", "Shops recommended by shops <small>(up to 3)</small>", "가게가 추천하는 가게 <small>(3곳까지)</small>", "店家推薦的店家<small>（最多3家）</small>"],
    'jn.pl.r5': ["仲間のご紹介", "Introducing fellow shops", "동료 가게 소개", "介紹夥伴店家"],   // 2026-12-23・G：弁護士相談のあと（1月1日から）
    'jn.pl.r5a': ["ご紹介歓迎", "Introductions welcome", "소개 환영", "歡迎介紹"],
    'jn.pl.r5b': ["1か月分が無料<small>（1店につき。<wbr>2か月の継続を確かめた翌月の分）</small>", "One month free <small>(per shop; the month after we confirm two months of Member Plus)</small>", "1개월분 무료 <small>(가게 1곳당. 2개월 계속을 확인한 다음 달 분)</small>", "免費一個月<small>（每介紹一家。確認持續兩個月後的下個月）</small>"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.pl.r6': ["おみくじ", "Omikuji", "오미쿠지", "御神籤"],
    'jn.pl.r6a': ["店名・ジャンル・まち", "Name, category, area", "가게 이름·장르·동네", "店名・類別・地區"],
    'jn.pl.r6b': ["＋お店の紹介文", "+ shop description", "+ 가게 소개 글", "＋店家介紹"],
    'jn.pl.r7': ["掲載内容の更新", "Updating your page", "게재 내용 수정", "更新刊登內容"],
    'jn.pl.r7a': ["月1回", "Once a month", "월 1회", "每月1次"],
    'jn.pl.r7b': ["2週に1回<small>（公開は毎月1日・15日）</small>", "Every 2 weeks <small>(published on the 1st and 15th)</small>", "2주에 1회 <small>(매월 1일·15일 공개)</small>", "每2週1次<small>（每月1日・15日公開）</small>"],
    'jn.pl.r8': ["毎月のお知らせ", "Monthly report", "매월 안내", "每月通知"],
    'jn.pl.r8a': ["閲覧数", "Page views", "조회수", "瀏覽次數"],
    'jn.pl.r8b': ["閲覧数", "Page views", "조회수", "瀏覽次數"],
    'jn.pl.r9': ["ゲームに、<wbr>お店の写真と店名が出ます<small>（いまは7つのゲーム。<wbr>これから順に増やします）</small>", "Your shop's photo and name in the games <small>(seven games now; more to come, one by one)</small>", "게임에 가게 사진과 이름이 나옵니다 <small>(지금은 게임 일곱 가지. 앞으로 차례로 늘려 갑니다)</small>", "遊戲中會出現店家的照片與店名<small>（目前有7個遊戲，之後會陸續增加）</small>"],
    'jn.pl.r10': ["Dream Share Atelierの<wbr>会員料金", "Member rate at Dream Share Atelier", "Dream Share Atelier 회원 요금", "Dream Share Atelier 會員價"],
    'jn.pl.r11': ["ぐるりマルシェへの掲載<small>（ネットショップや予約のしくみがあるお店）</small>", "Listing on GURURI Marché <small>(shops with an online shop or booking page)</small>", "구루리 마르셰 게재 <small>(온라인 쇼핑몰이나 예약 시스템이 있는 가게)</small>", "刊登於 GURURI 市集<small>（有網路商店或預約系統的店家）</small>"],
    'jn.pl.r12': ["1回メニュー", "One-time services", "1회 메뉴", "單次服務"],
    'jn.pl.r12a': ["ふつうの料金", "Regular price", "일반 요금", "一般價格"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.pl.r12b': ["10%オフ", "10% off", "10% 할인", "9折"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.pl.r13': ["ぐるり求人<small>（お店が書いた求人を、<wbr>ぐるり求人のページに載せます。<wbr>応募はお店へ直接）</small>", "GURURI Jobs <small>(we post the job openings your shop writes on the GURURI Jobs page; applicants contact your shop directly)</small>", "구루리 구인 <small>(가게가 쓴 구인 정보를 구루리 구인 페이지에 싣습니다. 지원은 가게로 직접)</small>", "GURURI 徵才<small>（把店家撰寫的徵才資訊刊登在 GURURI 徵才頁面。應徵請直接聯絡店家）</small>"],
    'jn.pl.r13b': ["オプション<wbr>月1,100円<small>（税込）</small>", "Option: ¥1,100/month <small>(tax incl.)</small>", "옵션 월 1,100엔 <small>(세금 포함)</small>", "加購選項 每月 1,100 日圓<small>（含稅）</small>"],
    'jn.pl.note': ["「1月中に」とあるものは、<wbr>1月中に順に始まります。", "Items marked “From January” will start one by one during January.", "‘1월 중’이라고 표시된 항목은 1월 중에 차례로 시작됩니다.", "標示「1月內」的項目，將在1月內依序開始。"],
    'jn.fair.h': ["お金で変わらないこと", "What money does not change", "돈으로 바뀌지 않는 것", "不會因付費而改變的事"],
    'jn.fair.p': ["お支払いのあるなしで、<wbr>お店の並び順・<wbr>おみくじの出やすさ・<wbr>ご紹介の中身・<wbr>ご紹介の順番は<wbr>変わりません。", "Whether or not a shop pays does not change the order of shops, how often a shop comes up in the omikuji, what we write about a shop, or the order in which shops are introduced.", "결제 여부에 따라 가게의 순서, 오미쿠지에 나오는 빈도, 소개 내용, 소개 순서는 바뀌지 않습니다.", "無論是否付費，店家的排列順序、在御神籤中出現的機率、介紹的內容與介紹的順序，都不會改變。"],
    'jn.once.h': ["1回メニュー", "One-time services", "1회 메뉴", "單次服務"],
    'jn.once.lead': ["ふつう／<wbr>メンバープラスは10%オフ", "Regular price / 10% off for Member Plus", "일반 / 멤버 플러스는 10% 할인", "一般價格／會員 Plus 享9折"],
    'jn.once.collabV': ["無料・お店が選べます<small>（1回メニューのフィード投稿のとき）</small>", "Free, your choice <small>(with a one-time feed post)</small>", "무료·가게가 선택 <small>(1회 메뉴의 피드 게시물일 때)</small>", "免費・由店家選擇<small>（單次服務的動態貼文時）</small>"],
    'jn.once.collabH': ["共同投稿", "Collab post", "공동 게시물", "共同貼文"],
    'jn.once.infl': ["インフルエンサー・<wbr>マーケターとのコラボ", "Collaboration with influencers and marketers", "인플루언서·마케터와의 협업", "與網紅・行銷人的合作"],
    'jn.once.plan': ["予定<small>（メンバープラスは10%オフ）</small>", "Planned <small>(10% off for Member Plus)</small>", "예정 <small>(멤버 플러스는 10% 할인)</small>", "預定<small>（會員 Plus 9折）</small>"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.once.feed': ["フィード投稿<small>（写真・紹介文・<wbr>おすすめのメニューなどを<wbr>フォームで送っていただき、<wbr>それをもとにぐるりが<wbr>投稿をつくります。<wbr>投稿はサイトの「写真でさがす」にも並びます）<br>フィード投稿では、<wbr>ぐるりのロゴが外れます<wbr>（PRの表示は入ります）。</small>", "Feed post <small>(you send photos, a short introduction and your recommended menu items through a form, and GURURI creates the post from them; the post also appears in “Find by photo” on this site)<br>Feed posts do not carry the GURURI logo (they do carry a PR label).</small>", "피드 게시물 <small>(사진·소개글·추천 메뉴 등을 양식으로 보내 주시면, 그것을 바탕으로 구루리가 게시물을 만듭니다. 게시물은 사이트의 ‘사진으로 찾기’에도 실립니다)<br>피드 게시물에는 구루리 로고가 들어가지 않습니다(PR 표시는 들어갑니다).</small>", "動態貼文<small>（請透過表單提供照片、介紹文與推薦餐點等資料，GURURI 會依此製作貼文。貼文也會出現在本站的「用照片找」）<br>動態貼文不會放上 GURURI 的標誌（會標示 PR）。</small>"],   // 2026-12-26・G：A4の資料（12-26版）と言い方をそろえた（「文はぐるりがおつくりします」はやめた）。2026-12-29・G：ロゴが外れる・PRは入る を1行足した
    'jn.once.collab': ["共同投稿にする", "Make it a collab post", "공동 게시물로 하기", "改為共同貼文"],
    'jn.once.note': ["金額はすべて税込です。<wbr>ご依頼のリールは、<wbr>いま準備しています。", "All prices include tax. Custom Reels are being prepared.", "금액은 모두 세금 포함입니다. 의뢰 릴스는 지금 준비 중입니다.", "金額皆為含稅。委託製作的 Reels 正在準備中。"],
    'jn.yen': ["円", "yen", "엔", "日圓"],
    'jn.ref.h': ["仲間のご紹介", "Introducing fellow shops", "동료 가게 소개", "介紹夥伴店家"],
    'jn.ref.p': ["お知り合いのお店を、<wbr>ぐるりにご紹介いただけます。<wbr>ご紹介したお店が<wbr>メンバープラスに入ると、<wbr>メンバープラスのお店は<wbr>1店につき1か月分が無料になります。<wbr><span class=\"nw\">（2か月の継続を確かめた</span><span class=\"nw\">翌月の分です）</span><wbr>ご紹介されたお店は、<wbr>掲載のフォームで<wbr><span class=\"nw\">「ぐるりメンバーからのご紹介」</span>を選び、<wbr>ご紹介くださったお店の名前を<wbr>お書きください。", "You can introduce shops you know to GURURI. When a shop you introduced joins Member Plus, Member Plus shops get one month free for each shop (the month after we confirm two months of Member Plus). On the listing form, the shop you introduced chooses “Introduced by a GURURI Member” and writes your shop's name.", "아는 가게를 구루리에 소개해 주실 수 있습니다. 소개한 가게가 멤버 플러스에 가입하면, 멤버 플러스 가게는 가게 1곳당 1개월분이 무료가 됩니다(2개월 계속을 확인한 다음 달 분). 소개받은 가게는 게재 신청 양식에서 ‘구루리 멤버의 소개’를 고르고, 소개해 준 가게 이름을 적어 주세요.", "您可以把認識的店家介紹給 GURURI。您介紹的店家加入會員 Plus 後，會員 Plus 店家每介紹一家可免費一個月（確認持續兩個月後的下個月）。被介紹的店家，請在刊登申請表單選擇「GURURI 會員的介紹」，並填寫介紹店家的名稱。"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.ref.free': ["ぐるりメンバーのお店からのご紹介も、<wbr>とてもうれしいです。", "Introductions from GURURI Member shops are very welcome, too.", "구루리 멤버 가게의 소개도 정말 반갑습니다.", "也非常歡迎 GURURI 會員店家的介紹。"],
    'jn.mk.h': ["ぐるりマルシェ<small>（メンバープラス）</small>", "GURURI Marché <small>(Member Plus)</small>", "구루리 마르셰 <small>(멤버 플러스)</small>", "GURURI 市集<small>（會員 Plus）</small>"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.mk.p': ["お取り寄せや予約ができるお店が、<wbr>広場の屋台のように並ぶページです。<wbr>見る方はボタンから、<wbr>お店のネットショップや<wbr>予約ページへそのまま。<wbr>お菓子・パン・コーヒー豆など、<wbr>おうちで楽しめる品を届けられます。<wbr>代金はお預かりせず、<wbr>手数料もありません。", "A page where shops that offer online ordering or reservations line up like stalls in a square. Visitors go straight from the buttons to your online shop or reservation page — sweets, bread, coffee beans and more to enjoy at home. We do not hold any payment, and there is no fee.", "온라인 주문이나 예약이 가능한 가게가 광장의 노점처럼 늘어선 페이지입니다. 보시는 분은 버튼에서 가게의 온라인 쇼핑몰이나 예약 페이지로 바로 이동합니다. 과자·빵·원두 등 집에서 즐길 수 있는 상품을 전할 수 있습니다. 대금은 맡지 않으며, 수수료도 없습니다.", "可網購或預約的店家，像廣場上的攤位一樣排列的頁面。讀者可從按鈕直接前往店家的網路商店或預約頁面。點心、麵包、咖啡豆等，可在家享用的商品都能送達。我們不代收款項，也不收手續費。"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.kj.h': ["ぐるり求人<small class=\"h-sub\"><span class=\"nw\">（メンバープラス＋オプション</span> <span class=\"nw\">月1,100円）</span></small>", "GURURI Jobs <small class=\"h-sub\"><span class=\"nw\">(Member Plus + option,</span> <span class=\"nw\">¥1,100/month)</span></small>", "구루리 구인 <small class=\"h-sub\"><span class=\"nw\">(멤버 플러스 + 옵션</span> <span class=\"nw\">월 1,100엔)</span></small>", "GURURI 徵才<small class=\"h-sub\"><span class=\"nw\">（會員 Plus＋加購選項</span> <span class=\"nw\">每月 1,100 日圓）</span></small>"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.kj.p': ["お店が書いた求人を、<wbr>ぐるり求人のページに<wbr><span class=\"nw\">載せます（3件まで）。</span><wbr>お店のカードにも<wbr>「このお店の求人」が出るので、<wbr>お店を知った地域の方の<wbr>目にとまります。<wbr>応募はお店へ直接。<wbr>ぐるりは応募の窓口ではなく、<wbr>応募される方の情報も<wbr>お預かりしません。<wbr>メンバープラス（月1,100円）に、<wbr>月1,100円（税込）で<wbr>付けられるオプションです。<wbr>掲載はひと月ごとに続き、<wbr>毎月の更新のフォームで<wbr>内容を確かめていただきます。", "We post the job openings your shop writes on the GURURI Jobs page (up to 3). “Jobs at this shop” also appears on your shop card, so local people who know your shop will see it. Applicants contact your shop directly. GURURI is not an application desk and does not receive applicants' information. It is an option you can add to Member Plus (¥1,100/month) for ¥1,100/month (tax incl.). Listings continue month by month, and you confirm the content each month on the update form.", "가게가 쓴 구인 정보를 구루리 구인 페이지에 싣습니다(3건까지). 가게 카드에도 ‘이 가게의 구인’이 표시되어, 가게를 아는 지역 분들의 눈에 띕니다. 지원은 가게로 직접. 구루리는 지원 창구가 아니며, 지원자의 정보도 받지 않습니다. 멤버 플러스(월 1,100엔)에 월 1,100엔(세금 포함)으로 추가할 수 있는 옵션입니다. 게재는 한 달씩 이어지며, 매달 업데이트 양식으로 내용을 확인해 주세요.", "把店家撰寫的徵才資訊刊登在 GURURI 徵才頁面（最多3則）。店家卡片上也會出現「這家店的徵才」，讓認識店家的在地居民看到。應徵請直接聯絡店家。GURURI 不是應徵窗口，也不保管應徵者的資料。這是可加在會員 Plus（每月 1,100 日圓）上的選項，每月 1,100 日圓（含稅）。刊登按月延續，請每月以更新表單確認內容。"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.kiyaku': ["ぐるりメンバープラス規約", "GURURI Member Plus terms (Japanese)", "구루리 멤버 플러스 약관(일본어)", "GURURI 會員 Plus 條款（日文）"],
    'jn.pay.h': ["お申し込みとお支払い", "How to apply and pay", "신청과 결제", "申請與付款"],
    'jn.pay.s1': ["フォームで<wbr>「ぐるりメンバープラス」を選びます。<wbr>はじめての方は掲載のお申し込みのフォーム、<wbr>掲載中のお店は毎月の更新のフォームです。", "Choose “GURURI Member Plus” on the form: the listing application form if you are new, or the monthly update form if your shop is already listed.", "양식에서 ‘구루리 멤버 플러스’를 선택합니다. 처음이신 분은 게재 신청 양식, 게재 중인 가게는 매월 수정 양식입니다.", "在表單中選擇「GURURI 會員 Plus」。第一次申請請用刊登申請表單，已刊登的店家請用每月的更新表單。"],
    'jn.pay.s2': ["送信のあとにお送りする<wbr>メールのリンクから、<wbr>毎月のお支払い（カード・Square）の<wbr>手続きをします。<wbr>フォームと同じメールアドレスで<wbr>お願いします。", "After sending, use the link in the email we send you to set up the monthly card payment (Square). Please use the same email address as on the form.", "보낸 뒤 보내 드리는 메일의 링크에서 매월 결제(카드·Square)를 신청합니다. 양식과 같은 이메일 주소로 부탁드립니다.", "送出後，請從我們寄給您的電子郵件中的連結辦理每月付款（信用卡・Square）。請使用與表單相同的電子郵件地址。"],
    'jn.pay.s3': ["お支払いを確かめると、<wbr>メンバープラスになります。<wbr>メンバープラスは、<wbr>お申し込みの翌月の分から<wbr>始まります。<wbr>カードは、お申し込みの日に<wbr>最初の1か月分、<wbr>以後毎月同じ日に<wbr>翌月の分をお支払いいただきます。", "Once we confirm the payment, your shop becomes Member Plus. Member Plus starts from the month after you apply. By card, you pay the first month on the day you apply, and then the next month's fee on the same day each month.", "결제가 확인되면 멤버 플러스가 됩니다. 멤버 플러스는 신청한 다음 달 분부터 시작됩니다. 카드는 신청한 날에 첫 1개월분을, 이후 매달 같은 날에 다음 달 분을 결제합니다.", "確認付款後，即成為會員 Plus。會員 Plus 自申請月份的下個月開始。信用卡於申請當天支付第一個月，之後每月同一天支付下個月的費用。"],   // 2026-12-23・G：弁護士相談のあと（1月1日から）
    'jn.pay.note': ["最低期間はなく、<wbr>いつでもやめられます。<wbr>カードをお使いにならない場合は、<wbr>請求書でもお支払いいただけます。<wbr>やめるときは、更新のフォームで<wbr>「ぐるりメンバー（無料）に戻したい」を<wbr>選んでください。<wbr>お支払い済みの月の終わりまでは、<wbr>メンバープラスのままです。", "There is no minimum period, and you can stop at any time. If you don't use a card, you can also pay by invoice. To stop, choose “Return to GURURI Member (free)” on the update form. You stay on Member Plus until the end of the month you have paid for.", "최소 기간은 없으며, 언제든지 그만둘 수 있습니다. 카드를 사용하지 않는 경우 청구서로도 결제할 수 있습니다. 그만둘 때는 업데이트 양식에서 ‘구루리 멤버(무료)로 돌아가고 싶다’를 선택해 주세요. 결제한 달의 마지막까지는 멤버 플러스입니다.", "沒有最低期限，隨時都可以停止。不使用信用卡時，也可以用請款單付款。停止時，請在更新表單選擇「想改回 GURURI 會員（免費）」。已付款月份結束前，仍為會員 Plus。"],   // 2026-12-25・G：A4の資料（12-25版）と言い方をそろえた
    'jn.pay.form': ["掲載のお申し込みのフォーム", "Listing application form", "게재 신청 양식", "刊登申請表單"],
    'nav.tokusho': ["特定商取引法に基づく表記", "Legal notice (Specified Commercial Transactions Act)", "특정상거래법에 따른 표기", "特定商業交易法標示"],
    'nav.shops': ['お店をさがす', 'Find shops', '가게 찾기', '尋找店家'],
    'nav.about': ['ぐるりについて', 'About GURURI', '구루리 소개', '關於 GURURI'],
    'nav.waza': ['わざのひと', 'WAZANOHITO', 'WAZANOHITO', 'WAZANOHITO'],
    'nav.join': ['掲載について', 'For shop owners', '가게 등록 안내', '刊登說明'],
    'nav.footer': ['フッター', 'Footer', '바닥글', '頁尾'],
    'nav.torimich': ['通り道（TORIMICH）', 'TORIMICH', 'TORIMICH', 'TORIMICH'],

    // みんなでつくる ぐるり（2026-12-13 夜・G決定）：行ってきました・ニュース・井戸端会議（「ぐるり」は付けない）
    'nav.visit': ["行ってきました", "I went!", "다녀왔어요", "我去過了"],
    // 写真でさがす（album.html・2026-12-23・G。名前は「写真でさがす」だけ。「ぐるりアルバム」はやめた）
    // トップのニュースのカード（2026-12-23）
    'mn.news.on': ["{date}のお知らせ", "News · {date}", "{date} 소식", "{date} 的消息"],
    'mn.news.note': ["ぐるりから　お知らせ", "From GURURI", "구루리 소식", "來自 GURURI 的消息"],
    // ゲーム（2026-12-23・G：「ミニゲーム」はやめて「ゲーム」。スライドパズルはゲームのひとつ）
    'nav.games': ["ゲーム", "Games", "게임", "遊戲"],
    'title.games': ["ゲーム｜ひばりヶ丘のお店の写真で遊ぶ｜ぐるり ひばりヶ丘", "Games | Play with photos of shops in Hibarigaoka | GURURI Hibarigaoka", "게임 | 히바리가오카 가게 사진으로 즐기기 | 구루리 히바리가오카", "遊戲｜用雲雀丘店家的照片來玩｜GURURI 雲雀丘"],
    'desc.games': ["ぐるりに載っているお店の写真で、ゆっくり遊べるゲーム。いまはスライドパズルとブロックパズル。ゲームは、これから少しずつ増えていきます。", "Games you can take your time with, using photos of shops on GURURI. Now the slide puzzle and the block puzzle — more games will join, little by little.", "구루리에 실린 가게 사진으로 천천히 즐기는 게임. 지금은 슬라이드 퍼즐과 블록 퍼즐. 게임은 앞으로 조금씩 늘어납니다.", "用 GURURI 刊登店家的照片，慢慢玩的遊戲。目前是滑動拼圖和方塊拼圖，遊戲之後會慢慢增加。"],
    'gms.lead': ["ぐるりに載っているお店の写真で、<wbr>ゆっくり遊べます。", "Take your time and play with photos of the shops on GURURI.", "구루리에 실린 가게 사진으로 천천히 즐길 수 있어요.", "用 GURURI 刊登店家的照片，慢慢玩。"],
    'gms.puzzle.d': ["ピースをすべらせて、<wbr>1枚の写真に。", "Slide the pieces into one photo.", "조각을 밀어 사진 한 장으로.", "滑動拼圖片，拼成一張照片。"],
    'gms.more': ["ゲームは、<wbr>これから少しずつ増えていきます。", "More games will join, little by little.", "게임은 앞으로 조금씩 늘어납니다.", "遊戲之後會慢慢增加。"],
    'gms.choose': ["ゲームをえらぶ", "Choose a game", "게임 고르기", "選擇遊戲"],
    // ブロックパズル（2026-12-23・G：block.js。むずかしさ・道具・完成のあとの言葉はスライドパズルの pz.* を使う）
    'bk.name': ["ブロックパズル", "Block Puzzle", "블록 퍼즐", "方塊拼圖"],
    'bk.lead': ["ブロックを、合う場所へ動かします。", "Move each block to where it fits.", "블록을 맞는 자리로 옮겨요.", "把方塊移到合適的位置。"],
    'bk.peek': ["元の写真", "See photo", "원래 사진", "看原圖"],
    'bk.where': ["置く場所をタップしてください。", "Now tap where it goes.", "놓을 자리를 탭하세요.", "請點一下要放的位置。"],
    'bk.back': ["ここではないみたい。手もとに戻しました。", "Not quite here. It is back with you.", "여기가 아닌가 봐요. 제자리로 돌려놨어요.", "好像不是這裡，先放回來了。"],
    'bk.fit': ["ぴったりです。", "A perfect fit.", "딱 맞아요.", "剛剛好。"],
    'bk.block': ["ブロック {n}", "Block {n}", "블록 {n}", "方塊 {n}"],
    'bk.cell': ["{r}行目・{c}列目に置く", "Place at row {r}, column {c}", "{r}행 {c}열에 놓기", "放在第 {r} 行、第 {c} 列"],
    'bk.board': ["ブロックパズルの盤", "Block puzzle board", "블록 퍼즐 판", "方塊拼圖盤"],
    'bk.imgTitle': ["ブロックパズル、完成！", "Block puzzle complete!", "블록 퍼즐 완성!", "方塊拼圖完成！"],
    'bk.shareText': ["ぐるり ひばりヶ丘のブロックパズルで、「{name}」の写真を完成させました。", "I completed a photo from “{name}” in the GURURI Hibarigaoka block puzzle.", "구루리 히바리가오카 블록 퍼즐로 「{name}」의 사진을 완성했어요.", "我在 GURURI 雲雀丘的方塊拼圖，完成了「{name}」的照片。"],
    'title.block': ["ブロックパズル｜ひばりヶ丘のお店の写真で｜ぐるり ひばりヶ丘", "Block Puzzle | With photos of shops in Hibarigaoka | GURURI Hibarigaoka", "블록 퍼즐 | 히바리가오카 가게 사진으로 | 구루리 히바리가오카", "方塊拼圖｜用雲雀丘店家的照片｜GURURI 雲雀丘"],
    'desc.block': ["ぐるりに載っているお店の写真で遊べる、ブロックパズル。ブロックをはめて、1枚の写真に。", "A block puzzle made with photos of shops listed on GURURI. Fit the blocks into one photo.", "구루리에 실린 가게 사진으로 즐기는 블록 퍼즐. 블록을 맞춰 사진 한 장으로.", "用 GURURI 刊登店家的照片來玩的方塊拼圖。拼上方塊，完成一張照片。"],
    'gms.block.d': ["ブロックをはめて、<wbr>1枚の写真に。", "Fit the blocks into one photo.", "블록을 맞춰 사진 한 장으로.", "拼上方塊，完成一張照片。"],
    // 4つのゲーム（2026-12-29・G）：くもりまど・写真のしまいもの（ゲームをえらぶの並び：やさしい順）と、ゲームの音
    'gms.kumori.d': ["くもった窓を<wbr>なでると、<wbr>写真が<wbr>見えてきます。", "Wipe the foggy window to reveal a photo.", "김 서린 창을 문지르면 사진이 보여요.", "擦擦起霧的窗，照片就會出現。"],
    'gms.shimai.d': ["降りてくる写真を、<wbr>その場所の箱へ。", "Put each photo in its box.", "내려오는 사진을 그 장소의 상자에.", "把飄下的照片，收進它的盒子。"],
    // まちあかり・ぽこぽこ写真・くるくる写真（2026-12-30・G）
    'gms.akari.d': ["窓に灯りを<wbr>ともすと、<wbr>まちの写真が<wbr>見えます。", "Light the windows to find photos of the town.", "창에 불을 켜면 마을 사진이 보여요.", "點亮窗戶，<wbr>看見小鎮的照片。"],
    'gms.poko.d': ["気泡を<wbr>つぶすと、<wbr>写真が<wbr>出てきます。", "Pop every bubble to reveal a photo.", "공기 방울을 터뜨리면 사진이 나와요.", "戳破泡泡，<wbr>照片就會出現。"],
    'gms.kuru.d': ["押して回して、<wbr>1枚の写真に。", "Turn the pieces into one photo.", "눌러 돌려서 사진 한 장으로.", "點一下轉動，<wbr>拼成一張照片。"],
    'ak.name': ["まちあかり", "Town Lights", "마을 불빛", "小鎮燈火"],
    'ak.lead': ["窓をさわると、灯りがつきます。<br>1階から、上へのぼります。", "Touch a window to light it.<br>We'll climb up, floor by floor.", "창을 누르면 불이 켜져요.<br>1층부터 위로 올라가요.", "點一下窗戶就會亮起。<br>從一樓慢慢往上。"],
    'ak.zoomHint': ["写真は、押すと大きく見られます。", "Tap a photo to see it larger.", "사진을 누르면 크게 볼 수 있어요.", "點一下照片，可放大觀看。"],
    'ak.allLit': ["灯りがともりました。", "All lit up.", "불이 모두 켜졌어요.", "燈都亮起來了。"],
    'ak.next': ["つぎの建物へ", "Next building", "다음 건물로", "下一棟"],
    'ak.win': ["窓。押すと灯りがつきます", "Window. Tap to light it", "창. 누르면 불이 켜져요", "窗戶。點一下就會亮起"],
    'ak.litWin': ["灯りのついた窓", "A lit window", "불이 켜진 창", "亮著燈的窗戶"],
    'ak.photoWin': ["{name}の写真。押すと大きく見られます", "Photo of {name}. Tap to see it larger", "{name}의 사진. 누르면 크게 볼 수 있어요", "{name}的照片。點一下可放大觀看"],
    'ak.r0': ["おや、フクロウ。", "Oh, an owl.", "어머, 부엉이.", "咦，是貓頭鷹。"],
    'ak.r1': ["タヌキが、おじゃましています。", "A tanuki has dropped by.", "너구리가 놀러 왔어요.", "狸貓來作客了。"],
    'ak.r2': ["クマが、ひと休み中です。", "A bear is taking a break.", "곰이 잠시 쉬는 중이에요.", "小熊正在休息。"],
    'ak.r3': ["ウサギが、お月見をしています。", "A rabbit is watching the moon.", "토끼가 달구경을 하고 있어요.", "兔子正在賞月。"],
    'ak.r4': ["ひばりが、うたっています。", "A skylark is singing.", "종달새가 노래하고 있어요.", "雲雀正在唱歌。"],
    'ak.r5': ["猫たちが、おどっています。", "The cats are dancing.", "고양이들이 춤추고 있어요.", "貓咪們正在跳舞。"],
    'ak.r6': ["ちいさな電車が、通りました。", "A little train went by.", "작은 전철이 지나갔어요.", "小電車經過了。"],
    'ak.r7': ["はずかしがりやの、おばけです。", "A shy little ghost.", "부끄럼 많은 유령이에요.", "害羞的小幽靈。"],
    'pk.name': ["ぽこぽこ写真", "Pop & Peek", "톡톡 사진", "啵啵照片"],
    'pk.lead': ["指でつぶしてください。<br>なぞると、<wbr>続けてつぶれます。", "Pop them with your finger.<br>Slide to keep popping.", "손가락으로 터뜨려 보세요.<br>쓸면 이어서 터져요.", "用手指戳破。<br>滑動可以連續戳。"],
    'pk.more': ["もう1枚", "One more", "한 장 더", "再來一張"],
    'pk.sheet': ["気泡のシート。押すか、スペースキーでつぶします", "Bubble sheet. Tap or press Space to pop", "공기 방울 시트. 누르거나 스페이스 키로 터뜨려요", "泡泡紙。點一下或按空白鍵戳破"],
    'kr.name': ["くるくる写真", "Turn & Click", "빙글빙글 사진", "轉轉照片"],
    'kr.lead': ["押すと、<wbr>くるっと回ります。<br>向きが合うと、<wbr>かちっと止まります。", "Tap to turn.<br>It clicks into place when it fits.", "누르면 빙글 돌아요.<br>방향이 맞으면 딱 멈춰요.", "點一下就會轉動，<br>方向對了就會卡住。"],
    'kr.next': ["つぎの写真へ", "Next photo", "다음 사진으로", "下一張照片"],
    'kr.tile': ["{r}段目の{c}枚目", "Row {r}, piece {c}", "{r}번째 줄 {c}번째", "第{r}排第{c}塊"],
    'sm.name': ["写真のしまいもの", "Photo Boxes", "사진 정리함", "照片收納"],
    'sm.lead': ["写真を、<wbr>その場所の箱へ。<wbr>箱を<wbr>押すだけです。", "Just tap the box where the photo belongs.", "사진에 맞는 상자를 누르기만 하면 돼요.", "只要點一下照片所屬的盒子。"],
    'sm.rest': ["ひと休み", "Take a break", "잠시 쉬기", "休息一下"],
    'sm.cont': ["つづける", "Continue", "계속하기", "繼續"],
    'sm.places': ["しまった写真の場所です。", "Places from your photos.", "정리한 사진 속 장소예요.", "這些是照片裡的地方。"],
    'sm.none': ["まだ、しまった写真はありません。", "No photos put away yet.", "아직 정리한 사진이 없어요.", "還沒有收好的照片。"],
    'sm.more': ["くわしく", "More", "자세히", "詳細"],
    'sm.shop': ["お店のカード", "Shop", "가게 카드", "店家卡片"],
    'sm.box': ["{name}の箱", "Box: {name}", "{name} 상자", "{name}的盒子"],
    'sm.photo': ["{name}の写真", "Photo: {name}", "{name}의 사진", "{name}的照片"],
    'km.name': ["くもりまど", "Foggy Window", "김 서린 창", "起霧的窗"],
    'km.lead': ["くもった窓をなでると、<wbr>写真が見えてきます。", "Wipe the foggy window to reveal a photo.", "김 서린 창을 문지르면 사진이 보여요.", "擦擦起霧的窗，照片就會出現。"],
    'km.next': ["つぎの窓へ", "Next window", "다음 창으로", "下一扇窗"],
    'km.wipe': ["ふきとる", "Wipe it clear", "닦아내기", "擦乾淨"],
    'km.win': ["くもった窓。指でなでると、写真が見えます。", "A foggy window. Wipe it with your finger to see the photo.", "김 서린 창. 손가락으로 문지르면 사진이 보여요.", "起霧的窗。用手指擦一擦，就能看到照片。"],
    'snd.on': ["音あり", "Sound on", "소리 켜짐", "聲音開"],
    'snd.off': ["音なし", "Sound off", "소리 꺼짐", "聲音關"],
    'snd.ariaOn': ["音あり。押すと音なし", "Sound on. Tap to turn it off", "소리 켜짐. 누르면 꺼져요", "聲音開。點一下關閉"],
    'snd.ariaOff': ["音なし。押すと音あり", "Sound off. Tap to turn it on", "소리 꺼짐. 누르면 켜져요", "聲音關。點一下開啟"],
    'gm.machi': ["まちの写真", "Town photo", "동네 사진", "街景照片"],
    // まちの写真のスポット（2026-12-29・G）：完成のあとの「このスポットをくわしく」と、その小さな画面
    'spot.more': ["このスポットをくわしく", "More about this spot", "이 장소 자세히 보기", "進一步了解這個地點"],
    'spot.kicker': ["まちのスポット", "Around town", "동네 명소", "街區景點"],
    'spot.map': ["地図で見る", "View on map", "지도에서 보기", "在地圖上查看"],
    'spot.page': ["くわしいページ", "Official page", "자세한 페이지", "詳細頁面"],
    'spot.close': ["閉じる", "Close", "닫기", "關閉"],
    'nav.album': ["写真でさがす", "Find by photo", "사진으로 찾기", "用照片找"],
    'title.album': ["写真でさがす｜ぐるりでご紹介したお店を写真から｜ぐるり ひばりヶ丘", "Find by photo | Shops GURURI has introduced | GURURI Hibarigaoka", "사진으로 찾기 | 구루리가 소개한 가게를 사진으로 | 구루리 히바리가오카", "用照片找｜用照片尋找 GURURI 介紹過的店家｜GURURI 雲雀丘"],
    'desc.album': ["ぐるり ひばりヶ丘でご紹介した、ひばりヶ丘（西東京市・新座市）のお店を、写真からさがせるページ。新しい投稿が順に並び、ことば・月・お店・ジャンル・まちで絞りこめます。", "Find the shops around Hibarigaoka (Nishitokyo and Niiza) that GURURI has introduced, by photo. New posts are added as they come; search by word, month, shop, genre or area.", "구루리 히바리가오카가 소개한 히바리가오카(니시도쿄시·니자시) 가게를 사진으로 찾을 수 있는 페이지. 새 게시물이 차례로 올라오며, 단어·월·가게·장르·동네로 좁혀 볼 수 있습니다.", "用照片尋找 GURURI 雲雀丘介紹過的雲雀丘（西東京市・新座市）店家。新貼文會依序加入，可依關鍵字、月份、店家、類別、地區篩選。"],
    'al.title': ["写真でさがす", "Find by photo", "사진으로 찾기", "用照片找"],
    'al.lead': ["ぐるりでご紹介したお店を、<wbr>写真からさがせます。", "Find the shops we've introduced, by their photos.", "구루리가 소개한 가게를 사진으로 찾을 수 있습니다.", "用照片尋找 GURURI 介紹過的店家。"],
    'al.leadNote': ["ぐるりのInstagram（@gururi_hibarigaoka）で<wbr>ご紹介した投稿を、<wbr>このページの中で見られます。", "See the posts from GURURI's Instagram (@gururi_hibarigaoka) right here on this page.", "구루리 Instagram(@gururi_hibarigaoka)에서 소개한 게시물을 이 페이지에서 볼 수 있습니다.", "在這個頁面就能看到 GURURI Instagram（@gururi_hibarigaoka）介紹過的貼文。"],
    'al.q': ["ことばでさがす（例：パン、田無）", "Search by word (e.g. bread)", "단어로 찾기 (예: 빵)", "用關鍵字找（例：麵包）"],
    'al.allMonths': ["すべての月", "All months", "모든 달", "所有月份"],
    'al.allShops': ["すべてのお店", "All shops", "모든 가게", "所有店家"],
    'al.allGenres': ["すべてのジャンル", "All genres", "모든 장르", "所有類別"],
    'al.allTowns': ["すべてのまち", "All areas", "모든 동네", "所有地區"],
    'al.allCreators': ["すべてのクリエイター", "All creators", "모든 크리에이터", "所有創作者"],
    'al.by': ["クリエイター：{name}", "Creator: {name}", "크리에이터: {name}", "創作者：{name}"],
    'al.byGururi': ["ぐるり", "GURURI", "구루리", "GURURI"],
    'al.count': ["{n}件の投稿", "{n} posts", "게시물 {n}개", "{n} 則貼文"],
    'al.shopNow': ["{name} さんの投稿（{n}件）を表示しています", "Showing posts about {name} ({n})", "{name}의 게시물을 표시하고 있습니다 ({n}개)", "正在顯示 {name} 的貼文（{n} 則）"],
    'al.allPosts': ["すべての投稿を見る", "See all posts", "모든 게시물 보기", "查看所有貼文"],
    'al.clear': ["条件をはずす", "Clear", "조건 해제", "清除條件"],
    'al.none': ["この条件の投稿は、まだありません。ことばを変えるか、条件をはずしてみてください。", "No posts match yet. Try another word or clear the filters.", "이 조건의 게시물은 아직 없습니다. 단어를 바꾸거나 조건을 해제해 보세요.", "目前還沒有符合條件的貼文。請換個關鍵字，或清除條件。"],
    'al.near': ["近いことばで見つかった投稿です。", "Posts found with similar words.", "비슷한 단어로 찾은 게시물입니다.", "以相近的關鍵字找到的貼文。"],
    'al.empty': ["投稿は、まもなく並びます。", "Posts will appear here soon.", "게시물은 곧 올라옵니다.", "貼文即將上架。"],
    'al.loadMore': ["もっと見る", "See more", "더 보기", "看更多"],
    'al.fromGururi': ["ぐるりから", "From GURURI", "구루리에서", "來自 GURURI"],
    'al.t.photo': ["写真", "Photo", "사진", "照片"],
    'al.t.multi': ["複数枚", "Multiple photos", "여러 장", "多張照片"],
    'al.t.reel': ["リール", "Reel", "릴스", "Reels"],
    'al.t.video': ["動画", "Video", "동영상", "影片"],
    'al.nPhotos': ["{n}枚", "{n} photos", "{n}장", "{n} 張"],
    'al.more': ["続きを読む", "Read more", "더 읽기", "繼續閱讀"],
    'al.ja': ["投稿の文は、日本語のままです。", "The post text is in Japanese.", "게시물 글은 일본어 그대로입니다.", "貼文內容維持日文。"],
    'al.close': ["閉じる", "Close", "닫기", "關閉"],
    'al.toCard': ["このお店のカードを見る", "See this shop's card", "이 가게 카드 보기", "查看這家店的卡片"],
    'al.toCardOf': ["{name} のカードを見る", "See {name}'s card", "{name} 카드 보기", "查看 {name} 的卡片"],
    'al.toIg': ["Instagramで見る", "View on Instagram", "Instagram에서 보기", "在 Instagram 查看"],
    'al.newTab': ["（Instagramのサイトが、新しいタブで開きます）", "(opens Instagram in a new tab)", "(Instagram이 새 탭에서 열립니다)", "（將在新分頁開啟 Instagram）"],
    'al.loadingIg': ["Instagramの投稿を読み込んでいます…", "Loading the Instagram post…", "Instagram 게시물을 불러오는 중…", "正在載入 Instagram 貼文…"],
    'al.igNote': ["上の枠の中は、ぐるりのInstagram（@gururi_hibarigaoka）の投稿を、Instagramの表示のまま出しています。", "The frame above shows the post from GURURI's Instagram (@gururi_hibarigaoka) as Instagram displays it.", "위 틀 안은 구루리 Instagram(@gururi_hibarigaoka)의 게시물을 Instagram 화면 그대로 보여 줍니다.", "上方框內以 Instagram 原本的樣子，顯示 GURURI Instagram（@gururi_hibarigaoka）的貼文。"],
    'al.fromCard': ["このお店の投稿（写真でさがす）", "Posts about this shop (Find by photo)", "이 가게 게시물 (사진으로 찾기)", "這家店的貼文（用照片找）"],
    'al.miss': ["この投稿は、まもなくここに並びます。", "This post will appear here shortly.", "이 게시물은 곧 여기에 표시됩니다.", "這則貼文很快就會出現在這裡。"],
    'al.missIg': ["先にInstagramで見る", "View it on Instagram now", "먼저 Instagram에서 보기", "先在 Instagram 上看"],
    'al.inAlbum': ["この投稿を見る", "See this post", "이 게시물 보기", "查看這則貼文"],
    'nav.news': ["ニュース", "News", "뉴스", "最新消息"],
    'nav.ido': ["井戸端会議", "Neighborhood chat", "동네 수다 모임", "鄰里閒聊會"],
    'mn.visit.p': ["ぐるりで知って寄ったお店の、<wbr>ひとことをお寄せください。<wbr>ぐるりとお店の力になります。", "Tell us a few words about a shop you visited after finding it on GURURI. It helps GURURI and the shop.", "구루리에서 알고 들른 가게에 대한 한마디를 보내 주세요. 구루리와 가게에 힘이 됩니다.", "請寫下一句話，分享您在 GURURI 得知後去過的店家。這會成為 GURURI 與店家的力量。"],
    // お店をさがすのゲームのカード（2026-12-30・G）：出ているゲームに合わせた1行目と、共通の2行目。1文は1行に（言葉の途中で折らない）
    'mn.g.kumori': ["なでると写真が見えてきます。", "Wipe the glass to find a photo.", "문지르면 사진이 보여요.", "輕輕一擦，照片就會出現。"],
    'mn.g.poko': ["つぶすと写真が出てきます。", "Pop the bubbles to find a photo.", "톡톡 터뜨리면 사진이 나와요.", "戳破泡泡，照片就會出現。"],
    'mn.g.akari': ["窓をさわると灯りがつきます。", "Touch a window to light it.", "창을 누르면 불이 켜져요.", "點一下窗戶就會亮起。"],
    'mn.g.shimai': ["写真をその場所の箱へ。", "Put each photo in its box.", "사진을 그 장소의 상자에.", "把照片收進它的盒子。"],
    'mn.g.kuru': ["くるくる回して1枚の写真に。", "Turn the pieces into a photo.", "빙글빙글 돌려 사진 한 장으로.", "轉一轉，拼成一張照片。"],
    'mn.g.block': ["ブロックをはめて写真に。", "Fit the blocks into a photo.", "블록을 맞춰 사진 한 장으로.", "拼上方塊，完成照片。"],
    'mn.g.slide': ["ピースをすべらせて写真に。", "Slide the pieces into a photo.", "조각을 밀어 사진 한 장으로.", "滑動拼圖片，拼成照片。"],
    'mn.g.p2': ["ひと息つきたいときにどうぞ。", "A little break, whenever you like.", "잠시 쉬고 싶을 때 즐겨 보세요.", "想歇一會兒時，歡迎來玩。"],
    'mn.games.p': ["なでると写真が見えてきます。<br>ひと息つきたいときにどうぞ。", "Wipe the glass to find a photo.<br>A little break, whenever you like.", "문지르면 사진이 보여요.<br>잠시 쉬고 싶을 때 즐겨 보세요.", "輕輕一擦，照片就會出現。<br>想歇一會兒時，歡迎來玩。"],
    'mn.news.p': ["ぐるりのお知らせと、<wbr>Instagramの新しい投稿を<wbr>お届けします。", "GURURI news and our latest Instagram posts.", "구루리 소식과 Instagram 새 게시물을 전해 드립니다.", "為您帶來 GURURI 的消息與 Instagram 最新貼文。"],   // 2026-12-19・G：インスタの投稿も入るので
    'mn.ido.p': ["オンライン・お申し込みなし。<wbr>のぞくだけでも、どうぞ。", "Online, no sign-up. You're welcome to just listen in.", "온라인·신청 불필요. 구경만 하셔도 괜찮아요.", "線上・免報名。只是來看看也很歡迎。"],
    // 行ってきました（visit.html）
    'title.visit': ["行ってきました｜ひばりヶ丘のお店に寄った方のひとこと｜ぐるり ひばりヶ丘", "I went! | Words from people who visited shops in Hibarigaoka | GURURI Hibarigaoka", "다녀왔어요 | 히바리가오카의 가게에 들른 분들의 한마디 | 구루리 히바리가오카", "我去過了｜走訪雲雀丘店家的人們的一句話｜GURURI 雲雀丘"],
    'desc.visit': ["ぐるりで知って、ひばりヶ丘・西東京市・新座市のお店に寄った方のひとこと。あなたの「行ってきました」も、お寄せください。", "A few words from people who visited shops in Hibarigaoka, Nishitokyo and Niiza after finding them on GURURI.", "구루리에서 알고 히바리가오카·니시도쿄시·니자시의 가게에 들른 분들의 한마디.", "在 GURURI 得知後，走訪雲雀丘・西東京市・新座市店家的人們留下的一句話。"],
    'vs.lead': ["ぐるりで知って寄ったお店の、<wbr>ひとこと。<wbr>あなたの「行ってきました」も、<wbr>お寄せください。<wbr>ぐるりとお店の力になります。", "A few words about shops people visited after finding them on GURURI. Share yours too — it helps GURURI and the shop.", "구루리에서 알고 들른 가게에 대한 한마디. 여러분의 이야기도 보내 주세요. 구루리와 가게에 힘이 됩니다.", "在 GURURI 得知後去過的店家的一句話。也歡迎分享您的心得，這會成為 GURURI 與店家的力量。"],
    'vs.send': ["行ってきましたを寄せる", "Share your visit", "다녀온 이야기 보내기", "分享我去過的店"],
    'vs.sendSoon': ["寄せる入口を、準備しています", "The form is being prepared", "보내는 곳을 준비하고 있어요", "分享的入口正在準備中"],
    'vs.empty': ["最初の「行ってきました」を、<wbr>お待ちしています。", "We look forward to the first post.", "첫 번째 이야기를 기다리고 있어요.", "期待第一則分享。"],
    'vs.how': ["お名前は、<wbr>ぐるりネーム（呼び名）で載ります。<wbr>運営が読んでから載せます。", "You appear under a nickname (your GURURI name). We read each one before it goes up.", "이름은 구루리 네임(별명)으로 실립니다. 운영자가 읽은 뒤에 실립니다.", "以 GURURI 暱稱刊登。經營團隊閱讀後才會刊出。"],
    'vs.toCard': ["お店のカードを見る ›", "See the shop card ›", "가게 카드 보기 ›", "查看店家卡片 ›"],
    'vs.san': ["{name}さん", "{name}", "{name} 님", "{name}"],
    'vs.when': ["{when}に", "in {when}", "{when}에", "{when}"],
    'vs.ja': ["", "Written in Japanese.", "일본어로 쓰여 있습니다.", "以日文撰寫。"],
    'vs.all': ["すべて見る", "See all", "모두 보기", "查看全部"],
    'vs.of': ["{shop} に行ってきました", "Visits to {shop}", "{shop}에 다녀왔어요", "去過 {shop}"],
    // ニュース（news.html）
    'title.kyujin': ["ぐるり求人｜ひばりヶ丘・西東京市・新座市のお店の求人｜ぐるり ひばりヶ丘", "GURURI Jobs | Jobs at shops in Hibarigaoka, Nishitokyo & Niiza | GURURI", "구루리 구인 | 히바리가오카·니시도쿄시·니자시 가게의 구인 | 구루리 히바리가오카", "GURURI 徵才｜雲雀丘・西東京市・新座市店家的徵才｜GURURI 雲雀丘"],
    'desc.kyujin': ["ひばりヶ丘（西東京市・新座市）のお店が、いま募集している仕事。お店の方が書いた求人を、そのまま載せています。応募はお店へ直接どうぞ。", "Jobs that shops in Hibarigaoka (Nishitokyo & Niiza) are hiring for now, written by the shops themselves. Please apply directly to each shop.", "히바리가오카(니시도쿄시·니자시)의 가게가 지금 모집하는 일. 가게가 직접 쓴 구인 정보를 그대로 싣고 있습니다. 지원은 가게로 직접 해 주세요.", "雲雀丘（西東京市・新座市）的店家目前正在招募的工作。刊登店家親自撰寫的徵才資訊。應徵請直接聯絡店家。"],
    'title.kiyaku': ["ぐるりメンバープラス規約｜ぐるり ひばりヶ丘", "GURURI Member Plus terms | GURURI", "구루리 멤버 플러스 약관 | 구루리 히바리가오카", "GURURI 會員 Plus 條款｜GURURI 雲雀丘"],
    'title.news': ["ニュース｜西東京市・新座市のお店の新着｜ぐるり ひばりヶ丘", "News | New shops in Hibarigaoka, Nishitokyo & Niiza | GURURI", "뉴스 | 니시도쿄시·니자시 가게 소식 | 구루리 히바리가오카", "最新消息｜西東京市・新座市的店家新訊｜GURURI 雲雀丘"],
    'desc.news': ["ひばりヶ丘（西東京市・新座市）のお店の新着と、ぐるり ひばりヶ丘からのお知らせ。新しく載ったお店や、Instagramの新しい投稿、井戸端会議のことなど。", "What's new at shops around Hibarigaoka (Nishitokyo and Niiza), and news from GURURI Hibarigaoka — new shops, our latest Instagram posts, the neighborhood chat, and more.", "히바리가오카(니시도쿄시·니자시) 가게 소식과 구루리 히바리가오카의 알림. 새로 실린 가게, Instagram 새 게시물, 동네 수다 모임 등.", "雲雀丘（西東京市・新座市）店家的最新消息，以及 GURURI 雲雀丘的通知：新刊登的店家、Instagram 新貼文、鄰里閒聊會等。"],
    'nw.lead': ["ぐるりからのお知らせです。", "News from GURURI.", "구루리의 소식입니다.", "來自 GURURI 的消息。"],
    'nw.empty': ["最新ニュースを<wbr>随時お知らせします。", "We share the latest news from time to time.", "최신 소식을 수시로 알려 드립니다.", "隨時為您帶來最新消息。"],
    'nw.ja': ["", "News is written in Japanese.", "소식은 일본어로 쓰여 있습니다.", "消息以日文撰寫。"],
    // 井戸端会議（idobata.html）
    'title.idobata': ["井戸端会議｜お申し込みなし・オンライン｜ぐるり ひばりヶ丘", "Neighborhood chat | Online, no sign-up | GURURI Hibarigaoka", "동네 수다 모임 | 온라인·신청 불필요 | 구루리 히바리가오카", "鄰里閒聊會｜線上・免報名｜GURURI 雲雀丘"],
    'desc.idobata': ["ぐるりのことを、見る方と運営とで気軽にお話しするオンラインの井戸端会議。お申し込みなし。のぞくだけでも、どうぞ。", "A casual online chat about GURURI between visitors and the GURURI team. No sign-up — you're welcome to just listen in.", "구루리에 대해 보는 분들과 운영자가 편하게 이야기하는 온라인 수다 모임. 신청 없이, 구경만 하셔도 괜찮아요.", "讀者與經營團隊輕鬆聊聊 GURURI 的線上閒聊會。不需報名，只是來看看也歡迎。"],
    'id.lead': ["ぐるりのことを、<wbr>見る方と運営とで、<wbr>気軽にお話しする<wbr>オンラインの井戸端会議です。<wbr>ご意見やアイデアを、<wbr>お気軽にどうぞ。", "A casual online chat about GURURI, between visitors and the GURURI team. Your thoughts and ideas are welcome.", "구루리에 대해 보는 분들과 운영자가 편하게 이야기하는 온라인 수다 모임입니다. 의견이나 아이디어를 편하게 들려주세요.", "讀者與經營團隊輕鬆聊聊 GURURI 的線上閒聊會。歡迎分享您的意見與點子。"],
    'id.next': ["次の井戸端会議", "Next chat", "다음 수다 모임", "下一次閒聊會"],
    'id.join': ["参加する（Google Meet）", "Join (Google Meet)", "참여하기 (Google Meet)", "加入（Google Meet）"],
    'id.linkSoon': ["参加のリンクは、<wbr>近くなったらここに載せます。", "The link will appear here closer to the day.", "참여 링크는 날이 가까워지면 여기에 올립니다.", "參加連結會在接近日期時放在這裡。"],
    'id.none': ["次の日にちは、<wbr>決まりしだい<wbr>ここでお知らせします。", "The next date will be posted here once it's set.", "다음 날짜는 정해지는 대로 여기에서 알려 드립니다.", "下一次的日期確定後，會在這裡通知。"],
    'id.rules.h': ["気軽に、どうぞ", "Come as you are", "편하게 오세요", "輕鬆參加"],
    'id.r1': ["お申し込みはいりません。<wbr>時間になったら、<wbr>リンクから入るだけです。", "No sign-up. Just open the link when it's time.", "신청은 필요 없어요. 시간이 되면 링크로 들어오시면 됩니다.", "不需報名，時間到了點連結進入即可。"],
    'id.r2': ["お名前は、<wbr>ぐるりネーム（呼び名）で大丈夫です。<wbr>カメラはオフでもかまいません。<wbr>どなたも同じ立場でお話しします。", "A nickname is fine, and you can keep your camera off. Everyone takes part on equal terms.", "이름은 별명이어도 괜찮고, 카메라는 꺼도 됩니다. 모두 같은 입장에서 이야기합니다.", "使用暱稱即可，也可以不開鏡頭。大家都以相同的立場交流。"],
    'id.r3': ["のぞくだけでも、<wbr>途中から・途中までも、<wbr>どうぞ。", "Feel free to just listen, or come and go as you like.", "구경만 하셔도, 중간에 들어오고 나가셔도 괜찮아요.", "只是旁聽，或中途加入、離開都可以。"],
    'id.r4': ["録画はしません。", "We don't record.", "녹화는 하지 않아요.", "不會錄影。"],
    'id.ja': ["", "The chat is held in Japanese.", "모임은 일본어로 진행됩니다.", "閒聊會以日文進行。"],
    'id.cal': ["カレンダーに入れる", "Add to calendar", "캘린더에 추가", "加入行事曆"],
    'mn.back': ["お店をさがす", "Find shops", "가게 찾기", "尋找店家"],
    'mn.loading': ["読み込んでいます…", "Loading…", "불러오는 중…", "載入中…"],
    // 寄り道おみくじ・スライドパズルのページ（2026-12-13 夜・G：窓ではなくページに）
    'title.omikuji': ["おみくじ｜今日の運勢と、ひばりヶ丘のお店を1軒｜ぐるり ひばりヶ丘", "Omikuji | Today's fortune and a shop in Hibarigaoka | GURURI Hibarigaoka", "오미쿠지 | 오늘의 운세와 히바리가오카 가게 한 곳 | 구루리 히바리가오카", "御神籤｜今天的運勢與一家雲雀丘店家｜GURURI 雲雀丘"],
    'desc.omikuji': ["1日1回ひける、ぐるりのおみくじ。今日の運勢と、ひばりヶ丘・西東京市・新座市のお店が1軒出ます。", "GURURI's omikuji, once a day: your fortune for today, along with one local shop in Hibarigaoka.", "하루에 한 번 뽑는 구루리 오미쿠지. 오늘의 운세와 히바리가오카 가게 한 곳이 나옵니다.", "每天抽一次的 GURURI 御神籤。今天的運勢，加上一家雲雀丘的店家。"],
    'title.puzzle': ["スライドパズル｜ひばりヶ丘のお店の写真で｜ぐるり ひばりヶ丘", "Slide Puzzle | With photos of shops in Hibarigaoka | GURURI Hibarigaoka", "슬라이드 퍼즐 | 히바리가오카 가게 사진으로 | 구루리 히바리가오카", "滑動拼圖｜用雲雀丘店家的照片｜GURURI 雲雀丘"],
    'desc.puzzle': ["ぐるりに載っているお店の写真で遊べる、スライドパズル。", "A slide puzzle made with photos of shops listed on GURURI.", "구루리에 실린 가게 사진으로 즐기는 슬라이드 퍼즐.", "用 GURURI 刊登店家的照片玩的滑動拼圖。"],
    'menu.open': ["メニューを開く", "Open menu", "메뉴 열기", "開啟選單"],
    'menu.close': ["メニューを閉じる", "Close menu", "메뉴 닫기", "關閉選單"],
    'menu.top': ["トップ", "Home", "홈", "首頁"],
    'menu.shops': ["お店をさがす", "Find shops", "가게 찾기", "尋找店家"],
    'menu.coupons': ["クーポンのあるお店", "Shops with coupons", "쿠폰이 있는 가게", "有優惠券的店家"],
    'menu.sponsor': ["協賛について", "About sponsorship", "협찬 안내", "關於贊助"],
    'menu.contact': ["お問い合わせ", "Contact", "문의하기", "聯絡我們"],
    'menu.ig': ["ぐるりの Instagram", "GURURI on Instagram", "구루리 Instagram", "GURURI 的 Instagram"],
    'title.contact': ["お問い合わせ｜ぐるり ひばりヶ丘（ひばりヶ丘・西東京市・新座市のお店さがし）", "Contact | GURURI Hibarigaoka", "문의하기 | GURURI Hibarigaoka", "聯絡我們 | GURURI Hibarigaoka"],
    'ct.title': ["お問い合わせ", "Contact", "문의하기", "聯絡我們"],
    'ct.lead': ["ぐるり ひばりヶ丘への<wbr>お問い合わせの<wbr>窓口です。<br>掲載のこと、<wbr>協賛のこと、<wbr>そのほかのことも、<wbr>お気軽に<wbr>お寄せください。", "This is the contact page for GURURI Hibarigaoka.<br>Please feel free to get in touch about listing your shop, sponsorship, or anything else.", "구루리 히바리가오카 문의 창구입니다.<br>가게 등록, 협찬, 그 밖의 일도 편하게 문의해 주세요.", "這是 GURURI Hibarigaoka 的聯絡窗口。<br>無論是刊登、贊助或其他事項，都歡迎與我們聯絡。"],
    'ct.l.h': ["掲載を考えている<wbr>お店の方へ", "For shops thinking about a listing", "등록을 생각하고 계신 가게 분께", "考慮刊登的店家"],
    'ct.l.p': ["「載せてみたいけれど、<wbr>まず話を<wbr>聞いてみたい」<wbr>というご相談も<wbr>歓迎です。<wbr>掲載は無料です。", "Questions before applying are very welcome, such as \"I'd like to hear more first.\" Listing is free.", "\"먼저 이야기를 들어 보고 싶다\"는 상담도 환영합니다. 등록은 무료입니다.", "「想先聽聽說明」這樣的諮詢也非常歡迎。刊登是免費的。"],
    'ct.l.btn': ["掲載について問い合わせる", "Ask about listing", "등록에 대해 문의하기", "詢問刊登事宜"],
    'ct.s.h': ["協賛を考えている<wbr>会社・団体の方へ", "For companies and organizations thinking about sponsorship", "협찬을 생각하고 계신 회사·단체 분께", "考慮贊助的公司與團體"],
    'ct.s.p': ["協賛の内容や、<wbr>見ている方の数などを、<wbr>くわしく<wbr>ご案内します。", "We will gladly explain sponsorship in detail, including how many people visit GURURI.", "협찬 내용과 방문자 수 등을 자세히 안내해 드립니다.", "我們會詳細說明贊助內容與瀏覽人數等資訊。"],
    'ct.s.btn': ["協賛について問い合わせる", "Ask about sponsorship", "협찬에 대해 문의하기", "詢問贊助事宜"],
    'ct.o.h': ["そのほかの<wbr>お問い合わせ", "Other inquiries", "그 밖의 문의", "其他詢問"],
    'ct.o.p': ["取材のこと、<wbr>掲載している内容の<wbr>訂正、<wbr>サイトのことなど、<wbr>どうぞお気軽に。", "Interviews, corrections to listed information, questions about the site, and anything else.", "취재, 게재 내용의 정정, 사이트에 관한 일 등 무엇이든 편하게 문의해 주세요.", "採訪、刊登內容的更正、網站相關問題等，歡迎隨時聯絡。"],
    'ct.o.btn': ["問い合わせる", "Send an inquiry", "문의하기", "提出詢問"],
    'ct.note': ["お問い合わせフォーム（Googleフォーム）が開きます。<wbr>Googleアカウントへの<wbr>ログインは<wbr>いりません。<br>運営の<wbr>TORIMICH（通り道）から、<wbr>メールで<wbr>お返事します。", "An inquiry form (Google Forms) will open. You do not need to sign in to a Google account.<br>TORIMICH, the operator of GURURI, will reply by email.", "문의 양식(Google Forms)이 열립니다. Google 계정에 로그인할 필요는 없습니다.<br>운영자인 TORIMICH가 이메일로 답장을 드립니다.", "將開啟詢問表單（Google 表單）。不需要登入 Google 帳號。<br>營運方 TORIMICH 會以電子郵件回覆您。"],
    'ct.pp': ["いただいた内容は、<wbr><a href=\"privacy.html\">プライバシーポリシー</a>に沿って<wbr>大切に取り扱います。", "We handle what you send us with care, in line with our <a href=\"privacy.html\">Privacy Policy</a>.", "보내 주신 내용은 <a href=\"privacy.html\">개인정보 처리방침</a>에 따라 소중히 다룹니다.", "您提供的內容，將依照<a href=\"privacy.html\">隱私權政策</a>謹慎處理。"],
    'ct.none': ["ただいま、お問い合わせフォームを準備しています。<wbr>こちらの窓口からお願いいたします。", "Our inquiry form is being prepared. Please use this contact point for now.", "문의 양식을 준비 중입니다. 지금은 이 창구를 이용해 주세요.", "詢問表單正在準備中，目前請使用此窗口。"],

    'hero.copy': ['いつもの道に、寄り道をひとつ。', 'One small detour on your everyday path.', '늘 다니던 길에, 잠깐 들를 곳 하나.', '在熟悉的路上，多一個順道的去處。'],
    'intro.s': ['こんなお店、あったんだ。', 'I never knew this shop was here.', '이런 가게가 있었구나.', '原來這裡有這樣的店。'],   // 2026-12-19：お店をさがすの短い紹介（B案）
    'btn.about': ['ぐるりについて', 'About GURURI', '구루리 소개', '關於 GURURI'],
    'intro.title': ['こんなお店、<br>あったんだ。', 'I never knew<br>this shop was here.', '이런 가게가<br>있었구나.', '原來這裡<br>有這樣的店。'],
    'intro.p1': ['駅から少し歩けば、<span class=\"nw\">焼きたてのパンの香り。</span>', 'A short walk from the station, the smell of fresh-baked bread.', '역에서 조금만 걸으면, 갓 구운 빵 냄새.', '從車站走幾步，就聞到剛出爐的麵包香。'],
    'intro.p2': ['ていねいに淹れたコーヒーに、<span class=\"nw\">手しごとのかばん。</span>', 'Carefully brewed coffee, and handmade bags.', '정성껏 내린 커피에, 손으로 만든 가방.', '細心沖煮的咖啡，還有手工製作的包包。'],
    'intro.p3': ['ひばりヶ丘とそのまわりのお店を、<span class=\"nw\">お店の方の言葉で</span><span class=\"nw\">つないでいます。</span>', 'Here, the shops in and around Hibarigaoka are connected through their own words.', '히바리가오카와 그 주변의 가게를, 가게 분들의 말로 이어 갑니다.', '這裡以店家自己的話，串起雲雀丘及周邊的小店。'],
    'intro.p4': ['気になる一軒を、<span class=\"nw\">見つけてみてください。</span>', 'Find the one that catches your eye.', '마음에 드는 한 곳을 찾아보세요.', '找找看讓你心動的那一家吧。'],
    'btn.shops': ['近くのお店を見てみる', 'See the shops', '가게 둘러보기', '看看附近的店'],
    'btn.concept': ['ぐるりのコンセプトを読む', 'Read about GURURI', '구루리의 콘셉트 읽기', '閱讀 GURURI 的理念'],

    'shops.title': ['お店をさがす', 'Find shops', '가게 찾기', '尋找店家'],
    'shops.count': ['{n}軒のお店（全{t}軒）', '{n} shops (of {t})', '가게 {n}곳 (전체 {t}곳)', '{n} 家店（共 {t} 家）'],
    'shops.mt': ['', 'Shop introductions are machine-translated from Japanese.', '가게 소개는 일본어를 자동 번역한 것입니다.', '店家介紹為日文自動翻譯。'],
    'chip.all': ['すべて', 'All', '전체', '全部'],
    'chip.allArea': ['すべてのまち', 'All areas', '모든 지역', '所有地區'],
    'group.genre': ['ジャンルでしぼる', 'Filter by category', '분야로 찾기', '依類別篩選'],
    'group.area': ['まちでしぼる', 'Filter by area', '지역으로 찾기', '依地區篩選'],
    'fresh.new': ['新着', 'New', 'NEW', '新上架'],
    'fresh.upd': ['更新', 'Updated', '업데이트', '已更新'],
    'share.btn': ['このお店を送る', 'Share this shop', '이 가게 공유하기', '分享這家店'],
    'share.title': ['{name}｜ぐるり ひばりヶ丘', '{name} | GURURI Hibarigaoka', '{name} | GURURI Hibarigaoka', '{name}｜GURURI Hibarigaoka'],
    'share.text': ['「{name}」、今度いっしょに行ってみない？', 'How about going to "{name}" together sometime?', '"{name}", 다음에 같이 가 볼래?', '「{name}」，下次要不要一起去看看？'],
    'share.aria': ['{name}を家族や友だちに送る', 'Share {name} with someone', '{name}을(를) 공유하기', '分享{name}'],
    'share.short': ['送る', 'Share', '공유', '分享'],
    'share.title2': ['このお店を送る', 'Share this shop', '이 가게 공유하기', '分享這家店'],
    'share.pick': ['ひとことを選んでください', 'Choose a message', '메시지를 고르세요', '選擇一句話'],
    'share.text2': ['「{name}」、よさそうなお店を見つけたよ。', 'I found a nice place: "{name}".', '"{name}", 괜찮은 가게를 찾았어.', '發現一家不錯的店：「{name}」。'],
    'share.sms': ['メッセージ', 'Messages', '메시지', '簡訊'],
    'share.mail': ['メール', 'Email', '메일', '郵件'],
    'share.copy': ['コピー', 'Copy link', '링크 복사', '複製連結'],
    'share.more': ['そのほか', 'More', '기타', '其他'],
    'share.copied': ['リンクをコピーしました。LINEやメールに貼り付けて送れます', 'Link copied. Paste it into a message to share.', '링크를 복사했습니다. 메시지에 붙여 넣어 보내세요.', '已複製連結，可以貼到訊息中分享。'],
    'share.copyThis': ['このリンクをコピーして送ってください', 'Copy this link to share', '이 링크를 복사해 보내세요', '請複製這個連結分享'],
    'coupon.btn': ['ぐるりクーポン', 'GURURI coupon', '구루리 쿠폰', 'GURURI 優惠券'],
    'rec.label': ['おすすめのお店', 'Recommended', '추천 가게', '推薦店家'],
    // 誰のおすすめかが分かる札（2026-12-08・G「A案」。主語は店名だけ）
    'rec.labelBy': ['{name} さんの おすすめのお店をぐるり', 'Go around the shops {name} recommends', '{name}의 추천 가게를 구루리', '跟著{name}推薦的店家逛一圈'],   // 2026-12-25・G：「ぐるり」の言葉をもっと使う
    'rec.open': ['{n}軒を見る', 'See {n}', '{n}곳 보기', '看{n}家'],
    'rec.close': ['閉じる', 'Close', '닫기', '收起'],
    'rec.aria': ['{name}のカードへ', 'Go to {name}', '{name} 카드로 이동', '前往{name}'],
    'rec.from': ['{name} さんのおすすめです', 'Recommended by {name}', '{name}의 추천 가게입니다', '{name} 推薦的店家'],
    'coupon.tag': ['クーポンあり', 'Coupon', '쿠폰 있음', '有優惠券'],
    'coupon.title': ['クーポン', 'COUPON', '쿠폰', '優惠券'],
    'coupon.today': ['今日の日付', 'Today', '오늘 날짜', '今天日期'],
    'coupon.until': ['有効期限', 'Valid until', '유효기간', '有效期限'],
    'coupon.untilv': ['{d}まで', '{d}', '{d}까지', '至{d}'],
    'coupon.show': ["お会計の前に、この画面（またはスクリーンショット）をお店の方に見せてください", "Before you pay, show this screen (or a screenshot) to the staff.", "계산하기 전에 이 화면(또는 스크린숏)을 가게 직원에게 보여 주세요.", "結帳前，請向店家出示此畫面（或截圖）。"],
    // クーポンの使い方（2026-12-06）
    'coupon.how': ["使い方", "How to use", "사용 방법", "使用方法"],
    'coupon.whenH': ["いつ", "When", "언제", "何時"],
    'coupon.when': ["お会計の前に。\nご予約やお問い合わせをするお店では、そのときに「ぐるりのクーポンを見た」とお伝えください", "Before you pay.\nIf you book or contact the shop first, please mention that you saw the GURURI coupon at that time.", "계산하기 전에.\n예약이나 문의를 하는 가게라면, 그때 \"구루리 쿠폰을 보았다\"고 말씀해 주세요.", "結帳前。\n若需事先預約或洽詢的店家，請於當時告知「看到了 GURURI 的優惠券」。"],
    'coupon.wayH': ["どうやって", "How", "어떻게", "如何"],
    'coupon.way': ["次のどれかを、お店の方に見せてください", "Show any one of these to the staff", "다음 중 하나를 가게 직원에게 보여 주세요", "請向店家出示以下任一項"],
    'coupon.w1': ["この画面", "This screen", "이 화면", "此畫面"],
    'coupon.w2': ["この画面のスクリーンショット", "A screenshot of this screen", "이 화면의 스크린숏", "此畫面的截圖"],
    'coupon.w3': ["ぐるりのInstagramのストーリー（またはそのスクリーンショット）", "GURURI's Instagram story (or a screenshot of it)", "구루리 Instagram 스토리(또는 그 스크린숏)", "GURURI 的 Instagram 限時動態（或其截圖）"],
    'coupon.cond': ['使える条件', 'Conditions', '이용 조건', '使用條件'],
    'coupon.c1': ['1会計につき1回', 'Once per payment', '1회 계산당 1번', '每次結帳限用1次'],
    'coupon.c2': ["画面・スクリーンショット・ぐるりのInstagramのストーリーのどれかを見せてください", "Show this screen, a screenshot, or GURURI's Instagram story", "화면·스크린숏·구루리 Instagram 스토리 중 하나를 보여 주세요", "請出示畫面、截圖或 GURURI 的 Instagram 限時動態"],
    'coupon.c3': ['ほかの割引・クーポンとの併用はできません', 'Cannot be combined with other discounts or coupons', '다른 할인·쿠폰과 함께 사용할 수 없습니다', '不可與其他折扣或優惠券併用'],
    'coupon.c4': ['有効期限：その月の末日まで', 'Valid until the last day of the month', '유효기간: 해당 월 말일까지', '有效期限：至當月最後一天'],
    'coupon.c5': ['内容は予告なく変わることがあります。お店の判断で終了することがあります', 'Details may change without notice. The shop may end this offer at its discretion', '내용은 예고 없이 변경될 수 있습니다. 가게의 판단으로 종료될 수 있습니다', '內容可能未經通知而變更，店家亦可能自行決定終止'],
    'coupon.chip': ['クーポンあり', 'With coupon', '쿠폰 있음', '有優惠券'],
    'coupon.banner.h': ['ぐるりクーポン', 'GURURI coupons', '구루리 쿠폰', 'GURURI 優惠券'],
    'coupon.banner.what': ['割引やサービスなどが受け取れます', 'Get discounts and little extras', '할인이나 서비스를 받을 수 있어요', '可享折扣或小小的服務'],
    'coupon.banner.see': ['クーポンのある{n}軒を見る', 'See shops with coupons ({n})', '쿠폰이 있는 {n}곳 보기', '看有優惠券的{n}家店'],   // 2026-12-25・G：クーポンの帯の中のボタン
    'coupon.banner.now': ['いまは、クーポンのあるお店（{n}軒）を表示しています。', 'Now showing shops with coupons ({n}).', '지금은 쿠폰이 있는 가게({n}곳)를 보여 드리고 있습니다.', '目前顯示有優惠券的店家（{n}家）。'],
    'coupon.banner.all': ['すべてのお店に戻す', 'Back to all shops', '모든 가게로 돌아가기', '回到全部店家'],
    'coupon.banner.off': ['クーポンのしぼり込みをやめる', 'Stop filtering by coupons', '쿠폰 필터 해제', '取消優惠券篩選'],
    'coupon.banner.p': ['クーポンのあるお店を見る', 'See shops with coupons', '쿠폰이 있는 가게 보기', '查看有優惠券的店家'],
    'group.coupon': ['クーポンでしぼる', 'Filter by coupon', '쿠폰으로 좁히기', '依優惠券篩選'],
    'group.kini': ['気になるでしぼる', 'Filter by saved shops', '찜한 가게로 좁히기', '依收藏篩選'],
    'kini.aria': ['{name}を「気になる」に入れる', 'Save {name}', '{name} 찜하기', '收藏{name}'],
    'kini.only': ['気になるお店を表示', 'Saved shops', '찜한 가게', '已收藏的店家'],
    'scope.kini': ['気になるお店', 'your saved shops', '찜한 가게', '已收藏的店家'],
    'search.ph.kini': ['気になるお店からさがす', 'Search your saved shops', '찜한 가게 중에서 찾기', '在已收藏的店家中搜尋'],
    'kini.added': ['「気になる」に入れました。\n「気になるお店を表示」で、いつでも見られます。', 'Saved. Turn on “Saved shops” to see them anytime.', '찜했습니다. “찜한 가게”를 켜면 언제든지 볼 수 있습니다.', '已收藏。開啟「已收藏的店家」即可隨時查看。'],
    'kini.addedTmp': ['「気になる」に入れました（この画面を閉じると消えます）。', 'Saved for now (it will be cleared when you close this page).', '찜했습니다 (이 화면을 닫으면 사라집니다).', '已收藏（關閉此頁面後會消失）。'],
    'kini.where': ['この端末のブラウザに残ります。\nプライベートモードでは、閉じると消えます。', 'Saved in this browser on this device (in private browsing, they disappear when you close the window).', '이 기기의 브라우저에 남습니다 (시크릿 모드에서는 창을 닫으면 사라집니다).', '會保留在這台裝置的瀏覽器中（使用無痕模式時，關閉視窗後就會消失）。'],
    'kini.removed': ['「気になる」から外しました。', 'Removed from saved shops.', '찜을 해제했습니다.', '已取消收藏。'],
    'kini.empty': ['まだ「気になる」をつけたお店はありません。お店のカードにある、ハートの印を押すと、ここに集まります。この端末に残るので、次に来たときにも見られます。', 'No saved shops yet. Tap the heart on a shop’s card to save it here. Saved shops stay on this device for your next visit.', '아직 찜한 가게가 없습니다. 가게 카드의 하트 표시를 누르면 여기에 모입니다. 이 기기에 남아 있어 다음에 와도 볼 수 있습니다.', '目前還沒有收藏的店家。點選店家卡片上的愛心標記，就會收在這裡。收藏會保留在這台裝置上，下次來也看得到。'],
    'kini.emptyF': ['この組み合わせの中には、「気になる」をつけたお店はありません。', 'None of your saved shops match this combination.', '이 조건 중에는 찜한 가게가 없습니다.', '此條件中沒有已收藏的店家。'],
    'kini.count': ['「気になる」をつけている人の数：', 'People who saved this: ', '찜한 사람 수: ', '收藏人數：'],
    'coupon.close': ['閉じる', 'Close', '닫기', '關閉'],
    'search.label': ['キーワードでさがす', 'Search by keyword', '키워드로 찾기', '以關鍵字搜尋'],
    'search.ph': ['店名やキーワードでさがす', 'Search by name or keyword', '가게 이름이나 키워드로 찾기', '以店名或關鍵字搜尋'],
    'search.hint': ['例：パン、はな、コーヒー、書道<br>（ひらがな・カタカナ・漢字でも）', 'e.g. bread, flower, coffee, calligraphy', '예: 빵, 꽃, 커피, 서예', '例：麵包、花、咖啡、書法'],
    'coupon.only': ['クーポンのあるお店を表示', 'Shops with coupons', '쿠폰 있는 가게', '有優惠券的店家'],
    'sw.on': ['オン', 'ON', '켜짐', '開'],
    'sw.off': ['オフ', 'OFF', '꺼짐', '關'],
    'scope.coupon': ['クーポンのあるお店', 'shops with coupons', '쿠폰이 있는 가게', '有優惠券的店家'],
    'scope.sep': ['・', ' / ', ' / ', '・'],
    'scope.now': ['いまは「{f}」を表示しています。', 'Now showing: {f}.', '지금은 “{f}”를 보여 드리고 있습니다.', '目前顯示「{f}」。'],
    'scope.clear': ['すべてのお店を表示', 'Show all shops', '모든 가게 보기', '顯示全部店家'],
    'scope.more': ['すべてのお店なら、「{q}」のお店がほかに{n}軒あります。', '{n} more shop(s) for “{q}” among all shops.', '모든 가게에서는 “{q}” 가게가 {n}곳 더 있습니다.', '若從全部店家搜尋，還有 {n} 家符合「{q}」。'],
    'search.ph.coupon': ['クーポンのお店からさがす', 'Search shops with coupons', '쿠폰이 있는 가게 중에서 찾기', '在有優惠券的店家中搜尋'],
    'search.widened': ['「{f}」の中には「{q}」が見つからなかったため、すべてのお店から表示しています。', 'No “{q}” in {f}, so we’re showing results from all shops.', '“{f}” 중에는 “{q}”가 없어서, 모든 가게에서 보여 드립니다.', '「{f}」中沒有符合「{q}」的店家，已改為從全部店家中顯示。'],
    'search.back': ['「{f}」だけに戻す', 'Back to {f} only', '“{f}”만 다시 보기', '只看「{f}」'],
    'empty.scope': ['いまは「{f}」の中から探しています。', 'You are searching only: {f}.', '지금은 “{f}” 중에서 찾고 있습니다.', '目前只在「{f}」中搜尋。'],
    'hero.kicker': ['ぐるり ひばりヶ丘｜西東京市・新座市のお店さがし', 'GURURI Hibarigaoka | Local shops in Nishitokyo & Niiza', '구루리 히바리가오카 | 니시도쿄시·니자시의 가게 찾기', 'GURURI 雲雀丘｜西東京市・新座市的店家指南'],
    'ftf.h': ['ひばりヶ丘・西東京市・新座市のお店を、<br class="sp-br">ぐるりでさがす', 'Find shops in Hibarigaoka, Nishitokyo and Niiza', '히바리가오카·니시도쿄시·니자시의 가게를 찾아보세요', '在雲雀丘・西東京市・新座市尋找店家'],
    'ftf.p': ['ぐるり ひばりヶ丘は、ひばりヶ丘（ひばりが丘）駅のまわりと、西東京市・新座市の、カフェ・パン屋・焼き菓子・雑貨・教室など、暮らしのそばにあるお店を、お店の方の言葉で紹介しています。', 'GURURI Hibarigaoka introduces cafés, bakeries, sweets, gift shops, classes and other everyday shops around Hibarigaoka Station, Nishitokyo and Niiza — in the shop owners’ own words.', '구루리 히바리가오카는 히바리가오카역 주변과 니시도쿄시·니자시의 카페, 빵집, 과자, 잡화, 교실 등 생활 가까이에 있는 가게를 가게 분들의 말로 소개합니다.', 'GURURI 雲雀丘以店家自己的話，介紹雲雀丘站周邊與西東京市・新座市的咖啡館、麵包店、甜點、雜貨、課程等貼近生活的店家。'],
    'ftf.more': ['ことばや、お店の名前からもさがす', 'More: search by keyword or shop name', '키워드나 가게 이름으로도 찾기', '也可依關鍵字或店名搜尋'],
    'ftf.area': ['まちから', 'By area', '지역에서', '依地區'],
    'ftf.genre': ['ジャンルから', 'By category', '장르에서', '依類別'],
    'ftf.words': ['ことばから', 'By keyword', '키워드에서', '依關鍵字'],
    'ftf.shops': ['掲載中のお店', 'Shops on GURURI', '소개 중인 가게', '刊登中的店家'],
    'search.near': ['「{q}」に近いお店を表示しています。', 'Showing shops close to “{q}”.', '“{q}”와 가까운 가게를 보여 드립니다.', '為您顯示與「{q}」相近的店家。'],
    'search.try': ['こんな言葉でも、さがせます', 'You can also try', '이런 단어로도 찾을 수 있어요', '也可以試試這些關鍵字'],
    'search.wider': ['「{q}」に当てはまるお店は、これから掲載されていきます。すべてのお店から探すと、{n}軒見つかります。', 'Shops for “{q}” will be added as GURURI grows. Searching all shops finds {n}.', '“{q}”에 해당하는 가게는 앞으로 소개될 예정입니다. 모든 가게에서 찾으면 {n}곳이 있습니다.', '符合「{q}」的店家將陸續刊登。從全部店家搜尋，可找到 {n} 家。'],
    'search.all': ['すべてのお店でさがす', 'Search all shops', '모든 가게에서 찾기', '搜尋全部店家'],
    'ft.totop': ['ページのいちばん上へ戻る', 'Back to top', '맨 위로 돌아가기', '回到頁面頂端'],
    'search.clear': ['キーワードを消す', 'Clear search', '검색어 지우기', '清除搜尋'],
    'empty.q': ['「{q}」に当てはまるお店は、これから掲載されていきます。ほかの言葉でもお試しください。', 'Shops for “{q}” will be added as GURURI grows. Please try another word.', '“{q}”에 해당하는 가게는 앞으로 소개될 예정입니다. 다른 단어로도 찾아보세요.', '符合「{q}」的店家將陸續刊登，也請試試其他關鍵字。'],
    'loading': ['お店の情報を読み込んでいます…', 'Loading shops…', '가게 정보를 불러오는 중…', '正在載入店家資訊…'],
    'empty': ['この組み合わせのお店は、これから掲載されていきます。', 'Shops for this combination will be added as GURURI grows.', '이 조건의 가게는 앞으로 소개될 예정입니다.', '符合此條件的店家將陸續刊登。'],
    'error': ['お店の情報を読み込めませんでした。時間をおいて、もう一度開いてみてください。', 'We couldn’t load the shop information. Please try again in a little while.', '가게 정보를 불러오지 못했습니다. 잠시 후 다시 열어 주세요.', '無法載入店家資訊，請稍後再試一次。'],
    'map.aria': ['{name}の場所をGoogleマップで見る（{city}）', 'See where {name} is on Google Maps ({city})', '{name} 위치를 Google 지도에서 보기 ({city})', '在 Google 地圖查看 {name} 的位置（{city}）'],
    'photo.alt': ['{name}の写真', 'Photo of {name}', '{name} 사진', '{name} 的照片'],
    'photo.prev': ['前の写真', 'Previous photo', '이전 사진', '上一張照片'],
    'photo.next': ['次の写真', 'Next photo', '다음 사진', '下一張照片'],

    'ig.title': ['街のお気に入りが、<wbr>もっと見つかるように。', 'So you can find more favorite spots around town.', '동네의 단골집을 더 많이 찾을 수 있도록.', '讓你在街區找到更多心頭好。'],
    'ig.p1': ['ぐるりには、<wbr>これからも<wbr>すてきなお店が<wbr>次々と<wbr>加わっていく予定です。', 'More wonderful shops will keep joining GURURI.', '구루리에는 앞으로도 멋진 가게들이 계속 더해질 예정입니다.', 'GURURI 之後也會陸續加入更多美好的店家。'],
    'ig.p2': ['最新のお知らせは、<wbr>Instagramから<wbr>受け取れます。', 'Get the latest news on Instagram.', '최신 소식은 Instagram에서 받아 보실 수 있습니다.', '最新消息請在 Instagram 上查看。'],
    'ig.btn': ['Instagramをフォローする', 'Follow on Instagram', 'Instagram 팔로우하기', '追蹤 Instagram'],

    'waza.title': ['人と技に<wbr>目を向けたページ<br>わざのひと', 'WAZANOHITO: a page about people and their craft', '사람과 기술에 주목한 페이지 ‘WAZANOHITO’', '關注人與技藝的頁面「WAZANOHITO」'],
    'waza.p': ['ぐるりは、<wbr>人と地域に<wbr>目を向けたページです。<wbr>人と技に<wbr><span class=\"nw\">目を向けたページが、</span><wbr><span class=\"nw\">「わざのひと」です。</span><wbr>ひとつの技に<wbr>向き合っている<wbr>方たちを、<wbr>その技とともに<wbr>紹介しています。', 'GURURI looks at people and their neighborhood. WAZANOHITO looks at people and their craft, introducing people devoted to a single craft, together with that craft.', '구루리는 사람과 지역에 주목한 페이지입니다. 사람과 기술에 주목한 페이지가 ‘WAZANOHITO’입니다. 하나의 기술과 마주하고 있는 분들을 그 기술과 함께 소개합니다.', 'GURURI 是關注人與地方的頁面。關注人與技藝的頁面則是「WAZANOHITO」，介紹專注於一項技藝的人們，以及他們的技藝。'],
    'waza.btn': ['わざのひとを見る', 'See WAZANOHITO', 'WAZANOHITO 보기', '查看 WAZANOHITO'],
    'join.title': ['<span class=\"nw\">ぐるり ひばりヶ丘への</span><span class=\"nw\">掲載をご希望の</span><span class=\"nw\">お店の方へ</span>', 'For shops interested in being featured on GURURI Hibarigaoka', '구루리 히바리가오카 게재를 희망하시는 가게 분들께', '想刊登於 GURURI Hibarigaoka 的店家'],
    'join.btn': ['掲載について見る', 'Learn about listing', '게재 안내 보기', '查看刊登說明'],

    'c.hero': ['いつもの道に、<br>寄り道をひとつ。', 'One small detour<br>on your everyday path.', '늘 다니던 길에,<br>잠깐 들를 곳 하나.', '在熟悉的路上，<br>多一個順道的去處。'],
    'c.lead1': ['毎日通る道にも、<wbr>まだ扉を開けたことのない<wbr>お店があります。', 'Even on the streets you walk every day, there are shops whose doors you have never opened.', '매일 지나는 길에도 아직 문을 열어 본 적 없는 가게가 있습니다.', '即使是每天經過的路上，也有還沒推開門走進去過的店。'],
    'c.lead2': ['<span class=\"nw\">ぐるり ひばりヶ丘は、</span><wbr>そんなお店を<wbr>ひとつずつ<wbr>紹介している<wbr>メディアです。', 'GURURI Hibarigaoka introduces those shops, one at a time.', '구루리 히바리가오카는 그런 가게를 하나씩 소개하는 미디어입니다.', 'GURURI Hibarigaoka 就是一間一間介紹這些店家的媒體。'],
    'c.values': ['ぐるりが<wbr>大切にしていること', 'What GURURI values', '구루리가 소중히 여기는 것', 'GURURI 重視的事'],
    'v1.h': ['お店の方の言葉で', 'In the shop’s own words', '가게 분들의 말 그대로', '用店家自己的話'],
    'v1.p': ['紹介文は、<wbr>お店の方からいただいた<wbr>言葉をそのまま<wbr>載せています。<wbr>店先で<wbr>少しお話を<wbr>聞くような<wbr>気持ちで、<wbr>読んでみてください。', 'We publish each introduction just as the shop wrote it. Read it as if you were chatting for a moment at the shop front.', '소개 글은 가게 분들께 받은 말을 그대로 싣고 있습니다. 가게 앞에서 잠깐 이야기를 듣는 기분으로 읽어 주세요.', '介紹文字直接刊登店家提供的話語。請用在店門口稍微聊上幾句的心情來閱讀。'],
    'v2.h': ['毎月、すこしずつ新しく', 'A little new, every month', '매달 조금씩 새롭게', '每個月，一點一點更新'],
    'v2.p': ['お店の情報は<wbr>毎月更新し、<wbr>あたらしく<wbr>加わったお店も<wbr>ご紹介しています。', 'Shop information is updated every month, and we introduce newly joined shops too.', '가게 정보는 매달 업데이트하며, 새로 합류한 가게도 소개합니다.', '店家資訊每月更新，也會介紹新加入的店家。'],
    'v3.h': ['垣根をこえて、となりに', 'Side by side, across boundaries', '경계를 넘어, 나란히', '跨越界線，比鄰而居'],
    'v3.p': ['カフェのとなりに、<wbr>かばん屋さん。<br>花屋さんのとなりに、<wbr>フォトスタジオ。<br>業種や市の<wbr>境目にとらわれず、<br>近くの気になるお店を<wbr>並べています。', 'A bag shop next to a café. A photo studio next to a flower shop. We place interesting nearby shops side by side, regardless of business type or city lines.', '카페 옆에 가방 가게, 꽃집 옆에 사진관. 업종이나 시의 경계에 얽매이지 않고, 가까이 있는 마음 가는 가게들을 나란히 소개합니다.', '咖啡館旁邊是包包店，花店旁邊是照相館。不拘業種或市界，把附近令人好奇的店家並排介紹。'],
    'view.h': ['目指している景色', 'The scene we hope for', '우리가 그리는 풍경', '我們嚮往的風景'],
    'view.p1': ['訪れた方が、<wbr>心から楽しんでくださること。', 'That everyone who visits truly enjoys their time.', '찾아오신 분들이 진심으로 즐거워하시는 것.', '讓來訪的人打從心底感到愉快。'],
    'view.p2': ['その時間が、<wbr>お店の力になり、', 'That this time becomes a source of strength for the shops,', '그 시간이 가게의 힘이 되고,', '讓這段時光成為店家的力量，'],
    'view.p3': ['まちの潤いに<wbr>つながっていくこと。', 'and brings richness to the town.', '마을을 풍요롭게 하는 것으로 이어지는 것.', '進而滋潤整個街區。'],
    'view.p4': ['ぐるりが<wbr>目指しているのは、<wbr>そんな景色です。', 'That is the scene GURURI hopes to see.', '구루리가 바라는 것은 그런 풍경입니다.', '這就是 GURURI 嚮往的風景。'],
    'text.more': ['続きを読む', 'Read more', '더 보기', '繼續閱讀'],
    'text.less': ['閉じる', 'Show less', '접기', '收合'],
    'town.h': ['まちのみなさんと、<wbr>一緒に', 'Together with our neighbors', '마을 분들과 함께', '與街坊鄰居一起'],
    'town.lead': ['ぐるりのポスターは、<wbr>地域のみなさんの<wbr>ご協力で、<wbr>まちのあちこちに<wbr>貼っていただいています。', 'Thanks to the help of people in our community, GURURI posters are up all around town.', '구루리 포스터는 지역 분들의 협력으로 마을 곳곳에 붙어 있습니다.', '在在地朋友的協助下，GURURI 的海報張貼在街區的各個角落。'],
    'town.t1.h': ['地域のお店', 'Local shops', '지역 가게', '在地店家'],
    'town.t1.p': ['掲載しているお店をはじめ、<wbr>まちのお店に。', 'At shops around town, including the ones we feature.', '소개하고 있는 가게를 비롯해 마을 가게에.', '包括我們介紹的店家在內，街上的店家。'],
    'town.t2.h': ['まちの施設', 'Places around town', '마을 시설', '街上的設施'],
    'town.t2.p': ['習い事の施設などに。', 'At places for lessons and more.', '배움터 등에.', '才藝教室等地方。'],
    'town.t3.h': ['地域の学校', 'Local schools', '지역 학교', '在地學校'],
    'town.t3.p': ['近くの学校にも、<wbr>貼っていただいています。', 'Schools nearby kindly put them up, too.', '가까운 학교에도 붙어 있습니다.', '附近的學校也幫忙張貼。'],
    'town.close': ['通りがかりに見かけたら、<wbr>QRコードから<wbr>のぞいてみてください。', 'If you spot one on your way, take a peek through the QR code.', '지나가다 보시면 QR코드로 살짝 들여다봐 주세요.', '路過時看到的話，歡迎掃描 QR 碼看看。'],
    'ht.h': ['まちのあちこちに、<wbr>ぐるりのポスター', 'GURURI posters, all around town', '마을 곳곳에 구루리 포스터', '街區各處的 GURURI 海報'],
    'ht.p': ['地域のお店や施設、<wbr>学校のご協力で、<wbr>貼っていただいています。', 'Local shops, everyday places, and schools kindly put them up for us.', '지역 가게와 시설, 학교의 협력으로 붙어 있습니다.', '在在地店家、設施與學校的協助下張貼。'],
    'ht.link': ['ぐるりについて', 'About GURURI', '구루리에 대해', '關於 GURURI'],
    'next.h': ['これから', 'What’s next', '앞으로', '接下來'],
    'next.p1': ['いつもの道も、<wbr>はじめての道も、<wbr>ちょっと<wbr>楽しくなるように。', 'So that both your everyday streets and the ones you walk for the first time feel a little more fun.', '늘 다니던 길도, 처음 걷는 길도 조금 더 즐거워지도록.', '讓熟悉的路，和第一次走的路，都變得更有趣一點。'],
    'next.p2': ['載っているお店は、<wbr>これからも<wbr>少しずつ<wbr>増えていきます。<wbr>次の寄り道を、<wbr>楽しみに<wbr>していてください。', 'We will keep adding more shops, little by little. We hope you look forward to your next detour.', '소개하는 가게는 앞으로도 조금씩 늘어날 예정입니다. 다음 들를 곳을 기대해 주세요.', '介紹的店家今後也會一點一點增加。敬請期待下一次的順道之旅。'],
    'team.h': ['<span class=\"nw\">ぐるり ひばりヶ丘の</span><span class=\"nw\">運営者</span>', 'Who runs GURURI Hibarigaoka', '구루리 히바리가오카 운영자', 'GURURI Hibarigaoka 的營運者'],
    'team.t.role': ['地域メディア', 'Local media', '지역 미디어', '在地媒體'],
    'team.t.name': ['TORIMICH', 'TORIMICH', 'TORIMICH', 'TORIMICH'],
    'team.t.sub': ['通り道', 'Torimichi', 'Torimichi', '通り道'],
    'team.t.p': ['ひばりヶ丘を<wbr>拠点に、<wbr>地域の人と技を<wbr>伝えています。<br><span class=\"nw\">ぐるり ひばりヶ丘を</span><wbr>運営しています。', 'Based in Hibarigaoka, we share the people and crafts of the area, and we run GURURI Hibarigaoka.', '히바리가오카를 거점으로 지역의 사람과 기술을 전하며, 구루리 히바리가오카를 운영하고 있습니다.', '以雲雀丘（Hibarigaoka）為據點，介紹在地的人與技藝，並經營 GURURI Hibarigaoka。'],
    'ft.op': ['運営：<span class=\"nw\">TORIMICH（通り道）</span>', 'Run by <span class=\"nw\">TORIMICH</span>', '운영: <span class=\"nw\">TORIMICH</span>', '營運：<span class=\"nw\">TORIMICH</span>'],
    'team.ig': ['ぐるりのInstagram', 'GURURI on Instagram', '구루리 Instagram', 'GURURI 的 Instagram'],
    'team.t.link': ['ウェブサイト', 'Website', '웹사이트', '網站'],
    'next.p3': ['地域の学校や<wbr>お店と一緒に、<wbr>まちで過ごす時間が<wbr>もっと楽しくなる<wbr>企画も<wbr>考えています。', 'We are also planning projects with local schools and shops to make time in town even more enjoyable.', '지역 학교, 가게와 함께 마을에서 보내는 시간이 더 즐거워지는 기획도 준비하고 있습니다.', '也正在與當地學校和店家一起，構思讓在街區度過的時光更加愉快的企劃。'],
    'cta.h': ['気になるお店が<wbr>見つかったら、<br>いつもの道の途中で、<wbr><span class=\"nw\">ふらりと寄ってみてください。</span>', 'When a shop catches your eye,<br>drop by on your usual way.', '마음에 드는 가게를 찾았다면,<br>늘 다니던 길에 훌쩍 들러 보세요.', '找到感興趣的店家時，<br>就在平常的路上順道走進去看看吧。'],
    'cta.btn': ['ぐるりを見る', 'Explore GURURI', '구루리 둘러보기', '瀏覽 GURURI']
  };

  // お店の情報に出てくる言葉（シートに訳がないときに使う）
  var WORDS = {
    'パン・お菓子': ['パン・お菓子', 'Bakery & Sweets', '빵·과자', '麵包／點心'],
    '食事・カフェ': ['食事・カフェ', 'Food & Café', '식사·카페', '餐飲／咖啡'],
    '雑貨・ギフト': ['雑貨・ギフト', 'Goods & Gifts', '잡화·선물', '雜貨／禮品'],
    '教室・体験': ['教室・体験', 'Classes & Experiences', '클래스·체험', '課程／體驗'],
    '暮らし': ['暮らし', 'Daily Life', '생활', '生活'],
    '西東京市': ['西東京市', 'Nishitokyo', '니시도쿄시', '西東京市'],
    '新座市': ['新座市', 'Niiza', '니자시', '新座市'],
    '東久留米市': ['東久留米市', 'Higashikurume', '히가시쿠루메시', '東久留米市'],
    '練馬区': ['練馬区', 'Nerima', '네리마구', '練馬區'],
    '清瀬市': ['清瀬市', 'Kiyose', '기요세시', '清瀨市'],
    '現金のみ': ['現金のみ', 'Cash only', '현금만 가능', '僅收現金'],
    '公式サイト': ['公式サイト', 'Official website', '공식 사이트', '官方網站'],
    '予約サイト': ['予約サイト', 'Reservations', '예약 사이트', '預約網站'],
    '紹介ページ': ['紹介ページ', 'Feature page', '소개 페이지', '介紹頁面'],
    'くわしく見る': ['くわしく見る', 'Learn more', '자세히 보기', '查看詳情']
  };


  // お店の名前の訳（シートに「店名_en」などがあれば、そちらが優先）。キーは日本語の店名（空白・改行を除いたもの）
  var NAMES = {
    '橋本商店': ['Hashimoto Shoten', '하시모토 상점', '橋本商店'],
    'こはるびよりふぉとスタジオ': ['Koharubiyori Photo Studio', '코하루비요리 포토 스튜디오', 'Koharubiyori 照相館'],
    'じびえ': ['Jibie', '지비에', 'Jibie'],
    '墨庵ひばりがおか教室': ['Bokuan Calligraphy School, Hibarigaoka', '보쿠안 서예교실 히바리가오카', '墨庵 雲雀丘教室'],
    '米粉パンの店コイガクボ保谷店': ['Koigakubo Rice Flour Bakery, Hoya', '쌀가루 빵집 코이가쿠보 호야점', '米粉麵包店 Koigakubo 保谷店'],
    '正心道空手ひばりヶ丘道場': ['Seishindo Karate, Hibarigaoka Dojo', '세이신도 가라테 히바리가오카 도장', '正心道空手 雲雀丘道場'],
    '100円レンタカー新座ひばりが丘店': ['100 Yen Rent-a-Car, Niiza Hibarigaoka', '100엔 렌터카 니자 히바리가오카점', '100日圓租車 新座雲雀丘店'],
    '美容室マキシム': ['Hair Salon Maxime', '미용실 막심', '美容室 Maxime'],
    'こんぺい陶': ['Konpeito', '곤페이토', 'Konpeito'],
    'ブーランジェリー・ビアリッツ': ['Boulangerie Biarritz', '불랑제리 비아리츠', 'Boulangerie Biarritz'],
    '手創りかばん工房クラクフ': ['Krakow Handmade Bag Studio', '수제 가방 공방 크라쿠프', '手作包包工坊 Krakow'],
    '稲毛屋': ['Inageya', '이나게야', '稻毛屋']
  };

  var IDX = { ja: 0, en: 1, ko: 2, zh: 3 };
  var KEY = 'gururi_lang';

  function pickInitial() {
    var q = (location.search.match(/[?&]lang=(ja|en|ko|zh)/) || [])[1];
    if (q) return q;
    // 検索エンジンの読み取り（ボット）には、?lang のないページを日本語で見せる（2026-12-04・言語ごとのページを検索に知らせるため）
    if (/bot|crawler|spider|crawling|Google-InspectionTool/i.test(navigator.userAgent || '')) return 'ja';
    try { var s = localStorage.getItem(KEY); if (s && IDX[s] !== undefined) return s; } catch (e) {}
    var n = (navigator.language || 'ja').toLowerCase();
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('ko') === 0) return 'ko';
    if (n.indexOf('zh') === 0) return 'zh';
    return 'en';
  }

  var lang = pickInitial();

  function t(key, vars) {
    var row = D[key];
    var s = row ? (row[IDX[lang]] || row[0]) : key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function shopName(ja) {
    if (lang === 'ja') return '';
    var row = NAMES[String(ja).replace(/\s+/g, '')];
    return row ? row[IDX[lang] - 1] : '';
  }
  function word(w) {
    var row = WORDS[w];
    return row ? row[IDX[lang]] : w;
  }

  // ───── 料金の表示を日付で切り替える（2026-12-13・G）─────
  // これまでのお店には、有料のプランを始める前に一店ずつ直接ご相談に伺うと約束しているため、
  // 「掲載について」の料金・プランの表は 2027年1月1日 0時（日本時間）から自動で出す（2026-12-20・G：1月16日から早めた）。
  // config.js で変えられる：pricingFrom（出し始める日時）／pricing（"auto"＝日付どおり・"show"＝いつも出す・"hide"＝いつも隠す）。
  // 確認用：ページのアドレスの最後に ?preview=plans を付けると、その画面だけ1月1日からの見え方になる
  var PRICING_FROM = '2027-01-01T00:00:00+09:00';   // 2026-12-20・G：1月16日から1月1日に早めた（新しいお店にも1月に伺うため）
  function pricingOn() {
    var c = window.GURURI_CONFIG || {}, mode = c.pricing || 'auto';
    if (/[?&]preview=plans(&|$)/.test(location.search)) return true;
    if (mode === 'show') return true;
    if (mode === 'hide') return false;
    var from = Date.parse(c.pricingFrom || PRICING_FROM);
    return !isNaN(from) && Date.now() >= from;
  }
  var PRICING = pricingOn();
  function pricingSetup() {
    if (!PRICING) return;
    document.documentElement.classList.add('pricing-on');
    document.querySelectorAll('template[data-pricing-after]').forEach(function (tpl) { tpl.parentNode.replaceChild(tpl.content.cloneNode(true), tpl); });
    document.querySelectorAll('[data-pricing-before]').forEach(function (el) { el.parentNode.removeChild(el); });
  }
  var keyOf = function (el) { return (PRICING && el.getAttribute('data-i18n-plus')) || el.getAttribute('data-i18n'); };

  function apply() {
    var meta = LANGS[IDX[lang]];
    document.documentElement.lang = meta.html;
    var page = document.body.getAttribute('data-page');
    if (page && D['title.' + page]) document.title = t('title.' + page + (PRICING && D['title.' + page + '.plus'] ? '.plus' : ''));   // 訳のないページ（特商法など）は、HTML の題のまま（2026-12-23）
    // 言語ごとのページ（?lang=en など）では、説明文と canonical をその言語のページに合わせる（2026-12-04）
    var md = document.querySelector('meta[name="description"]');
    if (md) {
      if (!md.getAttribute('data-ja')) md.setAttribute('data-ja', md.getAttribute('content'));
      md.setAttribute('content', lang !== 'ja' && D['desc.' + page] ? t('desc.' + page) : md.getAttribute('data-ja'));
    }
    var cn = document.querySelector('link[rel="canonical"]');
    if (cn) {
      if (!cn.getAttribute('data-ja')) cn.setAttribute('data-ja', cn.getAttribute('href'));
      var ql = (location.search.match(/[?&]lang=(en|ko|zh)(&|$)/) || [])[1];
      cn.setAttribute('href', ql && ql === lang ? cn.getAttribute('data-ja') + '?lang=' + ql : cn.getAttribute('data-ja'));
    }
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.innerHTML = t(keyOf(el)); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) { el.setAttribute('alt', t(el.getAttribute('data-i18n-alt'))); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    // 日本語以外は、英語ページ用の GURURI ロゴにする
    document.querySelectorAll('img[data-logo]').forEach(function (img) {
      var white = img.getAttribute('data-logo') === 'white';
      img.src = 'assets/' + (lang === 'ja' ? 'logo' : 'logo-en') + (white ? '-white' : '') + '.svg';
    });
    document.querySelectorAll('select.lang-select').forEach(function (sel) { sel.value = lang; });
    document.dispatchEvent(new CustomEvent('gururi:lang', { detail: lang }));
  }

  function set(code) {
    if (IDX[code] === undefined) return;
    lang = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    // 言語を選び直したら、URL にも ?lang を付ける（そのまま共有しても同じ言語で開くように）。日本語では外す
    try {
      var up = new URLSearchParams(location.search);
      if (code === 'ja') up.delete('lang'); else up.set('lang', code);
      var rest = up.toString();
      history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    } catch (e) {}
    apply();
  }

  window.GURURI_I18N = {
    get lang() { return lang; },
    allWords: function (list) { return list.filter(Boolean).map(function (w) { return (WORDS[w] || [w]).join(' '); }).join(' '); },
    allNames: function (ja) { return (NAMES[String(ja).replace(/\s+/g, '')] || []).join(' '); },
    t: t, word: word, set: set, shopName: shopName, pricing: PRICING,
    suffix: function () { return lang === 'ja' ? '' : '_' + lang; }
  };

  function init() {
    document.querySelectorAll('select.lang-select').forEach(function (sel) {
      sel.innerHTML = LANGS.map(function (l) { return '<option value="' + l.code + '">' + l.label + '</option>'; }).join('');
      sel.addEventListener('change', function () { set(sel.value); });
    });
    pricingSetup();
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// いちばん下のロゴを押すと、同じページのいちばん上へ戻る（2026-11-20・G指示）
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-totop]');
  if (!a) return;
  e.preventDefault();
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  // キーボードで押したときだけ、ページの先頭（ロゴ）に操作の位置を移す。
  // 指やマウスで押したときは移さない（移すと、iPhone でロゴに緑の枠が出てしまうため。2026-11-21）
  if (e.detail === 0) {
    var first = document.querySelector('header a, header button');
    if (first) first.focus({ preventScroll: true });
  }
});
