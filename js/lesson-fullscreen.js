// =====================================================================
// BUONG SCREEN NG ARALIN — idagdag PAGKATAPOS ng dayN.js
//   1) "⛶ Buong Screen" sa bawat himpilan (aralin + gawain). Kasama sa loob
//      ang guro (guide dock) para makita pa rin ang panuto.
//   2) Kapag natapos ang himpilan → babalik sa karaniwang anyo.
//   3) Sa bawat bagong himpilan → lalabas muna sa gitna ang pangalan ng
//      himpilan, aakyat sa itaas-gitna, saka magsisimula ang aralin.
//      Kung naka-buong screen ka nang matapos ang himpilan, babalik ito
//      sa buong screen sa susunod na himpilan.
// Ang buong PAHINA ang naka-fullscreen (hindi isang elemento) para makita
// pa rin ang mga popup, toast, confetti, at confirm box.
// =====================================================================
(function () {
  if (typeof window.go !== "function" || typeof STATIONS === "undefined") return;

  const doc = document.documentElement;
  const lesson = document.querySelector("main.lesson");
  const foot = document.querySelector(".stage-foot");
  if (!lesson) return;

  const tap = () => { if (typeof window.sfx === "function") window.sfx("tap"); };
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // "Himpilan 2 · Pagbasa · Bahagi 1 / 3" → "Himpilan 2 · Pagbasa"
  const kickerOf = (S) => String(S.kicker || "").split(" · Bahagi")[0];

  // ---------------- mga button + itaas na bar ----------------
  const fsBtn = mk("button", "lfs-btn", "⛶ Buong Screen");
  if (foot) foot.insertBefore(fsBtn, foot.firstChild);

  const bar = mk("div", "lfs-bar");
  const barText = mk("div", "lfs-bar-text");
  const barExit = mk("button", "lfs-bar-exit", "✕ Lumabas");
  barExit.title = "Lumabas sa buong screen";
  bar.appendChild(barText); bar.appendChild(barExit);
  lesson.insertBefore(bar, lesson.firstChild);

  const setBar = (S) => {
    barText.innerHTML = `<span class="lfs-bar-kicker">${esc(kickerOf(S))}</span>` +
                        `<span class="lfs-bar-title">${esc(S.icon)} ${esc(S.title)}</span>`;
  };

  // ---------------- buong screen ----------------
  const nativeFS = () => document.fullscreenElement || document.webkitFullscreenElement;
  let on = false;          // naka-buong screen ba (tunay o "peke")
  let resume = false;      // ibalik ang buong screen sa susunod na himpilan
  let selfExit = false;    // tayo ang nag-exit (hindi ang Esc ng user)
  let exitTimer = null;

  function sync() {
    document.body.classList.toggle("lfs-on", on);
    fsBtn.textContent = on ? "✕ Lumabas" : "⛶ Buong Screen";
    fsBtn.classList.toggle("is-on", on);
  }
  function enter() {
    clearTimeout(exitTimer);
    if (on) return;
    on = true;
    sync();
    // Tunay na fullscreen kung puwede; kung hindi (hal. iPhone), "peke" lang:
    // nakatago ang header at napupuno ng aralin ang screen.
    const req = doc.requestFullscreen || doc.webkitRequestFullscreen;
    if (req && !nativeFS()) {
      try { Promise.resolve(req.call(doc)).catch(() => {}); } catch (e) { /* peke na lang */ }
    }
  }
  function exit() {
    clearTimeout(exitTimer);
    if (!on) return;
    on = false;
    sync();
    if (nativeFS()) {
      selfExit = true;
      try { Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document)).catch(() => {}); }
      catch (e) { /* wala */ }
      setTimeout(() => { selfExit = false; }, 800);
    }
  }
  function onFsChange() {
    // Pinindot ng user ang Esc / back → lumabas din sa aming mode.
    if (!nativeFS() && on && !selfExit) { on = false; resume = false; sync(); }
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && on && !nativeFS()) { resume = false; exit(); }
  });

  const toggle = () => {
    tap();
    if (on) { resume = false; exit(); }
    else { resume = true; enter(); }
  };
  fsBtn.onclick = toggle;
  barExit.onclick = toggle;

  // ---------------- intro ng himpilan ----------------
  // Sinusundan ang huling linya ng guro habang tumatakbo ang intro para
  // maulit ito (kasama ang typewriter) pagkabukas ng aralin.
  let introEl = null, introTimer = null, heldSay = null;
  if (typeof window.owlSay === "function") {
    const origSay = window.owlSay;
    window.owlSay = function (...args) {
      if (introEl) heldSay = args;
      return origSay.apply(this, args);
    };
  }
  function finishIntro() {
    if (!introEl) return;
    clearTimeout(introTimer);
    const node = introEl;
    introEl = null;
    node.classList.add("done");
    setTimeout(() => node.remove(), 260);
    document.body.classList.remove("lfs-intro-on");
    const card = document.getElementById("stageCard");
    if (card) { card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter"); }
    if (heldSay) { const a = heldSay; heldSay = null; window.owlSay(...a); }
  }
  function playIntro(S, idx) {
    if (introEl) { introEl.remove(); introEl = null; }
    clearTimeout(introTimer);
    heldSay = null;
    const quick = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ov = mk("div", "lfs-intro" + (quick ? " quick" : ""));
    ov.innerHTML =
      `<div class="lfs-intro-shade"></div>` +
      `<div class="lfs-intro-card">` +
        `<div class="lfs-intro-icon">${esc(S.icon)}</div>` +
        `<div class="lfs-intro-kicker">${esc(kickerOf(S) || `Himpilan ${idx + 1}`)}</div>` +
        `<div class="lfs-intro-title">${esc(S.title)}</div>` +
        `<div class="lfs-intro-dots">${STATIONS.map((_, k) =>
          `<i class="${k < idx ? "past" : k === idx ? "now" : ""}"></i>`).join("")}</div>` +
      `</div>`;
    ov.title = "I-tap para magsimula";
    ov.onclick = finishIntro;
    document.body.appendChild(ov);
    document.body.classList.add("lfs-intro-on");
    introEl = ov;
    introTimer = setTimeout(finishIntro, quick ? 900 : 2500);
  }

  // ---------------- ikabit sa nabigasyon ng araw ----------------
  const origGo = window.go;
  window.go = function (i, ...rest) {
    clearTimeout(exitTimer);
    // Galing sa pag-click (Susunod ▶ / trail) — puwedeng ibalik ang fullscreen.
    if (resume && !on) enter();
    const r = origGo.call(this, i, ...rest);
    const S = STATIONS[i];
    if (S) { setBar(S); playIntro(S, i); }
    return r;
  };

  const origComplete = window.completeStation;
  if (typeof origComplete === "function") {
    window.completeStation = function (i, ...rest) {
      const r = origComplete.call(this, i, ...rest);
      // Tapos ang himpilan → balik sa karaniwang anyo (maikling hintay para
      // makita muna ang huling feedback). Kakanselahin kung lumipat agad.
      if (on && i === current) {
        clearTimeout(exitTimer);
        exitTimer = setTimeout(() => { if (on) exit(); }, 1600);
      }
      return r;
    };
  }

  if (STATIONS[0]) setBar(STATIONS[0]);
  sync();

  // Para sa ibang add-on (hal. attendance bago magsimula): ipakita muli ang
  // intro ng kasalukuyang himpilan.
  window.LFS = {
    replayIntro() { const S = STATIONS[current]; if (S) playIntro(S, current); },
  };
})();
