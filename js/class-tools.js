// =====================================================================
// KAGAMITAN NG GURO — idagdag PAGKATAPOS ng dayN.js
//   🎯 Sino ang Sasagot?  — random na pagpili ng pangalan o pangkat
//   📋 Attendance         — bago magsimula ang aralin (isang beses bawat araw) at anumang
//                           oras para sa dumating na huli; hindi pinipili ang liban
//                           (lahat ng linggo)
//   ⏱️ Timer              — countdown para sa gawain; may malaking anyo
//   🏆 Iskor ng Pangkat   — puntos ng bawat pangkat + "Sino ang Panalo?"
//   🔊 Mga Tunog          — palakpakan, drumroll, ta-da, atbp.
//   🖨️ I-print            — ang kasalukuyang bahagi bilang worksheet
// Makikita ang "🧰 Kagamitan" sa kanang itaas (katabi ng Settings) at sa
// itaas na bar kapag buong screen. Naitatago sa device ang listahan ng
// pangalan at ang iskor.
// =====================================================================
(function () {
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* puno o sarado */ } };
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =================================================================
  // TUNOG — binubuo ng browser (walang file). Tumutunog kahit naka-off ang
  // sound effects ng aralin, dahil sinadya itong pindutin ng guro.
  // =================================================================
  let ac = null, out = null;
  function audio() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4;
      out = ac.createGain(); out.gain.value = 1.1;
      out.connect(comp); comp.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(f, dur, o = {}) {
    try {
      const c = audio(), t = c.currentTime + (o.at || 0);
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.015; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur); }
      const peak = o.gain || 0.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + (o.attack || 0.01));
      if (o.hold) g.gain.setValueAtTime(peak, t + o.hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(out);
      osc.start(t); osc.stop(t + dur + 0.05);
    } catch (e) { /* walang audio */ }
  }
  let noiseBuf = null;
  function noise(dur, o = {}) {
    try {
      const c = audio(), t = c.currentTime + (o.at || 0);
      if (!noiseBuf) {
        noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = o.filter || "bandpass"; f.frequency.value = o.freq || 1500; f.Q.value = o.q || 1;
      const g = c.createGain(), peak = o.gain || 0.3;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + (o.attack || 0.004));
      if (o.hold) g.gain.setValueAtTime(peak, t + o.hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(out);
      src.start(t, Math.random()); src.stop(t + dur + 0.05);
    } catch (e) { /* walang audio */ }
  }
  const SOUNDS = {
    clap: { e: "👏", l: "Palakpakan", play() {
      for (let i = 0; i < 90; i++) {
        const at = Math.random() * 2.6, swell = Math.sin(Math.PI * Math.min(1, at / 2.6));
        noise(0.06 + Math.random() * 0.05, { at, freq: 900 + Math.random() * 1800, q: 1.4, gain: 0.12 + 0.3 * swell });
      }
    } },
    drum: { e: "🥁", l: "Drumroll", play() {
      for (let i = 0; i < 44; i++) noise(0.07, { at: i * 0.045, freq: 2200, q: 0.8, gain: 0.08 + i * 0.006 });
      tone(90, 0.5, { at: 2.0, type: "sine", gain: 0.6, to: 50 });
      noise(1.6, { at: 2.0, filter: "highpass", freq: 5000, gain: 0.35 });
    } },
    tada: { e: "🎺", l: "Ta-da!", play() {
      [392, 523, 659].forEach((f, i) => tone(f, 0.16, { at: i * 0.12, type: "sawtooth", gain: 0.12 }));
      [523, 659, 784, 1047].forEach(f => tone(f, 1.3, { at: 0.4, type: "sawtooth", gain: 0.09, vib: 6, hold: 0.8 }));
      [1047, 1568].forEach(f => tone(f, 1.3, { at: 0.4, type: "triangle", gain: 0.12, hold: 0.8 }));
    } },
    yehey: { e: "🥳", l: "Yehey!", play() {
      tone(420, 0.55, { type: "sawtooth", gain: 0.16, to: 980, vib: 12 });
      tone(980, 0.5, { at: 0.55, type: "square", gain: 0.08, vib: 14, hold: 0.3 });
      for (let i = 0; i < 40; i++) noise(0.05, { at: 0.5 + Math.random() * 1.2, freq: 1200 + Math.random() * 1500, q: 1.5, gain: 0.18 });
    } },
    tama: { e: "✅", l: "Tama!", play() {
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.35, { at: i * 0.08, type: "triangle", gain: 0.3 }));
      tone(2093, 0.8, { at: 0.34, gain: 0.18 });
    } },
    subukan: { e: "🤔", l: "Subukan Pa", play() {
      tone(523, 0.28, { type: "triangle", gain: 0.3, to: 494 });
      tone(392, 0.45, { at: 0.26, type: "triangle", gain: 0.3, to: 370 });
    } },
    bell: { e: "🔔", l: "Kampana", play() {
      [0, 0.55, 1.1].forEach(at => { tone(880, 1.4, { at, gain: 0.3 }); tone(880 * 2.76, 0.8, { at, gain: 0.1 }); tone(880 * 5.4, 0.4, { at, gain: 0.05 }); });
    } },
    shh: { e: "🤫", l: "Tahimik", play() {
      noise(1.8, { filter: "highpass", freq: 3200, gain: 0.35, attack: 0.25, hold: 1.1 });
    } },
    buzz: { e: "⏰", l: "Tapos na!", play() {
      [0, 0.45].forEach(at => { tone(160, 0.38, { at, type: "square", gain: 0.2, hold: 0.3 }); tone(240, 0.38, { at, type: "square", gain: 0.12, hold: 0.3 }); });
    } },
  };
  const tick = (hi) => tone(hi ? 1500 : 1100, 0.05, { type: "square", gain: 0.08 });

  function confetti(n = 60) {
    if (reduced) return;
    const colors = ["#d4a72c", "#b02a2a", "#3a8a3a", "#2c6aa0", "#f7e08a", "#e87aa0", "#8a4fc0"];
    for (let i = 0; i < n; i++) {
      const p = mk("div", "ct-confetti");
      p.style.left = `${Math.random() * 100}vw`;
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = `${2 + Math.random() * 1.6}s`;
      p.style.animationDelay = `${Math.random() * 0.5}s`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 4400);
    }
  }

  // =================================================================
  // LUMULUTANG NA PANEL (nahihila)
  // =================================================================
  const panels = {};
  // Sariling sulok ang bawat panel para hindi magpatong-patong
  function placePanel(id, p) {
    const W = window.innerWidth, H = window.innerHeight, w = p.offsetWidth, h = p.offsetHeight;
    const pos = {
      timer:  { left: W - w - 16, top: 120 },
      score:  { left: 16, top: 70 },
      sounds: { left: W - w - 16, top: H - h - 96 },
    }[id] || { left: (W - w) / 2, top: 90 };
    p.style.left = `${Math.max(6, pos.left)}px`;
    p.style.top = `${Math.max(6, pos.top)}px`;
  }
  function makePanel(id, cls, title, onClose) {
    if (panels[id]) { panels[id].classList.remove("min"); bringFront(panels[id]); return null; }
    const p = mk("div", `ct-panel ${cls}`);
    p.innerHTML = `<div class="ct-head"><span class="t">${title}</span>
      <button class="ct-x ct-min" title="Paliitin">–</button><button class="ct-x ct-close" title="Isara">✕</button></div>
      <div class="ct-body"></div>`;
    document.body.appendChild(p);
    p.style.visibility = "hidden";
    requestAnimationFrame(() => { placePanel(id, p); p.style.visibility = ""; });   // kapag may laman na
    p.querySelector(".ct-min").onclick = (e) => { e.stopPropagation(); p.classList.toggle("min"); clamp(p); };
    p.querySelector(".ct-close").onclick = (e) => { e.stopPropagation(); if (onClose) onClose(); p.remove(); delete panels[id]; };
    drag(p, p.querySelector(".ct-head"));
    p.addEventListener("pointerdown", () => bringFront(p));
    panels[id] = p;
    return p;
  }
  // Nasa pagitan ng 290–294 ang mga panel (sa ilalim ng mga popup ng aralin)
  function bringFront(p) {
    Object.values(panels).forEach(x => { x.style.zIndex = "290"; });
    p.style.zIndex = "291";
  }
  function clamp(p) {
    const r = p.getBoundingClientRect();
    p.style.left = `${Math.min(Math.max(4, r.left), window.innerWidth - Math.min(r.width, window.innerWidth) - 4)}px`;
    p.style.top = `${Math.min(Math.max(4, r.top), window.innerHeight - 50)}px`;
  }
  function drag(p, handle) {
    handle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, select, input, [contenteditable]")) return;
      const r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      handle.setPointerCapture(e.pointerId);
      const move = (ev) => { p.style.left = `${ev.clientX - dx}px`; p.style.top = `${ev.clientY - dy}px`; };
      const up = () => { handle.removeEventListener("pointermove", move); handle.removeEventListener("pointerup", up); clamp(p); };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
    });
  }
  window.addEventListener("resize", () => Object.values(panels).forEach(clamp));

  // =================================================================
  // ⏱️ TIMER
  // =================================================================
  const T = { total: 60, left: 60, endAt: 0, running: false, iv: null, big: null, lastTick: -1 };
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function openTimer() {
    const p = makePanel("timer", "ct-timer", "⏱️ Timer", () => { stopTimer(); closeBig(); });
    if (!p) return;
    p.querySelector(".ct-body").innerHTML = `
      <div class="ct-time">${fmt(T.left)}</div>
      <div class="ct-bar"><i></i></div>
      <div class="ct-row ct-presets">
        ${[[30, "30s"], [60, "1 min"], [120, "2 min"], [180, "3 min"], [300, "5 min"]].map(([s, l]) => `<button class="ct-btn" data-s="${s}">${l}</button>`).join("")}
        <button class="ct-btn" data-add="30">+30s</button>
      </div>
      <div class="ct-row">
        <button class="ct-btn go ct-start">▶ Simulan</button>
        <button class="ct-btn ct-reset" title="Ulitin">↺</button>
        <button class="ct-btn ct-big" title="Ipakita nang malaki sa gitna">⤢ Malaki</button>
      </div>`;
    p.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { tick(); setTimer(+b.dataset.s); });
    p.querySelector("[data-add]").onclick = () => { tick(); addTime(30); };
    p.querySelector(".ct-start").onclick = () => { T.running ? pauseTimer() : startTimer(); };
    p.querySelector(".ct-reset").onclick = () => { tick(); setTimer(T.total); };
    p.querySelector(".ct-big").onclick = () => { tick(); openBig(); };
    renderTimer();
  }
  function setTimer(s) { stopTimer(); T.total = s; T.left = s; renderTimer(); }
  function addTime(s) {
    if (T.running) T.endAt += s * 1000; else T.left += s;
    T.total = Math.max(T.total, (T.running ? (T.endAt - Date.now()) / 1000 : T.left));
    renderTimer();
  }
  function startTimer() {
    if (T.left <= 0) T.left = T.total;
    T.running = true; T.endAt = Date.now() + T.left * 1000; T.lastTick = -1;
    tone(988, 0.25, { type: "triangle", gain: 0.25 });
    clearInterval(T.iv);
    T.iv = setInterval(stepTimer, 200);
    renderTimer();
  }
  function pauseTimer() { T.left = Math.max(0, (T.endAt - Date.now()) / 1000); T.running = false; clearInterval(T.iv); renderTimer(); }
  function stopTimer() { T.running = false; clearInterval(T.iv); }
  function stepTimer() {
    T.left = Math.max(0, (T.endAt - Date.now()) / 1000);
    const s = Math.ceil(T.left);
    if (s <= 10 && s > 0 && s !== T.lastTick) { T.lastTick = s; tick(s <= 3); }
    if (T.left <= 0) { stopTimer(); timeUp(); }
    renderTimer();
  }
  function renderTimer() {
    const p = panels.timer, urgent = T.running && T.left <= 10, done = !T.running && T.left <= 0;
    if (p) {
      p.querySelector(".ct-time").textContent = fmt(T.left);
      p.querySelector(".ct-bar i").style.width = `${T.total ? (T.left / T.total) * 100 : 0}%`;
      p.querySelector(".ct-start").textContent = T.running ? "⏸ Ihinto" : (T.left < T.total && T.left > 0 ? "▶ Ituloy" : "▶ Simulan");
      p.classList.toggle("urgent", urgent);
      p.classList.toggle("done", done);
      p.querySelectorAll("[data-s]").forEach(b => b.classList.toggle("on", +b.dataset.s === T.total));
    }
    if (T.big) {
      T.big.querySelector(".n").textContent = fmt(T.left);
      T.big.classList.toggle("urgent", urgent);
    }
  }
  function openBig() {
    closeBig();
    T.big = mk("div", "ct-bigtime", `<div class="n">${fmt(T.left)}</div><div class="hint">I-tap para bumalik · Space = simulan/ihinto</div>`);
    T.big.onclick = closeBig;
    document.body.appendChild(T.big);
    renderTimer();
  }
  function closeBig() { if (T.big) { T.big.remove(); T.big = null; } }
  function timeUp() {
    SOUNDS.buzz.play();
    const f = mk("div", "ct-timeup", "<div>⏰ Tapos na ang oras!</div>");
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 2600);
  }
  document.addEventListener("keydown", (e) => {
    if (T.big && (e.key === " " || e.key === "Enter")) { e.preventDefault(); T.running ? pauseTimer() : startTimer(); }
    else if (T.big && e.key === "Escape") closeBig();
  });

  // =================================================================
  // 🏆 ISKOR NG PANGKAT
  // =================================================================
  const TEAM_COLORS = ["#d64545", "#2c6aa0", "#3a8a3a", "#d4a72c", "#8a4fc0", "#e0782c"];
  const S_KEY = "wg_ct_scores";
  let S = load(S_KEY, null);
  if (!S || !Array.isArray(S.teams)) S = { n: 4, teams: [1, 2, 3, 4, 5, 6].map(i => ({ name: `Pangkat ${i}`, score: 0 })) };
  const saveS = () => save(S_KEY, S);
  const activeTeams = () => S.teams.slice(0, S.n);

  function openScore() {
    const p = makePanel("score", "ct-score", "🏆 Iskor ng Pangkat <span class='ct-mini'></span>");
    if (!p) return;
    renderScore();
  }
  function renderScore(bumpIdx) {
    const p = panels.score;
    if (!p) return;
    const body = p.querySelector(".ct-body");
    body.innerHTML = activeTeams().map((t, i) => `
      <div class="ct-team">
        <span class="ct-dot" style="background:${TEAM_COLORS[i]}"></span>
        <span class="ct-tname" contenteditable="true" spellcheck="false" data-i="${i}" title="I-tap para palitan ang pangalan">${esc(t.name)}</span>
        <button class="ct-pm" data-i="${i}" data-d="-1" title="Bawasan">−</button>
        <span class="ct-pts${bumpIdx === i ? " bump" : ""}">${t.score}</span>
        <button class="ct-pm plus" data-i="${i}" data-d="1" title="Dagdagan">+</button>
      </div>`).join("") + `
      <div class="ct-foot">
        <label>Pangkat: <select class="ct-n">${[2, 3, 4, 5, 6].map(n => `<option ${n === S.n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <button class="ct-btn ct-zero">↺ Simulan sa 0</button>
        <button class="ct-btn go ct-win">🏆 Sino ang Panalo?</button>
      </div>`;
    p.querySelector(".ct-mini").innerHTML = activeTeams().map((t, i) =>
      `<span><i class="ct-dot" style="background:${TEAM_COLORS[i]}"></i>${t.score}</span>`).join("");
    body.querySelectorAll(".ct-pm").forEach(b => b.onclick = () => {
      const i = +b.dataset.i, d = +b.dataset.d, t = S.teams[i];
      t.score = Math.max(0, t.score + d);
      if (d > 0) tone(880, 0.12, { type: "triangle", gain: 0.3 }), tone(1320, 0.18, { at: 0.07, type: "triangle", gain: 0.25 });
      else tone(440, 0.15, { type: "triangle", gain: 0.2, to: 330 });
      saveS(); renderScore(d > 0 ? i : undefined);
    });
    body.querySelectorAll(".ct-tname").forEach(n => {
      n.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); n.blur(); } };
      n.onblur = () => { const v = n.textContent.trim().slice(0, 30); S.teams[+n.dataset.i].name = v || `Pangkat ${+n.dataset.i + 1}`; saveS(); renderScore(); };
    });
    body.querySelector(".ct-n").onchange = (e) => { S.n = +e.target.value; saveS(); renderScore(); };
    body.querySelector(".ct-zero").onclick = () => {
      const reset = () => { S.teams.forEach(t => t.score = 0); saveS(); renderScore(); };
      if (window.WG && WG.confirm) WG.confirm({ title: "↺ Simulan sa 0?", message: "Ibabalik sa 0 ang iskor ng lahat ng pangkat.", yes: "Oo", no: "Hindi", onYes: reset });
      else if (window.confirm("Ibalik sa 0 ang lahat ng iskor?")) reset();
    };
    body.querySelector(".ct-win").onclick = showWinner;
  }
  function showWinner() {
    const teams = activeTeams().map((t, i) => ({ ...t, i })).sort((a, b) => b.score - a.score);
    const top = teams[0].score, winners = teams.filter(t => t.score === top);
    const m = mk("div", "ct-modal");
    const title = top === 0 ? "Wala pang puntos!" : winners.length > 1 ? "Tabla! 🤝" : "Panalo!";
    m.innerHTML = `<div class="ct-card">
      <button class="ct-x">✕</button>
      <div class="ct-trophy">${top === 0 ? "🤔" : "🏆"}</div>
      <div class="ct-card-title">${title}</div>
      <div class="ct-winner">${top === 0 ? "" : winners.map(w => esc(w.name)).join(" at ")}</div>
      <div class="ct-rank">${teams.map((t, k) => `<div class="${t.score === top && top > 0 ? "first" : ""}">
        <span class="ct-dot" style="background:${TEAM_COLORS[t.i]}"></span>${k + 1}. ${esc(t.name)}<b>${t.score}</b></div>`).join("")}</div>
      <button class="ct-btn go big">Sige! 🎉</button></div>`;
    const close = () => m.remove();
    m.querySelector(".ct-x").onclick = close;
    m.querySelector(".ct-btn").onclick = close;
    m.onclick = (e) => { if (e.target === m) close(); };
    document.body.appendChild(m);
    if (top > 0) { SOUNDS.drum.play(); setTimeout(() => { SOUNDS.tada.play(); SOUNDS.clap.play(); confetti(80); }, 2100); }
  }

  // =================================================================
  // 🔊 MGA TUNOG
  // =================================================================
  function openSounds() {
    const p = makePanel("sounds", "ct-sounds", "🔊 Mga Tunog");
    if (!p) return;
    const grid = mk("div", "ct-sgrid");
    Object.entries(SOUNDS).forEach(([k, s]) => {
      const b = mk("button", "ct-sbtn", `<span class="e">${s.e}</span>${s.l}`);
      b.onclick = () => { s.play(); b.classList.remove("playing"); void b.offsetWidth; b.classList.add("playing"); if (k === "yehey" || k === "tada") confetti(40); };
      grid.appendChild(b);
    });
    p.querySelector(".ct-body").appendChild(grid);
  }

  // =================================================================
  // 🎯 SINO ANG SASAGOT?
  // =================================================================
  const N_KEY = "wg_ct_names", C_KEY = "wg_ct_called", M_KEY = "wg_ct_pickmode", R_KEY = "wg_ct_norepeat";
  const names = () => String(localStorage.getItem(N_KEY) || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);

  // ---- 📋 Attendance: hindi kasama sa pagpili ang liban ngayong araw ----
  // Lahat ng linggo (kasama ang mga idadagdag pa, hal. Linggo 9–10).
  const ATT_ON = /\/week\/week\d+\//i.test(decodeURIComponent(location.pathname));
  const A_KEY = "wg_ct_attendance", A_ASKED = "wg_ct_att_day";
  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  function absentToday() {
    if (!ATT_ON) return new Set();
    return new Set(load(A_KEY, {})[todayKey()] || []);
  }
  function setAbsent(set) {
    const a = load(A_KEY, {});
    a[todayKey()] = [...set];
    const days = Object.keys(a).sort();
    while (days.length > 180) delete a[days.shift()];   // ~isang taon ng pasukan lang ang itinatago
    save(A_KEY, a);
  }

  function pool(mode) {
    if (mode === "team") return activeTeams().map(t => t.name);
    const absent = absentToday();
    return names().filter(n => !absent.has(n));
  }

  // Sariling screen ng attendance. start = bago magsimula ang aralin.
  // Maaaring buksan muli anumang oras (hal. may dumating na huli).
  function openAttendance(opts) {
    const o = opts || {};
    if (!ATT_ON || document.querySelector(".ct-attm")) return;
    const m = mk("div", "ct-modal ct-attm");
    m.innerHTML = `<div class="ct-card"><button class="ct-x" title="Isara">✕</button><div class="ct-main"></div></div>`;
    document.body.appendChild(m);
    const main = m.querySelector(".ct-main");
    let dateLabel = todayKey();
    try { dateLabel = new Date().toLocaleDateString("fil-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" }); } catch (e) { /* ISO na lang */ }
    const finish = () => {
      localStorage.setItem(A_ASKED, todayKey());
      m.remove();
      if (o.onDone) o.onDone();
    };
    m.querySelector(".ct-x").onclick = () => { tick(); finish(); };
    const goLabel = o.start ? "▶ Simulan ang Aralin" : "Tapos ▶";

    function listView() {
      const all = names();
      if (!all.length) return editView();
      const absent = absentToday();
      main.innerHTML = `<div class="ct-att">
        <div class="ct-card-title">📋 Attendance</div>
        <div class="ct-att-q">${o.start ? "Magandang araw! Sino ang <b>liban</b> ngayon?" : "May dumating ba o may liban? I-update dito."}</div>
        <div class="ct-meta">${esc(dateLabel)} · I-tap ang pangalan ng <b>liban</b> (i-tap muli kung dumating na). Hindi isasama ang liban sa 🎯 pagpili.</div>
        <div class="ct-att-grid">${all.map(n => `<button class="ct-att-name${absent.has(n) ? " off" : ""}" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>
        <div class="ct-att-count"></div>
        <div class="ct-row">
          <button class="ct-btn ct-all">✅ Lahat ay Present</button>
          <button class="ct-btn ct-edit-btn">✏️ Listahan</button>
          <button class="ct-btn go big ct-done">${goLabel}</button>
        </div></div>`;
      const count = () => {
        main.querySelector(".ct-att-count").innerHTML = `✅ Present: <b>${all.length - absent.size}</b> &nbsp;·&nbsp; ❌ Liban: <b>${absent.size}</b>`;
      };
      main.querySelectorAll(".ct-att-name").forEach(b => b.onclick = () => {
        const n = b.dataset.n;
        if (absent.has(n)) absent.delete(n); else absent.add(n);
        b.classList.toggle("off", absent.has(n));
        setAbsent(absent); tick(absent.has(n)); count();
      });
      main.querySelector(".ct-all").onclick = () => {
        absent.clear(); setAbsent(absent); tick();
        main.querySelectorAll(".ct-att-name").forEach(b => b.classList.remove("off")); count();
      };
      main.querySelector(".ct-edit-btn").onclick = () => { tick(); editView(); };
      main.querySelector(".ct-done").onclick = () => { tick(); finish(); };
      count();
    }
    function editView() {
      const first = !names().length;
      main.innerHTML = `<div class="ct-edit">
        <div class="ct-card-title">📋 Listahan ng Klase</div>
        <p>${first ? "Wala pang listahan ng mga mag-aaral. " : ""}Isulat ang pangalan ng mga mag-aaral — <b>isang pangalan bawat linya</b>. Naitatago ito sa device na ito.</p>
        <textarea spellcheck="false" placeholder="Hal.&#10;Ana&#10;Ben&#10;Carlo">${esc(names().join("\n"))}</textarea>
        <div class="ct-row">
          ${first ? `<button class="ct-btn ct-skip">⏭ Laktawan muna</button>` : ""}
          <button class="ct-btn go ct-save">💾 I-save</button>
        </div></div>`;
      const ta = main.querySelector("textarea");
      ta.focus();
      main.querySelector(".ct-save").onclick = () => {
        const clean = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        localStorage.setItem(N_KEY, clean.join("\n"));
        const c = load(C_KEY, {}); c.name = []; save(C_KEY, c);
        tick();
        if (clean.length) listView(); else finish();
      };
      const sk = main.querySelector(".ct-skip"); if (sk) sk.onclick = () => { tick(); finish(); };
    }
    listView();
  }
  function openPicker() {
    if (document.querySelector(".ct-modal.ct-pick")) return;
    let mode = localStorage.getItem(M_KEY) === "team" ? "team" : "name";
    let noRepeat = localStorage.getItem(R_KEY) !== "0";
    let spinning = false;
    const m = mk("div", "ct-modal ct-pick");
    m.innerHTML = `<div class="ct-card"><button class="ct-x">✕</button>
      <div class="ct-card-title">🎯 Sino ang Sasagot?</div>
      <div class="ct-tabs"><button class="ct-btn" data-m="name">👧 Mag-aaral</button><button class="ct-btn" data-m="team">👥 Pangkat</button></div>
      <div class="ct-main"></div></div>`;
    document.body.appendChild(m);
    const main = m.querySelector(".ct-main");
    const close = () => { if (!spinning) m.remove(); };
    m.querySelector(".ct-x").onclick = close;
    m.onclick = (e) => { if (e.target === m) close(); };
    m.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
      if (spinning) return;
      mode = b.dataset.m; localStorage.setItem(M_KEY, mode); tick(); view();
    });

    function called() { const c = load(C_KEY, {}); return new Set(c[mode] || []); }
    function setCalled(set) { const c = load(C_KEY, {}); c[mode] = [...set]; save(C_KEY, c); }

    function view() {
      m.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
      if (mode === "name" && !names().length) return editView();
      const list = pool(mode);
      const done = called();
      const left = list.filter(n => !done.has(n));
      const nAbsent = mode === "name" ? absentToday().size : 0;
      main.innerHTML = `
        <div class="ct-slot"><div class="name">${list.length ? "❓" : `<span class="empty">Liban ang lahat ngayong araw. Buksan ang 📋 Attendance para baguhin.</span>`}</div></div>
        <div class="ct-row">
          <button class="ct-btn go big ct-spin" ${list.length ? "" : "disabled"}>🎲 Pumili!</button>
          ${mode === "name" && ATT_ON ? `<button class="ct-btn ct-att-btn">📋 Attendance</button>` : ""}
          ${mode === "name" ? `<button class="ct-btn ct-edit-btn">✏️ Listahan</button>` : ""}
        </div>
        ${mode === "name" && ATT_ON ? `<div class="ct-meta">✅ Present: <b>${list.length}</b> · ❌ Liban: <b>${nAbsent}</b></div>` : ""}
        <div class="ct-meta">
          <label><input type="checkbox" class="ct-norep" ${noRepeat ? "checked" : ""}>Huwag ulitin ang natawag na</label>
          ${noRepeat ? ` · Natawag: <b>${list.length - left.length}</b> / ${list.length} <button class="ct-btn ct-clear" style="font-size:12px;padding:3px 10px;margin-left:6px">↺ Simulan muli</button>` : ` · ${list.length} ${mode === "team" ? "pangkat" : "pangalan"}`}
        </div>`;
      main.querySelector(".ct-spin").onclick = spin;
      const ab = main.querySelector(".ct-att-btn"); if (ab) ab.onclick = () => { tick(); openAttendance({ onDone: view }); };
      const eb = main.querySelector(".ct-edit-btn"); if (eb) eb.onclick = editView;
      main.querySelector(".ct-norep").onchange = (e) => { noRepeat = e.target.checked; localStorage.setItem(R_KEY, noRepeat ? "1" : "0"); view(); };
      const cb = main.querySelector(".ct-clear"); if (cb) cb.onclick = () => { setCalled(new Set()); tick(); view(); };
    }
    function editView() {
      m.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
      main.innerHTML = `<div class="ct-edit">
        <p>Isulat ang pangalan ng mga mag-aaral — <b>isang pangalan bawat linya</b>. Naitatago ito sa device na ito.</p>
        <textarea spellcheck="false" placeholder="Hal.&#10;Ana&#10;Ben&#10;Carlo">${esc(names().join("\n"))}</textarea>
        <div class="ct-row"><button class="ct-btn go ct-save">💾 I-save</button></div></div>`;
      const ta = main.querySelector("textarea");
      ta.focus();
      main.querySelector(".ct-save").onclick = () => {
        const clean = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        localStorage.setItem(N_KEY, clean.join("\n"));
        const c = load(C_KEY, {}); c.name = []; save(C_KEY, c);
        tick(); view();
      };
    }
    function spin() {
      if (spinning) return;
      const list = pool(mode);
      if (!list.length) return;
      let done = called();
      let choices = noRepeat ? list.filter(n => !done.has(n)) : list;
      if (!choices.length) { done = new Set(); setCalled(done); choices = list; }
      const pick = choices[Math.floor(Math.random() * choices.length)];
      const slot = main.querySelector(".ct-slot"), nameEl = slot.querySelector(".name");
      spinning = true;
      slot.classList.remove("win"); slot.classList.add("spin");
      main.querySelectorAll("button, input").forEach(b => b.disabled = true);
      let delay = 45, elapsed = 0, k = Math.floor(Math.random() * list.length);
      const total = reduced ? 300 : 2600;
      const stepSpin = () => {
        k = (k + 1 + Math.floor(Math.random() * 2)) % list.length;
        nameEl.textContent = list[k];
        tick(false);
        elapsed += delay;
        delay = Math.min(delay * 1.09, 320);
        if (elapsed < total) setTimeout(stepSpin, delay);
        else {
          nameEl.textContent = pick;
          slot.classList.remove("spin"); slot.classList.add("win");
          SOUNDS.tada.play(); confetti(50);
          if (noRepeat) { done.add(pick); setCalled(done); }
          spinning = false;
          setTimeout(() => {
            const keep = nameEl.textContent;
            view();
            const s2 = main.querySelector(".ct-slot");
            s2.classList.add("win"); s2.querySelector(".name").textContent = keep;
          }, 50);
        }
      };
      stepSpin();
    }
    view();
  }

  // =================================================================
  // 🖨️ I-PRINT
  // =================================================================
  function printPage() {
    const card = document.getElementById("stageCard");
    if (!card) return window.print();
    const head = mk("div", "ct-print-head", `
      <div class="pt">${esc(document.title)}</div>
      <div class="pl"><span>Pangalan:</span><span>Baitang at Seksiyon:</span><span class="s">Petsa:</span><span class="s">Iskor:</span></div>`);
    card.insertBefore(head, card.firstChild);
    const cleanup = () => { head.remove(); window.removeEventListener("afterprint", cleanup); };
    window.addEventListener("afterprint", cleanup);
    setTimeout(() => { window.print(); setTimeout(() => { if (head.isConnected) cleanup(); }, 1500); }, 60);
  }

  // =================================================================
  // MENU + BUTTON
  // =================================================================
  const TOOLS = [
    ...(ATT_ON ? [{ i: "📋", t: "Attendance", s: "Sino ang liban · may dumating na huli?", go: () => openAttendance() }] : []),
    { i: "🎯", t: "Sino ang Sasagot?", s: "Random na pagpili ng mag-aaral o pangkat", go: openPicker },
    { i: "⏱️", t: "Timer", s: "Countdown para sa gawain", go: openTimer },
    { i: "🏆", t: "Iskor ng Pangkat", s: "Puntos ng bawat pangkat", go: openScore },
    { i: "🔊", t: "Mga Tunog", s: "Palakpakan, drumroll, ta-da…", go: openSounds },
    { i: "🖨️", t: "I-print ang Pahina", s: "Ang bahaging ito bilang worksheet", go: printPage },
  ];
  let menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; document.removeEventListener("pointerdown", outside, true); } }
  function outside(e) { if (menu && !menu.contains(e.target) && !e.target.closest(".ct-open-btn")) closeMenu(); }
  function toggleMenu(btn) {
    if (menu) return closeMenu();
    menu = mk("div", "ct-menu", `<div class="ct-menu-title">🧰 Kagamitan ng Guro</div>`);
    TOOLS.forEach(tl => {
      const b = mk("button", "", `<span class="i">${tl.i}</span><span>${tl.t}<small>${tl.s}</small></span>`);
      b.onclick = () => { closeMenu(); if (window.WG && WG.playSfx) WG.playSfx("tap"); tl.go(); };
      menu.appendChild(b);
    });
    document.body.appendChild(menu);
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.top = `${r.bottom + 8}px`;
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w))}px`;
    setTimeout(() => document.addEventListener("pointerdown", outside, true), 0);
  }
  function makeOpenBtn(cls) {
    const b = mk("div", `wg-ico-btn ct-open-btn ${cls || ""}`, `<span class="ico">🧰</span><span class="lbl">Kagamitan</span>`);
    b.title = "Kagamitan ng Guro";
    b.onclick = (e) => { e.stopPropagation(); toggleMenu(b); };
    return b;
  }
  function mountButtons() {
    const stack = document.querySelector(".wg-btn-stack");
    if (stack && !stack.querySelector(".ct-open-btn")) stack.insertBefore(makeOpenBtn(), stack.firstChild);
    const bar = document.querySelector(".lfs-bar");
    if (bar && !bar.querySelector(".ct-open-btn")) bar.appendChild(makeOpenBtn());
  }
  // Bago magsimula ang aralin: attendance muna (isang beses bawat araw).
  // Pagkatapos, ipinapakita muli ang intro ng himpilan para "magsimula" ang aralin.
  function attendanceAtStart() {
    if (!ATT_ON || localStorage.getItem(A_ASKED) === todayKey()) return;
    openAttendance({ start: true, onDone: () => { if (window.LFS) window.LFS.replayIntro(); } });
  }
  function onReady() { mountButtons(); attendanceAtStart(); }
  // Ang Settings stack ay ginagawa ng WG.init sa "load"
  if (document.readyState === "complete") onReady();
  else window.addEventListener("load", () => setTimeout(onReady, 0));

  window.WGTools = { openPicker, openAttendance, openTimer, openScore, openSounds, printPage, sounds: SOUNDS };
})();
