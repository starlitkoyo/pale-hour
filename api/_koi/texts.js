// 恋AI の決まった文面（AIを通さずに返すもの）。
// LINEは1吹き出し5,000字まで・1回の返信で5吹き出しまで。ここでは読みやすさのため1吹き出し500字以内にしている。

export const FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdyMlFPQIVW_kVon3eMKnE_2hS9ZZkQjVaVz5Lj1tletNYh-g/viewform";

// 友だち追加のとき
export const GREETING = [
  `Pale Hour の公式LINEです。登録ありがとうございます。

ここは、相談のためのLINEです。「恋AI」が返事をします。

いま決められずにいることを、そのまま送ってください。恋愛のことでも、仕事や家族のことでもかまいません。起きたことを整理して、何を決められずにいるのかを、一緒に1文にします。`,
  `恋AIはAIです。決めるのは、あなたです。
相談の内容は、返事を作るためにAIの会社（Anthropic）に送られます。名前や連絡先は書かないでください。`,
];

// 診断の言葉が送られてきたとき（案内はしていない。送ってきた人を、短く相談につなげる）
const toTalk = (theme) => [
  `${theme}

いま、決められずにいることはありますか。最近あった場面を、そのまま送ってください。`,
];
const OLD = "前の診断の言葉ですね。いまの診断とはタイプの名前が変わりましたが、相談はこのまま送れます。";

export const PHASE_RESULTS = {
  midnight: toTalk("Midnightは「相手の反応と、自分の価値を分ける」がテーマです。"),
  moonlight: toTalk("Moonlightは「自分の基準を、言葉にする」がテーマです。"),
  horizon: toTalk("Horizonは「考えたことを、小さく試す」がテーマです。"),
  dawn: toTalk("Dawnは「伝えることと、聞くことを両方する」がテーマです。"),
  morning: toTalk("Morningは「数年先の暮らしを、自分で描く」がテーマです。"),
  firstlight: toTalk(OLD),
  turningtide: toTalk(OLD),
  sunrise: toTalk(OLD),
};

// 送られてきた言葉 → 結果のキー
export const PHASE_ALIASES = {
  // いまの診断（人生の現在地診断・2026-12-17〜）
  midnight: "midnight",
  moonlight: "moonlight",
  horizon: "horizon",
  dawn: "dawn",
  morning: "morning",
  // 前の診断（恋愛フェーズ診断）を受けた人のために残す
  firstlight: "firstlight",
  turningtide: "turningtide",
  sunrise: "sunrise",
  morningtide: "sunrise",
  "sunrise/morningtide": "sunrise",
};

export const MENU_REPLIES = {
  個別相談: [
    `個別相談（60分・10,000円・ビデオ通話）のご案内です。

決められずにいることを全部出して、いちばん先に決めることを1つに絞ります。「◯月◯日までに、AかBか」の1文にして終わります。

お話を聞くのは、AIではなく、しろもも本人です。
お申し込みはこちらのフォームからどうぞ。日程を折り返しご連絡します。
https://pale-hour.com/api/go`,
  ],
  決め切る3か月: [
    `「決め切る3か月」のご案内は終了しました。

このLINEでは、恋AIが相談に返事をしています。いま決められずにいることを、そのまま送ってください。`,
  ],
  プログラム: [
    `Pale Hourのプログラムは、いま準備中です。受付開始日はまだ決まっていません。

・Pale Study（ひとりで学ぶ）
・Pale Academy（4〜6名の対話で学ぶ・中心のプログラム）
・Pale Private（人生の計画を個別に形にする）

内容はこちらで見られます。
https://pale-hour.com/programs/`,
  ],
  診断: [
    `人生の現在地診断（無料・10問・約2分）はこちらです。結果は、その場で全部読めます。
https://pale-hour.com/diagnosis/

このLINEは相談用です。いま決められずにいることがあれば、そのまま送ってください。`,
  ],
  // メニューの「相談の送り方」
  使い方: [
    `相談の送り方です。

・いま決められずにいることを、そのまま送ってください。長くても大丈夫です。
・恋AIは、起きたことを整理して、2通目あたりで「決めること」を1文にしてお見せします。
・「リセット」と送ると、それまでの会話を忘れて、最初から話せます。
・1日に送れる相談は${"{LIMIT}"}回までです。

恋AIはAIです。決めるのは、あなたです。`,
  ],
};

export const RESET_REPLY = [
  `会話をリセットしました。最初から、いまの状況をそのまま送ってください。`,
];

export const LIMIT_REPLY = [
  `今日の相談は、ここまでです。（1日{LIMIT}回まで）

書いた内容は、明日も続きから話せます。`,
];

export const TOO_LONG_REPLY = [
  `長い文章をありがとうございます。一度に読めるのは2,000字までです。

いちばん最近の出来事から、2,000字以内で送ってください。残りは、そのあとに分けて送ってもらえれば続けて読みます。`,
];

export const NON_TEXT_REPLY = [
  `恋AIが読めるのは、文字のメッセージだけです。画像やスタンプの内容は、文字で送ってください。`,
];

export const REFUSAL_REPLY = [
  `この内容には、恋AIからはお返事できません。

つらい状況が続いているときは、ひとりで抱えずに相談できる窓口があります。
よりそいホットライン 0120-279-338（24時間）
DV相談＋ 0120-279-889（24時間）
今すぐ危ないときは、110番か119番に連絡してください。`,
];

export const ERROR_REPLY = [
  `ごめんなさい。いま恋AIがお返事できない状態です。少し時間をおいて、もう一度送ってください。`,
];
