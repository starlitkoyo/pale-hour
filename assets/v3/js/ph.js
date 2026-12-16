/* PALE HOUR — Design v2（2026-12-15 プレビュー）
   空（Canvas）／星を閉じ込めた雫（Canvas）／月の満ち欠け（SVG）／Question of the Night／波紋／メニュー／フォーム
   外部への送信なし。保存するのは「前回見た問いの番号」だけ（同じ問いが続かないように・localStorage）。 */
(function () {
  "use strict";
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var body = document.body;
  var WORLD = body.getAttribute("data-world") || "home";
  var DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  var SMALL = window.innerWidth < 760;

  /* ---------- 共通の小道具 ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hex(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
  function rgb(c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a == null ? 1 : a) + ")"; }
  function smooth(x, a, b) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- プレビューの帯の高さ ---------- */
  var bar = document.querySelector(".preview-bar");
  function setBar() {
    var h = bar ? bar.getBoundingClientRect().bottom : 0;
    document.documentElement.style.setProperty("--bar-h", Math.max(0, h) + "px");
  }
  setBar();

  /* ---------- 月の満ち欠け（SVG） ----------
     phase 0＝新月 → 0.5＝満月 → 1＝新月。<svg data-moon="0.25"> に描く。 */
  function moonPath(phase, r) {
    var f = ((phase % 1) + 1) % 1;
    var waxing = f < 0.5;
    var k = Math.cos(f * 2 * Math.PI);             // 1＝新月 / -1＝満月
    var rx = Math.abs(k) * r;
    var lit = waxing ? 1 : 0;                       // 右側が光る（満ちていく）か、左側か
    var outer = "M" + r + "," + 0 + " A" + r + "," + r + " 0 0," + lit + " " + r + "," + (2 * r);
    var inner = " A" + rx + "," + r + " 0 0," + (k > 0 ? (waxing ? 0 : 1) : (waxing ? 1 : 0)) + " " + r + ",0Z";
    return outer + inner;
  }
  function drawMoons(root) {
    (root || document).querySelectorAll("svg[data-moon]").forEach(function (svg) {
      var ph = parseFloat(svg.getAttribute("data-moon"));
      var r = 12;
      svg.setAttribute("viewBox", "-1 -1 26 26");
      svg.innerHTML = '<circle cx="12" cy="12" r="11.4" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width=".8"/>' +
        '<path d="' + moonPath(ph, r) + '" fill="currentColor" transform="translate(0,0)"/>';
    });
  }
  window.PH_moonPath = moonPath;
  drawMoons();

  /* 今夜の月齢（2000-01-06 18:14 UTC の新月から） */
  function tonightPhase() {
    var syn = 29.530588853;
    var d = (Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
    return ((d % syn) + syn) % syn / syn;
  }
  var TP = tonightPhase();
  var tn = document.getElementById("tonightMoon");
  if (tn) {
    tn.setAttribute("data-moon", TP.toFixed(3));
    drawMoons(tn.parentNode);
    var names = [[0.03, "新月"], [0.22, "三日月"], [0.28, "上弦"], [0.47, "十三夜"], [0.53, "満月"], [0.72, "寝待月"], [0.78, "下弦"], [0.97, "有明の月"], [1.01, "新月"]];
    var nm = names.filter(function (n) { return TP < n[0]; })[0][1];
    var age = Math.round(TP * 29.53 * 10) / 10;
    var lab = document.getElementById("tonightLabel");
    if (lab) lab.textContent = "今夜の月　月齢 " + age + "（" + nm + "）";
  }

  /* ---------- 空（夜→薄明→ブルーの時間→夜明け→朝） ---------- */
  var KEYS = [
    { p: 0.00, top: "#04070E", mid: "#0B1424", hz: "#1D2B45", s1: "#0E182A", s2: "#03060C" },
    { p: 0.22, top: "#0A1222", mid: "#1B2A47", hz: "#45608A", s1: "#24375A", s2: "#08101E" },
    { p: 0.42, top: "#1B2B48", mid: "#46628B", hz: "#B7CDE0", s1: "#6880A3", s2: "#18263F" },
    { p: 0.62, top: "#46557A", mid: "#A9AFB9", hz: "#F2DCBF", s1: "#D3C1A8", s2: "#56668A" },
    { p: 0.82, top: "#97B2CF", mid: "#D3E1EE", hz: "#F8EEDF", s1: "#DCE7F0", s2: "#9AB3CD" },
    { p: 1.00, top: "#A9C2DA", mid: "#E4EEF6", hz: "#FAF4EA", s1: "#E5EEF6", s2: "#AEC4DA" }
  ];
  var TINT = { love: hex("#E9C6C0"), work: hex("#E9D3A4"), life: hex("#CFE5E0") }[WORLD];
  KEYS.forEach(function (k) { ["top", "mid", "hz", "s1", "s2"].forEach(function (n) { k[n] = hex(k[n]); }); });
  function skyAt(p) {
    var i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    var a = KEYS[i], b = KEYS[i + 1], t = smooth(p, a.p, b.p);
    var o = {};
    ["top", "mid", "hz", "s1", "s2"].forEach(function (n) { o[n] = mix(a[n], b[n], t); });
    if (TINT) { var w = 0.38 * Math.sin(clamp(p, 0, 1) * Math.PI); o.hz = mix(o.hz, TINT, w); o.s1 = mix(o.s1, TINT, w * 0.6); o.mid = mix(o.mid, TINT, w * 0.25); }
    return o;
  }

  var sky = document.getElementById("sky");
  var ripples = [];
  window.PH_ripple = function (x, y) { ripples.push({ x: x, y: y, t: 0, big: true }); };
  if (sky) {
    var g = sky.getContext("2d");
    var W, H, HZ, stars = [], target = 0, prog = 0, last = 0, running = true, tAcc = 0, nextDrop = 2;
    var base = WORLD === "home" ? 0 : 0.12;           // 下層は「薄明」から
    var span = WORLD === "home" ? 1 : 0.88;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      sky.width = W * DPR; sky.height = H * DPR;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      HZ = H * (W < 760 ? 0.7 : 0.66);
      var R = rnd(7), n = Math.round(clamp(W * H / (SMALL ? 5200 : 4200), 80, 300));
      stars = [];
      for (var i = 0; i < n; i++) {
        var big = R() < 0.06;
        stars.push({ x: R() * W, y: Math.pow(R(), 1.35) * HZ * 0.96, r: big ? 1.1 + R() * 0.8 : 0.35 + R() * 0.7,
          ph: R() * 6.28, sp: 0.4 + R() * 1.6, warm: R() < 0.18, big: big });
      }
    }
    /* 空の明るさは、いま見えている段の文字の配色に合わせる（2026-12-15 読みやすさ）。
       夜の配色の段（白い文字）では空を暗いまま（〜NIGHT_MAX）にし、最初の朝の段（.on-day）が
       画面に入ってくるあいだに夜明けへ進め、朝の段では明るい空（DAY_MIN〜1）にする。 */
    var NIGHT_MAX = 0.24, DAY_MIN = 0.8;
    function computeTarget() {
      var vh = window.innerHeight, y = window.scrollY;
      var max = Math.max(1, document.documentElement.scrollHeight - vh);
      var day = document.querySelector("main .on-day");
      if (!day) { target = Math.min(NIGHT_MAX, base + span * clamp(y / max, 0, 1)); return; }
      var top = day.getBoundingClientRect().top + y;          // 朝の段の、ページ上の位置
      var start = Math.max(1, top - vh * 0.55), end = Math.max(start + 1, top - vh * 0.15);
      if (y <= start) target = base + (NIGHT_MAX - base) * clamp(y / start, 0, 1);
      else if (y <= end) target = NIGHT_MAX + (DAY_MIN - NIGHT_MAX) * (y - start) / (end - start);
      else target = DAY_MIN + (1 - DAY_MIN) * clamp((y - end) / Math.max(1, max - end), 0, 1);
    }
    function paint(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; tAcc += dt;
      prog += (target - prog) * (RM ? 1 : 0.06);
      var p = prog, c = skyAt(p);
      /* 空 */
      var gr = g.createLinearGradient(0, 0, 0, HZ);
      gr.addColorStop(0, rgb(c.top)); gr.addColorStop(0.55, rgb(c.mid)); gr.addColorStop(1, rgb(c.hz));
      g.fillStyle = gr; g.fillRect(0, 0, W, HZ + 1);
      /* 星（夜明けとともに消える） */
      var sa = 1 - smooth(p, 0.3, 0.62);
      if (sa > 0.01) {
        for (var i = 0; i < stars.length; i++) {
          var s = stars[i];
          var tw = RM ? 0.8 : 0.55 + 0.45 * Math.sin(tAcc * s.sp + s.ph);
          var a = sa * tw * (1 - s.y / HZ * 0.55);
          g.fillStyle = s.warm ? "rgba(246,230,206," + a + ")" : "rgba(232,240,252," + a + ")";
          g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
          if (s.big && a > 0.4) {                     // 大きい星だけ、細い光の十字
            g.strokeStyle = "rgba(232,240,252," + (a * 0.35) + ")"; g.lineWidth = 0.5;
            g.beginPath(); g.moveTo(s.x - 5 * s.r, s.y); g.lineTo(s.x + 5 * s.r, s.y); g.moveTo(s.x, s.y - 5 * s.r); g.lineTo(s.x, s.y + 5 * s.r); g.stroke();
          }
        }
      }
      /* 月（今夜の月齢・夜明けに薄れて昇る） */
      var ma = 1 - smooth(p, 0.45, 0.8);
      /* スマホでは月と水面の光が本文の真後ろに来るので、読み始めたら消す */
      if (W < 760) ma *= 1 - smooth(window.scrollY, 0, H * 0.35);
      if (ma > 0.01) {
        var mr = clamp(W * 0.018, 12, 22), mx = W * (W < 760 ? 0.86 : 0.9), my = Math.max(140, HZ * 0.22) - p * 60;
        var halo = g.createRadialGradient(mx, my, mr, mx, my, mr * 7);
        halo.addColorStop(0, "rgba(220,234,243," + (0.16 * ma) + ")"); halo.addColorStop(1, "rgba(220,234,243,0)");
        g.fillStyle = halo; g.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
        g.save(); g.translate(mx - mr, my - mr); g.scale(mr / 12, mr / 12);
        g.fillStyle = "rgba(240,236,226," + (0.1 * ma) + ")"; g.beginPath(); g.arc(12, 12, 12, 0, 6.283); g.fill();
        g.fillStyle = "rgba(244,240,230," + (0.95 * ma) + ")"; g.fill(new Path2D(moonPath(Math.max(TP, 0.06) > 0.94 ? 0.9 : Math.max(TP, 0.06), 12)));
        g.restore();
      }
      /* 太陽（夜明けに水平線から） */
      var rise = smooth(p, 0.5, 0.95);
      if (rise > 0.01) {
        var sx = W * 0.5, sy = HZ + 40 - rise * (HZ * 0.32), sr = clamp(W * 0.05, 40, 80);
        var sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
        sg.addColorStop(0, "rgba(255,246,228," + (0.95 * rise) + ")"); sg.addColorStop(0.12, "rgba(250,232,204," + (0.7 * rise) + ")");
        sg.addColorStop(0.4, "rgba(244,222,190," + (0.18 * rise) + ")"); sg.addColorStop(1, "rgba(244,222,190,0)");
        g.save(); g.beginPath(); g.rect(0, 0, W, HZ); g.clip(); g.fillStyle = sg; g.fillRect(0, 0, W, HZ); g.restore();
      }
      /* 水平線の光 */
      var hl = g.createLinearGradient(0, 0, W, 0);
      hl.addColorStop(0, "rgba(250,244,234,0)"); hl.addColorStop(0.5, "rgba(250,244,234," + (0.35 + 0.4 * smooth(p, 0.2, 0.6)) + ")"); hl.addColorStop(1, "rgba(250,244,234,0)");
      g.fillStyle = hl; g.fillRect(0, HZ - 0.5, W, 1);
      /* 水面 */
      var sea = g.createLinearGradient(0, HZ, 0, H);
      sea.addColorStop(0, rgb(c.s1)); sea.addColorStop(1, rgb(c.s2));
      g.fillStyle = sea; g.fillRect(0, HZ + 0.5, W, H - HZ);
      /* 水面のきらめき（横に流れる細い光） */
      var lines = SMALL ? 26 : 44, la = 0.05 + 0.1 * smooth(p, 0.25, 0.7);
      for (var j = 0; j < lines; j++) {
        var yy = HZ + Math.pow((j + 1) / lines, 1.8) * (H - HZ);
        var len = 30 + (j / lines) * 160, off = ((j * 97 + tAcc * (8 + j)) % (W + len)) - len;
        g.fillStyle = "rgba(240,246,252," + la * (0.4 + (j % 3) * 0.3) + ")";
        g.fillRect(off, yy, len, 1);
        g.fillRect((off + W * 0.47) % (W + len) - len * 0.4, yy + 2, len * 0.6, 1);
      }
      /* 月か太陽の光の道 */
      var col = rise > 0.05 ? [252, 240, 220] : [226, 236, 246], pa = Math.max(rise * 0.6, ma * 0.22);
      if (pa > 0.02) {
        var px = rise > 0.05 ? W * 0.5 : W * (W < 760 ? 0.86 : 0.9);
        for (var k = 0; k < 40; k++) {
          var yk = HZ + 3 + k * k * (H - HZ) / 1700, wob = Math.sin(tAcc * 1.3 + k * 0.9) * (4 + k * 0.6);
          var wk = (10 + k * 2.2) * (0.6 + 0.4 * Math.sin(tAcc * 2 + k));
          g.fillStyle = rgb(col, pa * (1 - k / 40));
          g.fillRect(px - wk / 2 + wob, yk, wk, 1.2);
        }
      }
      /* 波紋（時々ひとつ・タップした所にも） */
      if (!RM) { nextDrop -= dt; if (nextDrop < 0) { nextDrop = 3.5 + Math.random() * 3; ripples.push({ x: W * (0.15 + Math.random() * 0.7), y: HZ + (H - HZ) * (0.2 + Math.random() * 0.6), t: 0 }); } }
      for (var q = ripples.length - 1; q >= 0; q--) {
        var rp = ripples[q]; rp.t += dt;
        var life = rp.big ? 3.2 : 4.5;
        if (rp.t > life) { ripples.splice(q, 1); continue; }
        var yy2 = Math.max(rp.y, HZ + 8), depth = (yy2 - HZ) / (H - HZ);
        for (var rr = 0; rr < 3; rr++) {
          var tt = rp.t - rr * 0.45; if (tt <= 0) continue;
          var rad = tt * (rp.big ? 90 : 50) * (0.5 + depth);
          var al = (1 - rp.t / life) * (rp.big ? 0.55 : 0.32);
          g.strokeStyle = p > 0.55 ? "rgba(70,92,124," + al * 0.7 + ")" : "rgba(226,236,246," + al + ")";
          g.lineWidth = 0.8;
          g.beginPath(); g.ellipse(rp.x, yy2, rad, rad * (0.12 + depth * 0.16), 0, 0, 6.283); g.stroke();
        }
      }
      /* ヘッダーと月の進み具合 */
      body.classList.toggle("is-day", p > 0.56);
      if (hd) hd.classList.toggle("is-day", p > 0.56 || window.scrollY > window.innerHeight * 0.92 && WORLD !== "home");
      if (pm) pm.setAttribute("d", moonPath(Math.min(0.5, clamp((window.scrollY) / Math.max(1, document.documentElement.scrollHeight - window.innerHeight), 0, 1) * 0.5 + 0.02), 12));
    }
    var hd = document.querySelector(".hd");
    var pmSvg = document.querySelector(".moon-progress");
    var pm = null;
    if (pmSvg) { pmSvg.setAttribute("viewBox", "-1 -1 26 26"); pmSvg.innerHTML = '<circle cx="12" cy="12" r="11.4" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width=".8"/><path fill="currentColor"/>'; pm = pmSvg.querySelector("path"); }
    function loop(now) { if (!running) return; paint(now); requestAnimationFrame(loop); }
    resize(); computeTarget(); prog = target;
    window.addEventListener("resize", function () { SMALL = window.innerWidth < 760; resize(); computeTarget(); });
    window.addEventListener("scroll", function () { computeTarget(); setBar(); if (RM) paint(performance.now()); }, { passive: true });
    document.addEventListener("visibilitychange", function () { running = !document.hidden && !RM; if (running) { last = performance.now(); requestAnimationFrame(loop); } });
    if (RM) { paint(0); running = false; } else requestAnimationFrame(loop);
    /* 水面をタップすると波紋 */
    document.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a,button,input,textarea,select,label,summary,.paper,.glass")) return;
      if (e.clientY > HZ) ripples.push({ x: e.clientX, y: e.clientY, t: 0, big: true });
    });
  }

  /* ---------- 星を閉じ込めた雫 ---------- */
  var dc = document.getElementById("drop");
  if (dc) {
    var d = dc.getContext("2d"), DW, DH, inner = [], tilt = 0, tiltT = 0, dt0 = 0, dRun = true;
    function dResize() {
      var r = dc.getBoundingClientRect(); DW = r.width; DH = r.height;
      dc.width = DW * DPR; dc.height = DH * DPR; d.setTransform(DPR, 0, 0, DPR, 0, 0);
      var R = rnd(11); inner = [];
      for (var i = 0; i < (SMALL ? 110 : 170); i++) inner.push({ a: R() * 6.283, r: Math.sqrt(R()), s: 0.3 + R() * 1.1, ph: R() * 6.28, warm: R() < 0.2 });
    }
    function dropPath(cx, cy, w, h) {
      var P = new Path2D();
      for (var i = 0; i <= 120; i++) {
        var t = i / 120 * Math.PI * 2;
        var x = cx + w * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.35);
        var y = cy - h * Math.cos(t);
        if (i === 0) P.moveTo(x, y); else P.lineTo(x, y);
      }
      P.closePath();
      return P;
    }
    function dPaint(now) {
      var t = now / 1000; dt0 = t;
      tilt += (tiltT - tilt) * 0.05;
      d.clearRect(0, 0, DW, DH);
      var w = DW * 0.4, h = DH * 0.4, cx = DW / 2, cy = DH * 0.46 + (RM ? 0 : Math.sin(t * 0.8) * 5);
      var bottom = cy + h;
      /* 下に落ちる影と、雫を通った光（コースティクス） */
      var shy = DH * 0.93;
      var sh = d.createRadialGradient(cx, shy, 0, cx, shy, w * 1.2);
      sh.addColorStop(0, "rgba(3,6,14,.45)"); sh.addColorStop(1, "rgba(3,6,14,0)");
      d.save(); d.scale(1, 0.18); d.fillStyle = sh; d.beginPath(); d.arc(cx, shy / 0.18, w * 1.2, 0, 6.283); d.fill(); d.restore();
      var ca = d.createRadialGradient(cx + tilt * 30, shy - 2, 0, cx + tilt * 30, shy - 2, w * 0.45);
      ca.addColorStop(0, "rgba(255,236,206," + (0.55 + 0.1 * Math.sin(t * 2)) + ")"); ca.addColorStop(0.5, "rgba(231,207,198,.18)"); ca.addColorStop(1, "rgba(220,234,243,0)");
      d.save(); d.scale(1, 0.22); d.fillStyle = ca; d.beginPath(); d.arc(cx + tilt * 30, (shy - 2) / 0.22, w * 0.45, 0, 6.283); d.fill(); d.restore();

      d.save();
      d.translate(cx, bottom); d.rotate(tilt * 0.12); d.translate(-cx, -bottom);
      var P = dropPath(cx, cy, w, h);
      /* 中の夜空 */
      d.save(); d.clip(P);
      var bg = d.createRadialGradient(cx - w * 0.2, cy + h * 0.25, w * 0.1, cx, cy + h * 0.2, h * 1.4);
      bg.addColorStop(0, "#2A3E63"); bg.addColorStop(0.45, "#121D36"); bg.addColorStop(1, "#060A15");
      d.fillStyle = bg; d.fillRect(cx - w * 1.2, cy - h * 1.1, w * 2.4, h * 2.3);
      /* 天の川のような帯 */
      d.save(); d.translate(cx, cy + h * 0.3); d.rotate(-0.6 + Math.sin(t * 0.1) * 0.05);
      var band = d.createLinearGradient(0, -w * 0.35, 0, w * 0.35);
      band.addColorStop(0, "rgba(231,207,198,0)"); band.addColorStop(0.45, "rgba(231,207,198,.16)"); band.addColorStop(0.55, "rgba(190,212,236,.18)"); band.addColorStop(1, "rgba(190,212,236,0)");
      d.fillStyle = band; d.fillRect(-w * 1.5, -w * 0.35, w * 3, w * 0.7); d.restore();
      /* 星（縁ほど縮む＝レンズの屈折） */
      var ccy = cy + h * 0.32, rad = w * 0.98;
      for (var i = 0; i < inner.length; i++) {
        var s = inner[i], a = s.a + t * 0.035 * (0.5 + s.r);
        var rr = Math.sin(s.r * Math.PI / 2) * rad;
        var x = cx + Math.cos(a) * rr + tilt * 14 * (1 - s.r), y = ccy + Math.sin(a) * rr * 1.08;
        var al = (0.45 + 0.55 * Math.sin(t * s.s * 2 + s.ph)) * (1 - s.r * 0.45);
        d.fillStyle = s.warm ? "rgba(248,232,208," + al + ")" : "rgba(236,244,255," + al + ")";
        d.beginPath(); d.arc(x, y, (0.5 + s.s * 0.7) * (1 - s.r * 0.5), 0, 6.283); d.fill();
      }
      /* 小さな三日月 */
      d.save(); d.translate(cx + w * 0.22, cy + h * 0.05); d.scale(w / 150, w / 150);
      d.fillStyle = "rgba(246,240,228,.9)"; d.fill(new Path2D(moonPath(0.18, 12))); d.restore();
      /* 底に集まる光（屈折） */
      var low = d.createRadialGradient(cx - tilt * 20, bottom - h * 0.18, 0, cx, bottom - h * 0.18, w * 0.75);
      low.addColorStop(0, "rgba(220,234,243,.38)"); low.addColorStop(1, "rgba(220,234,243,0)");
      d.fillStyle = low; d.fillRect(cx - w, cy, w * 2, h * 1.2);
      /* 縁の反射（フレネル） */
      var fr = d.createRadialGradient(cx, cy + h * 0.32, w * 0.62, cx, cy + h * 0.32, w * 1.02);
      fr.addColorStop(0, "rgba(255,255,255,0)"); fr.addColorStop(0.75, "rgba(220,234,243,.07)"); fr.addColorStop(1, "rgba(255,255,255,.3)");
      d.fillStyle = fr; d.fillRect(cx - w * 1.2, cy - h * 1.1, w * 2.4, h * 2.3);
      d.restore();
      /* 分光した縁（ばら色と青が少しずれる） */
      d.lineWidth = 1.2;
      d.save(); d.translate(1.6, 0.6); d.strokeStyle = "rgba(231,190,182,.42)"; d.stroke(P); d.restore();
      d.save(); d.translate(-1.6, -0.4); d.strokeStyle = "rgba(160,196,236,.42)"; d.stroke(P); d.restore();
      d.strokeStyle = "rgba(255,255,255,.55)"; d.lineWidth = 0.8; d.stroke(P);
      /* ハイライト */
      d.save(); d.translate(cx - w * 0.38, cy + h * 0.02); d.rotate(-0.5);
      var hi = d.createRadialGradient(0, 0, 0, 0, 0, w * 0.22);
      hi.addColorStop(0, "rgba(255,255,255,.95)"); hi.addColorStop(0.4, "rgba(255,255,255,.35)"); hi.addColorStop(1, "rgba(255,255,255,0)");
      d.scale(0.38, 1); d.fillStyle = hi; d.beginPath(); d.arc(0, 0, w * 0.22, 0, 6.283); d.fill(); d.restore();
      d.fillStyle = "rgba(255,255,255,.9)"; d.beginPath(); d.arc(cx - w * 0.2, cy - h * 0.12, 2.2, 0, 6.283); d.fill();
      d.restore();
    }
    function dLoop(now) { if (!dRun) return; dPaint(now); requestAnimationFrame(dLoop); }
    dResize();
    window.addEventListener("resize", dResize);
    window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") tiltT = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1); }, { passive: true });
    if (!RM) {
      setInterval(function () { if (!window.matchMedia("(hover:hover)").matches) tiltT = Math.sin(Date.now() / 3000) * 0.6; }, 100);
      var vis = new IntersectionObserver(function (es) { es.forEach(function (e) { var was = dRun; dRun = e.isIntersecting && !document.hidden; if (dRun && !was) requestAnimationFrame(dLoop); }); });
      vis.observe(dc);
      requestAnimationFrame(dLoop);
    } else { dPaint(0); dRun = false; }
    dc.addEventListener("click", function (e) {
      var r = dc.getBoundingClientRect();
      if (window.PH_ripple) window.PH_ripple(r.left + r.width / 2, Math.max(r.bottom, window.innerHeight * 0.75));
    });
  }

  /* ---------- Question of the Night ---------- */
  var QS = [
    ["Love", "愛情と執着の境界線は、どこにあるのか。"],
    ["Marriage", "結婚相手に経済力を求めることは、悪いことか。"],
    ["Marriage", "好きという気持ちだけで、結婚できるのか。"],
    ["Love", "恋人のために夢を諦めることは、愛なのか。"],
    ["Love", "浮気を許すことは、弱さなのか。"],
    ["Work", "経済的自立は、恋愛に何をもたらすのか。"],
    ["Life", "幸せな人生と成功した人生は、同じなのか。"],
    ["Self", "人間の価値は、何によって決まるのか。"],
    ["Love", "相手に変わってほしいと願うのは、わがままなのか。"],
    ["Self", "ひとりでいられることは、恋愛に必要なのか。"],
    ["Life", "親が望む人生と、自分が望む人生がちがうとき、どうするか。"],
    ["Life", "「普通の幸せ」は、誰が決めたのか。"],
    ["Love", "彼の返事を待たずに、今日決められることはいくつある？"],
    ["Work", "収入が月5万円増えるなら、手放してもいい時間は何時間？"]
  ];
  var qel = document.getElementById("qotnText");
  if (qel) {
    var KEY = "ph_q_last", lastI = -1;
    try { lastI = parseInt(localStorage.getItem(KEY), 10); } catch (e) {}
    function pick(not) { var i; do { i = Math.floor(Math.random() * QS.length); } while (i === not && QS.length > 1); return i; }
    function show(i, animate) {
      try { localStorage.setItem(KEY, String(i)); } catch (e) {}
      var q = QS[i], txt = q[1];
      var parts;
      if (window.Intl && Intl.Segmenter) parts = Array.from(new Intl.Segmenter("ja", { granularity: "word" }).segment(txt)).map(function (s) { return s.segment; });
      else parts = txt.split("");
      /* 文節ごとにまとめる（ひらがな・記号で始まる語は前の語につなげる）＝言葉の途中で改行しない */
      var merged = [];
      parts.forEach(function (s) {
        var prev = merged[merged.length - 1];
        if (prev && (/^[\u3041-\u309F\u30FC、。？！」』）\s]/.test(s) || /^[0-9０-９]+$/.test(prev)) && !/[、。？！]$/.test(prev)) merged[merged.length - 1] = prev + s;
        else if (prev && /^[、。？！」』）]/.test(s)) merged[merged.length - 1] = prev + s;
        else merged.push(s);
      });
      parts = merged;
      qel.classList.remove("show");
      qel.innerHTML = "";
      parts.forEach(function (p, k) { var s = document.createElement("span"); s.className = "w"; s.textContent = p; s.style.transitionDelay = (k * 0.045) + "s"; qel.appendChild(s); });
      qel.setAttribute("aria-label", txt);
      var th = document.getElementById("qotnTheme"); if (th) th.textContent = q[0];
      var go = document.getElementById("qotnTry"); if (go) go.href = go.getAttribute("data-base") + "?theme=" + q[0];
      if (animate) requestAnimationFrame(function () { requestAnimationFrame(function () { qel.classList.add("show"); }); });
      cur = i;
    }
    var cur = pick(lastI);
    show(cur, false);
    var qio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { qel.classList.add("show"); qio.disconnect(); } }); }, { threshold: 0.4 });
    qio.observe(qel);
    var again = document.getElementById("qotnAgain");
    if (again) again.addEventListener("click", function () { show(pick(cur), true); });
    var dateEl = document.getElementById("qotnDate");
    if (dateEl) { var dd = new Date(); dateEl.textContent = dd.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  }

  /* ---------- 人生哲学書の見本（2ページずつめくる） ---------- */
  var tpl = document.getElementById("bookPages"), spread = document.getElementById("spread");
  if (tpl && spread) {
    var pages = Array.prototype.slice.call(tpl.content.querySelectorAll("article")), at = 0;
    var per = function () { return window.innerWidth < 700 ? 1 : 2; };
    var render = function () {
      spread.innerHTML = "";
      for (var k = at; k < Math.min(at + per(), pages.length); k++) { var a = pages[k].cloneNode(true); a.className = "bpage"; spread.appendChild(a); }
      document.getElementById("vPrev").disabled = at === 0;
      document.getElementById("vNext").disabled = at + per() >= pages.length;
      document.getElementById("vCount").textContent = (at + 1) + "–" + Math.min(at + per(), pages.length) + " / " + pages.length;
    };
    document.getElementById("vPrev").addEventListener("click", function () { at = Math.max(0, at - per()); render(); });
    document.getElementById("vNext").addEventListener("click", function () { at = Math.min(pages.length - 1, at + per()); render(); });
    window.addEventListener("resize", function () { at = at - (at % per()); render(); });
    render();
  }

  /* ---------- スクロールで浮かぶ ---------- */
  if ("IntersectionObserver" in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll("[data-rv], .phase, .world, .faq details, .journal-list li, .tl, .scene-list > div, .qlist li").forEach(function (el, i) {
      if (el.closest(".trial")) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      el.classList.add("rv");
      el.style.transitionDelay = (parseFloat(el.getAttribute("data-rv")) || (i % 3) * 0.1) + "s";
      io.observe(el);
    });
  }

  /* ---------- 書体の切り替え（プレビュー用） ---------- */
  document.querySelectorAll(".fontswitch button").forEach(function (b) {
    function sync() { document.querySelectorAll(".fontswitch button").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-f") === body.getAttribute("data-font") ? "true" : "false"); }); }
    b.addEventListener("click", function () { body.setAttribute("data-font", b.getAttribute("data-f")); try { localStorage.setItem("ph_font", b.getAttribute("data-f")); } catch (e) {} sync(); });
    sync();
  });

  /* ---------- メニュー ---------- */
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("is-open", open);
      body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    };
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); btn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* ---------- お問い合わせ（プレビューでは送信しない） ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = document.getElementById("formResult");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (body.getAttribute("data-mode") !== "prod") { out.textContent = "プレビューなので、送信はしていません。"; out.focus(); return; }
      var type = document.getElementById("c-type"), txt = document.getElementById("c-body");
      txt.value = "【種別】" + type.options[type.selectedIndex].text + "\n\n" + txt.value.trim();
      var sb = form.querySelector('button[type="submit"]'); if (sb) sb.disabled = true;
      form.submit();
      form.reset();
      if (window.gtag) window.gtag("event", "contact_submit");
      out.textContent = "送信ありがとうございます。内容を読んで、順にお返事します。お急ぎの場合はメール（info@pale-hour.com）へどうぞ。";
      out.focus();
    });
  }
})();
