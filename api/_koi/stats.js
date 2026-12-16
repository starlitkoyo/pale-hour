// 個別相談への導線を数える（案内を出した回数・メニューを押した回数・申込リンクを開いた回数）。
// Upstash の Data Browser で koi:stat:* を見ると日別の数が分かる。
import { Redis } from "@upstash/redis";

const url = process.env.KOI_KV_REST_API_URL || process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KOI_KV_REST_API_TOKEN || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const redis = url && token ? new Redis({ url, token, retry: { retries: 1, backoff: () => 200 } }) : null;

// 会話の記憶と回数の置き場所。Upstash につながらないときも返事を止めないように、
// その間だけサーバーのメモリに置く（再起動で消える・回数の制限もおおよそになる）。
const local = new Map();
let downUntil = 0;

async function withStore(name, remote, fallback) {
  if (redis && Date.now() > downUntil) {
    try {
      return await remote();
    } catch (err) {
      downUntil = Date.now() + 60_000;
      console.error("store down, using memory", name, err);
    }
  }
  return fallback();
}

export const store = {
  get: (key) => withStore("get", () => redis.get(key), () => local.get(key) ?? null),
  set: (key, value, opts) =>
    withStore("set", () => redis.set(key, value, opts), () => {
      if (local.size > 500) local.delete(local.keys().next().value);
      local.set(key, value);
    }),
  del: (key) => {
    local.delete(key);
    return withStore("del", () => redis.del(key), () => {});
  },
  incrDaily: (key) =>
    withStore("incr", async () => {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, 60 * 60 * 48);
      return n;
    }, () => {
      const n = (local.get(key) ?? 0) + 1;
      local.set(key, n);
      return n;
    }),
};

export function todayJst() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function countStat(name) {
  console.log("stat", name);
  if (!redis || Date.now() < downUntil) return;
  try {
    await redis.incr(`koi:stat:${name}:${todayJst()}`);
  } catch (err) {
    downUntil = Date.now() + 60_000;
    console.error("stat", err);
  }
}

// 運営者（しろもも）のLINEだけが「集計」で数を見られる。userId はそのまま書かず、ハッシュで照合する
import crypto from "node:crypto";
const ADMIN_HASHES = new Set(["0c04bc9e845c88e07f0b3d5bd53508d3d7e873a42556d42cf10278c719fca066"]);
export function isAdmin(userId) {
  return ADMIN_HASHES.has(crypto.createHash("sha256").update(userId).digest("hex"));
}

const NAMES = [
  ["bridge", "恋AIが個別相談を案内した"],
  ["menu", "メニューの個別相談を押した"],
  ["click", "申込リンクを開いた"],
];

export async function statsReport(days = 7) {
  if (!redis) return ["数を記録する場所（Upstash）につながっていません。"];
  const dates = [];
  for (let i = days - 1; i >= 0; i--) {
    dates.push(new Date(Date.now() + 9 * 3600 * 1000 - i * 86400000).toISOString().slice(0, 10));
  }
  const keys = [];
  for (const [n] of NAMES) for (const d of dates) keys.push(`koi:stat:${n}:${d}`);
  const vals = await redis.mget(...keys);
  const get = (ni, di) => Number(vals[ni * dates.length + di] ?? 0);
  const totals = NAMES.map((_, ni) => dates.reduce((a, _, di) => a + get(ni, di), 0));
  const lines = [`恋AIの数（直近${days}日の合計）`, ""];
  NAMES.forEach(([, label], ni) => lines.push(`${label}：${totals[ni]}`));
  const shown = totals[0] + totals[1];
  lines.push("", `案内を見た数 ${shown} のうち、申込リンクを開いたのは ${totals[2]}`);
  lines.push("", "日ごと（案内／メニュー／リンク）");
  dates.forEach((d, di) => {
    const row = NAMES.map((_, ni) => get(ni, di));
    if (row.some((v) => v)) lines.push(`${d.slice(5).replace("-", "/")}　${row.join("／")}`);
  });
  lines.push("", "申し込んだ数は、Googleフォームの「回答」で見てください。");
  return [lines.join(String.fromCharCode(10))];
}

// 動いているかの確認用（/api/line?check=1）。中身や鍵は返さない
export async function storeStatus() {
  if (!redis) return "none";
  try {
    await redis.ping();
    return "ok";
  } catch (err) {
    console.error("store check", err);
    return "down";
  }
}
