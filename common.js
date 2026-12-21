import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export {
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, serverTimestamp, writeBatch, query, where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const configured = !!firebaseConfig.apiKey && !/^PASTE/.test(firebaseConfig.apiKey) && !/^PASTE/.test(firebaseConfig.projectId);
export const app = configured ? initializeApp(firebaseConfig) : null;
// Keep a copy of the data on the device, so repeat visits show the last data straight away and update in the background.
function openDb() {
  if (!app) return null;
  try { return initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { return getFirestore(app); }
}
export const db = openDb();

export const DEFAULTS = { open: false, title: "Annual Conference", date: "", location: "", quote: "", contact: "", bg: "", staffOpen: false, supportNumber: "+256702640109", staffFee: "UGX 40,000", evId: "main", cats: [], capacity: 0 };

/* ---------- small helpers ---------- */
export const $ = (s, r) => (r || document).querySelector(s);
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) { if (kid == null || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(String(kid))); }
  return el;
}
export const fmtDate = (d) => { d = new Date(d); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
export const fmtDay = (s) => { if (!s) return ""; const p = s.split("-"); const d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); };
export const fmtTime = (d) => { d = new Date(d); return isNaN(d) ? "" : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); };
export const initials = (n) => { const p = String(n).trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); };
let toastT;
export function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4200); }

export function cleanSettings(d) {
  d = d || {};
  return {
    open: d.open === true, title: String(d.title || DEFAULTS.title), date: String(d.date || ""), location: String(d.location || ""),
    quote: String(d.quote || ""), contact: String(d.contact || ""), bg: String(d.bg || ""),
    staffOpen: d.staffOpen === true, supportNumber: String(d.supportNumber || DEFAULTS.supportNumber), staffFee: String(d.staffFee || DEFAULTS.staffFee),
    evId: String(d.evId || "main"), cats: Array.isArray(d.cats) ? d.cats.map((c) => String(c).trim().slice(0, 20)).filter(Boolean).slice(0, 8) : [], capacity: Math.max(0, Math.floor(Number(d.capacity) || 0))
  };
}

/* ---------- personal numbers ---------- */
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0, 1
export function newCode() {
  for (;;) {
    const a = new Uint32Array(5); crypto.getRandomValues(a);
    const c = Array.from(a, (n) => ALPHA[n % ALPHA.length]).join("");
    if (/[A-Z]/.test(c) && /[0-9]/.test(c)) return c;
  }
}
/* ---------- per-staff profile ---------- */
const str = (v, n) => String(v == null ? "" : v).slice(0, n || 200);
export function cleanProfile(d) {
  d = d || {};
  const num = (v) => { v = Number(v); return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; };
  return { email: str(d.email, 120), active: d.active !== false, name: str(d.name, 60), phone: str(d.phone, 24), title: str(d.title, 80), date: str(d.date, 10), location: str(d.location, 120), quote: str(d.quote, 200), max: num(d.max), made: num(d.made), supportNumber: str(d.supportNumber, 24), fee: str(d.fee, 30),
    until: str(d.until, 10), bg: String(d.bg || "").slice(0, 400000), seeAll: d.seeAll === true, untilMs: d.untilTs && d.untilTs.toDate ? d.untilTs.toDate().getTime() : 0 };
}
/** true when the admin switch is on and the access-until date has not passed */
export const isOn = (p) => !!p && p.active && !(p.untilMs && Date.now() >= p.untilMs);
export const expired = (p) => !!p && p.active && !!p.untilMs && Date.now() >= p.untilMs;
export const effCfg = (cfg, p) => p ? { ...cfg, title: p.title || cfg.title, date: p.date || cfg.date, location: p.location || cfg.location, quote: p.quote || cfg.quote, contact: p.phone || cfg.contact, bg: p.bg || cfg.bg } : cfg;
export const supportFor = (cfg, p) => ({ number: (p && p.supportNumber) || cfg.supportNumber, fee: (p && p.fee) || cfg.staffFee });

export const plain = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

/* ---------- ticket image ---------- */
const W = 1600, H = 720, STUB = 440;
const LOGO_BOX = "M10 2h28a8 8 0 0 1 8 8v8.5a5.5 5.5 0 0 0 0 11V38a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8v-8.5a5.5 5.5 0 0 0 0-11V10a8 8 0 0 1 8-8z", LOGO_T = "M14 14h20v6h-7v15h-6V20h-7z";
function drawLogo(x, px, py, size) { x.save(); x.translate(px, py); x.scale(size / 48, size / 48); x.fillStyle = "#F5B21B"; x.fill(new Path2D(LOGO_BOX)); x.fillStyle = "#0A3A33"; x.fill(new Path2D(LOGO_T)); x.restore(); }
function seedRng(str) { let s = 2166136261; for (let i = 0; i < str.length; i++) s = Math.imul(s ^ str.charCodeAt(i), 16777619); return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ticketPath(x) { const r = 40, n = 26, sx = W - STUB; x.beginPath(); x.moveTo(r, 0); x.lineTo(sx - n, 0); x.arc(sx, 0, n, Math.PI, 0, true); x.lineTo(W - r, 0); x.arcTo(W, 0, W, r, r); x.lineTo(W, H - r); x.arcTo(W, H, W - r, H, r); x.lineTo(sx + n, H); x.arc(sx, H, n, 0, Math.PI, true); x.lineTo(r, H); x.arcTo(0, H, 0, H - r, r); x.lineTo(0, r); x.arcTo(0, 0, r, 0, r); x.closePath(); }
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function fit(x, text, weight, fam, start, min, maxW) { let s = start; do { x.font = weight + " " + s + "px " + fam; if (x.measureText(text).width <= maxW) break; s -= 2; } while (s > min); return s; }
function wrap(x, text, maxW, maxLines) {
  const words = String(text).split(/\s+/); let lines = [], cur = "";
  words.forEach((w) => { const test = cur ? cur + " " + w : w; if (x.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; });
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); let l = lines[maxLines - 1]; while (l.length > 1 && x.measureText(l + "…").width > maxW) l = l.slice(0, -1); lines[maxLines - 1] = l + "…"; }
  return lines;
}
const spaced = (x, px) => { try { x.letterSpacing = px + "px"; } catch (e) {} };
async function ensureFonts() { try { await Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'), document.fonts.load('700 30px "Bricolage Grotesque"'), document.fonts.load('500 26px "DM Sans"'), document.fonts.load('700 22px "DM Sans"')]); } catch (e) {} }
function drawBackground(x, code, img) {
  const sx = W - STUB, rnd = seedRng(code);
  if (img) {
    const s = Math.max(W / img.width, H / img.height), w = img.width * s, hh = img.height * s; x.drawImage(img, (W - w) / 2, (H - hh) / 2, w, hh);
    const g = x.createLinearGradient(0, 0, sx, 0); g.addColorStop(0, "rgba(5,28,24,.9)"); g.addColorStop(1, "rgba(5,28,24,.55)"); x.fillStyle = g; x.fillRect(0, 0, sx, H);
  } else {
    const g2 = x.createLinearGradient(0, 0, W, H); g2.addColorStop(0, "#062B27"); g2.addColorStop(.55, "#0E5A4E"); g2.addColorStop(1, "#0B4660"); x.fillStyle = g2; x.fillRect(0, 0, W, H);
    const ox = sx * (.55 + rnd() * .35), oy = -60 - rnd() * 60, n = 22 + Math.floor(rnd() * 10), a0 = rnd() * Math.PI;
    for (let i = 0; i < n; i++) { const a = a0 + i * (Math.PI * 2 / n), b = a + (Math.PI * 2 / n) / 2; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a) * 2400, oy + Math.sin(a) * 2400); x.lineTo(ox + Math.cos(b) * 2400, oy + Math.sin(b) * 2400); x.closePath(); x.fillStyle = "rgba(255,255,255,.045)"; x.fill(); }
    const gl = x.createRadialGradient(ox, oy + 120, 10, ox, oy + 120, 720); gl.addColorStop(0, "rgba(245,178,27,.42)"); gl.addColorStop(1, "rgba(245,178,27,0)"); x.fillStyle = gl; x.fillRect(0, 0, W, H);
    const cols = ["245,178,27", "255,255,255", "240,98,120", "120,220,200"];
    for (let k = 0; k < 46; k++) { const cx = rnd() * W, cy = rnd() * H, r = 10 + rnd() * 70, c = cols[Math.floor(rnd() * cols.length)], al = .05 + rnd() * .16;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, `rgba(${c},${al})`); rg.addColorStop(.7, `rgba(${c},${al * .6})`); rg.addColorStop(1, `rgba(${c},0)`); x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
    const sh = x.createLinearGradient(0, 0, sx, 0); sh.addColorStop(0, "rgba(3,22,19,.55)"); sh.addColorStop(1, "rgba(3,22,19,0)"); x.fillStyle = sh; x.fillRect(0, 0, sx, H);
  }
}
/** t = {name, code, issuedAt (Date|string)}, cfg = settings */
export async function renderTicket(t, cfg) {
  await ensureFonts();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  let img = null; if (cfg.bg) { try { img = await loadImg(cfg.bg); } catch (e) { img = null; } }
  const D = '"Bricolage Grotesque","Trebuchet MS",sans-serif', B = '"DM Sans",system-ui,sans-serif', M = "ui-monospace,Menlo,Consolas,monospace";
  const sx = W - STUB, L = 76, maxW = sx - L - 70;
  x.save(); ticketPath(x); x.clip(); drawBackground(x, t.code, img); x.fillStyle = "#F3F8F5"; x.fillRect(sx, 0, STUB, H); x.restore();
  x.save(); ticketPath(x); x.clip(); x.strokeStyle = "rgba(10,58,51,.35)"; x.lineWidth = 3; x.setLineDash([12, 12]); x.beginPath(); x.moveTo(sx, 34); x.lineTo(sx, H - 34); x.stroke(); x.setLineDash([]); x.restore();
  x.textBaseline = "alphabetic"; x.textAlign = "left";
  drawLogo(x, L, 52, 56); x.fillStyle = "#fff"; x.font = "800 30px " + D; spaced(x, 1); x.fillText("TENDO'S TECH", L + 72, 92); spaced(x, 0);
  const pill = "ADMIT ONE"; x.font = "700 22px " + B; spaced(x, 4); const pw = x.measureText(pill).width + 44;
  x.fillStyle = "#F5B21B"; x.beginPath(); x.roundRect ? x.roundRect(sx - 70 - pw, 56, pw, 48, 24) : x.rect(sx - 70 - pw, 56, pw, 48); x.fill();
  x.fillStyle = "#2F2000"; x.fillText(pill, sx - 70 - pw + 24, 88); spaced(x, 0);
  x.fillStyle = "#FFFFFF"; const ts = fit(x, cfg.title || "Event", 800, D, 82, 48, maxW); x.font = "800 " + ts + "px " + D;
  const tl = wrap(x, cfg.title || "Event", maxW, 2), ty = 190; tl.forEach((l, i) => x.fillText(l, L, ty + i * (ts + 8)));
  let y = ty + (tl.length - 1) * (ts + 8);
  y += 62; x.fillStyle = "#F5B21B"; x.font = "700 20px " + B; spaced(x, 5); x.fillText("ISSUED TO" + (t.cat ? "  ·  " + String(t.cat).toUpperCase() : ""), L, y); spaced(x, 0);
  const ns = fit(x, t.name, 700, D, 62, 34, maxW); x.fillStyle = "#fff"; x.font = "700 " + ns + "px " + D; x.fillText(t.name, L, y + ns + 8);
  if (cfg.contact) { x.font = "500 30px " + B; x.fillStyle = "rgba(255,255,255,.88)"; x.fillText("Contact  " + cfg.contact, L, y + ns + 56); }
  if (cfg.quote) { x.font = "italic 500 27px " + B; x.fillStyle = "rgba(255,255,255,.82)"; const ql = wrap(x, "“" + cfg.quote + "”", maxW, 2); const qb = H - 218; ql.forEach((l, i) => x.fillText(l, L, qb - (ql.length - 1 - i) * 36)); }
  const issued = new Date(t.issuedAt);
  const cols = [["DATE ISSUED", fmtDate(issued)]]; if (cfg.date) cols.push(["EVENT DATE", fmtDay(cfg.date)]); if (cfg.location) cols.push(["LOCATION", cfg.location]);
  const cw = maxW / cols.length;
  cols.forEach((col, i) => { const cx = L + i * cw; x.fillStyle = "#F5B21B"; x.font = "700 18px " + B; spaced(x, 4); x.fillText(col[0], cx, H - 146); spaced(x, 0);
    x.fillStyle = "#fff"; const vs = fit(x, col[1], 600, B, 28, 18, cw - 24); x.font = "600 " + vs + "px " + B; x.fillText(wrap(x, col[1], cw - 24, 1)[0], cx, H - 108); });
  x.fillStyle = "rgba(255,255,255,.6)"; x.font = "500 19px " + B; x.fillText("© " + (isNaN(issued) ? new Date() : issued).getFullYear() + " Tendoprosper Tech", L, H - 50);
  const mx = sx + STUB / 2; x.textAlign = "center";
  x.fillStyle = "#566F68"; x.font = "700 20px " + B; spaced(x, 5); x.fillText("PERSONAL NUMBER", mx, 150); spaced(x, 0);
  x.fillStyle = "#FFFFFF"; x.strokeStyle = "#0E5A4E"; x.lineWidth = 5; x.beginPath(); x.roundRect ? x.roundRect(mx - 175, 190, 350, 230, 26) : x.rect(mx - 175, 190, 350, 230); x.fill(); x.stroke();
  x.fillStyle = "#0A3A33"; spaced(x, 8); const cs = fit(x, t.code, 800, M, 128, 60, 300); x.font = "800 " + cs + "px " + M; x.fillText(t.code, mx + 4, 190 + 115 + cs * .33); spaced(x, 0);
  x.fillStyle = "#566F68"; x.font = "500 22px " + B; x.fillText("Show this number at the gate", mx, H - 190);
  drawLogo(x, mx - 20, H - 120, 40); x.fillStyle = "#0A3A33"; x.font = "800 20px " + D; x.fillText("Tendo's Tech", mx, H - 48);
  x.textAlign = "left";
  return c;
}
const safeName = (s) => s.replace(/[^\p{L}\p{N} ._-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 40) || "ticket";
export function downloadTicket(canvas, t) {
  canvas.toBlob((b) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "Ticket-" + safeName(t.name) + "-" + t.code + ".png";
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, "image/png");
}

/* ---------- exports and sharing ---------- */
export const csvCell = (v) => { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
export function downloadText(filename, text, type) {
  const b = new Blob([type === "text/csv" ? "\ufeff" + text : text], { type: (type || "text/plain") + ";charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function waShareUrl(t, cfg) {
  const lines = ["Hello " + t.name + ", your ticket for " + (cfg.title || "the event") + " is ready.", "Your personal number: " + t.code];
  if (cfg.date) lines.push("Date: " + fmtDay(cfg.date)); if (cfg.location) lines.push("Location: " + cfg.location);
  lines.push("Show this number at the gate.");
  return "https://wa.me/?text=" + encodeURIComponent(lines.join("\n"));
}
export const PAGE = 100;

/* ---------- install as an app ---------- */
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
let deferred = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; });
/** Shows a slim "Install this app" bar under the header. Hidden once installed or dismissed. */
export function setupInstall() {
  let gone = false; try { gone = localStorage.getItem("tt.install") === "no"; } catch (e) {}
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (gone || standalone) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), top = document.querySelector(".top"); if (!top) return;
  const bar = h("div", { class: "notice", style: "display:flex;gap:10px;align-items:center;flex-wrap:wrap" });
  const txt = h("span", { style: "flex:1 1 180px", text: "Install this as an app on your phone or computer." });
  const go = h("button", { class: "btn small primary", type: "button", text: "Install", onclick: async () => {
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; bar.remove(); return; }
    txt.textContent = ios ? "On iPhone: tap the Share button in Safari, then Add to Home Screen." : "Open the browser menu (three dots), then choose Install app or Add to Home screen.";
    go.hidden = true; } });
  const x = h("button", { class: "btn small", type: "button", text: "Not now", "aria-label": "Hide install message", onclick: () => { try { localStorage.setItem("tt.install", "no"); } catch (e) {} bar.remove(); } });
  bar.append(txt, go, x); top.after(bar);
  addEventListener("appinstalled", () => bar.remove());
}
/** Opens the phone's share sheet with the ticket as an image file (pick WhatsApp there). Returns true if it was shared or the person closed the sheet. */
export async function shareTicketImage(canvas, t, cfg) {
  try {
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    const file = new File([blob], "Ticket-" + safeName(t.name) + "-" + t.code + ".png", { type: "image/png" });
    const data = { files: [file], title: "Ticket for " + t.name, text: "Hello " + t.name + ", here is your ticket for " + (cfg.title || "the event") + ". Your personal number is " + t.code + "." };
    if (!navigator.canShare || !navigator.canShare(data)) return false;
    await navigator.share(data); return true;
  } catch (e) { return !!(e && e.name === "AbortError"); }
}
/** Reads an image file and returns a JPEG data URL under `limit` characters, or throws. */
export function readImage(file, cw, limit) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(new Error("read"));
    fr.onload = () => { const im = new Image(); im.onerror = () => rej(new Error("read")); im.onload = () => {
      const ch = Math.round(cw * 720 / 1600), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
      const sc = Math.max(cw / im.width, ch / im.height); cv.getContext("2d").drawImage(im, (cw - im.width * sc) / 2, (ch - im.height * sc) / 2, im.width * sc, im.height * sc);
      let out = ""; for (const q of [.8, .65, .5, .4, .3]) { out = cv.toDataURL("image/jpeg", q); if (out.length < limit) break; }
      out.length < limit ? res(out) : rej(new Error("big")); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}

export const LOGO_SVG = '<svg class="logo" viewBox="0 0 48 48" role="img" aria-label="Tendo\'s Tech logo"><path d="' + LOGO_BOX + '" fill="#F5B21B"/><path d="' + LOGO_T + '" fill="#0A3A33"/></svg>';
export function setupNotice() {
  return "This site is not connected to its database yet. Open firebase-config.js and paste your Firebase settings (README, step 3).";
}
