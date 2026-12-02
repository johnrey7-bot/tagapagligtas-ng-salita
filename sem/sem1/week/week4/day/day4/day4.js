// =====================================================================
// LINGGO 4 · ARAW 4 — "Ang Batang May K" (Pangatnig at Salitang-Ugat)
// DLL MATATAG Filipino 3, Q1 — Ikaapat na Sesyon
// Parehong disenyo, background (term1), at guro (Guro Kuneho) ng Araw 1.
// Mas nakatuon sa ARALIN; tap lamang ang mga laro. Ang pag-awit, pagsulat
// ng pangungusap, at pagsasalaysay ay PANUTO lamang (papel/pisara/pasalita).
//   0  Isagawa: "Kung Ikaw ay Masaya" (video) + mga salitang kilos
//   1  Layunin + pagbasa ng "Ang Batang May K"
//   2  Talakayan: Kristine, magulang, DSWD, pag-aampon, pamagat
//   3  Aralin: pangatnig (dahil, kasi, sapagkat, kaya, kung kaya) + sanhi-bunga
//   4  Aralin: salitang kilos, salitang-ugat, panlapi (ulan, lundag)
//   5  Pagsasanay (pangkatan): pangatnig + salitang-ugat + pangungusap sa papel
//   6  Kolaboratibo: pumalakpak sa salitang kilos (tap) + pares
//   7  Gawain (pares) — panuto lamang
//   8  Maikling Pagsusulit (lahat sabay-sabay) — Susi: sapagkat, kaya, kasi, lakbay, pasan
//   9  Takdang-Aralin: 3 pangungusap na may pangatnig mula sa usapan sa bahay
// =====================================================================

const WEEK_NUM = 4;
const DAY_NUM  = 4;
function K(part) { return `w${WEEK_NUM}_d${DAY_NUM}_${part}`; }
function setDone(part) { localStorage.setItem(K(part), "1"); }

const ASSETS = "../../../../../../Assets/";
let current = 0;            // ginagamit din ng common.js (quit-confirm sa himpilan 0)
let furthest = 0;           // pinakamalayong himpilang nabuksan
const doneSet = new Set();  // mga himpilang natapos

// ---------------- maliliit na katulong ----------------
const $ = (s) => document.querySelector(s);
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function sfx(name) { if (window.WG) WG.playSfx(name); }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function scrollDown(body) { setTimeout(() => { body.scrollTop = body.scrollHeight; }, 60); }

function showToast(msg, duration = 2400) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), duration);
  if (msg.includes("🎉")) launchConfetti();
}
function showPopup(text, btnText, onGo) {
  $("#popText").textContent = text;
  const b = $("#popBtn");
  b.textContent = btnText || "Sige ▶";
  b.onclick = () => { sfx("tap"); $("#popOverlay").style.display = "none"; if (onGo) onGo(); };
  $("#popOverlay").style.display = "flex";
  if (text.includes("🎉")) launchConfetti();
}
function launchConfetti() {
  const colors = ["#d4a72c", "#a02020", "#3a8a3a", "#2f5c2f", "#fdf9ee", "#8b6a2b"];
  for (let i = 0; i < 34; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = `${Math.random() * 100}vw`;
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = `${1.7 + Math.random() * 1.3}s`;
    p.style.animationDelay = `${Math.random() * 0.35}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 3400);
  }
}
function spawnAmbientSparkles() {
  const cols = 5, rows = 2, cellW = 100 / cols, cellH = 88 / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const padW = cellW * 0.22, padH = cellH * 0.22;
    const o = document.createElement("div");
    o.className = "ambient-orb";
    o.style.top = `${6 + r * cellH + padH + Math.random() * (cellH - 2 * padH)}%`;
    o.style.left = `${c * cellW + padW + Math.random() * (cellW - 2 * padW)}%`;
    o.style.animationDuration = `${12 + Math.random() * 10}s`;
    o.style.animationDelay = `${Math.random() * 8}s`;
    document.body.insertBefore(o, document.body.firstChild);
  }
}
function goBack() { window.location.href = "../../week4.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong araw: si GURO KUNEHO (rabbit). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang kuneho.
  owl:  { name: "Guro Kuneho", emoji: "🐰",
          img: (e) => `${ASSETS}expressions/rabbit-${({ masaya: "natutuwa", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                          natatawa: "natatawa", nagulat: "nalilito", mahiyain: "mahiyain" })[e] || "natutuwa"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
  pido: { name: "Pido (kaklase)", img: (e) => `${ASSETS}expressions/fox-${e || "masaya"}.png`, emoji: "🦊" },
};
function faceImg(who, expr, cls) {
  const f = FACES[who];
  const img = el("img", cls || "guide-face");
  img.src = f.img(expr);
  img.alt = f.name;
  img.onerror = () => { const s = el("div", (cls || "guide-face") + " emoji", f.emoji); img.replaceWith(s); };
  return img;
}
// who: owl|rosa|pido · expr: png expression · html: text
// Si Guro Kuneho → nasa guide dock (labas ng card), pinapalitan ang linya.
// Ang mga kaklase (Rosa/Pido) → nasa loob ng card bilang bahagi ng gawain.
function say(parent, who, expr, html, right) {
  if (who === "owl") return owlSay(expr, html);
  const g = el("div", "guide" + (right ? " right" : ""));
  g.appendChild(faceImg(who, expr));
  const b = el("div", "bubble" + (who !== "owl" ? " kaklase" : ""));
  b.innerHTML = `<span class="guide-name">${FACES[who].name}</span>${html}`;
  g.appendChild(b);
  parent.appendChild(g);
  return g;
}
let _typer = null;
function owlSay(expr, html) {
  const owl = $("#dockOwl"), line = $("#dockLine"), bubble = $("#dockBubble");
  if (!owl) return;
  const e = expr || "masaya";
  if (owl.dataset.expr !== e) { owl.dataset.expr = e; owl.src = FACES.owl.img(e); }
  owl.classList.remove("talk"); void owl.offsetWidth; owl.classList.add("talk");
  bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
  clearInterval(_typer);
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  const full = tmp.innerHTML, total = tmp.textContent.length;
  // typewriter na hindi sinisira ang mga HTML tag
  const upTo = (k) => {
    let c = 0, out = "", i = 0;
    while (i < full.length && c < k) {
      if (full[i] === "<") { const j = full.indexOf(">", i); out += full.slice(i, j + 1); i = j + 1; }
      else if (full[i] === "&") { const j = full.indexOf(";", i); out += full.slice(i, j + 1); i = j + 1; c++; }
      else { out += full[i++]; c++; }
    }
    return out;
  };
  let n = 0;
  _typer = setInterval(() => {
    n += 2;
    if (n >= total) { clearInterval(_typer); line.innerHTML = full; return; }
    line.innerHTML = upTo(n) + '<span class="caret"></span>';
  }, 18);
  bubble.onclick = () => { clearInterval(_typer); line.innerHTML = full; };
}
function showConfirm(msg, onYes) {
  if (window.WG && WG.confirm) WG.confirm({ title: "📤 Ipasa?", message: msg, yes: "Oo, Ipasa", no: "Hindi pa", onYes });
  else if (window.confirm(msg)) onYes();
}
function note(parent, html) { const n = el("div", "note", html); parent.appendChild(n); return n; }
function qText(parent, html) { const q = el("div", "q-text", html); parent.appendChild(q); return q; }
function continueBtn(parent, label, fn) {
  const row = el("div", "btn-row");
  const b = el("button", "btn btn-go", label || "Ituloy ▶");
  b.onclick = () => { sfx("tap"); row.remove(); fn(); };
  row.appendChild(b);
  parent.appendChild(row);
  scrollDown(parent.closest(".stage-body") || parent);
  return b;
}

// Nagpapatakbo ng sunod-sunod na bahagi sa loob ng isang himpilan.
function runPhases(body, phases, onAll) {
  let p = 0;
  const run = () => {
    body.innerHTML = "";
    body.scrollTop = 0;
    phases[p](body, () => {
      p++;
      if (p < phases.length) continueBtn(body, "Ituloy ▶", run);
      else onAll();
    });
  };
  run();
}

// ---------------- mga gawaing magagamit muli ----------------

// Isang tanong (practice): answer = index ng tama, o null kung personal.
function mcq(parent, cfg) {
  const box = el("div");
  parent.appendChild(box);
  if (cfg.counter) box.appendChild(el("div", "counter", cfg.counter));
  qText(box, cfg.q);
  const opts = el("div", "opts" + (cfg.oneCol ? " one" : ""));
  const fb = el("div", "feedback");
  const letters = "ABCD";
  let finished = false;
  cfg.opts.forEach((t, i) => {
    const b = el("button", "opt", `<span class="letter">${letters[i]}</span><span>${t}</span>`);
    b.onclick = () => {
      if (finished) return;
      if (cfg.answer === null || cfg.answer === undefined) {
        finished = true;
        sfx("correct");
        b.classList.add("selected");
        opts.querySelectorAll(".opt").forEach(o => o.disabled = true);
        fb.className = "feedback good";
        fb.innerHTML = cfg.reply ? cfg.reply(i, t) : "Salamat sa pagbabahagi! 😊";
        cfg.onDone && cfg.onDone(i);
      } else if (i === cfg.answer) {
        finished = true;
        sfx("correct");
        b.classList.add("right");
        opts.querySelectorAll(".opt").forEach(o => o.disabled = true);
        fb.className = "feedback good";
        fb.innerHTML = "✅ Tama! " + (cfg.explain || "");
        if (!cfg.quiet) owlSay("natatawa", "✅ <b>Tama!</b> " + (cfg.explain || "Magaling!"));
        cfg.onDone && cfg.onDone(i);
      } else {
        sfx("wrong");
        b.classList.add("wrong");
        b.disabled = true;
        fb.className = "feedback bad";
        fb.innerHTML = cfg.hint ? `❌ Subukan muli. 💡 ${cfg.hint}` : "❌ Subukan muli!";
        if (!cfg.quiet) owlSay("nag-iisip", cfg.hint ? `Hmm, hindi iyan. 💡 ${cfg.hint}` : "Hmm, hindi iyan. Subukan muli! 💪");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
    opts.appendChild(b);
  });
  box.appendChild(opts);
  box.appendChild(fb);
  return box;
}

// Maramihang pagpili. opts: [{t, ok}] — kung personal, kahit ilan (≥1).
function multiPick(parent, cfg) {
  const box = el("div");
  parent.appendChild(box);
  qText(box, cfg.q);
  box.appendChild(el("div", "sub-text", cfg.sub || (cfg.personal ? "Pumili ng kahit ilan." : "Piliin ang LAHAT ng tamang sagot.")));
  const chips = el("div", "chips");
  const picked = new Set();
  const items = cfg.noShuffle ? cfg.opts : shuffle(cfg.opts);
  items.forEach(o => {
    const c = el("button", "chip", o.t);
    c.onclick = () => {
      if (box.dataset.locked) return;
      sfx("tap");
      c.classList.remove("wrong");
      if (picked.has(o)) { picked.delete(o); c.classList.remove("on"); }
      else { picked.add(o); c.classList.add("on"); }
    };
    o._el = c;
    chips.appendChild(c);
  });
  box.appendChild(chips);
  const fb = el("div", "feedback");
  const row = el("div", "btn-row");
  const chk = el("button", "btn btn-check", cfg.personal ? "Tapos na ✔" : "Suriin ✔");
  chk.onclick = () => {
    if (picked.size === 0) { showToast("Pumili muna ng kahit isa."); return; }
    if (cfg.personal) {
      finish();
      fb.className = "feedback good";
      fb.innerHTML = cfg.reply ? cfg.reply([...picked].map(p => p.t)) : "Salamat sa pagbabahagi! 😊";
      return;
    }
    const wrong = [...picked].filter(p => !p.ok);
    const missing = cfg.opts.filter(p => p.ok && !picked.has(p));
    if (wrong.length === 0 && missing.length === 0) {
      finish();
      fb.className = "feedback good";
      fb.innerHTML = "✅ Tama! " + (cfg.explain || "");
    } else {
      sfx("wrong");
      wrong.forEach(w => { w._el.classList.add("wrong"); w._el.classList.remove("on"); picked.delete(w); });
      fb.className = "feedback bad";
      fb.innerHTML = wrong.length ? "❌ May maling napili — inalis na ito. Subukan muli!" : `🔎 Kulang pa! May ${missing.length} pang tamang sagot.`;
    }
    scrollDown(parent.closest(".stage-body") || parent);
  };
  function finish() {
    sfx("correct");
    box.dataset.locked = "1";
    chk.disabled = true;
    picked.forEach(p => { p._el.classList.remove("on"); p._el.classList.add("right"); });
    cfg.onDone && cfg.onDone([...picked].map(p => p.t));
    scrollDown(parent.closest(".stage-body") || parent);
  }
  row.appendChild(chk);
  box.appendChild(row);
  box.appendChild(fb);
}

// Pagtatambal (tap-pair): pairs [{a, b}]
function tapPair(parent, pairs, onDone) {
  const grid = el("div", "pair-grid");
  const L = el("div", "pair-col"), R = el("div", "pair-col");
  let sel = null, matched = 0;
  shuffle(pairs).forEach(p => {
    const b = el("button", "opt", p.a);
    b.onclick = () => {
      if (b.classList.contains("matched")) return;
      sfx("tap");
      L.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
      b.classList.add("selected");
      sel = p;
    };
    L.appendChild(b);
  });
  shuffle(pairs).forEach(p => {
    const b = el("button", "opt", p.b);
    b.onclick = () => {
      if (b.classList.contains("matched")) return;
      if (!sel) { showToast("Pumili muna ng salita sa kaliwa."); return; }
      const left = [...L.children].find(x => x.classList.contains("selected"));
      if (sel === p) {
        sfx("correct");
        left.classList.remove("selected");
        left.classList.add("matched"); b.classList.add("matched");
        left.disabled = true; b.disabled = true;
        sel = null; matched++;
        if (matched === pairs.length) onDone();
      } else {
        sfx("wrong");
        b.classList.add("wrong");
        setTimeout(() => b.classList.remove("wrong"), 450);
      }
    };
    R.appendChild(b);
  });
  grid.appendChild(L); grid.appendChild(R);
  parent.appendChild(grid);
}

// Pag-uuri sa dalawang kahon: items [{t, bin: 0|1}], bins [label0, label1]
function sortBins(parent, items, bins, onDone) {
  const card = el("div", "sort-item");
  const binWrap = el("div", "bins");
  const binEls = bins.map((lbl, i) => {
    const b = el("div", "bin " + (i === 0 ? "a" : "b"), `<h4>${lbl}</h4>`);
    binWrap.appendChild(b);
    return b;
  });
  const counter = el("div", "counter");
  parent.appendChild(counter);
  parent.appendChild(card);
  parent.appendChild(binWrap);
  const queue = shuffle(items);
  let i = 0;
  const show = () => {
    counter.textContent = `${i + 1} / ${queue.length}`;
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    card.textContent = queue[i].t;
  };
  binEls.forEach((b, bi) => {
    b.onclick = () => {
      if (i >= queue.length) return;
      if (queue[i].bin === bi) {
        sfx("correct");
        b.appendChild(el("div", "placed", queue[i].t));
        i++;
        if (i < queue.length) show();
        else { card.textContent = "✅ Naayos mo lahat!"; counter.textContent = ""; onDone(); }
      } else {
        sfx("wrong");
        card.style.animation = "none"; void card.offsetWidth; card.style.animation = "shake 0.4s ease";
        showToast("Hmm, isipin muli kung saan ito nababagay.");
      }
    };
  });
  show();
}

// Pagbuo ng payak na pangungusap gamit ang tiles (may "Tulong" na alalay).
function sentenceBuilder(parent, list, onDone) {
  let idx = 0;
  const wrap = el("div");
  parent.appendChild(wrap);
  const next = () => {
    wrap.innerHTML = "";
    const s = list[idx];
    wrap.appendChild(el("div", "counter", `Pangungusap ${idx + 1} / ${list.length}`));
    wrap.appendChild(el("div", "sb-emoji", s.emoji));
    wrap.appendChild(el("div", "sub-text", `Gamitin ang salitang <b>${s.word}</b>. I-tap ang mga salita ayon sa tamang ayos.`));
    const line = el("div", "sb-line");
    const pool = el("div", "sb-pool");
    const placed = [];
    const makeTile = (w, fromPool) => {
      const t = el("button", "tile", w);
      t.onclick = () => {
        sfx("tap");
        if (fromPool) { placed.push(w); t.remove(); line.appendChild(makeTile(w, false)); }
        else { placed.splice([...line.children].indexOf(t), 1); t.remove(); pool.appendChild(makeTile(w, true)); }
      };
      return t;
    };
    shuffle(s.tiles).forEach(w => pool.appendChild(makeTile(w, true)));
    wrap.appendChild(line); wrap.appendChild(pool);
    const fb = el("div", "feedback");
    const row = el("div", "btn-row");
    const help = el("button", "btn btn-soft", "💡 Tulong");
    help.onclick = () => {
      // Alalay: ibalik ang mga maling nakalagay at ipakita ang susunod na tamang salita.
      let ok = 0;
      while (ok < placed.length && placed[ok] === s.tiles[ok]) ok++;
      [...line.children].slice(ok).forEach(t => t.click());
      const want = s.tiles[ok];
      const tile = [...pool.children].find(t => t.textContent === want);
      if (tile) { tile.classList.remove("hint"); void tile.offsetWidth; tile.classList.add("hint"); }
    };
    const chk = el("button", "btn btn-check", "Suriin ✔");
    chk.onclick = () => {
      if (placed.length < s.tiles.length) { showToast("Gamitin ang lahat ng salita."); return; }
      if (placed.join(" ") === s.tiles.join(" ")) {
        sfx("correct");
        line.classList.add("good");
        [...line.children, ...pool.children].forEach(t => t.disabled = true);
        help.disabled = true; chk.disabled = true;
        fb.className = "feedback good";
        fb.innerHTML = "✅ Mahusay! Basahin nang malakas: “" + s.tiles.join(" ") + "”";
        idx++;
        if (idx < list.length) continueBtn(wrap, "Susunod na Pangungusap ▶", next);
        else onDone();
      } else {
        sfx("wrong");
        fb.className = "feedback bad";
        fb.innerHTML = "❌ Hindi pa tama ang ayos. Pindutin ang 💡 Tulong kung kailangan.";
      }
    };
    row.appendChild(help); row.appendChild(chk);
    wrap.appendChild(row);
    wrap.appendChild(fb);
  };
  next();
}






// =====================================================================
// NILALAMAN
// =====================================================================

// Video ng awiting "Kung Ikaw ay Masaya" (Isagawa)
const SONG_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1787424313/KUNG_IKAW_AY_MASAYA_2026_WITH_LYRICS_Animated_Filipino_Folk_Song_Kiddie_Tunes_PH_-_Kiddie_Tunes_PH_1080p.mp4";

// "Ang Batang May K" — teksto mula sa guro (walang video)
const STORY_TITLE = "Ang Batang May K";
const STORY_AUTHOR = "Batang Pinoy Ako - Ikatlong Baitang";
const STORY_PARTS = [
  { art: "👧💔",
    text: "Maagang naulila ang batang si Kristine. Namatay sa isang aksidente ang kaniyang mga magulang kaya siya ay kinupkop ng Department of Social Welfare and Development (DSWD)." },
  { art: "🏢👫📄",
    text: "Hindi pa siya nagtatagal sa DSWD ay may mag-asawang dumating at nais na siya ay ampunin. Inayos kaagad ang kaniyang mga papel at hindi nagtagal siya ay nakauwi na sa bahay nina G. at Gng. Robles." },
  { art: "👨‍👩‍👧🏠🏫❤️",
    text: "Itinuring siyang tunay na anak. Inalagaan siya nang maayos. Pinapasok sa magandang eskuwelahan. At higit sa lahat binigyan siya ng isang mapagmahal na pamilya at pangalang Kristine Robles." },
];
function highlightStory(text) {
  return text
    .replace(/\b(kaya)\b/g, '<span class="pc">$1</span>')
    .replace(/\b(naulila|namatay|kinupkop|dumating|ampunin|inayos|nakauwi|itinuring|inalagaan|pinapasok|binigyan)\b/gi, '<span class="hfw">$1</span>');
}

// ---------- Dayagram ng sanhi at bunga (tap lamang) ----------
function diagramTask(parent, cfg, onDone) {
  const box = el("div", "dg-task");
  parent.appendChild(box);
  if (cfg.badge) box.appendChild(el("span", "group-badge", cfg.badge));
  const sent = el("div", "dg-sentence");
  const chunkEls = [];
  cfg.chunks.forEach(c => {
    if (!c.r) { const s = el("span", c.pc ? "pc" : "", c.t); sent.appendChild(s); return; }
    const b = el("button", "dg-chunk", c.t);
    b.dataset.r = c.r;
    sent.appendChild(b);
    chunkEls.push(b);
  });
  box.appendChild(sent);
  const prompt = el("div", "dg-prompt", "👆 I-tap ang <b class='s'>SANHI</b> — ang <b>dahilan</b> (sumasagot sa “Bakit?”)");
  box.appendChild(prompt);
  let step = "S";
  chunkEls.forEach(b => {
    b.onclick = () => {
      if (b.classList.contains("is-s") || b.classList.contains("is-b") || step === "done") return;
      if (b.dataset.r === step) {
        sfx("correct");
        b.classList.add(step === "S" ? "is-s" : "is-b");
        if (step === "S") { step = "B"; prompt.innerHTML = "👆 Ngayon, i-tap ang <b class='b'>BUNGA</b> — ang <b>kinalabasan</b>"; }
        else {
          step = "done"; prompt.remove();
          const s = cfg.chunks.find(c => c.r === "S").t, bg = cfg.chunks.find(c => c.r === "B").t;
          const pc = (cfg.chunks.find(c => c.pc) || {}).t || "";
          box.appendChild(el("div", "dg-diagram", `
            <div class="dg-box s"><span>SANHI</span>${s}</div>
            <div class="dg-arrow">➜<small>${pc.trim()}</small></div>
            <div class="dg-box b"><span>BUNGA</span>${bg}</div>`));
          onDone && onDone();
        }
      } else {
        sfx("wrong");
        b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        owlSay("nag-iisip", step === "S"
          ? "Hmm, hindi iyan. 💡 Tingnan ang <b>pangatnig</b>! Pagkatapos ng <b>dahil / kasi / sapagkat</b> ay ang <b>SANHI</b>. Bago ang <b>kaya</b> ay ang <b>SANHI</b>."
          : "Hmm, hindi iyan. 💡 Ang <b>BUNGA</b> ang <b>kinalabasan</b> — ano ang nangyari?");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
  });
}
function diagramSeries(parent, list, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    area.appendChild(el("div", "counter", `Pangungusap ${i + 1} / ${list.length}`));
    diagramTask(area, list[i], () => { i++; if (i < list.length) continueBtn(area, "Susunod na Pangungusap ▶", next); else onDone(); });
  };
  next();
}

// ---------- Pagpili ng pangatnig sa patlang ----------
// items [{ pre, post, opts:[a,b], ans, badge? }]
function pangatnigSeries(parent, items, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const it = items[i];
    area.appendChild(el("div", "counter", `Bilang ${i + 1} / ${items.length}`));
    if (it.badge) area.appendChild(el("span", "group-badge", it.badge));
    const card = el("div", "ak-card");
    const line = el("div", "ak-line", `${it.pre} <span class="ak-blank">_____</span> ${it.post}`);
    card.appendChild(line);
    const row = el("div", "ak-choices");
    it.opts.forEach(v => {
      const bt = el("button", "ak-btn", v);
      bt.onclick = () => {
        if (card.dataset.done) return;
        if (v === it.ans) {
          sfx("correct"); card.dataset.done = "1"; bt.classList.add("right");
          row.querySelectorAll(".ak-btn").forEach(b => b.disabled = true);
          line.innerHTML = `${it.pre} <span class="pc">${it.ans}</span> ${it.post}`;
          line.classList.add("good");
          const isSanhi = ["dahil", "kasi", "sapagkat"].includes(it.ans);
          card.appendChild(el("div", "ak-rule", isSanhi
            ? `💡 Ang kasunod ng <b>${it.ans}</b> ay ang <b>SANHI</b> (dahilan).`
            : `💡 Ang kasunod ng <b>${it.ans}</b> ay ang <b>BUNGA</b> (kinalabasan).`));
          owlSay("natatawa", `✅ <b>Tama!</b> “${it.ans}” ang angkop na pangatnig.`);
          i++;
          if (i < items.length) continueBtn(area, "Susunod ▶", next); else onDone();
        } else {
          sfx("wrong"); bt.classList.add("wrong"); bt.disabled = true;
          owlSay("nag-iisip", "Hmm. 💡 Tanungin ang sarili: Ang kasunod ba ng patlang ay ang <b>dahilan</b> (dahil/kasi/sapagkat) o ang <b>kinalabasan</b> (kaya)?");
        }
      };
      row.appendChild(bt);
    });
    card.appendChild(row);
    area.appendChild(card);
  };
  next();
}

// Panuto (instruction-only) — para sa mga gawaing sa papel/pisara
function panuto(parent, title, steps) {
  parent.appendChild(el("div", "task-head", title || "📋 PANUTO"));
  const ol = el("ol", "task-steps");
  steps.forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ol.appendChild(li); });
  parent.appendChild(ol);
}
function doneButton(parent, label, onClick) {
  const row = el("div", "btn-row");
  const b = el("button", "btn btn-next", label);
  b.onclick = () => { sfx("correct"); b.disabled = true; onClick(); };
  row.appendChild(b); parent.appendChild(row);
  return b;
}

// =====================================================================
// MGA HIMPILAN — "Pangatnig at Salitang-Ugat"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Gamitin ang Pangatnig?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano gamitin ang <b>pangatnig</b> — hakbang-hakbang! 🔗",
  steps: [
    { h: "Ano ang Pangatnig?",
      html: "Ang <b>pangatnig</b> ay salitang <b>nag-uugnay</b> o nagdudugtong ng dalawang salita, parirala, o pangungusap. Parang <b>tulay</b> 🌉 ito na nagkokonekta sa dalawang ideya — halimbawa, ang <b>sanhi</b> at ang <b>bunga</b>." },
    { h: "Dalawang Pangkat ng Pangatnig",
      cols: [
        { t: "❓ Bago ang SANHI", items: ["<b>dahil</b>", "<b>kasi</b>", "<b>sapagkat</b>"] },
        { t: "💥 Bago ang BUNGA", items: ["<b>kaya</b>", "<b>kung kaya</b>"] },
      ] },
    { h: "Paano Pumili?",
      list: [
        "Basahin ang dalawang bahagi ng pangungusap.",
        "Ang <b>ikalawang bahagi</b> ba ay <b>dahilan</b> (bakit)? → gumamit ng <b>dahil / kasi / sapagkat</b>.",
        "Kung ang ikalawang bahagi ay <b>resulta</b> (ano ang nangyari)? → gumamit ng <b>kaya / kung kaya</b>.",
        "Basahin muli nang buo — dapat <b>may saysay</b> ang pangungusap.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Nagutom siya <mark>dahil</mark> hindi siya kumain.", n: "“hindi siya kumain” = <b>sanhi</b> → <b>dahil</b>" },
        { s: "Hindi siya kumain <mark>kaya</mark> nagutom siya.", n: "“nagutom siya” = <b>bunga</b> → <b>kaya</b>" },
        { s: "Masaya si Kristine <mark>sapagkat</mark> may mapagmahal siyang pamilya.", n: "dahilan ng saya → <b>sapagkat</b>" },
      ] },
    { h: "Subukan Natin", q: "“Umuulan nang malakas ____ nagdala ako ng payong.”",
      opts: ["kaya", "dahil", "sapagkat"], a: 0,
      ex: "Ang “nagdala ako ng payong” ay <b>bunga</b> → <b>kaya</b>.", hint: "Ang ikalawang bahagi ba ay dahilan o resulta?" },
    { h: "Salitang-Ugat ng Salitang Kilos",
      html: "Tandaan din: ang salitang kilos ay may <b>salitang-ugat</b>. Tanggalin ang panlapi (<b>um-, nag-, mag-, -in-, -an</b>) at ang inulit na pantig: <b>umuulan → ulan</b>, <b>naglakbay → lakbay</b>, <b>pinasan → pasan</b>." },
  ],
  tandaan: "<b>dahil, kasi, sapagkat</b> → kasunod ang <b>sanhi</b> · <b>kaya, kung kaya</b> → kasunod ang <b>bunga</b>. Ang pangatnig ay <b>nag-uugnay</b> ng mga ideya.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "📖", t: "Ang Batang May K", d: "Naulila si <b>Kristine</b>, kinupkop ng <b>DSWD</b>, at inaruga nina <b>G. at Gng. Robles</b>. Ang <b>K</b> ay maaaring <b>Karapatan</b> — may karapatan ang bawat bata sa pamilya, pangalan, at edukasyon." },
    { icon: "🔗", t: "Pangatnig", d: "<b>Nag-uugnay</b> ng salita, parirala, o pangungusap.", ex: "dahil, kasi, sapagkat, kaya, kung kaya" },
    { icon: "❓💥", t: "Sanhi at Bunga", d: "<b>dahil / kasi / sapagkat</b> + sanhi · <b>kaya / kung kaya</b> + bunga" },
    { icon: "🌱", t: "Salitang-Ugat", d: "Tanggalin ang panlapi para makita ang ugat.", ex: "naglakbay → lakbay, pinasan → pasan" },
  ],
  qs: [
    { q: "“Nag-aral siya nang mabuti ____ pumasa siya.”", opts: ["kaya", "dahil", "kasi"], a: 0, ex: "Ang “pumasa siya” ay <b>bunga</b> → <b>kaya</b>." },
    { q: "“Basa ang damit ko ____ naabutan ako ng ulan.”", opts: ["kasi", "kaya", "kung kaya"], a: 0, ex: "Ang “naabutan ako ng ulan” ay <b>sanhi</b> → <b>kasi</b>." },
    { q: "Ano ang salitang-ugat ng <b>bumagsak</b>?", opts: ["bagsak", "buma", "sak"], a: 0, ex: "Tanggalin ang <b>-um-</b> → <b>bagsak</b>." },
    { q: "Bakit kinupkop ng DSWD si Kristine?", oneCol: true, opts: ["Namatay ang kaniyang mga magulang", "Ayaw niyang mag-aral", "Nawala siya sa palengke"], a: 0,
      ex: "Naulila si Kristine dahil sa isang <b>aksidente</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🎵", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Kung Ikaw ay Masaya",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "natatawa", "Magandang araw! 🎶 Tumayo tayong lahat at <b>awitin at isayaw</b> ang awiting <b>“Kung Ikaw ay Masaya”</b>! Panoorin ang video at sabayan ito.");
          const vwrap = el("div", "story-video");
          const v = el("video");
          v.src = SONG_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          v.setAttribute("controlsList", "nodownload");
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          panuto(b, "🎵 PANUTO SA PAG-AWIT", [
            "Tumayo at humanap ng maluwag na puwesto.",
            "I-play ang video at <b>sabayan ang pag-awit</b> ng <b>“Kung Ikaw ay Masaya”</b>.",
            "Gawin ang <b>kilos</b> na binabanggit sa awit — halimbawa: <b>pumalakpak</b> 👏, <b>pumadyak</b> 🦶, <b>tumawa</b> 😄.",
          ]);
          b.appendChild(el("div", "action-row", "<span>👏</span><span>🦶</span><span>😄</span><span>👋</span>"));
          doneButton(b, "✅ Tapos na kaming umawit at sumayaw", () => { try { v.pause(); } catch (e) {} done(); });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ano-ano ang mga <b>kilos</b> na nabanggit sa awitin? Piliin ang mga salitang <b>nagsasaad ng kilos</b>.");
          multiPick(b, { q: "Alin ang mga <b>salitang kilos</b>?",
            opts: [{ t: "👏 pumalakpak", ok: true }, { t: "🦶 pumadyak", ok: true }, { t: "😄 tumawa", ok: true },
                   { t: "😊 masaya", ok: false }, { t: "🧒 ikaw", ok: false }],
            explain: "Ang <b>pumalakpak, pumadyak,</b> at <b>tumawa</b> ay nagsasaad ng kilos. Ang <b>masaya</b> ay naglalarawan ng damdamin.",
            onDone: () => {
              b.appendChild(el("div", "note", "✍️ <b>Sa pisara:</b> Isusulat ng guro ang mga salitang nagsasaad ng kilos. Gagamitin natin ang mga ito sa pag-aaral ng <b>pangatnig</b> at <b>salitang-ugat</b> ngayong araw!"));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "📖", kicker: "Pagbasa", title: "Ang Batang May K",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🗣️ Magagamit ang <b>high frequency words</b> tungkol sa sarili at bansa.",
            "🔗 Matutukoy ang kahulugan ng mga salita ayon sa konteksto gamit ang <b>pangatnig</b>.",
            "🌱 Matutukoy ang <b>salitang-ugat</b> ng mga salitang kilos.",
            "✏️ Mababasa at maisusulat nang wasto ang mga natutuhang salita.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa sarili at bansa.",
          ].forEach((t, k) => { const li = el("li", "", t); li.style.animationDelay = `${k * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin nang malakas ang kuwentong <b>“Ang Batang May K.”</b> Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>salitang kilos</span> at ang salitang <span class='pc'>kaya</span>!");
          const holder = el("div"); b.appendChild(holder);
          let i = 0;
          const part = () => {
            holder.innerHTML = "";
            const P = STORY_PARTS[i];
            const st = el("div", "story");
            if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
            st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span><div class="story-art">${P.art}</div><p>${highlightStory(P.text)}</p>`;
            holder.appendChild(st);
            if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
            else { setDone("lecture_done"); owlSay("natatawa", "Tapos na ang kuwento! Ang galing ng inyong pagbasa! 👏"); done(); }
            setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
          };
          part();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "💬", kicker: "Talakayan", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      const Q = [
        { q: "Sino ang batang tinutukoy sa kuwento?", opts: ["Si Kristine", "Si Nena", "Si Andoy", "Si Mila"], ex: "Si <b>Kristine</b> ang bata sa kuwento." },
        { q: "Ano ang nangyari sa kaniyang mga magulang?", opts: ["Namatay sila sa isang aksidente", "Nagbakasyon sila sa ibang bansa", "Lumipat sila ng bahay", "Nagtrabaho sila sa malayo"], ex: "Maagang <b>naulila</b> si Kristine." },
        { q: "Ano ang ginawa ng DSWD?", opts: ["Kinupkop nila si Kristine", "Pinabayaan nila si Kristine", "Pinag-aral nila si Kristine sa ibang bansa", "Hinanap nila ang kaniyang lolo"], ex: "Ang <b>DSWD</b> ay tumutulong at nag-aalaga sa mga batang nangangailangan." },
        { q: "Paano inalagaan nina G. at Gng. Robles si Kristine?", opts: ["Itinuring siyang tunay na anak, pinag-aral, at binigyan ng mapagmahal na pamilya", "Pinagtrabaho siya sa bahay", "Iniwan siya sa DSWD", "Pinauwi siya sa probinsiya"], ex: "Binigyan nila si Kristine ng <b>pamilya, pangalan,</b> at <b>edukasyon</b>." },
        { q: "Ano sa tingin mo ang ibig sabihin ng <b>“K”</b> sa pamagat?", opts: ["Karapatan — may karapatan ang bawat bata na magkaroon ng pamilya, pangalan, at edukasyon", "Kalaro", "Kusina", "Kotse"], ex: "Ang <b>K</b> ay maaaring mangahulugang <b>Karapatan</b> — at nagsisimula rin sa <b>K</b> ang pangalan ni <b>Kristine</b>! 💛" },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Pag-usapan natin ang kuwento. Sagutin ang mga tanong.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const opts = shuffle(Q[i].opts);
        mcq(area, { counter: `Tanong ${i + 1} / ${Q.length}`, q: Q[i].q, oneCol: true, opts, answer: opts.indexOf(Q[i].opts[0]), explain: Q[i].ex,
          onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod na Tanong ▶", next); else complete(); } });
      };
      next();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🔗", kicker: "Aralin", title: "Ang Pangatnig",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Balikan natin ang <b>sanhi at bunga</b> sa kuwento. Hanapin ang <b>SANHI</b> at <b>BUNGA</b>!");
          diagramTask(b, { chunks: [
            { t: "Namatay sa isang aksidente ang kaniyang mga magulang", r: "S" }, { t: " kaya ", pc: true },
            { t: "siya ay kinupkop ng DSWD", r: "B" }, { t: "." },
          ] }, () => {
            owlSay("natatawa", "Tama! 🎉 Napansin mo ba ang salitang <span class='pc'>kaya</span>? Iyan ang nag-uugnay sa sanhi at bunga!");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>pangatnig</b> ay <b>bahagi ng pananalita</b> na <b>nag-uugnay</b> ng dalawang <b>salita, parirala, o pangungusap</b>.");
          b.appendChild(el("div", "def-card", "🔗 <b>PANGATNIG</b><br>nag-uugnay ng dalawang salita, parirala, o pangungusap"));
          flipCards(b, [
            { big: "❓", t: "dahil · kasi · sapagkat", back: "Ginagamit bago ang <b>SANHI</b> (dahilan).<br><br>Nagutom siya <b class='pc'>dahil</b> hindi siya kumain." },
            { big: "💥", t: "kaya · kung kaya", back: "Ginagamit bago ang <b>BUNGA</b> (kinalabasan).<br><br>Hindi siya kumain <b class='pc'>kaya</b> nagutom siya." },
            { big: "🔄", t: "Parehong kahulugan", back: "Maaaring baligtarin ang pangungusap — pareho pa rin ang ibig sabihin, basta tama ang pangatnig!" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ilagay ang bawat <b>pangatnig</b> sa tamang kahon: Ginagamit ba ito bago ang <b>sanhi</b> o bago ang <b>bunga</b>?");
          sortBins(b, [
            { t: "dahil", bin: 0 }, { t: "kasi", bin: 0 }, { t: "sapagkat", bin: 0 }, { t: "kaya", bin: 1 }, { t: "kung kaya", bin: 1 },
          ], ["❓ Bago ang SANHI", "💥 Bago ang BUNGA"], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Tingnan kung paano <b>nakatutulong</b> ang pangatnig sa pagtukoy ng sanhi at bunga!");
          diagramSeries(b, [
            { chunks: [{ t: "Masaya si Kristine", r: "B" }, { t: " sapagkat ", pc: true }, { t: "may mapagmahal siyang pamilya", r: "S" }, { t: "." }] },
            { chunks: [{ t: "Inalagaan siya nang maayos", r: "S" }, { t: " kung kaya ", pc: true }, { t: "lumaki siyang malusog", r: "B" }, { t: "." }] },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🌱", kicker: "Aralin", title: "Salitang Kilos at Salitang-Ugat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang ilang salita ay <b>nagpapahayag ng kilos o galaw</b>. Mayroon itong <b>salitang-ugat</b> na maaaring <b>dagdagan ng panlapi</b>. I-tap ang bawat ugat para makita ang mga salitang nabubuo!");
          const trees = [
            { root: "ulan", e: "🌧️", branches: ["umulan", "umuulan", "uulan"] },
            { root: "lundag", e: "🦘", branches: ["lumundag", "lumulundag", "lulundag"] },
          ];
          const wrap = el("div", "tree-row two");
          let grown = 0;
          trees.forEach(T => {
            const t = el("div", "root-tree tap", `<div class="rt-branches hidden">${T.branches.map(x => `<span>${x}</span>`).join("")}</div><div class="rt-trunk">${T.e}</div><div class="rt-root">${T.root}</div><div class="rt-hint">👆 I-tap</div>`);
            t.onclick = () => {
              if (t.dataset.g) return;
              t.dataset.g = "1"; sfx("correct");
              t.querySelector(".rt-branches").classList.remove("hidden");
              t.querySelector(".rt-hint").remove();
              grown++; if (grown === trees.length) done();
            };
            wrap.appendChild(t);
          });
          b.appendChild(wrap);
        },
        (b, done) => {
          say(b, "owl", "masaya", "Tingnan ang <b>panlapi</b> na idinagdag sa salitang-ugat:");
          const tbl = el("div", "rule-table");
          tbl.innerHTML = `
            <div class="rt-row head"><div>Salitang Kilos</div><div>Salitang-Ugat</div><div>Kailan?</div></div>
            <div class="rt-row"><div><b class="lk">um</b>ulan</div><div>ulan</div><div>nangyari na</div></div>
            <div class="rt-row"><div><b class="lk">umu</b>ulan</div><div>ulan</div><div>nangyayari</div></div>
            <div class="rt-row"><div><b class="lk">u</b>ulan</div><div>ulan</div><div>mangyayari pa</div></div>
            <div class="rt-row"><div>l<b class="lk">um</b>undag</div><div>lundag</div><div>nangyari na</div></div>`;
          b.appendChild(tbl);
          note(b, "💡 Para mahanap ang <b>salitang-ugat</b>, <b>tanggalin ang panlapi</b> (um-, mag-, nag-, -in-, -an, -in) at ang inulit na pantig.");
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✅", kicker: "Pagsasanay · Pangkatan", title: "Pangatnig at Salitang-Ugat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang pagsasanay!</b> 👥 Punan ng tamang <b>pangatnig</b> ang bawat pangungusap.");
          pangatnigSeries(b, [
            { badge: "👥 Pangkat 1 · Utos ng Magulang", pre: "Sinunod ko ang utos ni Nanay", post: "natuwa siya sa akin.", opts: ["kaya", "dahil"], ans: "kaya" },
            { badge: "👥 Pangkat 2 · Traffic Lights", pre: "Huminto ang mga sasakyan", post: "pula ang ilaw-trapiko.", opts: ["kaya", "dahil"], ans: "dahil" },
            { badge: "👥 Pangkat 3 · Paghahanda sa Bagyo", pre: "Nag-imbak kami ng pagkain at tubig", post: "may paparating na bagyo.", opts: ["sapagkat", "kaya"], ans: "sapagkat" },
            { badge: "👥 Pangkat 4 · Almusal", pre: "Kumain ako ng masustansiyang almusal", post: "malakas ako sa klase.", opts: ["kasi", "kung kaya"], ans: "kung kaya" },
            { badge: "👥 Lahat · Basang Sahig", pre: "Nadulas si Ben", post: "basa ang sahig.", opts: ["kaya", "kasi"], ans: "kasi" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, hanapin ang <b>salitang-ugat</b> ng mga salitang kilos mula sa mga kuwentong ating binasa.");
          const W = [
            { w: "naglakbay", r: "lakbay", o: ["lakbay", "nagla", "lakba", "bay"] },
            { w: "buhatin", r: "buhat", o: ["buhat", "tin", "buha", "hatin"] },
            { w: "pinasan", r: "pasan", o: ["pasan", "pina", "pinas", "san"] },
            { w: "inilulan", r: "lulan", o: ["lulan", "ilu", "inilu", "lan"] },
            { w: "bumagsak", r: "bagsak", o: ["bagsak", "buma", "sak", "bumag"] },
          ];
          const area = el("div"); b.appendChild(area);
          let i = 0;
          const next = () => {
            area.innerHTML = "";
            const it = W[i], opts = shuffle(it.o);
            area.appendChild(el("div", "counter", `Salita ${i + 1} / ${W.length}`));
            area.appendChild(el("div", "big-word", it.w));
            mcq(area, { q: `Ano ang <b>salitang-ugat</b> ng <b>${it.w}</b>?`, opts, answer: opts.indexOf(it.r),
              explain: `<b>${it.w}</b> → <b>${it.r}</b>`, hint: "Tanggalin ang panlapi at ang inulit na pantig.",
              onDone: () => { i++; if (i < W.length) continueBtn(area, "Susunod ▶", next); else done(); } });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gamitin natin ang mga salita sa <b>pangungusap</b>! Isulat ito sa <b>papel o pisara</b>.");
          panuto(b, "📋 PANUTO", [
            "Pumili ng <b>tatlong</b> salitang kilos: <b>naglakbay, buhatin, pinasan, inilulan, bumagsak</b>.",
            "Isulat ang <b>salitang-ugat</b> ng bawat isa sa inyong papel.",
            "Gamitin ang bawat salitang kilos sa isang <b>pangungusap</b>.",
          ]);
          b.appendChild(el("div", "task-help single", `<div><b>📝 Halimbawa:</b><br>“<u>Naglakbay</u> (lakbay) kami papunta sa Maynila.”</div>`));
          doneButton(b, "✅ Tapos na akong sumulat", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "👏", kicker: "Kolaboratibong Gawain", title: "Pumalakpak sa Salitang Kilos", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Pakinggan ang maikling kuwento tungkol sa <b>pagmamahal sa bayan</b>. <b>Pumalakpak</b> 👏 — i-tap ang bawat <b>salitang kilos</b> na iyong makikita!");
          const KILOS = ["gumising", "naligo", "nagbihis", "sumama", "umawit", "nagtanim"];
          const text = "Maagang gumising si Mara noong Araw ng Kalayaan. Naligo siya at nagbihis ng damit na may kulay ng watawat. Sumama siya sa parada kaya masaya siyang umawit ng Lupang Hinirang. Nagtanim din sila ng puno sa plasa dahil mahal nila ang bayan.";
          const box = el("div", "clap-story");
          let found = 0;
          const counter = el("div", "counter", `👏 Nahanap: 0 / ${KILOS.length}`);
          text.split(" ").forEach(tok => {
            const clean = tok.replace(/[.,]/g, "").toLowerCase();
            const w = el("span", "cw" + (["kaya", "dahil"].includes(clean) ? " pc" : ""), tok);
            w.onclick = () => {
              if (w.classList.contains("hit")) return;
              if (KILOS.includes(clean)) {
                sfx("correct"); w.classList.add("hit"); found++;
                counter.textContent = `👏 Nahanap: ${found} / ${KILOS.length}`;
                if (found === KILOS.length) { owlSay("natatawa", "👏👏👏 Nahanap mo lahat ng salitang kilos! Napansin mo rin ba ang mga pangatnig na <span class='pc'>kaya</span> at <span class='pc'>dahil</span>?"); done(); }
              } else { sfx("wrong"); w.style.animation = "none"; void w.offsetWidth; w.style.animation = "shake 0.4s"; }
            };
            box.appendChild(w); box.appendChild(document.createTextNode(" "));
          });
          b.appendChild(counter);
          b.appendChild(box);
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Kayo naman ng inyong <b>kapareha</b>! 👥");
          panuto(b, "📋 PANUTO", [
            "Magsalaysay ang isa ng <b>maikling kuwento</b> tungkol sa <b>pagmamahal sa bayan</b>.",
            "Ang <b>kapareha</b> ay <b>pumapalakpak</b> 👏 tuwing makaririnig ng <b>salitang kilos</b>.",
            "Magpalitan ng gawain.",
          ]);
          doneButton(b, "✅ Tapos na kami", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pares", title: "Ang Aking Karanasan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gawin ito <b>kasama ang iyong kapareha</b>. ✍️");
      panuto(body, "📋 PANUTO", [
        "<b>Isalaysay</b> sa iyong kapareha ang isang <b>maikling karanasan</b> tungkol sa <b>pagmamahal sa bayan</b>.",
        "Gumamit ng <b>pangatnig</b> tulad ng <b>dahil, kasi, sapagkat, kaya,</b> o <b>kung kaya</b>.",
        "Ang <b>kapareha</b> ay <b>pumapalakpak</b> 👏 tuwing makaririnig ng <b>salitang kilos</b>.",
        "Pagkatapos, <b>isulat sa papel</b> ang <b>salitang-ugat</b> ng <b>tatlong salitang kilos</b> na ginamit.",
      ]);
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“Mahal ko ang ating bayan <u>kaya</u> …”<br>“Naglinis kami ng plasa <u>dahil</u> …”</div>
        <div><b>📝 Halimbawa ng sagot sa papel:</b><br>naglinis → linis<br>nagtanim → tanim<br>umawit → awit</div>`));
      doneButton(body, "✅ Tapos na kami ng aking kapareha", () => {
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 8
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "Pangatnig at Salitang-Ugat",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-sapagkat, 2-kaya, 3-kasi, 4-lakbay, 5-pasan
      const PART_A = [
        { pre: "Mataas ang marka niya", post: "nag-aral siya nang mabuti.", opts: ["kaya", "sapagkat"], ans: "sapagkat" },
        { pre: "Umuulan nang malakas", post: "nagpaiwan siya sa bahay.", opts: ["kaya", "dahil"], ans: "kaya" },
        { pre: "Masarap ang adobo", post: "luto ito ni nanay.", opts: ["kasi", "kaya"], ans: "kasi" },
      ];
      const PART_B = [{ w: "naglakbay", ans: "lakbay" }, { w: "pinasan", ans: "pasan" }];
      const picksA = new Array(PART_A.length).fill(null);
      const inputs = [];
      body.innerHTML = "";
      say(body, "owl", "kalmado", "Sagutan ang <b>lahat</b> ng tanong, saka pindutin ang <b>Ipasa</b>.");
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", "Nasagutan: 0 / 5");
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const refresh = () => {
        const n = picksA.filter(p => p).length + inputs.filter(x => x.value.trim()).length;
        progress.textContent = `Nasagutan: ${n} / 5`;
        submit.disabled = n < 5;
      };
      sheet.appendChild(el("div", "quiz-sheet-head", "Panuto A<br><span>Piliin ang tamang pangatnig.</span>"));
      const itemsA = PART_A.map((Q, i) => {
        const item = el("div", "quiz-item");
        item.innerHTML = `<div class="quiz-q"><span class="qn">${i + 1}.</span> ${Q.pre} <span class="ak-blank">_____</span> ${Q.post}</div>`;
        const row = el("div", "ak-choices");
        Q.opts.forEach(v => {
          const bt = el("button", "ak-btn", v); bt.dataset.v = v;
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picksA[i] = v;
            row.querySelectorAll(".ak-btn").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered");
            item.querySelector(".ak-blank").textContent = v;
            refresh();
          };
          row.appendChild(bt);
        });
        item.appendChild(row); item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
        return item;
      });
      sheet.appendChild(el("div", "quiz-sheet-head", "Panuto B<br><span>Isulat ang salitang-ugat.</span>"));
      const itemsB = PART_B.map((Q, i) => {
        const item = el("div", "quiz-item fill");
        item.innerHTML = `<div class="quiz-q"><span class="qn">${i + 4}.</span> <b>${Q.w}</b> —</div>`;
        const inp = el("input", "fill-in"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false; inp.placeholder = "salitang-ugat";
        inp.oninput = () => { item.classList.toggle("answered", !!inp.value.trim()); refresh(); };
        item.querySelector(".quiz-q").appendChild(inp);
        item.appendChild(el("div", "feedback"));
        inputs.push(inp); sheet.appendChild(item);
        return item;
      });
      body.appendChild(sheet);
      body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        itemsA.forEach((item, i) => {
          const Q = PART_A[i], fb = item.querySelector(".feedback");
          const btns = [...item.querySelectorAll(".ak-btn")];
          btns.forEach(b => { b.disabled = true; b.classList.remove("selected"); });
          const mine = btns.find(b => b.dataset.v === picksA[i]), right = btns.find(b => b.dataset.v === Q.ans);
          item.querySelector(".quiz-q").innerHTML = `<span class="qn">${i + 1}.</span> ${Q.pre} <span class="pc">${Q.ans}</span> ${Q.post}`;
          if (picksA[i] === Q.ans) { score++; mine.classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { mine.classList.add("wrong"); right.classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${Q.ans}</b>`; }
        });
        itemsB.forEach((item, i) => {
          const Q = PART_B[i], inp = inputs[i], fb = item.querySelector(".feedback");
          const v = inp.value.trim().toLowerCase().replace(/[^a-zñ-]/g, "");
          inp.disabled = true;
          if (v === Q.ans) { score++; inp.classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { inp.classList.add("wrong"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${Q.ans}</b>`; }
        });
        let stars = 1;
        if (score === 5) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / 5 ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-sapagkat, 2-kaya, 3-kasi, 4-lakbay, 5-pasan</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>dahil/kasi/sapagkat</b> → sanhi, <b>kaya</b> → bunga. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Makinig sa Usapan sa Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa bahay at ipasa sa susunod na klase. 🏠");
      body.appendChild(el("div", "task-head", "🏠 MAKINIG SA USAPAN SA BAHAY"));
      body.appendChild(el("p", "task-lead", "<b>Makinig sa usapan sa bahay</b> at magtala ng <b>tatlong pangungusap</b> na may <b>dahil, kaya, kasi,</b> o <b>sapagkat</b>.<br>Sa iyong papel, <b>bilugan ang pangatnig</b> at <b>salungguhitan ang salitang kilos</b>."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "[]"); } catch (e) { return []; } })();
      const inputs = [];
      const list = el("div", "hw-list wide");
      for (let k = 0; k < 3; k++) {
        const row = el("div", "hw-row", `<span class="hw-num">${k + 1}.</span>`);
        const inp = el("input", "fill-in");
        inp.placeholder = ["hal. Kumain ka na kasi malamig na ang ulam.", "hal. Umuulan kaya magdala ka ng payong.", "hal. Maaga akong natulog dahil may pasok bukas."][k];
        inp.value = saved[k] || "";
        const prev = el("div", "hw-preview");
        const upd = () => { prev.innerHTML = inp.value.replace(/</g, "&lt;").replace(/\b(dahil|kaya|kasi|sapagkat)\b/gi, '<span class="circle">$1</span>'); };
        inp.oninput = upd; upd();
        const col = el("div", "hw-col"); col.appendChild(inp); col.appendChild(prev);
        row.appendChild(col); list.appendChild(row); inputs.push(inp);
      }
      body.appendChild(list);
      note(body, "💡 Makikita mong <b>mabibilugan</b> nang kusa ang pangatnig habang nagsusulat ka. Sa papel, huwag kalimutang <b>salungguhitan</b> ang salitang kilos!");
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const vals = inputs.map(x => x.value.trim());
        const short = vals.findIndex(v => v.split(/\s+/).filter(Boolean).length < 4);
        if (short !== -1) { showToast("Isulat ang tatlong buong pangungusap."); inputs[short].focus(); return; }
        const noPc = vals.findIndex(v => !/\b(dahil|kaya|kasi|sapagkat)\b/i.test(v));
        if (noPc !== -1) { showToast(`Ang bilang ${noPc + 1} ay wala pang pangatnig (dahil, kaya, kasi, sapagkat).`); inputs[noPc].focus(); return; }
        localStorage.setItem(K("hw"), JSON.stringify(vals));
        setDone("assignment_done");
        sfx("correct");
        inputs.forEach(x => x.disabled = true); btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Pindutin ang <b>Tapusin</b> para bumalik sa Linggo 4.");
        launchConfetti();
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },
];

// Flip cards — kailangang mabuksan lahat bago magpatuloy.
function flipCards(parent, cards, onDone) {
  const row = el("div", "flip-row");
  let opened = 0;
  cards.forEach(c => {
    const f = el("div", "flip", `<div class="flip-in">
      <div class="flip-face flip-front"><span class="big">${c.big}</span>${c.t}</div>
      <div class="flip-face flip-back">${c.back}</div></div>`);
    f.onclick = () => {
      if (f.classList.contains("flipped")) return;
      f.classList.add("flipped");
      opened++;
      if (opened === cards.length) onDone();
    };
    row.appendChild(f);
  });
  parent.appendChild(row);
}

// =====================================================================
// DAAN (trail) + NABIGASYON
// =====================================================================
function renderTrail() {
  const tr = $("#trail");
  tr.innerHTML = "";
  STATIONS.forEach((s, i) => {
    if (i > 0) tr.appendChild(el("div", "trail-link" + (doneSet.has(i - 1) ? " done" : "")));
    const p = el("div", "trail-pip", s.icon);
    p.title = s.kicker;
    if (doneSet.has(i)) p.classList.add("done");
    if (i <= furthest) p.classList.add("visited");
    if (i === current) p.classList.add("active");
    
    p.onclick = () => {
      if (i === current) return;
      // Maaaring lumipat sa kahit anong himpilan sa pamamagitan ng icon sa itaas
      sfx("tap");
      go(i);
    };
    tr.appendChild(p);
  });
  const act = tr.querySelector(".active");
  if (act) act.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
}

// =====================================================================
// 5 HIMPILAN — pinagsama-sama ang mga dating himpilan para sa flowchart:
//   1 Panimula → 2 Pagbasa/Aralin → 3 Aralin/Pagsasanay → 4 Gawain → 5 Pagtataya
// Bawat himpilan ay may "bahagi" na sunod-sunod na lumalabas (Ituloy ▶).
// =====================================================================
const STATION_GROUPS = [
  {
    "icon": "🌅",
    "kicker": "Himpilan 1 · Panimula",
    "title": "Kung Ikaw ay Masaya",
    "parts": [
      0
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Ang Batang May K",
    "parts": [
      1,
      2
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Pangatnig at Salitang-Ugat",
    "parts": [
      3,
      4
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Pagsasanay at Karanasan",
    "parts": [
      5,
      6,
      7
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      8,
      9
    ]
  }
];
const SUB_STATIONS = STATIONS.splice(0, STATIONS.length);
STATION_GROUPS.forEach(G => STATIONS.push({
  icon: G.icon, kicker: G.kicker, title: G.title,
  render(body, complete) { runGroup(body, G, complete); },
}));
function runGroup(body, G, complete) {
  let k = 0;
  const run = () => {
    if (body._cleanup) { body._cleanup(); body._cleanup = null; }
    const S = SUB_STATIONS[G.parts[k]];
    body.innerHTML = "";
    body.scrollTop = 0;
    $("#stageKicker").textContent = G.parts.length > 1
      ? `${G.kicker} · Bahagi ${k + 1} / ${G.parts.length}` : G.kicker;
    $("#stageTitle").textContent = `${S.icon} ${S.title}`;
    let fired = false;
    S.render(body, () => {
      if (fired) return;
      fired = true;
      if (k === G.parts.length - 1) { complete(); return; }
      const N = SUB_STATIONS[G.parts[k + 1]];
      continueBtn(body, `Ituloy: ${N.icon} ${N.title} ▶`, () => { k++; run(); });
      scrollDown(body);
    });
  };
  run();
}

function go(i) {
  const body = $("#stageBody");
  if (body._cleanup) { body._cleanup(); body._cleanup = null; }
  current = i;
  furthest = Math.max(furthest, i);
  localStorage.setItem(K("step5"), String(furthest));
  const S = STATIONS[i];
  $("#stageKicker").textContent = S.kicker;
  $("#stageTitle").textContent = S.title;
  const card = $("#stageCard");
  card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter");
  setNext(doneSet.has(i));
  renderTrail();
  body.innerHTML = "";
  body.scrollTop = 0;
  S.render(body, () => completeStation(i));
}

function completeStation(i) {
  if (!doneSet.has(i)) {
    doneSet.add(i);
    localStorage.setItem(K("stations5"), JSON.stringify([...doneSet]));
  }
  if (i === current) setNext(true);
  renderTrail();
}

function setNext(on) {
  const b = $("#nextBtn");
  const last = current === STATIONS.length - 1;
  b.textContent = last ? "Tapusin 🏠" : "Susunod ▶";
  b.disabled = !on;
  b.classList.toggle("pulse", on);
}

$("#nextBtn").onclick = () => {
  sfx("tap");
  if (current === STATIONS.length - 1) {
    showPopup("🎉 Tapos na ang Araw 4!\nNatutuhan mo ang pangatnig at salitang-ugat. Tapos na ang Linggo 4! Huwag kalimutang gawin ang iyong takdang-aralin!", "Bumalik sa Linggo 4 🏠", goBack);
    return;
  }
  go(current + 1);
};

// DEV: laktawan ang kasalukuyang himpilan.
function skipStation() {
  completeStation(current);
  if (current < STATIONS.length - 1) go(current + 1);
  else showToast("Ito na ang huling himpilan.");
}

// =====================================================================
// SIMULA
// =====================================================================
window.addEventListener("load", () => {
  try { JSON.parse(localStorage.getItem(K("stations5")) || "[]").forEach(n => doneSet.add(n)); } catch (e) { /* bago */ }
  const savedStep = parseInt(localStorage.getItem(K("step5")) || "0", 10);
  furthest = Math.min(isNaN(savedStep) ? 0 : savedStep, STATIONS.length - 1);
  const testDone = localStorage.getItem(K("test_done")) === "1";
  // Ituloy kung saan huminto (kung hindi pa tapos ang buong aralin).
  const startAt = (!testDone && furthest > 0) ? furthest : 0;
  if (startAt > 0 && window.WG && WG.confirm) {
    // Tanungin kung itutuloy o magsisimula muli
    $("#stageKicker").textContent = "Maligayang pagbabalik!";
    $("#stageTitle").textContent = "▶ Ituloy ang Aralin?";
    WG.confirm({
      title: "▶ Ituloy ang Aralin?",
      message: `Huminto ka sa <b>${STATIONS[startAt].icon} ${STATIONS[startAt].title}</b>.<span class='wg-sub'>Ituloy mula roon, o magsimula muli sa umpisa?</span>`,
      yes: "▶ Ituloy", no: "🔄 Magsimula Muli", lock: true,
      onYes: () => { go(startAt); showToast(`▶ Itinuloy mula sa "${STATIONS[startAt].title}"`); },
      onNo: () => { go(0); showToast("🔄 Nagsimula muli sa umpisa"); },
    });
  } else {
    go(startAt);
  }
  spawnAmbientSparkles();
  document.body.classList.add("ready");
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w4_d4" });
});
