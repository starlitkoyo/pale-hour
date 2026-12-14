/* PALE HOUR — 無料体験「ひとつの問いを試す」
   テーマ選択 → 場面を読んで選ぶ → ちがう視点を読む → 条件を一文にする → コピー／やり直し
   ・回答は外部送信しない／localStorage等にも保存しない（ページ内の変数だけ）
   ・ブラウザの「戻る」で1つ前の段階に戻れる（URLの#で段階を持つ）
   ・既存の恋愛フェーズ診断とは別物。採点はしない */
(function () {
  "use strict";
  var root = document.getElementById("trial");
  if (!root) return;
  var LIVE = root.getAttribute("data-live");
  var R = root.getAttribute("data-root");
  var panel = document.getElementById("panel");
  var bars = document.querySelectorAll("#progress span");
  var plabel = document.getElementById("progressLabel");

  var THEMES = {
    love: { name: "Love", jp: "恋愛・パートナーシップ", lead: "この関係を続けるために、何を話し合いたい？" },
    work: { name: "Work", jp: "仕事・キャリア", lead: "収入が増えても、引き受けたくない仕事は？" },
    life: { name: "Life", jp: "生き方・人間関係", lead: "家族の期待と自分の希望が違うとき、何を優先する？" }
  };

  /* 場面はすべて架空。各選択肢に「その選び方を大切にする人の、いちばん良い理由」を持たせる */
  var SCENES = {
    love: [
      {
        title: "日曜、会えるかも",
        text: ["木曜の夜。彼から「日曜、会えるかも。また連絡する」とメッセージが来た。", "あなたには、日曜に観たい映画がある。席の予約は金曜の夜まで。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "映画を予約する", d: "先に自分の予定を入れる", view: "先に予定を入れる人は、会えなかった日曜に自分を責めずにすむことを大事にしています。会いたい気持ちは、次の約束で伝えればいいと考えます。", act: "映画を予約して、会う日は別に相談する" },
          { t: "もう少し待つ", d: "会える可能性を残しておく", view: "待つ人は、会える可能性を大事にしています。待つこと自体は悪いことではありません。苦しくなるのは、いつまで待つかを決めていないときです。", act: "日曜の予定を空けておく" },
          { t: "いつ分かるか、彼に聞く", d: "自分の都合も伝える", view: "聞く人は、相手の都合と自分の都合を同じ重さで扱おうとしています。「金曜の夜までに分かると嬉しい」と伝えるのは、責めることとは違います。", act: "金曜の夜までに分かるか、彼に聞く" }
        ],
        premise: "「会えるかも」は、約束ですか。それとも、まだ予定になっていないものですか。",
        hint: { cond: "例：金曜の夜までに決まっていない", check: "例：彼が次に会える日" }
      },
      {
        title: "彼の転勤",
        text: ["付き合って2年の彼に、春から大阪への転勤が決まった。「一緒に来てほしい」と言われた。", "あなたは今の職場で、来年からチームを任される予定になっている。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "ついていく", d: "一緒に暮らすことを選ぶ", view: "ついていく人は、同じ家で暮らして初めて分かることを大事にしています。仕事は場所を変えても続けられる部分がある、と考えます。", act: "大阪で一緒に暮らす" },
          { t: "今の仕事を続けて、離れて付き合う", d: "積み上げてきた仕事を守る", view: "残る人は、ここで積み上げた仕事と自分の役割を大事にしています。離れても関係は続けられるし、続かないなら、それも大事な答えだと考えます。", act: "今の仕事を続けて、離れて付き合う" },
          { t: "まだ決めない", d: "先に確かめたいことがある", view: "保留にする人は、足りない情報のまま決めないことを大事にしています。ただし保留は、何をいつまでに確かめるかを決めたときにだけ、前に進む保留になります。", act: "確かめるまで、返事を待ってもらう" }
        ],
        premise: "「ついていく」と「今の仕事を辞める」は、本当にセットですか。",
        hint: { cond: "例：週3日以上、今の仕事を続けられる", check: "例：在宅勤務ができるかどうか" }
      }
    ],
    work: [
      {
        title: "月5万円の追加",
        text: ["フリーランスで働くあなたに、取引先から追加の依頼が来た。報酬は月にあと5万円。", "条件は「平日の夜もすぐ返信できること」。今は夜を、勉強と休む時間にしている。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "引き受ける", d: "収入と信頼を優先する", view: "引き受ける人は、収入の安定と、取引先からの信頼を大事にしています。忙しい時期を区切って受けるなら、夜の時間は後から取り戻せると考えます。", act: "この依頼を引き受ける" },
          { t: "返信できる時間を交渉する", d: "条件のほうを動かす", view: "交渉する人は、仕事と夜の時間の両方を手放さないことを大事にしています。「すぐ返信」は、話してみると相手にとって必須でないこともあります。", act: "返信できる時間を決めてから引き受ける" },
          { t: "今回は見送る", d: "今の暮らし方を守る", view: "見送る人は、勉強と休む時間がこの先の仕事を支えている、と考えています。断ることで、本当に受けたい仕事の時間を空けておけます。", act: "今回は見送る" }
        ],
        premise: "「すぐ返信」は、相手が本当に必要としていることですか。それとも、確かめていない思い込みですか。",
        hint: { cond: "例：夜の返信が21時まででよい", check: "例：夜の連絡が必要になる理由" }
      },
      {
        title: "年収80万円の誘い",
        text: ["前の上司から「新しい会社に来ないか」と誘われた。年収は今より80万円上がる。", "ただ今の会社では、来年から週3日の在宅勤務ができることになっている。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "誘いを受ける", d: "収入と新しい挑戦を選ぶ", view: "移る人は、収入が増えることで選べるようになる暮らしと、新しい環境で伸びる力を大事にしています。", act: "新しい会社に移る" },
          { t: "今の会社に残る", d: "働き方を選ぶ", view: "残る人は、通勤しない3日間で取り戻せる時間と体力を大事にしています。収入は、時間と引き換えに増やさなくてもいいと考えます。", act: "今の会社に残る" },
          { t: "条件を聞いてから決める", d: "情報をそろえる", view: "先に聞く人は、比べる材料がそろっていないまま決めないことを大事にしています。働き方も、交渉できる条件の一つです。", act: "条件を聞いてから決める" }
        ],
        premise: "年収が上がることで、あなたが本当に手に入れたいものは何ですか。",
        hint: { cond: "例：新しい会社でも週2日は在宅にできる", check: "例：在宅勤務と残業の実際" }
      }
    ],
    life: [
      {
        title: "「安定してほしい」",
        text: ["会社を辞めて、好きな仕事で独立したいと考えている。", "親に話すと「安定した仕事にしてほしい」と言われた。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "親が納得するまで待つ", d: "家族の安心を先にする", view: "待つ人は、家族と気持ちよく関わり続けることを大事にしています。急がないことで、準備の時間も取れると考えます。", act: "親が納得するまで、独立を待つ" },
          { t: "親の考えは聞いたうえで、独立する", d: "自分の人生を自分で選ぶ", view: "独立する人は、親を大切に思うことと、親の望む通りに生きることは別だと考えています。心配には、結果と説明で応えようとします。", act: "独立する" },
          { t: "会社に残りながら、小さく始める", d: "試してから決める", view: "小さく始める人は、やってみないと分からないことを大事にしています。失敗しても戻れる形で試すと、親の心配にも、自分の不安にも答えられます。", act: "会社に残りながら、小さく始める" }
        ],
        premise: "親が言う「安定」と、あなたが考える「安定」は、同じ意味ですか。",
        hint: { cond: "例：半年間、副業で月5万円になった", check: "例：親がいちばん心配していること" }
      },
      {
        title: "地元に帰ってきたら",
        text: ["母から「そろそろ地元に帰ってきたら」と言われた。最近、母は体調を崩しがちだ。", "今の街には、仲のいい友人と、続けたい仕事がある。"],
        q: "あなたなら、どうする？",
        options: [
          { t: "地元に帰る", d: "家族のそばにいる", view: "帰る人は、いま一緒にいられる時間は後から取り戻せない、と考えています。仕事や友人との関わり方は、場所が変わっても作り直せると考えます。", act: "地元に帰る" },
          { t: "今の街に残る", d: "自分の暮らしを続ける", view: "残る人は、自分の暮らしが安定していることが、結果的に家族の支えにもなると考えています。離れていても、できる関わり方を探します。", act: "今の街に残る" },
          { t: "帰る回数を増やしてみる", d: "小さく試す", view: "回数を増やす人は、いきなり大きく決めずに、自分と母に何が合うかを試すことを大事にしています。試した結果が、次の判断の材料になります。", act: "帰る回数を増やして、3か月試す" }
        ],
        premise: "母が本当に望んでいるのは「帰ってくること」ですか。それとも「安心できること」ですか。",
        hint: { cond: "例：月に一度帰っても、母の不安が減らない", check: "例：母がいちばん不安に思っていること" }
      }
    ]
  };

  /* 状態はこの変数だけ（保存しない） */
  var S = { theme: null, idx: 0, choice: null, cond: "", act: "", date: "", check: "" };
  var STEPS = ["theme", "scene", "views", "sentence"];
  var LABELS = ["1／4　テーマを選ぶ", "2／4　場面を読んで、選ぶ", "3／4　ちがう視点を読む", "4／4　条件を一文にする"];

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  /* アクセス解析（本番のGA4だけ）：送るのはテーマ名だけ。書いた文・選んだ答えは送らない */
  function track(name, params) { if (window.gtag) window.gtag("event", name, params || {}); }
  function scene() { return SCENES[S.theme][S.idx]; }
  function go(step, replace) {
    var url = "#" + step;
    if (replace) history.replaceState({ step: step }, "", url);
    else history.pushState({ step: step }, "", url);
    render(step);
  }
  function setProgress(i) {
    bars.forEach(function (b, j) { b.classList.toggle("on", j <= i); });
    plabel.textContent = LABELS[i];
  }
  function focusHead() {
    var h = panel.querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    var top = root.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo(0, top);
  }
  function backBtn() {
    return el("button", { type: "button", class: "btn btn--ghost", onclick: function () { history.back(); } }, ["戻る"]);
  }

  /* --- 1. テーマ --- */
  function renderTheme() {
    setProgress(0);
    var list = el("div", { class: "choices", role: "group", "aria-label": "テーマ" });
    Object.keys(THEMES).forEach(function (k) {
      var t = THEMES[k];
      list.appendChild(el("button", {
        type: "button", class: "choice", "aria-pressed": S.theme === k ? "true" : "false",
        onclick: function () { S.theme = k; S.idx = 0; S.choice = null; resetSentence(); track("trial_theme", { theme: k }); go("scene"); }
      }, [el("span", { class: "choice__t", text: t.name + "｜" + t.jp }), el("span", { class: "choice__d", text: t.lead })]));
    });
    panel.replaceChildren(
      el("h2", { text: "いま、いちばん近い迷いは？" }),
      el("p", { class: "lead", text: "どれを選んでも、あとから別のテーマに替えられます。" }),
      list
    );
  }

  /* --- 2. 場面と選択 --- */
  function renderScene() {
    setProgress(1);
    var sc = scene();
    var box = el("div", { class: "scene" }, [el("span", { class: "scene__tag", text: THEMES[S.theme].name + "｜架空の場面" })]);
    sc.text.forEach(function (p, i) { box.appendChild(el("p", { class: i ? "mt-s" : "" , text: p })); });
    var list = el("div", { class: "choices", role: "group", "aria-label": "あなたの選択" });
    sc.options.forEach(function (o, i) {
      list.appendChild(el("button", {
        type: "button", class: "choice", "aria-pressed": S.choice === i ? "true" : "false",
        onclick: function () { if (S.choice !== i) resetSentence(); S.choice = i; S.act = o.act; go("views"); }
      }, [el("span", { class: "choice__t", text: o.t }), el("span", { class: "choice__d", text: o.d })]));
    });
    var other = SCENES[S.theme].length > 1 ? el("button", { type: "button", class: "btn btn--ghost", onclick: function () {
      S.idx = (S.idx + 1) % SCENES[S.theme].length; S.choice = null; resetSentence(); go("scene", true);
    } }, ["別の場面にする"]) : null;
    panel.replaceChildren(
      el("h2", { text: sc.title }),
      box,
      el("p", { class: "ask", text: sc.q }),
      list,
      el("div", { class: "trial-nav" }, [backBtn(), other])
    );
  }

  /* --- 3. ちがう視点 --- */
  function renderViews() {
    setProgress(2);
    var sc = scene(), mine = sc.options[S.choice];
    var wrap = el("div", null, [
      el("div", { class: "view view--yours" }, [el("h3", { text: "あなたの選択「" + mine.t + "」の、いちばん良い理由" }), el("p", { text: mine.view })])
    ]);
    wrap.appendChild(el("p", { class: "mt-m note", text: "ちがう選び方をした人は、こう考えています。" }));
    sc.options.forEach(function (o, i) {
      if (i === S.choice) return;
      wrap.appendChild(el("div", { class: "view" }, [el("h3", { text: "「" + o.t + "」を選ぶ人" }), el("p", { text: o.view })]));
    });
    panel.replaceChildren(
      el("h2", { text: "ちがう立場から、もう一度見る" }),
      el("p", { class: "lead", text: "どれが正しいかではなく、それぞれが何を大切にしているかを読みます。" }),
      wrap,
      el("p", { class: "ask", text: "前提を問い直す：" + sc.premise }),
      el("div", { class: "trial-nav" }, [backBtn(), el("button", { type: "button", class: "btn btn--primary", onclick: function () { go("sentence"); } }, ["条件を一文にする"])])
    );
  }

  /* --- 4. 条件の一文 --- */
  function resetSentence() { S.cond = ""; S.act = ""; S.date = ""; S.check = ""; }
  function sentenceText() {
    var b = function (v) { return v && v.trim() ? v.trim() : "＿＿＿"; };
    return b(S.cond) + "なら、私は" + b(S.act) + "。" + b(S.date) + "までに、" + b(S.check) + "を確かめる。";
  }
  function field(id, label, key, hint, inputmode) {
    var input = el("input", { id: id, type: "text", value: S[key], autocomplete: "off", placeholder: hint || "" });
    if (inputmode) input.setAttribute("inputmode", inputmode);
    input.addEventListener("input", function () { S[key] = input.value; paintSentence(); });
    return el("div", { class: "field" }, [el("label", { for: id, text: label }), input]);
  }
  var outEl, toast;
  function paintSentence() {
    outEl.replaceChildren();
    var parts = [[S.cond, "なら、私は"], [S.act, "。"], [S.date, "までに、"], [S.check, "を確かめる。"]];
    parts.forEach(function (p) {
      var v = p[0] && p[0].trim();
      outEl.appendChild(el("span", { class: v ? "" : "blank", text: v || "＿＿＿" }));
      outEl.appendChild(document.createTextNode(p[1]));
    });
  }
  function copy() {
    var txt = sentenceText();
    track("trial_copy", { theme: S.theme });
    function done(ok) { toast.textContent = ok ? "コピーしました。メモやノートに貼っておけます。" : "コピーできませんでした。文を長押しして選択してください。"; }
    /* 先に同期の方法で試し（押した直後でないと許可されない環境があるため）、だめならClipboard APIを1秒だけ待つ */
    if (fallback(txt)) { done(true); return; }
    if (navigator.clipboard && window.isSecureContext) {
      var settled = false;
      var t = setTimeout(function () { if (!settled) { settled = true; done(false); } }, 1000);
      navigator.clipboard.writeText(txt).then(
        function () { if (!settled) { settled = true; clearTimeout(t); done(true); } },
        function () { if (!settled) { settled = true; clearTimeout(t); done(false); } });
    } else done(false);
  }
  function fallback(txt) {
    var ta = el("textarea", { readonly: "" }); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }
  function nextPaths() {
    var box = el("div", { class: "next-paths" }, [el("h3", { text: "続けるなら" })]);
    var ul = el("ul", { class: "list-dash" });
    function li(href, text, ext) { var a = el("a", { class: "textlink", href: href, text: text }); if (ext) a.setAttribute("rel", "noopener"); ul.appendChild(el("li", null, [a])); }
    if (S.theme === "love") {
      li(LIVE + "/diagnosis/#quiz", "いまの恋愛の状態を見る（恋愛フェーズ診断・無料6問）", true);
      li(R + "contact/index.html#consult", "決めることを1つに絞る（個別相談60分・10,000円）");
      li(R + "themes/love/index.html", "Loveのテーマを読む");
    } else if (S.theme === "work") {
      li(LIVE + "/journal/love-and-career/", "記事：恋愛の先にある、私のキャリア", true);
      li(R + "themes/work/index.html", "Workのテーマを読む");
    } else {
      li(LIVE + "/journal/boundaries/", "記事：境界線を持つということ", true);
      li(R + "themes/life/index.html", "Lifeのテーマを読む");
    }
    li(R + "program/index.html", "3か月の講座を見る");
    box.appendChild(ul);
    return box;
  }
  function renderSentence() {
    setProgress(3);
    var sc = scene();
    if (!S.act) S.act = sc.options[S.choice].act;
    outEl = el("p", { class: "sentence", "aria-live": "polite", "aria-label": "あなたの一文" });
    toast = el("p", { class: "toast", role: "status" });
    panel.replaceChildren(
      el("h2", { text: "選ぶための条件を、一文にする" }),
      el("p", { class: "lead", text: "答えを出さなくても大丈夫です。どんな条件なら選べるのか、決める前に何を確かめるのかを書きます。" }),
      field("f-cond", "どんな条件なら", "cond", sc.hint.cond),
      field("f-act", "私は、どうする（選んだ答えが入っています。書き換えられます）", "act", ""),
      field("f-date", "いつまでに", "date", "例：今週の金曜"),
      field("f-check", "何を確かめる", "check", sc.hint.check),
      outEl,
      el("div", { class: "trial-nav" }, [
        backBtn(),
        el("div", { class: "btns" }, [
          el("button", { type: "button", class: "btn btn--primary", onclick: copy }, ["一文をコピー"]),
          el("button", { type: "button", class: "btn btn--ghost", onclick: function () { S = { theme: null, idx: 0, choice: null, cond: "", act: "", date: "", check: "" }; go("theme"); } }, ["最初からやり直す"])
        ])
      ]),
      toast,
      nextPaths()
    );
    paintSentence();
  }

  function render(step) {
    /* 状態が足りない段階に直接来たら、足りるところまで戻す */
    if (step !== "theme" && !S.theme) step = "theme";
    if ((step === "views" || step === "sentence") && S.choice === null) step = S.theme ? "scene" : "theme";
    if (step === "theme") renderTheme();
    else if (step === "scene") renderScene();
    else if (step === "views") renderViews();
    else renderSentence();
    focusHead();
  }

  window.addEventListener("popstate", function (e) {
    render((e.state && e.state.step) || (location.hash.slice(1) || "theme"));
  });

  /* 入口：?theme=love などで来たら、場面から始める */
  var m = location.search.match(/[?&]theme=(love|work|life)/);
  history.replaceState({ step: "theme" }, "", location.pathname + location.search + "#theme");
  if (m) { S.theme = m[1]; track("trial_theme", { theme: m[1], from: "theme_page" }); go("scene"); }
  else { renderTheme(); setProgress(0); }
})();
