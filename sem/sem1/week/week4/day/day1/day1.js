// =====================================================================
// LINGGO 4 · ARAW 1 — "Si Langgam at si Tipaklong" (Sanhi at Bunga)
// DLL MATATAG Filipino 3, Q1 — Unang Sesyon
// Disenyo mula sa Linggo 3 Araw 3 (Daan ng mga Himpilan + Guro Kuneho sa
// labas ng card). Mas nakatuon sa ARALIN; tap lamang ang mga laro. Ang mga
// gawaing pagsulat/pagguhit ay PANUTO lamang — gagawin sa papel o pisara.
//   0  Isagawa: hulaan ang mangyayari mula sa larawan + "Paano mo nahulaan?"
//   1  Ilahad ang layunin: karanasan (kabutihan/pagkakamali), sanhi at bunga
//   2  Paghawan ng balakid: ginaw, impok, pagbuhos, magkasalo, butil
//   3  Pagbasa: pamantayan sa pagbasa + kuwento
//   4  Talakayan (pamprosesong tanong)
//   5  Pagsusuri ng dayagram: "Nagutom si Tipaklong dahil…" + halimbawa
//   6  Pangkatang gawain: dayagram (pag-aaral, gulay/prutas, ehersisyo, pamilya)
//   7  Paglalapat: maikling talata — sa papel (panuto lamang)
//   8  Gawain (pangkatan): dayagram + 2–3 pangungusap na reaksiyon — sa papel
//   9  Maikling Pagsusulit: S o B (lahat sabay-sabay) — Susi: S, B, S, B, B
//  10  Takdang-Aralin: 2 halimbawa ng sanhi at bunga sa tahanan
// =====================================================================

const WEEK_NUM = 4;
const DAY_NUM  = 1;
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

// "Si Langgam at si Tipaklong" — tunay na teksto (mula sa guro) + video
const STORY_TITLE = "Si Langgam at si Tipaklong";
const STORY_AUTHOR = "Pabula";
const STORY_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1789777605/langgam_at_tipaklong.mp4";
const STORY_PARTS = [
  { art: "☀️🐜🌾",
    text: "Maganda ang panahon. Mainit ang sikat ng araw. Maaga pa lamang ay gising na gising na si Langgam. Nagluto siya at kumain. Ilang sandali pa, lumakad na siya. Gaya ng dati, naghanap siya ng pagkain. Isang butil ng bigas ang nakita niya. Pinasan niya ito at dinala sa kaniyang bahay." },
  { art: "🦗💬🐜",
    text: "Nakita siya ni Tipaklong. “Magandang umaga kaibigang Langgam,” bati ni Tipaklong. “Kay bigat ng iyong dala. Bakit ba wala ka nang ginawa kundi maghanap at mag-ipon ng pagkain?” “Oo nga, nag-iipon ako ng pagkain habang maganda ang panahon,” sagot ni Langgam." },
  { art: "🦗🎶🐜",
    text: "“Tumulad ka sa akin, kaibigang Langgam,” wika ni Tipaklong. “Habang maganda ang panahon, tayo ay magsaya. Halika, tayo ay lumukso. Tayo ay kumanta.” “Ikaw na lang kaibigang Tipaklong,” sagot ni Langgam. “Gaya ng sinabi ko sa iyo, habang maganda ang panahon ako ay naghahanap ng pagkain. Ito'y aking iipunin para ako ay may makain pag sumama ang panahon.”" },
  { art: "🌧️⛈️🦗",
    text: "Lumipas pa ang maraming araw, dumating na ang tag-ulan. Ulan sa umaga, ulan sa hapon at sa gabi umuulan pa rin. At dumating ang panahong kumidlat, kumulog at lumakas ang hangin kasabay ang pagbuhos ng malakas na ulan. Ginaw na ginaw at gutom na gutom ang kaawa-awang Tipaklong. Naalala niyang puntahan ang kaibigang si Langgam." },
  { art: "🚪🐜🦗",
    text: "Paglipas ng bagyo, pinilit ni Tipaklong na marating ang bahay ni Langgam. Bahagya na siyang makalukso. Wala na ang dating sigla ng masayahing si Tipaklong. “Tok! Tok! Tok!” Nang buksan ni Langgam ang pinto nagulat siya. “Aba! Ang aking kaibigan,” wika ni Langgam. “Tuloy ka Tipaklong.”" },
  { art: "👕🍲🐜🦗",
    text: "Binigyan ni Langgam ng tuyong damit si Tipaklong. Mabilis na naghanda siya ng pagkain. Ilan pang sandali at magkasalong kumain ng mainit na pagkain ang magkaibigan. “Salamat, kaibigang Langgam,” wika ni Tipaklong. “Ngayon ako naniniwala sa iyo. Kailangan nga palang mag-ipon habang maganda ang panahon at nang may makain pagdating ng tag-gutom.”" },
  { art: "☀️🐜🤝🦗",
    text: "Mula noon, nagbago si Tipaklong. Pagdating ng tag-init at habang maganda ang panahon ay kasama na siya ng kaniyang kaibigang si Langgam. Natuto siyang gumawa at higit sa lahat natuto siyang mag-impok." },
];
function highlightVocab(text) {
  return text.replace(/\b(ginaw|mag-impok|pagbuhos|magkasalong|butil)\b/gi, '<span class="hfw">$1</span>');
}

// =====================================================================
// DAYAGRAM NG SANHI AT BUNGA (tap lamang)
// chunks: [{ t, r: "S" | "B" | null }] — i-tap muna ang SANHI, saka ang BUNGA.
// =====================================================================
function diagramTask(parent, cfg, onDone) {
  const box = el("div", "dg-task");
  parent.appendChild(box);
  if (cfg.badge) box.appendChild(el("span", "group-badge", cfg.badge));
  const sent = el("div", "dg-sentence");
  const chunkEls = [];
  cfg.chunks.forEach(c => {
    if (!c.r) { sent.appendChild(document.createTextNode(c.t)); return; }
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
        if (step === "S") {
          step = "B";
          prompt.innerHTML = "👆 Ngayon, i-tap ang <b class='b'>BUNGA</b> — ang <b>kinalabasan</b> (ano ang nangyari?)";
        } else {
          step = "done";
          prompt.remove();
          const s = cfg.chunks.find(c => c.r === "S").t, bg = cfg.chunks.find(c => c.r === "B").t;
          box.appendChild(el("div", "dg-diagram", `
            <div class="dg-box s"><span>SANHI</span>${s}</div>
            <div class="dg-arrow">➜</div>
            <div class="dg-box b"><span>BUNGA</span>${bg}</div>`));
          onDone && onDone();
        }
      } else {
        sfx("wrong");
        b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        owlSay("nag-iisip", step === "S"
          ? "Hmm, hindi iyan. 💡 Ang <b>SANHI</b> ang <b>dahilan</b> — sinasagot nito ang tanong na <b>“Bakit?”</b>"
          : "Hmm, hindi iyan. 💡 Ang <b>BUNGA</b> ang <b>kinalabasan</b> — sinasagot nito ang tanong na <b>“Ano ang nangyari?”</b>");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
  });
}

// Sunod-sunod na dayagram
function diagramSeries(parent, list, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    area.appendChild(el("div", "counter", `Pangungusap ${i + 1} / ${list.length}`));
    diagramTask(area, list[i], () => {
      i++;
      if (i < list.length) continueBtn(area, "Susunod na Pangungusap ▶", next);
      else onDone();
    });
  };
  next();
}

// Panuto (instruction-only) na bloke — para sa mga gawaing sa papel/pisara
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
// MGA HIMPILAN — "Ang Daan ni Langgam"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Paano Hanapin ang Sanhi at Bunga?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano hanapin ang <b>sanhi</b> at <b>bunga</b> — hakbang-hakbang! 🔗",
  steps: [
    { h: "Ano ang Sanhi? Ano ang Bunga?",
      cols: [
        { t: "❓ SANHI", items: ["ang <b>dahilan</b>", "Sumasagot sa <b>“Bakit?”</b>", "Ito ang <b>unang nangyari</b>"] },
        { t: "💥 BUNGA", items: ["ang <b>kinalabasan</b> o resulta", "Sumasagot sa <b>“Ano ang nangyari?”</b>", "Ito ang <b>sumunod na nangyari</b>"] },
      ] },
    { h: "Mga Salitang Hudyat",
      list: [
        "Pagkatapos ng <b>dahil</b>, <b>sapagkat</b>, <b>kasi</b> → <b>SANHI</b> ang kasunod.",
        "Pagkatapos ng <b>kaya</b>, <b>kaya naman</b>, <b>tuloy</b> → <b>BUNGA</b> ang kasunod.",
      ] },
    { h: "Paano Hanapin?",
      list: [
        "Basahin ang buong pangungusap.",
        "Hanapin ang <b>salitang hudyat</b> (dahil, kaya).",
        "Itanong: <b>Bakit ito nangyari?</b> → iyan ang <b>sanhi</b>.",
        "Itanong: <b>Ano ang nangyari dahil dito?</b> → iyan ang <b>bunga</b>.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>Umulan nang malakas</mark> <b>kaya</b> <mark>bumaha sa kalsada</mark>.", n: "Sanhi: umulan nang malakas ➜ Bunga: bumaha sa kalsada" },
        { s: "<mark>Nagutom si Tipaklong</mark> <b>dahil</b> <mark>hindi siya nag-ipon ng pagkain</mark>.", n: "Nauna ang bunga sa pangungusap, pero ang <b>sanhi</b> (hindi nag-ipon) ang unang nangyari!" },
      ] },
    { h: "Subukan Natin", q: "“Nag-aral nang mabuti si Ana <b>kaya</b> mataas ang kaniyang marka.” Ano ang <b>bunga</b>?",
      opts: ["mataas ang kaniyang marka", "nag-aral nang mabuti si Ana", "si Ana"], a: 0, oneCol: true,
      ex: "Kasunod ng <b>kaya</b> ang <b>bunga</b>: mataas ang marka.", hint: "Ano ang kasunod ng salitang “kaya”?" },
    { h: "Isa Pa!", q: "“Nabasa si Leo <b>dahil</b> wala siyang dalang payong.” Ano ang <b>sanhi</b>?",
      opts: ["wala siyang dalang payong", "nabasa si Leo", "payong"], a: 0, oneCol: true,
      ex: "Kasunod ng <b>dahil</b> ang <b>sanhi</b>.", hint: "Ano ang kasunod ng salitang “dahil”?" },
  ],
  tandaan: "<b>Sanhi</b> = dahilan (<i>Bakit?</i>) · <b>Bunga</b> = kinalabasan (<i>Ano ang nangyari?</i>). Pagkatapos ng <b>dahil</b> → sanhi; pagkatapos ng <b>kaya</b> → bunga.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🐜", t: "Si Langgam at si Tipaklong", d: "<b>Nag-ipon</b> si Langgam habang maganda ang panahon; <b>nagsaya</b> lamang si Tipaklong. Pagdating ng tag-ulan, tinulungan ni Langgam ang gutom na si Tipaklong." },
    { icon: "❓", t: "Sanhi", d: "Ang <b>dahilan</b> — sumasagot sa <b>Bakit?</b>", ex: "hindi nag-impok si Tipaklong" },
    { icon: "💥", t: "Bunga", d: "Ang <b>kinalabasan</b> — sumasagot sa <b>Ano ang nangyari?</b>", ex: "nagutom si Tipaklong" },
    { icon: "🔑", t: "Salitang Hudyat", d: "<b>dahil, sapagkat, kasi</b> → sanhi · <b>kaya, kaya naman</b> → bunga" },
    { icon: "🔤", t: "Magkasingkahulugan", d: "Magkaiba ang baybay pero <b>pareho ang kahulugan</b>.", ex: "ginaw = lamig, impok = ipon" },
  ],
  qs: [
    { q: "“Kumain si Ben ng gulay araw-araw kaya siya malakas.” Ano ang sanhi?", oneCol: true,
      opts: ["Kumain si Ben ng gulay araw-araw", "siya malakas", "gulay"], a: 0, ex: "Ang <b>sanhi</b> ay ang dahilan: kumain ng gulay araw-araw." },
    { q: "Ano ang kasingkahulugan ng <b>impok</b>?", opts: ["ipon", "tapon", "luto"], a: 0, ex: "<b>Impok</b> = <b>ipon</b>." },
    { q: "Bakit nagutom at nilamig si Tipaklong?", oneCol: true,
      opts: ["Hindi siya nag-ipon ng pagkain at dumating ang tag-ulan", "Napakarami niyang pagkain sa bahay", "Nag-away sila ni Langgam"], a: 0,
      ex: "Hindi siya <b>nag-impok</b> habang maganda ang panahon." },
    { q: "Anong salitang hudyat ang nagsasabing <b>bunga</b> ang kasunod?", opts: ["kaya", "dahil", "sapagkat"], a: 0, ex: "Pagkatapos ng <b>kaya</b> → <b>bunga</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🔮", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Ano ang Maaaring Mangyari?", game: true,
    render(body, complete) {
      const PICS = [
        { scene: "☁️🌧️ 🧒", clue: "Makulimlim at umuulan. Naglalakad ang bata nang walang payong.",
          ans: "Mababasa siya ng ulan.", wrong: ["Iinit ang panahon.", "Matutulog siya.", "Kakain siya ng sorbetes."],
          how: "Dahil umuulan at wala siyang payong.", howWrong: ["Dahil maaraw.", "Dahil may hawak siyang aklat.", "Dahil gabi na."] },
        { scene: "🧒🍬🍬🍭", clue: "Maraming kendi ang kinakain ng bata at hindi siya nagsisipilyo.",
          ans: "Sasakit ang kaniyang ngipin.", wrong: ["Tataas siya agad.", "Gagaling siya sa pagbasa.", "Lalakas ang kaniyang boses."],
          how: "Dahil maraming matamis ang kinakain niya at hindi siya nagsisipilyo.", howWrong: ["Dahil masaya siya.", "Dahil may kaibigan siya.", "Dahil umaga na."] },
        { scene: "👧💧🌱☀️", clue: "Araw-araw na dinidilig ng bata ang maliit na halaman.",
          ans: "Lalaki at mamumulaklak ang halaman.", wrong: ["Malalanta ang halaman.", "Mawawala ang halaman.", "Magiging bato ang halaman."],
          how: "Dahil inaalagaan at dinidiligan ito araw-araw.", howWrong: ["Dahil maliit ang paso.", "Dahil may araw lamang.", "Dahil bata ang nagdidilig."] },
        { scene: "🧒📚✏️", clue: "Nag-aaral nang mabuti ang bata bago ang pagsusulit.",
          ans: "Makakakuha siya ng mataas na marka.", wrong: ["Makakalimutan niya ang aralin.", "Hindi siya makakapasok.", "Mawawala ang kaniyang lapis."],
          how: "Dahil naghanda at nag-aral siya nang mabuti.", howWrong: ["Dahil marami siyang lapis.", "Dahil malaki ang kaniyang bag.", "Dahil umuulan."] },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Magandang araw! 🌞 Titingnan natin ang ilang <b>larawan</b>. Hulaan mo kung <b>ano ang maaaring mangyari</b>!");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const P = PICS[i];
        area.appendChild(el("div", "counter", `Larawan ${i + 1} / ${PICS.length}`));
        area.appendChild(el("div", "frame", `<div class="scene">${P.scene}</div><div class="clue">${P.clue}</div>`));
        const o1 = shuffle([P.ans, ...P.wrong]);
        mcq(area, { q: "🔮 Ano ang maaaring mangyari?", oneCol: true, opts: o1, answer: o1.indexOf(P.ans),
          onDone: () => {
            const o2 = shuffle([P.how, ...P.howWrong]);
            mcq(area, { q: "🤔 <b>Paano mo nahulaan</b> ang bunga ng pangyayari?", oneCol: true, opts: o2, answer: o2.indexOf(P.how),
              explain: "Tiningnan mo ang <b>dahilan</b> kaya nahulaan mo ang <b>kinalabasan</b>!",
              onDone: () => { i++; if (i < PICS.length) continueBtn(area, "Susunod na Larawan ▶", next); else lesson(); } });
          } });
      };
      const lesson = () => {
        continueBtn(area, "Ano ang natutuhan natin? ▶", () => {
          area.innerHTML = "";
          say(area, "owl", "kalmado", "Napansin mo ba? Nahulaan mo ang mangyayari dahil nakita mo ang <b>dahilan</b>. Tandaan: <b>ang bawat kilos o pangyayari ay may dahilan at kinalabasan!</b> 🔗");
          area.appendChild(el("div", "def-card", `🔗 <b>Bawat kilos o pangyayari</b><br>ay may <b>DAHILAN</b> at may <b>KINALABASAN</b>.`));
          area.appendChild(el("div", "dg-diagram static", `
            <div class="dg-box s"><span>DAHILAN</span>Umuulan at walang payong</div>
            <div class="dg-arrow">➜</div>
            <div class="dg-box b"><span>KINALABASAN</span>Nabasa ang bata</div>`));
          complete();
        });
      };
      next();
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Sanhi at Bunga",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "May naranasan ka na bang <b>kabutihan</b> o <b>pagkakamali</b> na nakaapekto sa iba? Pumili ng isang karanasan na katulad ng sa iyo.");
          const EXP = [
            { e: "🤝", kind: "Kabutihan", s: "Tinulungan ko ang kaklase kong nahulog ang mga gamit.", b: "Natuwa siya at nagpasalamat sa akin." },
            { e: "🍞", kind: "Kabutihan", s: "Binahagian ko ng baon ang kaibigan kong walang pagkain.", b: "Hindi na siya nagutom." },
            { e: "🧃", kind: "Pagkakamali", s: "Hindi ko inayos ang aking lalagyan ng inumin.", b: "Natapon ito at nabasa ang kuwaderno ng katabi ko." },
            { e: "⏰", kind: "Pagkakamali", s: "Tinanghali ako ng gising.", b: "Naiwan ako ng aming sasakyan at nahuli sa klase." },
          ];
          const grid = el("div", "exp-grid");
          EXP.forEach(x => {
            const c = el("div", "exp-card " + (x.kind === "Kabutihan" ? "good" : "oops"), `<span class="ico">${x.e}</span><span class="tag">${x.kind}</span>${x.s}`);
            c.onclick = () => {
              if (grid.dataset.l) return;
              grid.dataset.l = "1"; sfx("tap"); c.classList.add("on");
              grid.querySelectorAll(".exp-card").forEach(o => { if (o !== c) o.style.opacity = "0.4"; });
              b.appendChild(el("div", "dg-diagram", `
                <div class="dg-box s"><span>ANG GINAWA</span>${x.s}</div>
                <div class="dg-arrow">➜</div>
                <div class="dg-box b"><span>ANG NANGYARI</span>${x.b}</div>`));
              owlSay("kalmado", `Nakita mo? Ang ating ginawa ay may <b>naging epekto</b> sa iba. ${x.kind === "Kabutihan" ? "Nakabuti ito! 😊" : "Kaya mag-ingat tayo sa ating kilos. 🙂"}`);
              done();
              scrollDown(body);
            };
            grid.appendChild(c);
          });
          b.appendChild(grid);
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Ang bawat gawain ay may SANHI at BUNGA.</b> I-tap ang bawat kard para malaman ang kahulugan.");
          flipCards(b, [
            { big: "❓", t: "SANHI", back: "Ang <b>dahilan</b> kung bakit nangyari ang isang bagay. Sinasagot nito ang tanong na <b>“Bakit?”</b>" },
            { big: "💥", t: "BUNGA", back: "Ang <b>kinalabasan</b> o <b>resulta</b> ng pangyayari. Sinasagot nito ang tanong na <b>“Ano ang nangyari?”</b>" },
            { big: "🔑", t: "Salitang Hudyat", back: "<b>Sanhi:</b> dahil, sapagkat, kasi<br><b>Bunga:</b> kaya, kaya naman, tuloy" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "📖 Makikilala ang kahulugan ng mga <b>salitang magkasingkahulugan</b>.",
            "🔗 Maibibigay ang <b>sanhi at bunga</b> mula sa kuwentong-bayan.",
            "✏️ Makabubuo ng <b>maikling talata</b> gamit ang payak na pangungusap sa pagpapahayag ng reaksiyon.",
            "🗣️ Mababasa nang may <b>tatas, damdamin, at tamang bilis</b> ang mga pangungusap.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Paghawan ng Balakid", title: "Mga Salitang Magkasingkahulugan",
    render(body, complete) {
      const Q = [
        { s: "<u>Ginaw</u> na ginaw at gutom na gutom ang kaawa-awang Tipaklong.", ans: "lamig", opts: ["lamig", "init", "saya", "pagod"] },
        { s: "Natuto si Tipaklong na mag-<u>impok</u>.", ans: "ipon", opts: ["ipon", "tapon", "luto", "benta"] },
        { s: "Lumakas ang hangin kasabay ang <u>pagbuhos</u> ng malakas na ulan.", ans: "pagbagsak", opts: ["pagbagsak", "pagtigil", "pag-init", "pagkawala"] },
        { s: "<u>Magkasalong</u> kumain ng mainit na pagkain ang magkaibigan.", ans: "magkasamang kumakain at naghahati", opts: ["magkasamang kumakain at naghahati", "nag-aagawan", "magkalayo", "magkaaway"] },
        { s: "Isang <u>butil</u> ng bigas ang nakita ni Langgam.", ans: "maliit na buto o piraso", opts: ["maliit na buto o piraso", "malaking sako", "tuyong dahon", "mabigat na bato"] },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Bago tayo magbasa, alamin muna natin ang mga <b>bagong salita</b>. Basahin ang pangungusap at piliin ang <b>kasingkahulugan</b> ng salitang may <u>salungguhit</u>.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const q = Q[i], opts = shuffle(q.opts);
        area.appendChild(el("div", "counter", `Salita ${i + 1} / ${Q.length}`));
        area.appendChild(el("div", "vocab-sentence", q.s));
        mcq(area, { q: "Ano ang <b>kasingkahulugan</b> ng salitang may salungguhit?", opts, answer: opts.indexOf(q.ans),
          explain: `Ang kasingkahulugan ay <b>${q.ans}</b>.`,
          onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod na Salita ▶", next); else wrap(); } });
      };
      const wrap = () => {
        area.appendChild(el("div", "vocab-summary", ["ginaw", "impok", "pagbuhos", "magkasalo", "butil"].map((w, k) => `<span><b>${w}</b> = ${Q[k].ans}</span>`).join("")));
        say(area, "owl", "natatawa", "Mahusay! 🎉 Ang mga salitang <b>magkasingkahulugan</b> ay magkaiba ang baybay pero <b>pareho ang kahulugan</b>.");
        complete();
      };
      next();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa", title: "Si Langgam at si Tipaklong",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Babasahin natin nang <b>malakas</b> ang kuwento. Tandaan ang ating <b>pamantayan sa pagbasa</b>! I-tap ang bawat kard.");
          flipCards(b, [
            { big: "🗣️", t: "Malinaw na Bigkas", back: "Bigkasin nang malinaw at buo ang bawat salita." },
            { big: "⏱️", t: "Tamang Bilis", back: "Hindi masyadong mabilis, hindi rin masyadong mabagal." },
            { big: "💛", t: "Damdamin", back: "Basahin nang may damdamin — masaya, malungkot, o nag-aalala." },
          ], () => {
            b.appendChild(el("div", "def-card small", "👂 <b>Pakikinig sa kapwa</b> — makinig nang tahimik habang nagbabasa ang iba."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Panoorin muna natin ang kuwentong <b>“Si Langgam at si Tipaklong.”</b> 🎬 Pagkatapos, babasahin natin ito nang <b>malakas</b>.");
          const vwrap = el("div", "story-video");
          const v = el("video");
          v.src = STORY_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          v.setAttribute("controlsList", "nodownload");
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          const holder = el("div");
          continueBtn(b, "📖 Simulan ang Pagbasa nang Malakas", () => {
            v.pause(); vwrap.remove();
            owlSay("masaya", "Basahin natin nang malakas ang kuwento. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>bagong salita</span>!");
            b.appendChild(holder);
            part();
          });
          let i = 0;
          const part = () => {
            holder.innerHTML = "";
            const P = STORY_PARTS[i];
            const st = el("div", "story");
            if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
            st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span><div class="story-art">${P.art}</div><p>${highlightVocab(P.text)}</p>`;
            holder.appendChild(st);
            if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
            else { setDone("lecture_done"); owlSay("natatawa", "Tapos na ang kuwento! 🎉 Ang galing ng inyong pagbasa!"); done(); }
            setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
          };
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "💬", kicker: "Talakayan", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      const Q = [
        { q: "Sino ang magkaibigan sa kuwento?", opts: ["Si Langgam at si Tipaklong", "Si Langgam at si Paru-paro", "Si Tipaklong at si Kuneho", "Si Kalabaw at si Kabayo"], a: 0,
          ex: "Magkaibigan sina <b>Langgam</b> at <b>Tipaklong</b>." },
        { q: "Ano ang ginagawa nina Langgam at Tipaklong habang maganda ang panahon?", opts: ["Naghahanap at nag-iipon ng pagkain si Langgam; nagsasaya, lumulukso, at kumakanta si Tipaklong", "Pareho silang natutulog", "Pareho silang nag-iipon ng pagkain", "Kumakanta si Langgam; nag-iipon si Tipaklong"], a: 0,
          ex: "Masipag na nag-iipon si Langgam habang nagsasaya lamang si Tipaklong." },
        { q: "Bakit nag-iimbak ng pagkain si Langgam?", opts: ["Upang may makain siya pag sumama ang panahon", "Upang ipagbili ito", "Dahil wala siyang magawa", "Dahil inutusan siya ni Tipaklong"], a: 0,
          ex: "Nag-ipon si Langgam habang maganda ang panahon para <b>may makain pag sumama ang panahon</b> — siya ay <b>maagap</b>!" },
        { q: "Paano niya tinulungan si Tipaklong?", opts: ["Binigyan niya ito ng tuyong damit at magkasalo silang kumain ng mainit na pagkain", "Pinagsarhan niya ito ng pinto", "Pinagalitan niya ito", "Iniwan niya ito sa ulan"], a: 0,
          ex: "Binigyan ni Langgam ng <b>tuyong damit</b> si Tipaklong at <b>magkasalo</b> silang kumain." },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Pag-usapan natin ang kuwento. Sagutin ang mga tanong.");
      const area = el("div"); body.appendChild(area);
      const next = () => {
        area.innerHTML = "";
        const q = Q[i];
        const opts = shuffle(q.opts);
        mcq(area, { counter: `Tanong ${i + 1} / ${Q.length}`, q: q.q, oneCol: true, opts, answer: opts.indexOf(q.opts[q.a]), explain: q.ex,
          onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod na Tanong ▶", next); else complete(); } });
      };
      next();
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🔗", kicker: "Pagsusuri ng Dayagram", title: "Dayagram ng Sanhi at Bunga",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Suriin natin ang pangungusap na ito tungkol sa kuwento. Hanapin ang <b>SANHI</b> at ang <b>BUNGA</b>!");
          diagramTask(b, { chunks: [
            { t: "Nagutom si Tipaklong", r: "B" }, { t: " dahil " }, { t: "hindi siya nag-impok ng pagkain", r: "S" }, { t: "." },
          ] }, () => {
            b.appendChild(el("div", "note", `💡 <b>Pansinin:</b> Nauna sa pangungusap ang <b>bunga</b>, pero ang <b>sanhi</b> ang talagang unang nangyari. Hanapin ang salitang hudyat na <b>“dahil”</b> — kasunod nito ang <b>sanhi</b>!`));
            owlSay("natatawa", "Tama! 🎉 <b>Hindi nag-impok ng pagkain</b> (sanhi) ➜ <b>nagutom si Tipaklong</b> (bunga).");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Magbigay pa tayo ng mga <b>halimbawa</b> mula sa kuwento!");
          diagramSeries(b, [
            { chunks: [{ t: "Nag-ipon si Langgam ng pagkain habang maganda ang panahon", r: "S" }, { t: " kaya " }, { t: "may makain siya pagdating ng tag-ulan", r: "B" }, { t: "." }] },
            { chunks: [{ t: "Ginaw na ginaw si Tipaklong", r: "B" }, { t: " dahil sa " }, { t: "pagbuhos ng malakas na ulan", r: "S" }, { t: "." }] },
            { chunks: [{ t: "Dahil " }, { t: "mabait at matulungin si Langgam", r: "S" }, { t: ", " }, { t: "nakakain ng mainit na pagkain si Tipaklong", r: "B" }, { t: "." }] },
            { chunks: [{ t: "Natuto si Tipaklong na mag-impok", r: "S" }, { t: " kaya " }, { t: "nagbago siya", r: "B" }, { t: "." }] },
          ], () => {
            b.appendChild(el("div", "def-card small", "🔑 Pagkatapos ng <b>kaya</b> → <b>BUNGA</b> &nbsp;·&nbsp; Pagkatapos ng <b>dahil</b> → <b>SANHI</b>"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Dayagram ng Bawat Pangkat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Hahatiin ang klase sa <b>apat na pangkat</b>. Bawat pangkat ay may <b>paksa</b>. Sama-samang hanapin ang <b>sanhi at bunga</b> sa inyong pangungusap!");
          diagramSeries(b, [
            { badge: "👥 Pangkat 1 · Pag-aaral", chunks: [{ t: "Dahil " }, { t: "nag-aral nang mabuti si Ana", r: "S" }, { t: ", " }, { t: "nakakuha siya ng mataas na marka", r: "B" }, { t: "." }] },
            { badge: "👥 Pangkat 2 · Pagkain ng Gulay at Prutas", chunks: [{ t: "Malusog at malakas si Ben", r: "B" }, { t: " dahil " }, { t: "kumakain siya ng gulay at prutas", r: "S" }, { t: "." }] },
            { badge: "👥 Pangkat 3 · Ehersisyo", chunks: [{ t: "Nag-eehersisyo si Lola araw-araw", r: "S" }, { t: " kaya " }, { t: "malakas ang kaniyang katawan", r: "B" }, { t: "." }] },
            { badge: "👥 Pangkat 4 · Pagmamahalan sa Pamilya", chunks: [{ t: "Nagmamahalan ang pamilya nina Carla", r: "S" }, { t: " kaya " }, { t: "masaya ang kanilang tahanan", r: "B" }, { t: "." }] },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, <b>iguguhit</b> ng bawat pangkat ang kanilang dayagram at <b>ipapakita</b> sa klase!");
          panuto(b, "📋 PANUTO SA PANGKAT", [
            "Sa <b>manila paper o pisara</b>, iguhit ang dalawang kahon na may palaso sa gitna: <b>SANHI ➜ BUNGA</b>.",
            "Isulat sa unang kahon ang <b>sanhi</b> at sa ikalawang kahon ang <b>bunga</b> ng inyong pangungusap.",
            "Magdagdag ng <b>isa pang sariling halimbawa</b> tungkol sa inyong paksa.",
            "Pumili ng tagapag-ulat na magpapaliwanag ng inyong dayagram sa klase.",
          ]);
          b.appendChild(el("div", "dg-diagram static", `
            <div class="dg-box s"><span>SANHI</span>(isulat dito)</div>
            <div class="dg-arrow">➜</div>
            <div class="dg-box b"><span>BUNGA</span>(isulat dito)</div>`));
          doneButton(b, "✅ Naiulat na ng lahat ng pangkat", () => {
            owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✍️", kicker: "Paglalapat", title: "Sumulat ng Maikling Talata",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Paglalapat:</b> Isulat sa inyong <b>papel o kuwaderno</b> ang isang maikling talata. Ang inyong guro ang magsusuri nito. ✍️");
      panuto(body, "📋 PANUTO", [
        "Sumulat ng <b>maikling talata (3–5 pangungusap)</b> sa inyong papel.",
        "Pumili ng paksa: <b>ang pagiging maagap</b> tulad ni Langgam, <b>o</b> ang aral na <b>ang bawat gawain ay may kaakibat na sanhi at bunga</b>.",
        "Gumamit ng <b>payak na pangungusap</b> at ng salitang <b>dahil</b> o <b>kaya</b>.",
        "Basahin ito nang may <b>tatas at damdamin</b> kapag tinawag ng guro.",
      ]);
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“Mahalaga ang pagiging maagap dahil …”<br>“Natutuhan ko sa kuwento na …”<br>“Kapag ako ay …, kaya …”</div>
        <div><b>📝 Halimbawa:</b><br>“Mahalaga ang pagiging maagap. Nag-iipon ako ng baon kaya may pambili ako ng aklat. Tulad ni Langgam, naghahanda ako para sa hinaharap.”</div>`));
      doneButton(body, "✅ Tapos na akong sumulat", () => {
        setDone("paglalapat_done");
        owlSay("natatawa", "Mahusay! 🎉 Ipasa ang inyong papel sa guro.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pangkatan", title: "Buuin ang Dayagram",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gawin ito <b>kasama ang inyong pangkat</b> sa papel o pisara. 🧑‍🤝‍🧑");
      panuto(body, "📋 PANUTO", [
        "Pumili ang pangkat ng <b>isang pangungusap o larawan</b> sa ibaba.",
        "Buuin ang <b>dayagram ng sanhi at bunga</b>. Maaari kayong sumagot sa pamamagitan ng <b>pagsulat, pagguhit, o pasalitang paliwanag</b>.",
        "Pagkatapos, ang bawat isa ay <b>susulat ng 2–3 pangungusap</b> na <b>reaksiyon</b> tungkol sa <b>aral</b> ng “Si Langgam at si Tipaklong.”",
      ]);
      body.appendChild(el("div", "choice-grid", `
        <div class="choice-card"><span class="ico">🌧️☂️</span>Nagdala ng payong si Mia kaya hindi siya nabasa ng ulan.</div>
        <div class="choice-card"><span class="ico">🦷🪥</span>Nagsisipilyo si Leo araw-araw kaya malinis ang kaniyang ngipin.</div>
        <div class="choice-card"><span class="ico">🗑️🌊</span>Nagkalat ng basura sa kanal kaya bumaha sa kalye.</div>
        <div class="choice-card"><span class="ico">🐕🍖</span>Pinakain ni Jun ang aso kaya masigla ito.</div>`));
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Para sa reaksiyon:</b><br>“Natutuhan ko na …”<br>“Gusto kong tularan si Langgam dahil …”</div>
        <div><b>🤝 Paalala:</b><br>Magtulungan sa pangkat. Maaaring tulungan ng kasapi ang nangangailangan ng gabay.</div>`));
      doneButton(body, "✅ Tapos na ang aming pangkat", () => {
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay ang inyong pangkat! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 9
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "Sanhi o Bunga?",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-S, 2-B, 3-S, 4-B, 5-B
      const QUIZ = [
        { pre: "Dahil ", u: "hindi nag-impok ng pagkain si Tipaklong", post: ", nagutom siya.", ans: "S" },
        { pre: "Nagkaroon ng pagkain si Langgam kaya ", u: "nakatulong siya sa kaibigan", post: ".", ans: "B" },
        { pre: "Dahil ", u: "nag-aral akong mabuti", post: ", naabot ko ang aking pangarap.", ans: "S" },
        { pre: "Malakas ang aking pangangatawan kaya ", u: "nakapaglaro ako nang masaya", post: ".", ans: "B" },
        { pre: "", u: "Ginaw na ginaw si Tipaklong", post: " dahil nabasa siya ng ulan.", ans: "B" },
      ];
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>S</b> kung ang may salungguhit ay <b>SANHI</b> at <b>B</b> kung <b>BUNGA</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusulit<br><span>Panuto: Isulat ang S kung ang may salungguhit ay SANHI at B kung BUNGA.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item sb");
        item.innerHTML = `<div class="quiz-q"><span class="qn">${i + 1}.</span> ${Q.pre}<u>${Q.u}</u>${Q.post}</div>`;
        const row = el("div", "sb-choices");
        [["S", "SANHI"], ["B", "BUNGA"]].forEach(([v, lbl]) => {
          const bt = el("button", "sb-btn " + v.toLowerCase(), `<b>${v}</b><small>${lbl}</small>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = v;
            row.querySelectorAll(".sb-btn").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered");
            const n = picks.filter(p => p).length;
            progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
            submit.disabled = n < QUIZ.length;
          };
          row.appendChild(bt);
        });
        item.appendChild(row);
        item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      body.appendChild(sheet);
      body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        [...sheet.children].forEach((item, i) => {
          const Q = QUIZ[i], fb = item.querySelector(".feedback");
          const btns = item.querySelectorAll(".sb-btn");
          btns.forEach(b => b.disabled = true);
          const mine = [...btns].find(b => b.classList.contains("s") ? picks[i] === "S" : picks[i] === "B");
          const right = [...btns].find(b => b.classList.contains(Q.ans.toLowerCase()));
          mine.classList.remove("selected");
          if (picks[i] === Q.ans) { score++; mine.classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { mine.classList.add("wrong"); right.classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${Q.ans === "S" ? "S (Sanhi)" : "B (Bunga)"}</b>`; }
        });
        let stars = 1;
        if (score === QUIZ.length) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / ${QUIZ.length} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-S, 2-B, 3-S, 4-B, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>dahil</b> → sanhi, <b>kaya</b> → bunga. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 10
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Sanhi at Bunga sa Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Gawin ito sa bahay at <b>ibahagi sa susunod na klase</b>. 🏠");
      body.appendChild(el("div", "task-head", "🏠 SANHI AT BUNGA SA TAHANAN"));
      body.appendChild(el("p", "task-lead", "Sa bahay, maghanap ng <b>dalawang halimbawa ng sanhi at bunga</b> sa pang-araw-araw na gawain, tulad ng <b>pagtulong, paglilinis, o paghahanda sa bagyo</b>. <b>Isulat o iguhit</b> ang sanhi at bunga at ibahagi sa susunod na klase."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const pairs = [];
      [0, 1].forEach(i => {
        body.appendChild(el("label", "hw-label", `Halimbawa ${i + 1}:`));
        const wrap = el("div", "hw-pair");
        const s = el("textarea", "write short"); s.rows = 2; s.placeholder = i === 0 ? "SANHI — hal. Naglinis ako ng aming bakuran." : "SANHI — hal. Nag-ipon kami ng tubig at pagkain.";
        const b = el("textarea", "write short"); b.rows = 2; b.placeholder = i === 0 ? "BUNGA — hal. Naging malinis at maaliwalas ito." : "BUNGA — hal. Handa kami nang dumating ang bagyo.";
        const sv = (saved.pairs || [])[i] || {};
        s.value = sv.sanhi || ""; b.value = sv.bunga || "";
        wrap.appendChild(el("div", "hw-tag s", "SANHI")); wrap.appendChild(s);
        wrap.appendChild(el("div", "hw-arrow", "⬇")); 
        wrap.appendChild(el("div", "hw-tag b", "BUNGA")); wrap.appendChild(b);
        body.appendChild(wrap);
        pairs.push([s, b]);
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox" id="hwDrawn"> 🖍️ Iginuhit ko ang aking sagot sa papel (dadalhin ko sa klase)`);
      body.appendChild(chk);
      const cb = chk.querySelector("input");
      cb.checked = !!saved.drawn;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = pairs.map(([s, b]) => ({ sanhi: s.value.trim(), bunga: b.value.trim() }));
        const typedOk = data.every(d => d.sanhi && d.bunga);
        if (!typedOk && !cb.checked) { showToast("Isulat ang dalawang halimbawa, o lagyan ng tsek kung iginuhit mo sa papel."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ pairs: data, drawn: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        [...pairs.flat(), cb].forEach(x => x.disabled = true);
        btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Huwag kalimutang <b>ibahagi</b> ito sa susunod na klase. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Balik-aral at Layunin",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Si Langgam at si Tipaklong",
    "parts": [
      2,
      3,
      4
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Sanhi at Bunga",
    "parts": [
      5
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Pagsasanay at Paglalapat",
    "parts": [
      6,
      7,
      8
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      9,
      10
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mo ang sanhi at bunga mula sa kuwento nina Langgam at Tipaklong. Huwag kalimutang ibahagi ang iyong takdang-aralin!", "Bumalik sa Linggo 4 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w4_d1" });
});
