/* 人生の現在地診断（2026-12-17・試作版）
   5つの力を2問ずつ（0〜3点）。合計がいちばん低い力＝これから育てるテーマ＝タイプ。いちばん高い力＝強み。
   同点のときは、本人に選んでもらう。 */
(function () {
  "use strict";
  var root = document.getElementById("dqStage");
  if (!root) return;
  var AX = ["mind", "decide", "act", "talk", "future"];
  var AXN = { mind: "精神的自立", decide: "自己決定力", act: "行動的自立", talk: "思いやりと対話力", future: "未来志向" };
  // [軸, 質問, [[点, 答え]...]]  答えの並びは、点の順にならないようにしている
  var Q = [
    ["mind", "夜、気になる人からの返信が来ません。あなたは。", [[1, "気にしないふりをして、何度も画面を見る"], [3, "返信は返信として置いておき、自分の夜を過ごす"], [0, "返信が来るまで、ほかのことが手につかない"], [2, "理由を少し考えてから、自分のことに戻る"]]],
    ["decide", "付き合っている人の転勤が決まりました。ついていくかを考えるとき、最初にするのは。", [[0, "相手がどうしてほしいかを聞く"], [2, "良い点と困る点を書き出す"], [1, "周りの人に、どう思うか聞いて回る"], [3, "自分が譲れないことを決めてから、話し合う"]]],
    ["talk", "好きな人と、結婚やお金の考えが違いました。", [[2, "自分の考えを伝える"], [0, "嫌われたくないので、合わせる"], [3, "なぜそう思うのかを聞いてから、自分の考えも伝える"], [1, "この話は、もうしないようにする"]]],
    ["act", "「この恋愛、このままでいいのかな」と思ったとき。", [[1, "友達に話して、少し楽になって終わる"], [3, "日にちを決めて、相手と話す"], [2, "相手に話したいことを書き出してみる"], [0, "考えないようにして、いつも通り過ごす"]]],
    ["future", "3年後の自分の暮らしを思い浮かべると。", [[2, "仕事か暮らしのどちらかは、具体的に浮かぶ"], [1, "ぼんやりとした理想はある"], [3, "仕事も暮らしもお金も、自分の言葉で話せる"], [0, "相手しだいなので、想像しにくい"]]],
    ["mind", "大切な人の機嫌が悪そうです。", [[0, "私が何かしたのかもと、自分を責める"], [3, "相手の気分と自分の気分を分けて、必要なら聞く"], [1, "機嫌が戻るように、相手に合わせる"], [2, "気になるけれど、少し時間を置く"]]],
    ["decide", "「結婚するなら、どんな人がいい？」と聞かれたら。", [[2, "大事にしたいことが、いくつか言える"], [0, "親や周りが安心しそうな人を思い浮かべる"], [1, "「いい人なら」と答えて、条件は考えたことがない"], [3, "譲れないことと、その理由まで言える"]]],
    ["act", "前から行きたかった場所があります。でも、一緒に行く人がいません。", [[3, "もう予定に入れている"], [1, "調べるところで止まっている"], [0, "一緒に行ける人ができるまで待つ"], [2, "日にちが合えば、一人でも行く"]]],
    ["talk", "約束の時間に、相手が遅れてきました。本当は悲しかったとき。", [[1, "態度で分かってもらおうとする"], [2, "「悲しかった」と伝える"], [0, "「全然いいよ」と言って、あとで落ち込む"], [3, "「悲しかった」と伝えて、相手の事情も聞く"]]],
    ["future", "思いがけず、10万円が入りました。", [[1, "使い道を決められず、そのまま置いておく"], [3, "この先やりたいことから考えて、使い道を決める"], [0, "いつのまにか使っている"], [2, "貯める分と、楽しむ分に分ける"]]]
  ];
  var STRONG = {
    mind: "相手の反応と、自分の価値を分けて考えられます。誰かの機嫌が悪い日でも、自分の時間を守れる人です。",
    decide: "迷ったときに、自分の基準へ戻れます。周りの意見を聞いても、最後は自分で選べる人です。",
    act: "考えたことを、実際の予定や行動に移せます。動いてみてから直せるので、止まっている時間が短い人です。",
    talk: "自分の気持ちを伝えながら、相手の話も聞けます。意見が違っても、関係を終わらせずに話せる人です。",
    future: "今の出来事を、数年先の暮らしとつなげて考えられます。目の前の感情だけで決めない人です。"
  };
  var T = {
    mind: {
      name: "Midnight", theme: "相手の反応と、自分の価値を分ける",
      can: "人の気持ちの変化に、早く気づけるところがあります。その細やかさを自分にも向けられるようになると、相手の機嫌がどうでも、自分の一日を自分で決められます。",
      today: ["今日の予定をひとつ、誰の返事も待たずに決める", "返信が気になったら、時刻と、そのとき本当はしたかったことを1行書く"],
      week: "1週間分を読み返して、気分が変わった場面に共通することを1つ見つけます。",
      read: ["返信が来ない夜に、自分へ戻るために", "reply-night"], lec: "02「返信を待つ時間に、何を測っているのか」"
    },
    decide: {
      name: "Moonlight", theme: "自分の基準を、言葉にする",
      can: "いろいろな人の考えを受け取れるところがあります。そこに自分の基準がひとつ加わると、集めた意見を材料にして、自分で選べるようになります。",
      today: ["最近迷ったことを1つ選び、誰にも聞かずに「今の答え」を1行で書く", "その横に、そう思った理由を1つ書く"],
      week: "恋愛でも仕事でも使える「譲れないこと」を3つ書きます。あとで変えてもかまいません。",
      read: ["彼に嫌われないことより、大切にしたいこと", "being-liked"], lec: "11「価値観を、恋愛・仕事・お金の選択に当てる」"
    },
    act: {
      name: "Horizon", theme: "考えたことを、小さく試す",
      can: "動く前によく考えられるところがあります。試す大きさを小さくすると、その慎重さを保ったまま、現実を動かせるようになります。",
      today: ["先延ばしにしていることを1つ選び、15分で終わる大きさにする", "その15分を、カレンダーに入れる"],
      week: "ひとりで行きたかった場所に、日にちを決めて行ってみます。",
      read: ["恋愛の先にある、私のキャリア", "love-and-career"], lec: "12「90日の小さな実験と、振り返り」"
    },
    talk: {
      name: "Dawn", theme: "伝えることと、聞くことを両方する",
      can: "関係をこわさないように、相手を気づかえるところがあります。自分の気持ちも同じ重さで扱えると、我慢に頼らない関係をつくれます。",
      today: ["今日あったことを「私は、◯◯がうれしかった／悲しかった」の形で1つ書く", "言えそうなら、うれしかったことから相手に伝える"],
      week: "考えの違う人に「どうしてそう思うの？」と1回聞いて、答えを自分の言葉で返してみます。",
      read: ["境界線を持つということ", "boundaries"], lec: "08「聞く、問う、思いやりを持って伝える」"
    },
    future: {
      name: "Morning", theme: "数年先の暮らしを、自分で描く",
      can: "今の生活や、目の前の人を大切にできるところがあります。数年先の暮らしが見えてくると、今日の選択に理由を持てるようになります。",
      today: ["3年後の平日の朝を、5行で書く。どこで起きて、誰がいて、何の仕事へ向かうか", "その中で、ひとりでも始められることに丸をつける"],
      week: "丸をつけたものを1つ、来月の予定に入れます。",
      read: ["恋愛の先にある、私のキャリア", "love-and-career"], lec: "10「成功、自由、豊かさ。お金と自立」"
    }
  };
  var WANT = [
    ["free", "まずは、無料の読み物でひとりで考えたい"],
    ["study", "自分のペースで、恋愛と自分について学びたい"],
    ["academy", "考えの違う人と話して、視野を広げたい"],
    ["private", "恋愛も仕事もお金も、人生全体を形にしたい"],
    ["unsure", "まだ分からない"]
  ];
  var NEXT = {
    study: ["Pale Study", "study", "動画講義12本とワークブックで、ひとりで進めるプログラムです。"],
    academy: ["Pale Academy", "academy", "4〜6名の対話を3か月続ける、Pale Hourの中心のプログラムです。"],
    "private": ["Pale Private", "private", "対話に加えて、価値観と人生の計画を個別に形にするプログラムです。"]
  };
  var ans = [], picked = [], step = 0, tie = null, want = null, busy = false;

  function ev(name, p) { try { if (window.gtag) window.gtag("event", name, p); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function scores() {
    var s = {}; AX.forEach(function (a) { s[a] = 0; });
    Q.forEach(function (q, i) { s[q[0]] += ans[i]; });
    return s;
  }
  function lows(s) { var m = Math.min.apply(null, AX.map(function (a) { return s[a]; })); return AX.filter(function (a) { return s[a] === m; }); }

  function ask(label, done, question, opts, sel, onPick, onBack) {
    root.textContent = "";
    var bar = el("div", "dq__bar"), fill = el("i"); fill.style.width = Math.round(done * 100) + "%"; bar.appendChild(fill);
    var q = el("h3", "dq__q", question); q.tabIndex = -1; q.id = "dqQ";
    var box = el("div", "dq__opts"); box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", "dqQ");
    opts.forEach(function (o, i) {
      var b = el("button", "dq__opt" + (sel === i ? " is-on" : ""), o); b.type = "button";
      b.setAttribute("aria-pressed", sel === i ? "true" : "false");
      b.addEventListener("click", function () {
        if (busy) return; busy = true;
        box.querySelectorAll("button").forEach(function (x) { x.classList.remove("is-on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("is-on"); b.setAttribute("aria-pressed", "true");
        setTimeout(function () { busy = false; onPick(i); }, 260);
      });
      box.appendChild(b);
    });
    root.append(el("p", "dq__no", label), bar, q, box);
    if (onBack) { var k = el("button", "dq__back", "前の質問に戻る"); k.type = "button"; k.addEventListener("click", function () { if (!busy) onBack(); }); root.appendChild(k); }
  }
  function focusQ() { var q = document.getElementById("dqQ"); if (q) q.focus({ preventScroll: true }); keepTop(); }
  function keepTop() { var r = document.getElementById("dq").getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) document.getElementById("quiz").scrollIntoView({ block: "start" }); }

  function showQ(move) {
    var q = Q[step];
    ask("Question " + (step + 1) + " / " + Q.length, step / (Q.length + 1), q[1], q[2].map(function (o) { return o[1]; }), picked[step],
      function (i) {
        if (step === 0 && ans.length === 0) ev("diagnosis_start", {});
        ans[step] = q[2][i][0]; picked[step] = i;
        if (step < Q.length - 1) { step++; showQ(true); } else { afterQ(); }
      }, step > 0 ? function () { step--; showQ(true); } : null);
    if (move) focusQ();
  }
  function afterQ() {
    var l = lows(scores());
    if (l.length === 1) { tie = l[0]; showWant(); return; }
    ask("育てるテーマが並びました", Q.length / (Q.length + 1), "この中で、今いちばん気になるものを選んでください。", l.map(function (a) { return T[a].theme; }), null,
      function (i) { tie = l[i]; showWant(); }, function () { step = Q.length - 1; showQ(true); });
    focusQ();
  }
  function showWant() {
    ask("最後の質問", Q.length / (Q.length + 1), "これから、何を深めたいですか。", WANT.map(function (w) { return w[1]; }), null,
      function (i) { want = WANT[i][0]; result(); }, function () { step = Q.length - 1; showQ(true); });
    focusQ();
  }
  function list(items) { var u = el("ul", "dr__list"); items.forEach(function (t) { u.appendChild(el("li", null, t)); }); return u; }
  function sec(no, title) { var s = el("section", "dr__sec"); s.append(el("p", "dr__en en", no), el("h4", null, title)); return s; }
  function link(text, href, cls) { var a = el("a", cls || "textlink", text); a.href = href; return a; }

  function result() {
    var s = scores(), t = T[tie], base = root.closest("#dq").dataset.base || "/";
    ev("diagnosis_complete", { diagnosis_type: t.name, diagnosis_interest: want });
    ev("diagnosis_interest_" + want, { diagnosis_type: t.name });
    var rest = AX.filter(function (a) { return a !== tie; });
    var top = Math.max.apply(null, rest.map(function (a) { return s[a]; }));
    var strong = rest.filter(function (a) { return s[a] === top; }).slice(0, 2);
    root.textContent = "";
    var h = el("div", "dr__head");
    var n = el("h3", "dr__name en", t.name); n.tabIndex = -1; n.id = "dqQ";
    h.append(el("p", "dq__no", "あなたの、これから育てるテーマ"), n, el("p", "dr__theme", t.theme));
    root.appendChild(h);

    var a = sec("Strength", "今ある強み");
    strong.forEach(function (x) { var p = el("p"); p.append(el("b", "dr__ax", AXN[x]), document.createTextNode(STRONG[x])); a.appendChild(p); });
    var b = sec("Possibility", "ここから広がる可能性"); b.appendChild(el("p", null, t.can));
    var g = el("div", "dr__bars");
    AX.forEach(function (x) {
      var r = el("div", "dr__bar" + (x === tie ? " is-theme" : "")), tr = el("span", "dr__track"), f = el("i");
      f.style.width = (14 + s[x] / 6 * 86) + "%"; tr.appendChild(f); tr.setAttribute("aria-hidden", "true");
      r.append(el("span", null, AXN[x] + (x === tie ? "（育てるテーマ）" : "")), tr); g.appendChild(r);
    });
    b.append(g, el("p", "dr__small", "線の長さは、今回の答えに出ていた量です。能力の点数ではありません。"));
    var c = sec("Today", "今日からできること"); c.append(list(t.today), el("p", "dr__week", "1週間たったら：" + t.week));
    var d = sec("Next", "次の学び");
    var p1 = el("p"); p1.append(el("b", "dr__ax", "無料で読む"), link(t.read[0], base + "journal/" + t.read[1] + "/")); d.appendChild(p1);
    var p2 = el("p"); p2.append(el("b", "dr__ax", "このテーマの講義"), document.createTextNode(t.lec + "（準備中）　"), link("12本の目次を見る", base + "method/#curriculum")); d.appendChild(p2);
    if (NEXT[want]) {
      var x = NEXT[want], p3 = el("p");
      p3.append(el("b", "dr__ax", "選んだ答えに近いもの"), document.createTextNode(x[2] + "今は準備中で、受付は始まっていません。"), link(x[0] + "の内容を見る", base + "programs/#" + x[1])); d.appendChild(p3);
    }
    root.append(a, b, c, d);

    var l = el("div", "dr__line");
    l.append(el("p", null, "もう少し考えたいときは、LINEの「恋AI」に今の状況を送れます。無料で、返事をするのはAIです。最初に「" + t.name + "」と送ると、このテーマから話せます。"));
    var la = link("LINEで恋AIに話してみる", "https://lin.ee/Tr6jRUn", "btn"); la.target = "_blank"; la.rel = "noopener";
    la.addEventListener("click", function () { ev("line_register", { event_category: "CV", event_label: "LINE", diagnosis_type: t.name }); });
    var re = el("button", "dq__back", "もう一度、最初から答える"); re.type = "button";
    re.addEventListener("click", function () { ans = []; picked = []; step = 0; tie = want = null; showQ(true); });
    l.append(la, re); root.appendChild(l);
    n.focus({ preventScroll: true }); document.getElementById("quiz").scrollIntoView({ block: "start" });
  }
  showQ(false);
})();
