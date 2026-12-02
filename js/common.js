/* =====================================================================
   COMMON.JS — ibinabahagi ng lahat ng pahina
   Nagbibigay ng:
     • User Profile (kasalukuyang araw, kabuuang oras, bilis ng aralin)
     • Settings (musika at sound effects — on/off, naitatago sa device)
     • Sa loob ng Settings: ← Balik (isang pahina pabalik; sa main → landing),
       🏰 Tahanan (main.html), 🚪 Log Out (isara ang website)
     • Settings lamang ang button sa kanang itaas (wala nang hiwalay na Bumalik)
     • Pagtatanong bago ihinto ang aralin
   Paggamit sa bawat pahina:
     WG.init({ mode: "main" | "map" | "lesson", root: "" | "../../" ... })
   ===================================================================== */
(function () {
  "use strict";

  // ---- Mga video: gamitin muna ang kopya sa Assets/videos (gumagana kahit
  // walang internet); kapag wala ang file doon, ang online na kopya ang gamit.
  // Ang mga kopya ay kinukuha ng tools/download-videos.bat.
  (function localFirstVideos() {
    const me = document.currentScript && document.currentScript.src;
    const desc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
    if (!me || !desc || !desc.set) return;
    const base = me.replace(/js\/common\.js(?:[?#].*)?$/, "");   // ugat ng proyekto
    const CLOUD = /^https:\/\/res\.cloudinary\.com\/[^?#]*\/([^/?#]+\.(?:mp4|webm|m4v|mp3))(?:[?#].*)?$/i;
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      configurable: true, enumerable: desc.enumerable, get: desc.get,
      set(value) {
        const m = typeof value === "string" && value.match(CLOUD);
        if (!m) return desc.set.call(this, value);
        const el = this, online = value;
        el.addEventListener("error", function fallback() {
          el.removeEventListener("error", fallback);
          desc.set.call(el, online);
        });
        desc.set.call(el, `${base}Assets/videos/${decodeURIComponent(m[1])}`);
      },
    });
  })();

  // ---- Mga araw na may tunay nang laman (pareho sa CONTENT_MAP ng main.js) ----
  const CONTENT_MAP = [
    { week: 1, days: 4 },
    { week: 2, days: 4 },
    { week: 3, days: 4 },
    { week: 4, days: 4 },
    { week: 5, days: 4 },
    { week: 6, days: 4 },
    { week: 7, days: 4 },
    { week: 8, days: 4 },
    { week: 9, days: 4 },
    { week: 10, days: 4 },
  ];

  // ---- Isang beses na paglipat: dating Linggo 4 (Araw 1-2) → Linggo 3 ----
  // Inilipat ang dalawang araw mula week4 papuntang week3; dalhin ang lumang progreso.
  try {
    if (!localStorage.getItem("wg_migrated_w4_to_w3")) {
      const moves = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const m = k && k.match(/^(.*)w4_d([12])(_.*)?$/);
        if (m) moves.push([k, m[1] + "w3_d" + m[2] + (m[3] || "")]);
      }
      moves.forEach(([oldK, newK]) => {
        if (localStorage.getItem(newK) === null) localStorage.setItem(newK, localStorage.getItem(oldK));
        localStorage.removeItem(oldK);
      });
      localStorage.setItem("wg_migrated_w4_to_w3", "1");
    }
  } catch (e) { /* localStorage hindi available — laktawan */ }
  const TOTAL_DAYS = CONTENT_MAP.reduce((a, w) => a + w.days, 0);

  // ---- Mga susi sa localStorage ----
  const KEY_TOTAL_MS = "wg_total_ms";
  const KEY_MUSIC    = "wg_music_on";
  const KEY_SFX      = "wg_sfx_on";
  const lessonKey    = (dk) => `wg_lesson_ms_${dk}`;

  let ROOT = "";   // relatibong path pabalik sa ugat ng proyekto
  let MODE = "main";

  // =====================================================================
  // ORAS — bilangin lamang habang nakabukas at nakikita ang pahina
  // =====================================================================
  let tickFrom = Date.now();
  let counting = true;

  function flushTime() {
    if (!counting) return;
    const now = Date.now();
    const delta = now - tickFrom;
    tickFrom = now;
    if (delta > 0 && delta < 1000 * 60 * 60 * 6) {   // ingat sa sobrang laking delta
      const total = parseInt(localStorage.getItem(KEY_TOTAL_MS) || "0", 10) + delta;
      localStorage.setItem(KEY_TOTAL_MS, String(total));
    }
  }

  function startTimeTracking() {
    setInterval(flushTime, 5000);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { flushTime(); counting = false; }
      else { counting = true; tickFrom = Date.now(); }
    });
    window.addEventListener("beforeunload", flushTime);
    window.addEventListener("pagehide", flushTime);
  }

  function fmtDuration(ms) {
    if (!ms || ms < 1000) return "0 min";
    const totalMin = Math.floor(ms / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (h > 0) return `${h} oras ${m} min`;
    if (totalMin > 0) return `${totalMin} min`;
    return `${Math.floor(ms / 1000)} seg`;
  }

  function fmtShort(ms) {
    if (!ms) return "—";
    const s = Math.round(ms / 1000);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m} min ${r} seg` : `${r} seg`;
  }

  // =====================================================================
  // PAG-USAD — kasalukuyang araw at mga natapos
  // =====================================================================
  function isDayDone(week, day) {
    return localStorage.getItem(`w${week}_d${day}_test_done`) === "1";
  }

  function countDoneDays() {
    let n = 0;
    CONTENT_MAP.forEach(({ week, days }) => {
      for (let d = 1; d <= days; d++) if (isDayDone(week, d)) n++;
    });
    return n;
  }

  // Unang araw na hindi pa tapos — iyon ang "kasalukuyang araw".
  function currentDay() {
    for (const { week, days } of CONTENT_MAP) {
      for (let d = 1; d <= days; d++) {
        if (!isDayDone(week, d)) return { week, day: d };
      }
    }
    return null;   // tapos na lahat
  }

  function currentDayLabel() {
    const c = currentDay();
    if (!c) return "Tapos na lahat! 🎉";
    return `Linggo ${c.week} · Araw ${c.day}`;
  }

  // =====================================================================
  // BILIS NG ARALIN — gaano kabilis matapos ang isang araw
  // =====================================================================
  let lessonStartedAt = 0;
  let lessonDayKey = "";

  function lessonStart(dayKey) {
    lessonDayKey = dayKey;
    lessonStartedAt = Date.now();
  }

  // =====================================================================
  // ANIMASYON NG PANALO
  //   • celebrateWin(dayKey) — malaking selebrasyon kapag natapos ang
  //     pagsusulit ng isang araw (tinatawag ng lessonFinish).
  //   • celebrateMini()      — maikling "Magaling!" sa ibang panalo
  //     (tuwing may confetti sa loob ng aralin).
  // =====================================================================
  let bigWinShowing = false;
  function particles(host, n, cls, emojis) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = cls;
      p.textContent = emojis[i % emojis.length];
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const dist = 120 + Math.random() * 180;
      p.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
      p.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      p.style.animationDelay = `${Math.random() * 0.25}s`;
      p.style.fontSize = `${18 + Math.random() * 20}px`;
      host.appendChild(p);
    }
  }
  function rain(host, n) {
    const colors = ["#f7e08a", "#d4a72c", "#3a8a3a", "#a02020", "#2c6aa0", "#ff8fb1", "#ffffff"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "wg-win-confetti";
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      c.style.animationDelay = `${Math.random() * 1.2}s`;
      c.style.setProperty("--sway", `${Math.random() * 120 - 60}px`);
      host.appendChild(c);
    }
  }

  // starsNow = bituin sa KASALUKUYANG sagot (1–3). Kung wala, binabasa ang naitala.
  function celebrateWin(dayKey, starsNow) {
    if (bigWinShowing) return;
    bigWinShowing = true;
    const m = /^w(\d+)_d(\d+)$/.exec(dayKey || "");
    const label = m ? `Linggo ${m[1]} · Araw ${m[2]}` : "ang aralin";
    const stars = Math.max(1, Math.min(3, parseInt(starsNow || localStorage.getItem(`${dayKey}_stars`) || "1", 10) || 1));
    // Ang pamagat ay nakabatay sa iskor — hindi "PANALO!" kapag mababa ang nakuha.
    const TIERS = {
      3: { titles: ["NAPAKAHUSAY!", "PERPEKTO!"], trophy: "🏆", note: "" },
      2: { titles: ["PANALO!", "ANG GALING MO!"], trophy: "🏆", note: "" },
      1: { titles: ["NATAPOS MO!"], trophy: "💪",
           note: "<br><small>Balikan ang aralin at subukan muli para sa mas maraming bituin!</small>" },
    };
    const tier = TIERS[stars];
    const title = tier.titles[Math.floor(Math.random() * tier.titles.length)];
    const name = localStorage.getItem("playerName") || "";
    const praise = stars >= 2 ? "Mahusay" : "Kaya mo 'yan";

    const ov = document.createElement("div");
    ov.className = "wg-win";
    ov.innerHTML = `
      <div class="wg-win-rays"></div>
      <div class="wg-win-card">
        <div class="wg-win-trophy">${tier.trophy}</div>
        <div class="wg-win-title">${title.split("").map((ch, i) =>
          `<span style="animation-delay:${0.35 + i * 0.05}s">${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</div>
        <div class="wg-win-sub">${name ? `${praise}, <b>${name}</b>! ` : ""}Natapos mo ang <b>${label}</b>!${tier.note}</div>
        <div class="wg-win-stars"><span>☆</span><span>☆</span><span>☆</span></div>
        <button class="wg-btn wg-btn-primary wg-win-btn">Ituloy ▶</button>
      </div>`;
    document.body.appendChild(ov);
    const burst = document.createElement("div");
    burst.className = "wg-win-burst";
    ov.appendChild(burst);
    if (stars >= 2) {
      particles(burst, 18, "wg-win-spark", ["⭐", "✨", "🌟", "🎉", "💛"]);
      rain(ov, 70);
      playSfx("win");
    } else {
      ov.classList.add("low");                     // mas payak: walang confetti rain
      particles(burst, 8, "wg-win-spark", ["✨", "💛"]);
      playSfx("star");
    }

    // Punan ang mga bituin isa-isa (binabasa matapos maitala ng aralin)
    setTimeout(() => {
      const slots = ov.querySelectorAll(".wg-win-stars span");
      for (let i = 0; i < stars; i++) {
        setTimeout(() => {
          slots[i].textContent = "⭐";
          slots[i].classList.add("on");
          playSfx("star");
        }, i * 380);
      }
    }, 900);

    const close = () => {
      if (!ov.isConnected) return;
      ov.classList.add("out");
      playSfx("close");
      setTimeout(() => { ov.remove(); bigWinShowing = false; }, 350);
    };
    ov.querySelector(".wg-win-btn").onclick = close;
    ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  }

  let lastMini = 0;
  function celebrateMini() {
    if (bigWinShowing) return;
    const now = Date.now();
    if (now - lastMini < 1500) return;
    lastMini = now;
    const words = ["Magaling!", "Mahusay!", "Galing mo!", "Napakahusay!", "Tumpak!"];
    const el = document.createElement("div");
    el.className = "wg-mini-win";
    el.innerHTML = `<div class="wg-mini-text">✨ ${words[Math.floor(Math.random() * words.length)]} ✨</div>`;
    particles(el, 12, "wg-win-spark small", ["⭐", "✨", "🌟"]);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }

  function lessonFinish(dayKey, stars) {
    const key = dayKey || lessonDayKey;
    // Malaking animasyon ng panalo (bahagyang hintayin para lumabas muna ang iskor)
    bigWinShowing = true;                          // pigilan ang maikling "Magaling!" habang naghihintay
    setTimeout(() => { bigWinShowing = false; celebrateWin(key, stars); }, 450);
    if (!key || !lessonStartedAt) return;
    const dur = Date.now() - lessonStartedAt;
    if (dur < 3000) return;                       // masyadong mabilis — malamang skip
    const prev = parseInt(localStorage.getItem(lessonKey(key)) || "0", 10);
    // Itago ang pinakamabilis na tala para sa araw na ito.
    if (!prev || dur < prev) localStorage.setItem(lessonKey(key), String(dur));
    lessonStartedAt = 0;
  }

  function lessonTimes() {
    const out = [];
    CONTENT_MAP.forEach(({ week, days }) => {
      for (let d = 1; d <= days; d++) {
        const ms = parseInt(localStorage.getItem(lessonKey(`w${week}_d${d}`)) || "0", 10);
        if (ms) out.push({ label: `Linggo ${week} · Araw ${d}`, ms });
      }
    });
    return out;
  }

  // =====================================================================
  // SETTINGS — musika at sound effects
  // =====================================================================
  function musicOn() { return localStorage.getItem(KEY_MUSIC) !== "0"; }
  function sfxOn()   { return localStorage.getItem(KEY_SFX)   !== "0"; }

  let bgm = null;

  // ---- Musika ayon sa pahina ----
  //   Landing, Main, Semestre      → morning.mp3
  //   Linggo 1, 4, 7, 10 (mapa + araw) → morning.mp3
  //   Linggo 2, 5, 8               → afternoon.mp3
  //   Linggo 3, 6, 9               → night.mp3
  // Nagsisimula sa umpisa ang kanta sa bawat bagong pahina at umuulit (loop).
  const WEEK_TRACKS = { 1: "morning", 2: "afternoon", 3: "night", 4: "morning", 5: "afternoon", 6: "night", 7: "morning", 8: "afternoon", 9: "night", 10: "morning" };
  function trackForPage() {
    const m = decodeURIComponent(window.location.pathname).match(/\/week\/week(\d+)\//i);
    const wk = m ? parseInt(m[1], 10) : 0;
    return WEEK_TRACKS[wk] || "morning";
  }

  function ensureBgm() {
    if (bgm || !musicOn()) return;
    bgm = new Audio(`${ROOT}Assets/audio/${trackForPage()}.mp3`);
    bgm.loop = true;          // umuulit kapag natapos
    bgm.volume = 0.6;
    bgm.currentTime = 0;      // laging mula sa simula sa bagong pahina
    bgm.addEventListener("error", () => { bgm = null; });
  }

  // Puwedeng patayin ng aralin ang musika sa ilang bahagi (hal. sa mga
  // laro lang tumutugtog — tingnan ang lesson-plus.js). Hiwalay ito sa
  // setting ng user: kahit bukas ang musika, tahimik ito kapag sarado ang gate.
  let musicGate = true;
  function setMusicGate(open) {
    musicGate = !!open;
    applyMusic();
  }

  let pausedForVideo = false;
  function applyMusic() {
    if (!musicGate) { if (bgm) bgm.pause(); return; }
    if (musicOn()) {
      ensureBgm();
      if (bgm && !pausedForVideo) bgm.play().catch(() => { /* hinihintay ang unang tap ng user */ });
    } else if (bgm) {
      bgm.pause();
    }
  }

  // Habang may tumutugtog na video (kuwento/awit), pansamantalang
  // itigil ang musika; ituloy ito kapag huminto o natapos ang video.
  document.addEventListener("play", (e) => {
    if (e.target && e.target.tagName === "VIDEO" && bgm) { pausedForVideo = true; bgm.pause(); }
  }, true);
  const resumeAfterVideo = (e) => {
    if (!e.target || e.target.tagName !== "VIDEO") return;
    const anyPlaying = [...document.querySelectorAll("video")].some(v => !v.paused && !v.ended);
    if (!anyPlaying) { pausedForVideo = false; applyMusic(); }
  };
  document.addEventListener("pause", resumeAfterVideo, true);
  document.addEventListener("ended", resumeAfterVideo, true);

  // Sound effects na binubuo mismo ng browser (Web Audio) — walang file na
  // kailangan, kaya gumagana agad ang on/off.
  let actx = null, master = null;
  function ctx() {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      // Compressor: pinalalakas ang sfx nang hindi nababasag ang tunog
      const comp = actx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.15;
      master.gain.value = 1.6;
      master.connect(comp); comp.connect(actx.destination);
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  // Isang nota: may mabilis na attack at makinis na fade (hindi "click").
  // opts: { type, gain, delay, slideTo }
  function tone(freq, dur, opts) {
    if (!sfxOn()) return;
    const o = opts || {};
    try {
      const c = ctx();
      const t = c.currentTime + (o.delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, t);
      if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
      const peak = o.gain || 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + dur + 0.02);
    } catch (e) { /* walang audio support — palampasin */ }
  }
  // Maikling "hangin" (white noise na dumadaan sa filter) — para sa whoosh/flip.
  function noise(dur, fromHz, toHz, gainVal, delay) {
    if (!sfxOn()) return;
    try {
      const c = ctx();
      const t = c.currentTime + (delay || 0);
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(fromHz, t);
      f.frequency.exponentialRampToValueAtTime(toHz, t + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gainVal || 0.25, t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t); src.stop(t + dur);
    } catch (e) { /* palampasin */ }
  }
  // kept for backward compatibility
  function beep(freq, dur, type, gainVal) { tone(freq, dur, { type, gain: (gainVal || 0.07) * 2.5 }); }

  const SFX = {
    // pangkaraniwang pindot — mas malakas at may "body" para marinig kahit may musika
    tap:     () => { tone(660, 0.10, { type: "triangle", gain: 0.34 }); tone(1320, 0.06, { gain: 0.12 }); },
    select:  () => { tone(740, 0.08, { type: "triangle", gain: 0.3 }); tone(1110, 0.10, { type: "triangle", gain: 0.24, delay: 0.05 }); },
    toggle:  () => { tone(440, 0.12, { type: "triangle", gain: 0.3, slideTo: 880 }); },
    // tama / mali — malinaw at malakas
    correct: () => {
      tone(784, 0.12, { type: "triangle", gain: 0.42 });
      tone(1047, 0.14, { type: "triangle", gain: 0.42, delay: 0.09 });
      tone(1568, 0.3, { type: "sine", gain: 0.34, delay: 0.18 });
    },
    wrong:   () => {
      tone(311, 0.16, { type: "square", gain: 0.16 });
      tone(233, 0.34, { type: "square", gain: 0.16, delay: 0.14, slideTo: 170 });
      tone(233, 0.34, { type: "triangle", gain: 0.36, delay: 0.14, slideTo: 170 });
    },
    done:    () => { tone(660, 0.12, { gain: 0.36 }); tone(830, 0.12, { gain: 0.36, delay: 0.1 }); tone(990, 0.25, { gain: 0.36, delay: 0.2 }); },
    // galaw ng pahina / card — hangin + pataas/pababang tono para malinaw
    whoosh:  () => { noise(0.32, 400, 3000, 0.55); tone(300, 0.28, { type: "sine", gain: 0.22, slideTo: 900 }); },
    back:    () => { noise(0.3, 2600, 400, 0.5); tone(900, 0.26, { type: "sine", gain: 0.22, slideTo: 300 }); },
    flip:    () => { noise(0.12, 2000, 5000, 0.45); tone(990, 0.09, { type: "triangle", gain: 0.26, delay: 0.05 }); tone(1480, 0.1, { type: "triangle", gain: 0.18, delay: 0.1 }); },
    pop:     () => { tone(360, 0.16, { type: "sine", gain: 0.42, slideTo: 1000 }); tone(1200, 0.06, { type: "triangle", gain: 0.14, delay: 0.1 }); },
    close:   () => { tone(900, 0.16, { type: "sine", gain: 0.36, slideTo: 320 }); },
    // gantimpala
    star:    () => [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.2, { type: "triangle", gain: 0.22, delay: i * 0.06 })),
    unlock:  () => { tone(523, 0.12, { type: "triangle", gain: 0.3 }); tone(784, 0.12, { type: "triangle", gain: 0.3, delay: 0.08 }); tone(1047, 0.3, { gain: 0.26, delay: 0.16 }); },
    win:     () => {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { type: "triangle", gain: 0.4, delay: i * 0.11 }));
      [1047, 1319, 1568].forEach(f => tone(f, 0.8, { type: "sine", gain: 0.2, delay: 0.46 }));
      [2093, 2637, 3136].forEach((f, i) => tone(f, 0.25, { type: "triangle", gain: 0.12, delay: 0.55 + i * 0.07 }));
    },
  };

  // Iwasang tumunog nang doble ang parehong sfx sa napakaikling pagitan.
  const lastPlayed = {};
  function playSfx(name) {
    const now = Date.now();
    if (lastPlayed[name] && now - lastPlayed[name] < 90) return;
    lastPlayed[name] = now;
    (SFX[name] || SFX.tap)();
  }

  // ---- Awtomatikong sound effects sa buong laro ----
  // Ikinakabit sa mga function at elemento ng bawat pahina nang hindi binabago
  // ang bawat file isa-isa.
  function hookGlobal(fnName, sfxName, when) {
    const orig = window[fnName];
    if (typeof orig !== "function" || orig.__wgHooked) return;
    const wrapped = function (...args) {
      try { if (!when || when(args)) playSfx(sfxName); } catch (e) {}
      return orig.apply(this, args);
    };
    wrapped.__wgHooked = true;
    window[fnName] = wrapped;
  }
  function autoSfx() {
    hookGlobal("launchConfetti", "win");
    // Maikling animasyon tuwing may confetti (hindi kapag nasa malaking panalo)
    (function () {
      const orig = window.launchConfetti;
      if (typeof orig !== "function" || orig.__wgMini) return;
      const w = function (...a) { celebrateMini(); return orig.apply(this, a); };
      w.__wgMini = true; w.__wgHooked = true;
      window.launchConfetti = w;
    })();
    hookGlobal("showPopup", "pop");
    hookGlobal("goToPanel", "whoosh");
    hookGlobal("unlockNext", "unlock");
    if (MODE === "lesson") {
      hookGlobal("go", "whoosh");
      hookGlobal("completeStation", "unlock", (a) => {
        try { return typeof doneSet !== "undefined" && !doneSet.has(a[0]); } catch (e) { return false; }
      });
    }
    // Mga lumang aralin (Linggo 1–2, Linggo 3 Araw 1–2) ay walang sariling
    // tunog para sa tama/mali — tinutukoy ito mula sa pagbabago ng class.
    const OK_CLS  = ["correct", "picked-correct", "placed-correct", "correct-pick"];
    const BAD_CLS = ["incorrect", "picked-wrong", "flash-wrong"];
    let pendOk = false, pendBad = false, pendTimer = null;
    new MutationObserver((muts) => {
      for (const m of muts) {
        const el = m.target, old = (m.oldValue || "").split(/\s+/);
        if (!el.classList) continue;
        if (OK_CLS.some(c => el.classList.contains(c) && !old.includes(c))) pendOk = true;
        if (BAD_CLS.some(c => el.classList.contains(c) && !old.includes(c))) pendBad = true;
      }
      if ((pendOk || pendBad) && !pendTimer) {
        pendTimer = setTimeout(() => {
          playSfx(pendBad ? "wrong" : "correct");     // kapag may mali, "wrong" ang tutunog
          pendOk = pendBad = false; pendTimer = null;
        }, 10);
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });

    // Mga pindot na walang sariling tunog
    document.addEventListener("click", (e) => {
      const t = e.target.closest && e.target;
      if (!t) return;
      if (t.closest(".flip:not(.flipped)")) playSfx("flip");
      else if (t.closest(".day-stop, .week-stop, .level-node, .map-node, [data-href]")) playSfx("whoosh");
      else if (t.closest(".wg-switch")) playSfx("toggle");
      else if (t.closest(".trail-pip, .tracker-dot, .mission-dot")) playSfx("select");
    }, true);
    // Kapag lumilipat sa ibang pahina gamit ang link — bahagyang hintayin para
    // marinig muna ang whoosh bago lumipat.
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.target === "_blank") return;
      e.preventDefault();
      playSfx("whoosh");
      setTimeout(() => { window.location.href = a.href; }, 220);
    }, true);
  }


  // =====================================================================
  // MGA MODAL
  // =====================================================================
  function closeModal() {
    const el = document.getElementById("wgOverlay");
    if (el) { el.remove(); playSfx("close"); }
  }

  function openModal(innerHtml, lock) {
    closeModal();
    const ov = document.createElement("div");
    ov.className = "wg-overlay";
    ov.id = "wgOverlay";
    ov.innerHTML = `<div class="wg-modal-card">${innerHtml}</div>`;
    if (!lock) ov.addEventListener("click", (e) => { if (e.target === ov) closeModal(); });
    document.body.appendChild(ov);
    playSfx("pop");
    return ov;
  }

  // ---- Confirm ----
  function confirmBox(opts) {
    const o = opts || {};
    const ov = openModal(`
      <div class="wg-modal-title">${o.title || "Sigurado ka na ba?"}</div>
      <p class="wg-modal-text">${o.message || ""}</p>
      <div class="wg-modal-btns">
        <button class="wg-btn ${o.danger ? "wg-btn-danger" : "wg-btn-primary"}" id="wgYes">${o.yes || "Oo"}</button>
        <button class="wg-btn wg-btn-ghost" id="wgNo">${o.no || "Hindi"}</button>
      </div>
    `, !!o.lock);
    ov.querySelector("#wgYes").onclick = () => { playSfx("tap"); closeModal(); if (o.onYes) o.onYes(); };
    ov.querySelector("#wgNo").onclick  = () => { playSfx("tap"); closeModal(); if (o.onNo)  o.onNo();  };
  }

  // ---- Paalala — isang pindot kahit saan ay isasara ito ----
  function noticeBox(opts) {
    const o = opts || {};
    const ov = openModal(`
      <div class="wg-modal-title">${o.title || ""}</div>
      <p class="wg-modal-text">${o.message || ""}</p>
      <div class="wg-modal-btns">
        <button class="wg-btn wg-btn-primary">${o.ok || "Sige"}</button>
      </div>
    `, true);
    ov.addEventListener("click", () => { playSfx("tap"); closeModal(); if (o.onClose) o.onClose(); });
  }

  // ---- Profile ----
  function avatarHtml() {
    const icon = localStorage.getItem("playerIcon") || "";
    if (icon.includes(".png") || icon.includes(".jpg")) {
      return `<div class="wg-avatar"><img src="${ROOT}Assets/${icon}" alt="Avatar"></div>`;
    }
    return `<div class="wg-avatar">${icon || "🙂"}</div>`;
  }

  function openProfile() {
    playSfx("tap");
    flushTime();

    const name = localStorage.getItem("playerName") || "Manlalaro";
    const totalMs = parseInt(localStorage.getItem(KEY_TOTAL_MS) || "0", 10);
    const times = lessonTimes();
    const done = countDoneDays();

    let fastest = "—", average = "—";
    if (times.length) {
      const f = times.reduce((a, b) => (b.ms < a.ms ? b : a));
      fastest = `${fmtShort(f.ms)} <span class="wg-sub">${f.label}</span>`;
      const avg = times.reduce((a, b) => a + b.ms, 0) / times.length;
      average = `${fmtShort(avg)} <span class="wg-sub">batay sa ${times.length} araw</span>`;
    }

    openModal(`
      ${avatarHtml()}
      <div class="wg-modal-title">${name}</div>
      <div class="wg-profile-list">
        <div class="wg-stat">
          <span class="s-ico">📅</span>
          <span class="s-body">
            <span class="s-label">Kasalukuyang Araw</span>
            <span class="s-value">${currentDayLabel()}</span>
          </span>
        </div>
        <div class="wg-stat">
          <span class="s-ico">⏳</span>
          <span class="s-body">
            <span class="s-label">Kabuuang Oras sa Programa</span>
            <span class="s-value">${fmtDuration(totalMs)}</span>
          </span>
        </div>
        <div class="wg-stat">
          <span class="s-ico">⚡</span>
          <span class="s-body">
            <span class="s-label">Pinakamabilis na Aralin</span>
            <span class="s-value">${fastest}</span>
          </span>
        </div>
        <div class="wg-stat">
          <span class="s-ico">📊</span>
          <span class="s-body">
            <span class="s-label">Karaniwang Bilis</span>
            <span class="s-value">${average}</span>
          </span>
        </div>
        <div class="wg-stat">
          <span class="s-ico">✅</span>
          <span class="s-body">
            <span class="s-label">Natapos na Araw</span>
            <span class="s-value">${done} / ${TOTAL_DAYS}</span>
          </span>
        </div>
      </div>
      <div class="wg-modal-btns">
        <button class="wg-btn wg-btn-primary" onclick="WG.closeModal()">Isara</button>
      </div>
    `);
  }

  // ---- Settings ----
  // Laman: Musika, Sound Effects, at tatlong nabigasyon:
  //   ← Balik    — bumalik ng isang pahina (sa main: pabalik sa landing page)
  //   🏰 Tahanan — bumalik sa pangunahing pahina (main.html)
  //   🚪 Log Out — isara ang website
  function openSettings() {
    const onMain = (MODE === "main");

    const ov = openModal(`
      <div class="wg-modal-title">⚙️ Mga Setting</div>
      <div class="wg-toggle-row">
        <span class="wg-toggle-label"><span>🎵</span> Musika</span>
        <div class="wg-switch ${musicOn() ? "on" : ""}" id="wgMusicSw"><span class="knob"></span></div>
      </div>
      <div class="wg-toggle-row">
        <span class="wg-toggle-label"><span>🔔</span> Sound Effects</span>
        <div class="wg-switch ${sfxOn() ? "on" : ""}" id="wgSfxSw"><span class="knob"></span></div>
      </div>
      <p class="wg-sub">Naitatago ang mga setting sa device na ito.</p>
      <div class="wg-nav-row">
        <button class="wg-nav-tile" id="wgBack"><span class="ni">⬅️</span>Balik</button>
        <button class="wg-nav-tile" id="wgHome" ${onMain ? "disabled title='Nasa pangunahing pahina ka na'" : ""}><span class="ni">🏰</span>Tahanan</button>
        <button class="wg-nav-tile danger" id="wgOut"><span class="ni">🚪</span>Log Out</button>
      </div>
      ${onProgressPage() ? "" : `<button class="wg-btn wg-btn-ghost wg-btn-wide" id="wgProgress">📊 Pag-usad ng Klase</button>`}
      <button class="wg-btn wg-btn-primary wg-btn-wide" onclick="WG.closeModal()">Isara</button>
    `);

    const pb = ov.querySelector("#wgProgress");
    if (pb) pb.onclick = () => { closeModal(); openProgressPage(); };
    ov.querySelector("#wgBack").onclick = () => { closeModal(); goBackPage(); };
    ov.querySelector("#wgHome").onclick = () => { if (onMain) return; closeModal(); goMain(); };
    ov.querySelector("#wgOut").onclick  = () => { closeModal(); doLogout(); };

    ov.querySelector("#wgMusicSw").onclick = function () {
      const on = !musicOn();
      localStorage.setItem(KEY_MUSIC, on ? "1" : "0");
      this.classList.toggle("on", on);
      applyMusic();
      playSfx("tap");
    };
    ov.querySelector("#wgSfxSw").onclick = function () {
      const on = !sfxOn();
      localStorage.setItem(KEY_SFX, on ? "1" : "0");
      this.classList.toggle("on", on);
      if (on) playSfx("correct");
    };
  }

  // ---- Pag-usad ng Klase (progress.html) ----
  function onProgressPage() { return /progress\.html$/i.test(decodeURIComponent(window.location.pathname)); }
  function openProgressPage() {
    const go = () => { flushTime(); playSfx("whoosh"); setTimeout(() => { window.location.href = `${ROOT}progress.html`; }, 220); };
    if (MODE === "lesson" && inLecture()) {
      confirmBox({
        title: "📊 Pag-usad ng Klase",
        message: "Iiwan muna ang aralin?<span class='wg-sub'>Naitatala ang pag-usad — maaari mo itong ituloy mamaya.</span>",
        yes: "Oo", no: "Hindi", onYes: go,
      });
    } else go();
  }

  // ---- Balik: isang pahina pabalik ----
  function goBackPage() {
    if (MODE === "main") {
      confirmBox({
        title: "⬅️ Balik",
        message: "Bumalik sa unang pahina?<span class='wg-sub'>Makapipili ka ulit ng manlalaro. Nananatili ang iyong pag-usad.</span>",
        yes: "Oo", no: "Hindi",
        onYes: () => { flushTime(); playSfx("back"); setTimeout(() => { window.location.href = `${ROOT}landing.html`; }, 220); },
      });
      return;
    }
    if (MODE === "lesson") { quitLesson(); return; }
    playSfx("back");
    flushTime();
    setTimeout(() => {
      if (typeof goBack === "function") goBack();
      else window.history.back();
    }, 220);
  }

  // ---- Log out ----
  function doLogout() {
    confirmBox({
      title: "🚪 Log Out",
      message: "Talaga bang gusto mo nang mag-log out?<span class='wg-sub'>Isasara ang programa.</span>",
      yes: "Oo, Log Out", no: "Hindi",
      danger: true,
      onYes: logoutNow,
    });
  }

  // Log out agad (walang tanong) — hal. mula sa "Tapos na ang leksyon" na pagpipilian
  function logoutNow() {
    flushTime();
    window.open("", "_self");
    window.close();
    // Hindi pinapayagan ng ibang browser na isara ang tab na hindi nila binuksan.
    setTimeout(() => {
      document.body.innerHTML =
        `<div class="wg-overlay"><div class="wg-modal-card">
           <div class="wg-modal-title">👋 Nakalog out ka na</div>
           <p class="wg-modal-text">Maaari mo nang isara ang tab na ito.
           <span class="wg-sub">Hindi pinapayagan ng browser na isara ito nang kusa.</span></p>
         </div></div>`;
    }, 350);
  }

  // ---- Ibang manlalaro (palitan ang player) ----
  function switchPlayer() {
    confirmBox({
      title: "🔄 Ibang Manlalaro",
      message: "Lilipat sa ibang manlalaro?<span class='wg-sub'>Babalik ka sa pagpili ng manlalaro. Nananatili ang iyong pag-usad.</span>",
      yes: "Oo, Palitan", no: "Hindi",
      onYes: () => { flushTime(); playSfx("back"); setTimeout(() => { window.location.href = `${ROOT}landing.html`; }, 220); },
    });
  }

  // ---- Bumalik sa pangunahing pahina ----
  function goMain() {
    confirmBox({
      title: "🏠 Pangunahing Pahina",
      message: "Bumalik sa pangunahing pahina?",
      yes: "Oo", no: "Hindi",
      onYes: () => { flushTime(); playSfx("whoosh"); setTimeout(() => { window.location.href = `${ROOT}main.html`; }, 220); },
    });
  }

  // ---- Ihinto ang aralin (sa loob ng lecture) ----
  function inLecture() {
    try {
      // Linggo 4 pataas (may guide-reactions.js): magtanong kapag may hindi pa tapos na himpilan
      if (window.WG_CONFIRM_LEAVE && typeof STATIONS !== "undefined" && typeof doneSet !== "undefined") {
        return doneSet.size < STATIONS.length;
      }
      return typeof current !== "undefined" && current === 0;
    }
    catch (e) { return false; }
  }

  function quitLesson() {
    if (!inLecture()) { playSfx("back"); setTimeout(() => { if (typeof goBack === "function") goBack(); }, 220); return; }
    confirmBox({
      title: "⏹ Ihinto ang Aralin?",
      message: "Talaga bang ihinto na ang aralin?<span class='wg-sub'>Babalik ka sa listahan ng mga araw. Naitatala ang iyong pag-usad — maaari mong ituloy o ulitin ito mamaya.</span>",
      yes: "Oo, Ihinto", no: "Hindi, Ituloy",
      danger: true,
      onYes: () => { flushTime(); playSfx("back"); setTimeout(() => { if (typeof goBack === "function") goBack(); }, 220); },
    });
  }

  // =====================================================================
  // TOP-RIGHT BUTTON STACK
  // =====================================================================
  function buildButtons() {
    const stack = document.createElement("div");
    stack.className = "wg-btn-stack";

    const btns = [];
    btns.push(`<div class="wg-ico-btn" onclick="WG.openSettings()"><span class="ico">⚙️</span> Settings</div>`);

    // Settings LAMANG sa lahat ng pahina — ang Balik, Tahanan, at Log Out
    // ay nasa loob na ng Settings modal.

    stack.innerHTML = btns.join("");
    document.body.appendChild(stack);
  }

  // Gawing pintuan sa profile ang HUD (sa main at map lamang).
  function wireHud() {
    const hud = document.getElementById("playerHud");
    if (!hud) return;
    if (MODE === "lesson") return;
    hud.style.cursor = "pointer";
    hud.title = "Tingnan ang profile";
    hud.addEventListener("click", openProfile);

    // Palitan ang bituin ng kasalukuyang araw.
    const stars = document.getElementById("hudStars");
    if (stars) stars.textContent = `📅 ${currentDayLabel()}`;
  }

  // =====================================================================
  // INIT
  // =====================================================================
  function init(opts) {
    const o = opts || {};
    ROOT = o.root || "";
    MODE = o.mode || "main";

    startTimeTracking();
    buildButtons();
    wireHud();

    if (MODE === "lesson" && o.dayKey) lessonStart(o.dayKey);

    autoSfx();

    // Subukang tumugtog agad; kung hinarang ng browser, sa unang tap/pindot.
    applyMusic();
    const kick = () => {
      applyMusic();
      document.removeEventListener("pointerdown", kick);
      document.removeEventListener("keydown", kick);
    };
    document.addEventListener("pointerdown", kick);
    document.addEventListener("keydown", kick);
  }

  // =====================================================================
  // PUBLIC API
  // =====================================================================
  window.WG = {
    init,
    openProfile, openSettings, closeModal,
    confirm: confirmBox, notice: noticeBox,
    logout: doLogout, logoutNow, goMain, goBackPage, celebrateWin, celebrateMini, quitLesson, switchPlayer,
    lessonStart, lessonFinish,
    playSfx, musicOn, sfxOn, setMusicGate,
    currentDayLabel,
  };

  // Para magamit nang direkta sa onclick ng mga pahina
  window.wgQuitLesson = quitLesson;
})();
