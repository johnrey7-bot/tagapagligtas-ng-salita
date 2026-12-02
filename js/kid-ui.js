// =====================================================================
// KID UI (Baitang 3) — idagdag PAGKATAPOS ng dayN.js (Linggo 1–8)
//   • Pahiwatig na 👆: kumikislot ang mga puwedeng i-tap + kamay na tumuturo;
//     nawawala kapag nagsimula na ang bata.
//   • Larawan sa panuto: 👆 📖 👂 👀 ✏️ 🗣️ 🖍️ 🧩 batay sa sinasabi ng guro.
//   • Bituin bawat natapos na himpilan + gantimpala sa katapusan ng araw.
//   • Mabait na feedback kapag mali: yugyog, nag-aalalang guro, at tulong
//     pagkatapos ng 2 maling sagot (hindi kailanman sa pagsusulit).
//   • Daan (trail) na may avatar ng bata na naglalakad sa bawat himpilan.
// Ang font at laki ng teksto ay nasa kid-ui.css.
// =====================================================================
(function () {
  if (typeof STATIONS === "undefined") return;
  const stageBody = document.getElementById("stageBody");
  if (!stageBody) return;

  const ROOT = "../../../../../../";
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const hasGuideReactions = !!document.querySelector('script[src*="guide-reactions.js"]');
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ang font na Andika ay nasa fonts.css (lokal, gumagana kahit walang internet)

  // =================================================================
  // 1) LARAWAN SA PANUTO
  // =================================================================
  const ACTS = [
    { ico: "👆", label: "Pindutin", re: /(^|[^\p{L}])(i-?tap|tapikin|pindutin|pumindot|piliin|pumili|i-?click|hanapin)(?![\p{L}])/iu },
    { ico: "📖", label: "Basahin",  re: /(^|[^\p{L}])(basahin|bumasa|magbasa|babasahin)(?![\p{L}])/iu },
    { ico: "👂", label: "Makinig",  re: /(^|[^\p{L}])(makinig|pakinggan|pakikinig|mapakinggan)(?![\p{L}])/iu },
    { ico: "👀", label: "Tingnan",  re: /(^|[^\p{L}])(panoorin|manood|tingnan|pagmasdan|masdan|obserbahan)(?![\p{L}])/iu },
    { ico: "✏️", label: "Isulat",   re: /(^|[^\p{L}])(isulat|sumulat|magsulat|i-?type|punan|itala)(?![\p{L}])/iu },
    { ico: "🗣️", label: "Sabihin",  re: /(^|[^\p{L}])(sabihin|bigkasin|nang malakas|ibahagi|ikuwento|magkuwento|sabay-sabay)(?![\p{L}])/iu },
    { ico: "🎵", label: "Umawit",   re: /(^|[^\p{L}])(awitin|umawit|kumanta|kantahin|sabayan)(?![\p{L}])/iu },
    { ico: "🖍️", label: "Iguhit",   re: /(^|[^\p{L}])(iguhit|gumuhit|kulayan)(?![\p{L}])/iu },
    { ico: "🧩", label: "Ayusin",   re: /(^|[^\p{L}])(ayusin|isaayos|pagsunud-sunurin|itambal|pagtambalin|iuri|ilagay)(?![\p{L}])/iu },
  ];
  const textOf = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent || ""; };
  const actsFor = (text) => ACTS.filter(a => a.re.test(text)).slice(0, 3);
  window.KID_ACTS = (html) => actsFor(textOf(html));     // ginagamit din ng lesson-plus.js
  const startsWithEmoji = (t) => /^\s*[\p{Extended_Pictographic}☀-➿]/u.test(t);

  const dockBubble = document.getElementById("dockBubble");
  const actsRow = mk("div", "kid-acts");
  if (dockBubble) dockBubble.appendChild(actsRow);

  let lastSay = 0;
  if (typeof window.owlSay === "function") {
    const origSay = window.owlSay;
    window.owlSay = function (expr, html, ...rest) {
      lastSay = Date.now();
      const r = origSay.call(this, expr, html, ...rest);
      if (typeof html === "string") {
        const acts = actsFor(textOf(html));
        actsRow.innerHTML = acts.map((a, k) =>
          `<span class="kid-act" style="animation-delay:${0.15 + k * 0.1}s"><i>${a.ico}</i>${a.label}</span>`).join("");
      }
      return r;
    };
  }
  // Mga hakbang ng panuto at maliliit na tagubilin sa loob ng card
  function iconizeInstructions(root) {
    root.querySelectorAll(".task-steps li, .sub-text").forEach(n => {
      if (n.dataset.kidIco) return;
      n.dataset.kidIco = "1";
      const t = n.textContent || "";
      if (startsWithEmoji(t)) return;
      const a = actsFor(t)[0];
      if (a) n.insertBefore(mk("span", "kid-ico", a.ico), n.firstChild);
    });
  }

  // =================================================================
  // 2) PAHIWATIG NA 👆
  // =================================================================
  const DONE_CLS = /(^|\s)(right|matched|found|placed|selected|on|done|open|flipped|wrong|used|picked|answered|locked)(\s|$)/;
  const seen = new WeakSet();
  let hand = null, wiggling = [], lastUser = 0, hintTimer = null, idleTimer = null, handTarget = null;

  function isTappable(e) {
    if (!(e.tagName === "BUTTON" || typeof e.onclick === "function")) return false;
    if (e.disabled || DONE_CLS.test(e.className || "")) return false;
    if (e.closest(".quiz-sheet, .kid-acts, [data-locked]")) return false;
    if (e.tagName === "VIDEO" || e.querySelector("video, iframe, audio")) return false;
    if (e.matches(".ws-fs-btn, .lfs-btn")) return false;           // mga button ng buong screen
    const r = e.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  }
  function inView(e) {
    const r = e.getBoundingClientRect(), b = stageBody.getBoundingClientRect();
    return r.top >= b.top - 4 && r.bottom <= b.bottom + 4 && r.height > 0;
  }
  function candidates() {
    const all = [...stageBody.querySelectorAll("*")].filter(isTappable);
    const main = all.filter(e => !e.classList.contains("btn"));
    return main.length ? main : all.filter(e => /btn-(go|next|check)/.test(e.className));
  }
  function clearHints() {
    wiggling.forEach(e => e.classList.remove("kid-wiggle"));
    wiggling = [];
    handTarget = null;
    if (hand) { hand.remove(); hand = null; }
  }
  function placeHand() {
    if (!hand || !handTarget) return;
    if (!handTarget.isConnected || !inView(handTarget)) { clearHints(); return; }
    const r = handTarget.getBoundingClientRect();
    hand.style.left = `${r.left + Math.min(r.width * 0.65, r.width - 18)}px`;
    hand.style.top = `${r.top + r.height * 0.45}px`;
  }
  function showHints(force) {
    if (document.body.classList.contains("no-tap-hint")) return;     // pinatay ng lesson-plus.js
    if (document.body.classList.contains("lfs-intro-on") || document.querySelector(".kid-reward, .ct-modal")) return schedule(900);
    const list = candidates();
    const fresh = list.some(e => !seen.has(e));
    if (!force && !fresh) return;
    const visible = list.filter(inView);
    if (!visible.length) return;
    clearHints();
    const first = visible[0];
    // Kumislot ang mga "kapareho" ng unang puwedeng i-tap (hal. lahat ng pagpipilian)
    const sig = (e) => `${e.tagName}.${(e.className || "").split(/\s+/)[0]}`;
    wiggling = visible.filter(e => sig(e) === sig(first) && e.parentElement === first.parentElement).slice(0, 6);
    if (!wiggling.length) wiggling = [first];
    wiggling.forEach((e, k) => { e.classList.add("kid-wiggle"); e.style.animationDelay = `${k * 0.12}s`; });
    handTarget = first;
    hand = mk("div", "kid-hand", "👆");
    document.body.appendChild(hand);
    placeHand();
    list.forEach(e => seen.add(e));
  }
  // Gaano katagal maghihintay bago lumabas ang 👆 (bigyan muna ng oras ang bata)
  const HINT_DELAY = 12000;
  function schedule(ms) {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (Date.now() - lastUser < HINT_DELAY) return schedule(HINT_DELAY - (Date.now() - lastUser));
      showHints(false);
    }, ms);
  }
  function scheduleIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => showHints(true), 20000);
  }
  stageBody.addEventListener("pointerdown", (ev) => {
    lastUser = Date.now();
    lastTapped = ev.target;
    clearHints();
    candidates().forEach(e => seen.add(e));
    scheduleIdle();
  }, true);
  stageBody.addEventListener("scroll", placeHand, { passive: true });
  window.addEventListener("resize", placeHand);
  setInterval(() => { if (hand) placeHand(); }, 400);   // sundan ang target kapag nagbago ang layout (hal. buong screen)

  new MutationObserver((muts) => {
    if (!muts.some(m => m.addedNodes.length)) return;
    if (document.body.classList.contains("lfs-intro-on")) clearHints();   // bagong himpilan
    iconizeInstructions(stageBody);
    schedule(HINT_DELAY);
    scheduleIdle();
  }).observe(stageBody, { childList: true, subtree: true });

  // =================================================================
  // 3) MABAIT NA FEEDBACK KAPAG MALI
  // =================================================================
  const GENTLE = [
    "Ayos lang! Subukan natin ulit. 💛",
    "Malapit na! Isa pang subok. 🌟",
    "Hindi pa iyan, pero kaya mo! 💪",
  ];
  const HELP = [
    "💡 Tulong: Basahin muli nang <b>dahan-dahan</b> ang tanong. Ano ang hinahanap nito?",
    "💡 Tulong: Isipin muna, saka piliin ang <b>pinakaangkop</b> na sagot.",
  ];
  let lastTapped = null, wrongs = 0;

  // Itinatala ang tamang sagot ng bawat mcq (pagsasanay lamang) para sa tulong.
  if (typeof window.mcq === "function") {
    const origMcq = window.mcq;
    window.mcq = function (parent, cfg, ...rest) {
      const box = origMcq.call(this, parent, cfg, ...rest);
      if (box && cfg && typeof cfg.answer === "number") {
        const opts = box.querySelectorAll(".opt");
        if (opts[cfg.answer]) box._kidAnswer = opts[cfg.answer];
      }
      return box;
    };
  }
  function answerFor(node) {
    for (let n = node; n && n !== stageBody; n = n.parentElement) if (n._kidAnswer) return n._kidAnswer;
    return null;
  }
  function onWrong() {
    const t = Date.now();
    wrongs++;
    const target = lastTapped && lastTapped.closest && lastTapped.closest("button, .flip, .bin, .tile, .chip, .opt, .sort-item");
    if (target && stageBody.contains(target)) {
      target.classList.remove("kid-shake"); void target.offsetWidth; target.classList.add("kid-shake");
      setTimeout(() => target.classList.remove("kid-shake"), 500);
    }
    const owl = document.getElementById("dockOwl");
    if (owl) { owl.classList.remove("kid-worry"); void owl.offsetWidth; owl.classList.add("kid-worry"); setTimeout(() => owl.classList.remove("kid-worry"), 850); }

    setTimeout(() => {
      const hadOwnHint = lastSay >= t;       // may sariling pahiwatig na ang gawain
      if (wrongs >= 2) {
        // Tulong pagkatapos ng 2 mali
        const ans = answerFor(target || lastTapped);
        const tulong = [...stageBody.querySelectorAll(".btn-soft")].find(b => /Tulong/.test(b.textContent) && !b.disabled);
        if (ans && ans.isConnected && !ans.disabled) {
          ans.classList.add("kid-glow");
          if (!hadOwnHint || wrongs === 2) window.owlSay("nag-iisip", "💡 Tingnan ang <b>kumikislap</b> na sagot — basahin ito at subukan!");
        } else if (tulong) {
          tulong.classList.add("kid-glow");
          setTimeout(() => tulong.classList.remove("kid-glow"), 4000);
          window.owlSay("nag-iisip", "💡 Pindutin ang <b>Tulong</b> para makita ang susunod na hakbang!");
        } else if (!hadOwnHint) {
          window.owlSay("nag-iisip", HELP[(wrongs - 2) % HELP.length]);
        }
      } else if (!hadOwnHint && !hasGuideReactions) {
        window.owlSay("nag-iisip", GENTLE[Math.floor(Math.random() * GENTLE.length)]);
      }
    }, 90);
  }
  if (typeof window.sfx === "function") {
    const origSfx = window.sfx;
    window.sfx = function (name, ...rest) {
      const r = origSfx.call(this, name, ...rest);
      if (name === "wrong") onWrong();
      else if (name === "correct") {
        wrongs = 0;
        stageBody.querySelectorAll(".kid-glow").forEach(e => e.classList.remove("kid-glow"));
      }
      return r;
    };
  }

  // =================================================================
  // 4) DAAN NA MAY AVATAR + BITUIN BAWAT HIMPILAN
  // =================================================================
  const icon = localStorage.getItem("playerIcon") || "";
  const avatarHtml = /\.(png|jpe?g|gif|webp)$/i.test(icon)
    ? `<img src="${ROOT}Assets/${icon}" alt="Ikaw" onerror="this.outerHTML='🙂'">`
    : (icon || "🧒");
  const walker = mk("div", "kid-walker", avatarHtml);
  let walkerX = null;
  const starCount = mk("div", "kid-star-count");
  const starCountBar = mk("div", "kid-star-count");

  function updateStarCount(bump) {
    const n = doneSet.size, N = STATIONS.length;
    [starCount, starCountBar].forEach(c => {
      c.textContent = `⭐ ${n} / ${N}`;
      if (bump) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    });
  }
  function decorateTrail() {
    const tr = document.getElementById("trail");
    if (!tr) return;
    tr.appendChild(starCount);
    tr.appendChild(walker);
    const bar = document.querySelector(".lfs-bar");
    if (bar && !bar.contains(starCountBar)) bar.insertBefore(starCountBar, bar.firstChild);
    updateStarCount(false);
    const pip = tr.querySelector(".trail-pip.active");
    if (!pip) return;
    const x = pip.offsetLeft + pip.offsetWidth / 2;
    if (walkerX === null || reduced) {
      walker.style.transition = "none";
      walker.style.left = `${x}px`;
      void walker.offsetWidth;
      walker.style.transition = "";
    } else if (Math.abs(x - walkerX) > 1) {
      walker.style.transition = "none";
      walker.style.left = `${walkerX}px`;
      void walker.offsetWidth;
      walker.style.transition = "";
      walker.classList.add("walking");
      walker.style.left = `${x}px`;
      clearTimeout(walker._t);
      walker._t = setTimeout(() => walker.classList.remove("walking"), 950);
    }
    walkerX = x;
  }
  if (typeof window.renderTrail === "function") {
    const origTrail = window.renderTrail;
    window.renderTrail = function (...args) {
      const r = origTrail.apply(this, args);
      decorateTrail();
      return r;
    };
  }

  function flyStar(i) {
    if (reduced) return;
    const star = mk("div", "kid-star-fly", "⭐");
    const msg = mk("div", "kid-star-msg", "+1 Bituin! 🎉");
    document.body.appendChild(star);
    document.body.appendChild(msg);
    const tr = document.getElementById("trail");
    const pips = tr ? tr.querySelectorAll(".trail-pip") : [];
    let dest = pips[i] && pips[i].getBoundingClientRect();
    if (!dest || dest.width === 0) dest = starCountBar.getBoundingClientRect();
    const sx = window.innerWidth / 2, sy = window.innerHeight * 0.45;
    const dx = dest.width ? dest.left + dest.width / 2 - sx : 0;
    const dy = dest.width ? dest.top + dest.height / 2 - sy : -sy;
    const anim = star.animate([
      { transform: "translate(-50%,-50%) scale(0) rotate(-180deg)", opacity: 0 },
      { transform: "translate(-50%,-50%) scale(1.2) rotate(0deg)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.18)`, opacity: 0.9 },
    ], { duration: 1500, easing: "cubic-bezier(0.5,0,0.3,1)", fill: "forwards" });
    anim.onfinish = () => { star.remove(); updateStarCount(true); };
    setTimeout(() => msg.remove(), 1600);
  }
  if (typeof window.completeStation === "function") {
    const origComplete = window.completeStation;
    window.completeStation = function (i, ...rest) {
      const isNew = !doneSet.has(i);
      const r = origComplete.call(this, i, ...rest);
      if (isNew && doneSet.has(i)) {
        flyStar(i);
        if (window.WG && WG.playSfx) WG.playSfx("correct");
      }
      return r;
    };
  }

  // =================================================================
  // 5) GANTIMPALA SA KATAPUSAN NG ARAW
  // =================================================================
  const STICKERS = ["🏅", "🏆", "🎖️", "🌟", "🦉", "🐰", "🦊", "🌈"];
  function showReward(text, btnText, onGo) {
    clearHints();
    clearTimeout(hintTimer); clearTimeout(idleTimer);
    const n = doneSet.size, N = STATIONS.length;
    const name = localStorage.getItem("playerName") || "";
    const avatar = /\.(png|jpe?g|gif|webp)$/i.test(icon)
      ? `<img src="${ROOT}Assets/${icon}" alt="">` : (icon || "🧒");
    const day = (typeof DAY_NUM !== "undefined" ? DAY_NUM : 1);
    const ov = mk("div", "kid-reward");
    ov.innerHTML = `
      <div class="kid-reward-card">
        <div class="kid-reward-avatar">${avatar}</div>
        <div class="kid-reward-title">${n === N ? "Napakahusay!" : "Magaling!"}</div>
        ${name ? `<div class="kid-reward-name">${name.replace(/[<>&"]/g, "")}</div>` : ""}
        <div class="kid-reward-stars">${STATIONS.map(() => "<span>⭐</span>").join("")}</div>
        <div class="kid-reward-count">Nakakuha ka ng ${n} / ${N} bituin!</div>
        <div class="kid-reward-sticker">${STICKERS[(day + (typeof WEEK_NUM !== "undefined" ? WEEK_NUM : 0)) % STICKERS.length]}</div>
        <div class="kid-reward-text"></div>
        <button class="btn btn-next">${btnText || "Sige ▶"}</button>
      </div>`;
    ov.querySelector(".kid-reward-text").textContent = String(text || "").replace(/^🎉\s*/, "");
    document.body.appendChild(ov);
    const spans = ov.querySelectorAll(".kid-reward-stars span");
    spans.forEach((s, k) => { if (k < n) setTimeout(() => { s.classList.add("on"); if (window.WG && WG.playSfx) WG.playSfx("tap"); }, 400 + k * 260); });
    // Sariling confetti (ang launchConfetti ay may kasamang "Galing mo!" na tatakip sa card)
    setTimeout(() => {
      if (window.WG && WG.playSfx) WG.playSfx("win");
      if (reduced) return;
      const colors = ["#d4a72c", "#a02020", "#3a8a3a", "#2c6aa0", "#f7e08a", "#e87aa0"];
      for (let k = 0; k < 40; k++) {
        const p = mk("div", "confetti-piece");
        p.style.left = `${Math.random() * 100}vw`;
        p.style.background = colors[k % colors.length];
        p.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
        p.style.animationDelay = `${Math.random() * 0.4}s`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 3800);
      }
    }, 400 + n * 260);
    ov.querySelector("button").onclick = () => {
      if (window.WG && WG.playSfx) WG.playSfx("tap");
      ov.remove();
      if (onGo) onGo();
    };
  }
  if (typeof window.showPopup === "function") {
    const origPopup = window.showPopup;
    window.showPopup = function (text, btnText, onGo, ...rest) {
      if (/Tapos na ang Araw/i.test(String(text))) return showReward(text, btnText, onGo);
      return origPopup.call(this, text, btnText, onGo, ...rest);
    };
  }

  // Unang ayos (kung naipinta na ang trail bago pa ang script na ito)
  decorateTrail();
  iconizeInstructions(stageBody);
})();
