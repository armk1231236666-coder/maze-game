"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const show = (id) => $$(".s").forEach((e) => e.classList.toggle("on", e.id == id));
const T = 48, VR = 190, SP = 170, COL = ["#ff5d5d", "#4dd2ff", "#7dff7a", "#ffd24d", "#d18bff", "#ff9ad5"];
const WP = [{ n: "\u0628\u0646\u062F\u0642\u064A\u0629", dmg: 10, cd: 0.11, sp: 560, rg: 900 }, { n: "\u0645\u0633\u062F\u0633", dmg: 100 / 15, cd: 0.26, sp: 480, rg: 700 }, { n: "\u0646\u0628\u0644\u0629", dmg: 5, cd: 0.42, sp: 340, rg: 520 }];
const prof = { name: localStorage.nm || "", col: +localStorage.col || 0, w: +localStorage.w || 0 };
const esc = (s) => String(s).replace(/[<>&"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const shuf = (a) => {
  for (let i = a.length; i > 1; ) {
    const j = Math.random() * i-- | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let mode = "", me = 0, P = {}, M = null, BL = [], snapAt = 0, zr = 9999, play = false, R = { r: 0, rs: 3 }, nid = 0, chs = {}, ev = [], fx = [], cam = null, pc = null, dc = null, stopScan = null, lastSend = 0, lastSnap = 0;
const IN = { mx: 0, my: 0, a: 0, f: 0, w: 0 };
let ac;
addEventListener("pointerdown", () => {
  try {
    ac = ac || new AudioContext();
    ac.resume();
  } catch (e) {
  }
});
function snd(f, d, type = "square", v = 0.05, sl = 0) {
  try {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(1e-3, t + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + d);
  } catch (e) {
  }
}
const win = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd(f, 0.25, "triangle", 0.08), i * 140));
const b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function pack(t) {
  const u = new TextEncoder().encode(t);
  try {
    return "z" + b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()));
  } catch (e) {
    return "r" + b64(u);
  }
}
async function unpack(t) {
  const u = unb64(t.slice(1));
  if (t[0] == "r") return new TextDecoder().decode(u);
  return new TextDecoder().decode(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
}
async function getCam() {
  if (!cam || !cam.active) cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
  return cam;
}
const stopCam = () => {
  cam && cam.getTracks().forEach((t) => t.stop());
  cam = null;
};
function scan(cb) {
  const v = $("#vid");
  v.srcObject = cam;
  v.play();
  const bd = window.BarcodeDetector ? new BarcodeDetector({ formats: ["qr_code"] }) : null;
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  let on = true;
  (async function loop2() {
    if (!on) return;
    try {
      if (v.readyState >= 2 && v.videoWidth) {
        let r = null;
        if (bd) {
          const a = await bd.detect(v);
          if (a[0]) r = a[0].rawValue;
        } else {
          const k = Math.min(1, 640 / v.videoWidth);
          c.width = v.videoWidth * k;
          c.height = v.videoHeight * k;
          x.drawImage(v, 0, 0, c.width, c.height);
          const d = x.getImageData(0, 0, c.width, c.height), j = jsQR(d.data, d.width, d.height);
          if (j) r = j.data;
        }
        if (r) {
          on = false;
          cb(r);
          return;
        }
      }
    } catch (e) {
    }
    setTimeout(loop2, 120);
  })();
  return () => {
    on = false;
  };
}
function ask(cap, fn) {
  show("scan");
  $("#sc").textContent = cap;
  stopScan = scan(async (t) => {
    try {
      await fn(t);
    } catch (e) {
      alert("\u0627\u0644\u0643\u0648\u062F \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u060C \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A");
      ask(cap, fn);
    }
  });
}
function qr(t, cap, btns) {
  const q = qrcode(0, "L");
  q.addData(t);
  q.make();
  const n = q.getModuleCount(), c = $("#qc"), s = Math.max(2, Math.floor(Math.min(innerWidth - 40, innerHeight * 0.62) / (n + 8)));
  c.width = c.height = (n + 8) * s;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#000";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q.isDark(i, j) && x.fillRect((j + 4) * s, (i + 4) * s, s, s);
  $("#qcap").textContent = cap;
  $("#qbt").innerHTML = "";
  btns.forEach(([l, f]) => {
    const b = document.createElement("button");
    b.textContent = l;
    b.onclick = f;
    $("#qbt").append(b);
  });
  show("qr");
}
const ice = (c) => new Promise((r) => {
  if (c.iceGatheringState == "complete") return r();
  c.onicegatheringstatechange = () => c.iceGatheringState == "complete" && r();
  setTimeout(r, 3e3);
});
const bad = (c) => c.oniceconnectionstatechange = () => c.iceConnectionState == "failed" && alert("\u0641\u0634\u0644 \u0627\u0644\u0627\u062A\u0635\u0627\u0644. \u062A\u0623\u0643\u062F \u0625\u0646 \u0627\u0644\u0627\u062A\u0646\u064A\u0646 \u0639\u0644\u0649 \u0646\u0641\u0633 \u0627\u0644\u0647\u0648\u062A \u0633\u0628\u0648\u062A \u0648\u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A.");
const tx = (ch, o) => {
  try {
    ch && ch.readyState == "open" && ch.send(JSON.stringify(o));
  } catch (e) {
  }
};
const bc = (o) => Object.values(chs).forEach((c) => tx(c, o));
const Lmsg = () => ({ t: "L", p: Object.values(P).filter((p) => !p.gone).map((p) => ({ id: p.id, name: p.name, col: p.col, score: p.score })) });
const sendL = () => {
  lob();
  bc(Lmsg());
};
function lob() {
  $("#pl").innerHTML = Object.values(P).filter((p) => !p.gone).map((p) => '<div class=pr><b style="background:'.concat(COL[p.col] || "#fff", '"></b>').concat(esc(p.name), " ").concat(p.id == 0 ? "\u{1F451}" : "\u2705", "<span>").concat(p.score || 0, "</span></div>")).join("");
  $("#hc").style.display = mode == "host" ? "flex" : "none";
  $("#wt").style.display = mode == "host" ? "none" : "block";
}
function drop(id) {
  delete chs[id];
  const p = P[id];
  if (!p) return;
  if (play) {
    p.alive = 0;
    p.gone = 1;
  } else {
    delete P[id];
    sendL();
  }
}
async function onOffer(t) {
  const sdp = await unpack(t), id = ++nid, c = new RTCPeerConnection({ iceServers: [] });
  bad(c);
  c.ondatachannel = (e) => {
    const ch = e.channel;
    ch.onmessage = (m) => hmsg(id, JSON.parse(m.data));
    ch.onclose = () => drop(id);
    ch.onopen = () => {
      chs[id] = ch;
    };
  };
  await c.setRemoteDescription({ type: "offer", sdp });
  await c.setLocalDescription(await c.createAnswer());
  await ice(c);
  qr(await pack(c.localDescription.sdp), "\u062E\u0644\u0651\u064A \u0627\u0644\u0644\u0627\u0639\u0628 \u064A\u0645\u0633\u062D \u0627\u0644\u0643\u0648\u062F \u062F\u0647", [["\u062A\u0645", () => show("lobby")]]);
}
function hmsg(id, m) {
  if (m.t == "hi") {
    P[id] = { id, name: String(m.name || "\u0644\u0627\u0639\u0628").slice(0, 12), col: m.col | 0, w: m.w | 0, score: 0 };
    tx(chs[id], { t: "w", id });
    tx(chs[id], Lmsg());
    if (!play) bc(Lmsg());
    lob();
    if ($("#qr").classList.contains("on") || $("#scan").classList.contains("on")) show("lobby");
    stopCam();
  } else if (m.t == "i" && P[id] && P[id].in) {
    const i = P[id].in;
    i.mx = +m.mx || 0;
    i.my = +m.my || 0;
    i.a = +m.a || 0;
    i.f = m.f ? 1 : 0;
    i.w = m.w | 0;
  }
}
function cmsg(m) {
  if (m.t == "w") me = m.id;
  else if (m.t == "L") {
    P = {};
    m.p.forEach((p) => P[p.id] = p);
    play = false;
    show("lobby");
    lob();
  } else if (m.t == "S") begin(m);
  else if (m.t == "s") snap(m);
  else if (m.t == "E") setTimeout(() => endR(m), 900);
}
const rng = (a) => () => {
  a |= 0;
  a = a + 1831565813 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
function mk(seed, n) {
  const r = rng(seed), N = 2 * n + 1, t = new Uint8Array(N * N).fill(1), seen = /* @__PURE__ */ new Set([0]), st = [[0, 0]];
  t[N + 1] = 0;
  while (st.length) {
    const [cx, cy] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx2, dy2]) => {
      const x2 = cx + dx2, y2 = cy + dy2;
      return x2 >= 0 && y2 >= 0 && x2 < n && y2 < n && !seen.has(y2 * n + x2);
    });
    if (!nb.length) {
      st.pop();
      continue;
    }
    const [dx, dy] = nb[r() * nb.length | 0], x = cx + dx, y = cy + dy;
    seen.add(y * n + x);
    t[(2 * y + 1) * N + 2 * x + 1] = 0;
    t[(2 * cy + 1 + dy) * N + 2 * cx + 1 + dx] = 0;
    st.push([x, y]);
  }
  for (let i = 0; i < n * n / 3; i++) {
    const x = 1 + (r() * (N - 2) | 0), y = 1 + (r() * (N - 2) | 0);
    if ((x + y) % 2 == 1) t[y * N + x] = 0;
  }
  return { N, t };
}
const W = (x, y) => {
  const i = x / T | 0, j = y / T | 0;
  return x < 0 || y < 0 || i >= M.N || j >= M.N || M.t[j * M.N + i];
};
const bl = (x, y) => W(x - 13, y - 13) || W(x + 13, y - 13) || W(x - 13, y + 13) || W(x + 13, y + 13);
const mv = (p, dx, dy) => {
  if (!bl(p.x + dx, p.y)) p.x += dx;
  if (!bl(p.x, p.y + dy)) p.y += dy;
};
function startR() {
  cfgR();
  if (!R.r || R.r >= R.rs) {
    R.r = 0;
    Object.values(P).forEach((p) => p.score = 0);
  }
  R.r++;
  const S = { t: "S", seed: Math.random() * 1e9 | 0, n: +$("#sz").value, r: R.r, rs: R.rs, p: Object.values(P).filter((p) => !p.gone).map((p) => ({ id: p.id, name: p.name, col: p.col, score: p.score })) };
  bc(S);
  begin(S);
}
const cfgR = () => {
  R.rs = +$("#rs").value;
};
function begin(S) {
  var _a;
  M = mk(S.seed, S.n);
  R.r = S.r;
  R.rs = S.rs;
  R.t = 0;
  R.over = 0;
  BL = [];
  ev = [];
  fx = [];
  zr = M.N * T;
  const old = P;
  P = {};
  IN.w = prof.w;
  S.p.forEach((q) => {
    P[q.id] = { id: q.id, name: q.name, col: q.col, score: q.score || 0, w: q.id == me ? prof.w : 0, hp: 100, alive: 1, x: 0, y: 0, dx: 0, dy: 0, a: 0, ammo: [100, 100, 100] };
  });
  if (mode == "host") {
    const cells = [], used = [];
    for (let y = 0; y < S.n; y++) for (let x = 0; x < S.n; x++) cells.push([x, y]);
    shuf(cells);
    for (const p of Object.values(P)) {
      const c = cells.find((c2) => used.every((u) => Math.hypot(u[0] - c2[0], u[1] - c2[1]) >= 3)) || cells[0];
      cells.splice(cells.indexOf(c), 1);
      used.push(c);
      p.x = p.dx = (2 * c[0] + 1.5) * T;
      p.y = p.dy = (2 * c[1] + 1.5) * T;
      p.cd = 0;
      p.in = p.id == 0 ? IN : { mx: 0, my: 0, a: 0, f: 0, w: 0 };
    }
    R.n0 = Object.keys(P).length;
  }
  play = true;
  show("game");
  $("#end").style.display = "none";
  try {
    (_a = navigator.wakeLock) == null ? void 0 : _a.request("screen").catch(() => {
    });
  } catch (e) {
  }
}
const E = (e) => {
  ev.push(e);
  fxEv(e);
};
function hurt(p, d) {
  p.hp -= d;
  if (p.hp < 0.01) {
    p.hp = 0;
    p.alive = 0;
    E(["d", p.id]);
  }
}
function step(dt) {
  R.t += dt;
  const c = M.N * T / 2, r0 = c * 1.5;
  zr = Math.max(2.5 * T, r0 - Math.max(0, R.t - 45) * (r0 - 2.5 * T) / 90);
  for (const p of Object.values(P)) {
    if (!p.alive || !p.in) continue;
    const i = p.in, m = Math.hypot(i.mx, i.my);
    if (m > 0.12) {
      const k = Math.min(1, m) * SP * dt / m;
      mv(p, i.mx * k, i.my * k);
    }
    p.a = i.a;
    p.w = i.w | 0;
    p.cd -= dt;
    if (i.f && p.cd <= 0 && WP[p.w] && p.ammo[p.w] > 0) {
      const wp = WP[p.w], a = p.a + (p.w == 0 ? (Math.random() - 0.5) * 0.08 : 0);
      p.cd = wp.cd;
      p.ammo[p.w]--;
      BL.push({ x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * wp.sp, vy: Math.sin(a) * wp.sp, w: p.w, o: p.id, l: wp.rg / wp.sp });
      E(["f", p.id, p.w]);
    }
    if (Math.hypot(p.x - c, p.y - c) > zr) hurt(p, 8 * dt);
  }
  for (const b of BL) {
    let s = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 6) || 1;
    const d = dt / s;
    while (s-- && b.l > 0) {
      b.x += b.vx * d;
      b.y += b.vy * d;
      b.l -= d;
      if (W(b.x, b.y)) {
        b.l = 0;
        break;
      }
      for (const p of Object.values(P)) if (p.alive && p.id != b.o && Math.hypot(p.x - b.x, p.y - b.y) < 14) {
        hurt(p, WP[b.w].dmg);
        E(["h", p.id]);
        b.l = 0;
        break;
      }
    }
  }
  BL = BL.filter((b) => b.l > 0);
  const al = Object.values(P).filter((p) => p.alive);
  if (R.n0 > 1 && al.length <= 1 && !R.over) {
    R.over = 1;
    const w = al[0];
    if (w) w.score++;
    const sc = {};
    Object.values(P).forEach((p) => sc[p.id] = p.score);
    const m = { t: "E", win: w ? w.id : -1, sc };
    bc(m);
    setTimeout(() => endR(m), 900);
  }
}
function sendSnap() {
  bc({ t: "s", p: Object.values(P).map((p) => [p.id, p.x | 0, p.y | 0, +p.a.toFixed(2), +p.hp.toFixed(1), p.alive ? 1 : 0, p.w, ...p.ammo]), b: BL.map((b) => [b.x | 0, b.y | 0, b.vx | 0, b.vy | 0, b.w]), z: zr | 0, e: ev });
  ev = [];
}
function snap(m) {
  snapAt = performance.now();
  m.p.forEach((a) => {
    const p = P[a[0]];
    if (!p) return;
    if (!p.dx && !p.dy) {
      p.dx = a[1];
      p.dy = a[2];
    }
    p.x = a[1];
    p.y = a[2];
    p.a = a[3];
    p.hp = a[4];
    p.alive = a[5];
    p.w = a[6];
    p.ammo = a.slice(7);
  });
  BL = m.b.map((a) => ({ x: a[0], y: a[1], vx: a[2], vy: a[3], w: a[4] }));
  zr = m.z;
  m.e.forEach(fxEv);
}
function fxEv(e) {
  const v = P[me], s = P[e[1]];
  if (!v || !s) return;
  const d = Math.hypot(s.x - v.x, s.y - v.y);
  if (e[0] == "f" && d < 700) [() => snd(180, 0.09, "sawtooth", 0.06, -100), () => snd(300, 0.07, "square", 0.05, -200), () => snd(520, 0.06, "triangle", 0.05, -260)][e[2]]();
  else if (e[0] == "h") {
    snd(130, 0.12, "sawtooth", 0.08);
    if (e[1] == me) navigator.vibrate && navigator.vibrate(60);
  } else if (e[0] == "d") {
    snd(90, 0.45, "sawtooth", 0.1, -60);
    if (e[1] == me) navigator.vibrate && navigator.vibrate([120, 60, 200]);
  }
}
function conf() {
  for (let i = 0; i < 170; i++) fx.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3, r: 0, c: "hsl(".concat(Math.random() * 360, ",90%,60%)") });
}
function endR(m) {
  R.over = 1;
  m.sc && Object.entries(m.sc).forEach(([i, s]) => P[i] && (P[i].score = s));
  const w = P[m.win], fin = R.r >= R.rs;
  $("#et").textContent = w ? m.win == me ? "\u{1F3C6} \u0627\u0646\u062A \u0627\u0644\u0641\u0627\u064A\u0632!" : "\u{1F3C6} ".concat(w.name, " \u0641\u0627\u0632 \u0628\u0627\u0644\u062C\u0648\u0644\u0629") : "\u062A\u0639\u0627\u062F\u0644";
  $("#es").innerHTML = Object.values(P).sort((a, b2) => b2.score - a.score).map((p) => '<div class=pr><b style="background:'.concat(COL[p.col], '"></b>').concat(esc(p.name), "<span>").concat(p.score, "</span></div>")).join("");
  const b = $("#en");
  b.style.display = mode == "host" ? "" : "none";
  b.textContent = fin ? "\u0627\u0644\u0639\u0648\u062F\u0629 \u0644\u0644\u063A\u0631\u0641\u0629" : "\u0627\u0644\u062C\u0648\u0644\u0629 \u0627\u0644\u062A\u0627\u0644\u064A\u0629";
  b.onclick = () => {
    if (fin) {
      R.r = 0;
      play = false;
      show("lobby");
      sendL();
    } else startR();
  };
  $("#end").style.display = "flex";
  if (w) {
    conf();
    win();
    navigator.vibrate && m.win == me && navigator.vibrate([80, 40, 80, 40, 200]);
  }
}
const cv = $("#cv"), ctx = cv.getContext("2d");
const fit = () => {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
};
addEventListener("resize", fit);
fit();
function gun(w) {
  ctx.fillStyle = "#222";
  ctx.lineWidth = 4;
  if (w == 0) {
    ctx.fillRect(8, -3, 26, 6);
    ctx.fillStyle = "#6b4a2b";
    ctx.fillRect(2, -4, 10, 8);
  } else if (w == 1) {
    ctx.fillRect(8, -2.5, 16, 5);
    ctx.fillStyle = "#555";
    ctx.fillRect(8, 0, 6, 8);
  } else {
    ctx.strokeStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(20, 0);
    ctx.lineTo(28, -7);
    ctx.moveTo(20, 0);
    ctx.lineTo(28, 7);
    ctx.stroke();
    ctx.strokeStyle = "#d33";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28, -7);
    ctx.lineTo(23, 0);
    ctx.lineTo(28, 7);
    ctx.stroke();
  }
}
function person(p, a) {
  ctx.save();
  ctx.translate(p.dx, p.dy);
  ctx.fillStyle = "#0006";
  ctx.beginPath();
  ctx.ellipse(2, 4, 14, 12, 0, 0, 7);
  ctx.fill();
  ctx.rotate(a);
  gun(p.w);
  ctx.fillStyle = COL[p.col];
  ctx.strokeStyle = "#0008";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffd9b0";
  ctx.beginPath();
  ctx.arc(2, 0, 7, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#0009";
  ctx.fillRect(p.dx - 16, p.dy - 26, 32, 5);
  ctx.fillStyle = p.hp > 40 ? "#5f5" : "#f55";
  ctx.fillRect(p.dx - 16, p.dy - 26, 32 * Math.max(0, p.hp) / 100, 5);
  ctx.fillStyle = "#fff";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(p.name, p.dx, p.dy - 31);
}
function vis(a, b) {
  const d = Math.hypot(b.dx - a.dx, b.dy - a.dy);
  if (d > VR) return false;
  for (let s = 8; s < d; s += 8) if (W(a.dx + (b.dx - a.dx) * s / d, a.dy + (b.dy - a.dy) * s / d)) return false;
  return true;
}
function draw(now) {
  const w = cv.width, h = cv.height, S = Math.min(w, h) / (VR * 2.6), N = M.N, all = Object.values(P);
  const v = P[me] && P[me].alive ? P[me] : all.find((p) => p.alive) || P[me];
  if (!v) return;
  const cx = v.dx, cy = v.dy;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#070b17";
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(S, 0, 0, S, w / 2 - cx * S, h / 2 - cy * S);
  const hw = w / 2 / S + T, hh = h / 2 / S + T;
  for (let j = Math.max(0, (cy - hh) / T | 0); j <= Math.min(N - 1, (cy + hh) / T | 0); j++) for (let i = Math.max(0, (cx - hw) / T | 0); i <= Math.min(N - 1, (cx + hw) / T | 0); i++) {
    if (M.t[j * N + i]) {
      ctx.fillStyle = "#2c3866";
      ctx.fillRect(i * T, j * T, T + 0.5, T + 0.5);
      ctx.fillStyle = "#4b5d9c";
      ctx.fillRect(i * T + 3, j * T + 3, T - 6, T - 6);
    } else {
      ctx.fillStyle = (i + j) % 2 ? "#161e38" : "#192240";
      ctx.fillRect(i * T, j * T, T + 0.5, T + 0.5);
    }
  }
  ctx.strokeStyle = "#ff3b3b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(N * T / 2, N * T / 2, zr, 0, 7);
  ctx.stroke();
  const ex = mode == "host" ? 0 : (now - snapAt) / 1e3;
  for (const b of BL) {
    ctx.fillStyle = b.w == 2 ? "#9bd" : "#ffd166";
    ctx.beginPath();
    ctx.arc(b.x + b.vx * ex, b.y + b.vy * ex, b.w == 2 ? 5 : 3.5, 0, 7);
    ctx.fill();
  }
  for (const p of all) if (p.alive && (p == v || vis(v, p))) person(p, p.id == me ? IN.a : p.a);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, VR * S);
  g.addColorStop(0, "rgba(5,8,18,0)");
  g.addColorStop(0.55, "rgba(5,8,18,.05)");
  g.addColorStop(1, "rgba(5,8,18,.5)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (const p of all) {
    if (p == v || !p.alive || vis(v, p)) continue;
    const dx = p.dx - cx, dy = p.dy - cy, d = Math.hypot(dx, dy);
    if (d > 520) continue;
    const a = Math.atan2(dy, dx), r = VR * S * 0.82, k = S * 9;
    ctx.save();
    ctx.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
    ctx.rotate(a);
    ctx.fillStyle = "rgba(255,".concat(80 + d / 4 | 0, ",60,").concat(1 - d / 700, ")");
    ctx.beginPath();
    ctx.moveTo(k * 1.4, 0);
    ctx.lineTo(-k, -k);
    ctx.lineTo(-k * 0.4, 0);
    ctx.lineTo(-k, k);
    ctx.fill();
    ctx.restore();
  }
  for (const c of fx) {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.12;
    c.r += 0.2;
    ctx.fillStyle = c.c;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.r);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
  fx = fx.filter((c) => c.y < h + 20);
}
function hud(now) {
  if (now - (hud.l || 0) < 100) return;
  hud.l = now;
  const p = P[me];
  if (!p || !p.ammo) return;
  $("#hp").style.width = Math.max(0, p.hp) + "%";
  $("#hi").textContent = "\u062C\u0648\u0644\u0629 ".concat(R.r, "/").concat(R.rs, " \xB7 \u0623\u062D\u064A\u0627\u0621 ").concat(Object.values(P).filter((q) => q.alive).length);
  $$("#wb button").forEach((b, i) => {
    b.textContent = "".concat(WP[i].n, " ").concat(p.ammo[i]);
    b.classList.toggle("on", i == IN.w);
  });
  $("#dead").style.display = p.alive ? "none" : "block";
}
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - (loop.l || now)) / 1e3);
  loop.l = now;
  if (!play || !M) return;
  if (mode == "host") {
    if (!R.over) step(dt);
    if (now - lastSnap > 50) {
      lastSnap = now;
      sendSnap();
    }
  } else if (now - lastSend > 33) {
    lastSend = now;
    tx(dc, __spreadValues({ t: "i" }, IN));
  }
  for (const p of Object.values(P)) {
    const k = mode == "host" ? 1 : Math.min(1, dt * 16);
    p.dx += (p.x - p.dx) * k;
    p.dy += (p.y - p.dy) * k;
  }
  draw(now);
  hud(now);
}
requestAnimationFrame(loop);
function stick(el, cb) {
  const k = el.querySelector("i");
  let id = null, ox, oy;
  const m = (e) => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - ox, dy = e.clientY - oy;
    const d = Math.hypot(dx, dy), R2 = 50;
    if (d > R2) {
      dx *= R2 / d;
      dy *= R2 / d;
    }
    k.style.transform = "translate(".concat(dx, "px,").concat(dy, "px)");
    cb(dx / R2, dy / R2, true);
  };
  el.addEventListener("pointerdown", (e) => {
    id = e.pointerId;
    el.setPointerCapture(id);
    const r = el.getBoundingClientRect();
    ox = r.left + r.width / 2;
    oy = r.top + r.height / 2;
    m(e);
  });
  el.addEventListener("pointermove", m);
  const u = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    k.style.transform = "";
    cb(0, 0, false);
  };
  el.addEventListener("pointerup", u);
  el.addEventListener("pointercancel", u);
}
stick($("#sl"), (x, y) => {
  IN.mx = x;
  IN.my = y;
});
stick($("#sr"), (x, y, on) => {
  if (on && Math.hypot(x, y) > 0.15) {
    IN.a = Math.atan2(y, x);
    IN.f = Math.hypot(x, y) > 0.45 ? 1 : 0;
  } else IN.f = 0;
});
$$("#wb button").forEach((b, i) => b.onpointerdown = () => IN.w = i);
const K = {}, kb = () => {
  IN.mx = (K.d || K.ArrowRight ? 1 : 0) - (K.a || K.ArrowLeft ? 1 : 0);
  IN.my = (K.s || K.ArrowDown ? 1 : 0) - (K.w || K.ArrowUp ? 1 : 0);
};
onkeydown = (e) => {
  K[e.key] = 1;
  if ("123".includes(e.key)) IN.w = e.key - 1;
  kb();
};
onkeyup = (e) => {
  K[e.key] = 0;
  kb();
};
cv.onpointermove = (e) => {
  if (e.pointerType == "mouse") IN.a = Math.atan2(e.clientY - innerHeight / 2, e.clientX - innerWidth / 2);
};
cv.onpointerdown = (e) => {
  if (e.pointerType == "mouse") IN.f = 1;
};
onpointerup = (e) => {
  if (e.pointerType == "mouse") IN.f = 0;
};
function pick(id, key, items) {
  const el = $(id);
  el.innerHTML = items.map(([l, s], i) => "<i data-i=".concat(i, ' style="').concat(s, '">').concat(l, "</i>")).join("");
  const m = () => [...el.children].forEach((c, i) => c.classList.toggle("on", i == prof[key]));
  el.onclick = (e) => {
    if (e.target.dataset.i) {
      prof[key] = +e.target.dataset.i;
      m();
    }
  };
  m();
}
pick("#cl", "col", COL.map((c) => ["", "background:".concat(c)]));
pick("#wr", "w", WP.map((w) => [w.n, ""]));
$("#nm").value = prof.name;
const save = () => {
  prof.name = $("#nm").value.trim().slice(0, 12);
  localStorage.nm = prof.name;
  localStorage.col = prof.col;
  localStorage.w = prof.w;
};
$("#bh").onclick = () => {
  save();
  mode = "host";
  me = 0;
  P = { 0: { id: 0, name: prof.name || "\u0627\u0644\u0645\u0636\u064A\u0641", col: prof.col, w: prof.w, score: 0 } };
  show("lobby");
  lob();
};
$("#ba").onclick = async () => {
  try {
    await getCam();
  } catch (e) {
    return alert("\u0644\u0627\u0632\u0645 \u062A\u0633\u0645\u062D \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0639\u0644\u0634\u0627\u0646 \u0646\u0645\u0633\u062D \u0643\u0648\u062F \u0627\u0644\u0644\u0627\u0639\u0628");
  }
  ask("\u0627\u0645\u0633\u062D \u0627\u0644\u0643\u0648\u062F \u0627\u0644\u0638\u0627\u0647\u0631 \u0639\u0646\u062F \u0627\u0644\u0644\u0627\u0639\u0628", onOffer);
};
$("#bs").onclick = () => {
  if (Object.keys(P).length < 2 && !confirm("\u0645\u0641\u064A\u0634 \u0644\u0627\u0639\u0628\u064A\u0646 \u062A\u0627\u0646\u064A\u064A\u0646. \u062A\u0628\u062F\u0623 \u062A\u062C\u0631\u0628\u0629 \u0644\u0648\u062D\u062F\u0643\u061F")) return;
  startR();
};
$("#sx").onclick = () => {
  stopScan && stopScan();
  if (mode == "client") location.reload();
  else show("lobby");
};
$("#bj").onclick = async () => {
  save();
  show("scan");
  $("#sc").textContent = "\u062C\u0627\u0631\u064A \u062A\u062C\u0647\u064A\u0632 \u0627\u0644\u0643\u0648\u062F\u2026 (\u0645\u0645\u0643\u0646 \u064A\u0627\u062E\u062F \u062B\u0648\u0627\u0646\u064A)";
  try {
    await getCam();
  } catch (e) {
    alert("\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0634 \u0645\u062A\u0627\u062D\u0629 (" + (e.name || e) + "). \u0627\u0633\u0645\u062D \u0644\u0644\u0645\u062A\u0635\u0641\u062D \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0648\u0642\u0639\u060C \u0648\u0625\u0644\u0627 \u0645\u0634 \u0647\u062A\u0642\u062F\u0631 \u062A\u0645\u0633\u062D \u0643\u0648\u062F \u0627\u0644\u0645\u0636\u064A\u0641.");
  }
  try {
    mode = "client";
    pc = new RTCPeerConnection({ iceServers: [] });
    bad(pc);
    dc = pc.createDataChannel("g");
    dc.onopen = () => {
      tx(dc, { t: "hi", name: prof.name || "\u0644\u0627\u0639\u0628", col: prof.col, w: prof.w });
      P = {};
      show("lobby");
      lob();
    };
    dc.onmessage = (m) => cmsg(JSON.parse(m.data));
    dc.onclose = () => {
      alert("\u0627\u0646\u0642\u0637\u0639 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u0645\u0636\u064A\u0641");
      location.reload();
    };
    await pc.setLocalDescription(await pc.createOffer());
    await ice(pc);
    qr(await pack(pc.localDescription.sdp), '\u0627\u0644\u0645\u0636\u064A\u0641 \u064A\u0636\u063A\u0637 "\u0625\u0636\u0627\u0641\u0629 \u0644\u0627\u0639\u0628" \u0648\u064A\u0645\u0633\u062D \u0627\u0644\u0643\u0648\u062F \u062F\u0647', [["\u0627\u0644\u062A\u0627\u0644\u064A: \u0645\u0633\u062D \u0631\u062F \u0627\u0644\u0645\u0636\u064A\u0641", () => ask("\u0627\u0645\u0633\u062D \u0627\u0644\u0643\u0648\u062F \u0627\u0644\u0638\u0627\u0647\u0631 \u0639\u0646\u062F \u0627\u0644\u0645\u0636\u064A\u0641", async (t) => {
      await pc.setRemoteDescription({ type: "answer", sdp: await unpack(t) });
    })]]);
  } catch (e) {
    alert("\u062D\u0635\u0644 \u062E\u0637\u0623: " + (e.message || e) + "\n\u062C\u0631\u0651\u0628 \u0645\u062A\u0635\u0641\u062D Chrome \u0639\u0627\u062F\u064A \u0645\u0634 \u0645\u062A\u0635\u0641\u062D \u062F\u0627\u062E\u0644 \u062A\u0637\u0628\u064A\u0642.");
    location.reload();
  }
};
let dip;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  dip = e;
  $("#bi").style.display = "";
});
$("#bi").onclick = async () => {
  dip.prompt();
  await dip.userChoice;
  $("#bi").style.display = "none";
};
if (/iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone) $("#ih").style.display = "";
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
window.__ok = 1;
