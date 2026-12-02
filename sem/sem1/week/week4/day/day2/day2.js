// =====================================================================
// LINGGO 4 · ARAW 2 — "Si Inong Pilipino" (Pang-angkop: na, -ng, -g)
// DLL MATATAG Filipino 3, Q1 — Ikalawang Sesyon
// Parehong disenyo, background (term1), at guro (Guro Kuneho) ng Araw 1.
// Mas nakatuon sa ARALIN; tap lamang ang mga laro. Ang pagsulat ng talata
// ay PANUTO lamang — gagawin sa papel.
//   0  Isagawa: mga lugar sa pamayanan + pagbasa ng mga parirala
//   1  Ilahad ang layunin: tanggalin ang naka-highlight na pang-angkop
//   2  Pagbuo ng pangungusap gamit ang ang, ng, na, ni, at
//   3  Tula "Si Inong Pilipino" + mga tanong
//   4  Aralin: ano ang pang-angkop (na / -ng / -g) + halimbawa
//   5  Pagsasanay: pares ng salita + pangkatang pangungusap
//   6  Gawain (pangkatan): flashcard + talata na may 3 pangungusap — sa papel
//   7  Maikling Pagsusulit (lahat sabay-sabay) — Susi: ng, ng, na, ng, g
//   8  Takdang-Aralin: 5 parirala na may pang-angkop sa paligid
// =====================================================================

const WEEK_NUM = 4;
const DAY_NUM  = 2;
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

// Tulang "Si Inong Pilipino" (mula sa guro)
const POEM_TITLE = "Si Inong Pilipino";
const POEM = [
  ["Ako si Ino", "na isang Pilipino", "mabuting mamamayan", "tapat sa bayan."],
  ["May mahusay na namumuno", "Mula sa matatapang na ninuno", "mapagpalang Diyos ang gabay,", "hangad ay maunlad na buhay."],
];
// Mga pariralang may pang-angkop sa tula (para i-highlight)
const POEM_ANGKOP = [
  ["isang Pilipino", "isa", "ng"], ["mabuting mamamayan", "mabuti", "ng"], ["mahusay na namumuno", "mahusay", "na"],
  ["matatapang na ninuno", "matapang", "na"], ["mapagpalang Diyos", "mapagpala", "ng"], ["maunlad na buhay", "maunlad", "na"],
];
function highlightPoemLine(line) {
  let out = line;
  POEM_ANGKOP.forEach(([p]) => {
    const re = new RegExp(p.replace(/ /g, "\\s"), "i");
    out = out.replace(re, (m) => `<span class="hfw">${m}</span>`);
  });
  return out;
}

// Buuin ang parirala batay sa pang-angkop
function joinAngkop(a, b, ans) {
  if (ans === "na") return `${a} <b class="lk">na</b> ${b}`;
  if (ans === "ng") return `${a}<b class="lk">ng</b> ${b}`;
  return `${a}<b class="lk">g</b> ${b}`;
}
function ruleOf(a, ans) {
  const last = a.slice(-1).toLowerCase();
  if (ans === "na") return `Nagtatapos ang <b>${a}</b> sa katinig na <b>“${last}”</b> → gumamit ng <b>na</b>.`;
  if (ans === "ng") return `Nagtatapos ang <b>${a}</b> sa patinig na <b>“${last}”</b> → idinudugtong ang <b>-ng</b>.`;
  return `Nagtatapos ang <b>${a}</b> sa <b>“n”</b> → idinudugtong ang <b>-g</b>.`;
}

// Pagpili ng pang-angkop (tap lamang): items [{ a, b, ans, pre?, post?, badge? }]
function angkopSeries(parent, items, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const it = items[i];
    area.appendChild(el("div", "counter", `Bilang ${i + 1} / ${items.length}`));
    if (it.badge) area.appendChild(el("span", "group-badge", it.badge));
    const card = el("div", "ak-card");
    const line = el("div", "ak-line", `${it.pre || ""}<span class="ak-a">${it.a}</span> <span class="ak-blank">___</span> <span class="ak-b">${it.b}</span>${it.post || ""}`);
    card.appendChild(line);
    const row = el("div", "ak-choices");
    [["na", "na"], ["ng", "-ng"], ["g", "-g"]].forEach(([v, lbl]) => {
      const bt = el("button", "ak-btn", lbl);
      bt.onclick = () => {
        if (card.dataset.done) return;
        if (v === it.ans) {
          sfx("correct"); card.dataset.done = "1"; bt.classList.add("right");
          row.querySelectorAll(".ak-btn").forEach(b => b.disabled = true);
          line.innerHTML = `${it.pre || ""}${joinAngkop(it.a, it.b, it.ans)}${it.post || ""}`;
          line.classList.add("good");
          card.appendChild(el("div", "ak-rule", "💡 " + ruleOf(it.a, it.ans)));
          owlSay("natatawa", "✅ <b>Tama!</b> " + ruleOf(it.a, it.ans));
          i++;
          if (i < items.length) continueBtn(area, "Susunod ▶", next); else onDone();
        } else {
          sfx("wrong"); bt.classList.add("wrong"); bt.disabled = true;
          owlSay("nag-iisip", `Hmm, hindi iyan. 💡 Bigkasin muna ang parirala. Tingnan ang <b>huling titik</b> ng <b>${it.a}</b>: katinig ba, patinig, o <b>n</b>?`);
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
// MGA HIMPILAN — "Ang Pang-angkop na Nag-uugnay"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 4, icon: "🧑‍🏫", title: "Paano Pumili ng Tamang Pang-angkop?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano pumili ng tamang <b>pang-angkop</b> — hakbang-hakbang! 🔗",
  steps: [
    { h: "Ano ang Pang-angkop?",
      html: "Ang <b>pang-angkop</b> ay maliit na <b>“pandikit”</b> 🧩 na nag-uugnay sa <b>salitang naglalarawan</b> at sa <b>salitang inilalarawan</b>. Dahil dito, nagiging <b>maayos at magandang pakinggan</b> ang parirala: <b>tapat na pinuno</b>, <b>lupang hinirang</b>, <b>bayang magiliw</b>." },
    { h: "Tingnan ang HULING TITIK ng Unang Salita",
      cols: [
        { t: "na", items: ["kapag nagtatapos sa <b>katinig</b> (maliban sa n)", "tapa<b>t</b> → tapat <b>na</b> pinuno", "masipa<b>g</b> → masipag <b>na</b> bata"] },
        { t: "-ng", items: ["kapag nagtatapos sa <b>patinig</b> (a, e, i, o, u)", "lup<b>a</b> → lupa<b>ng</b> hinirang", "mabut<b>i</b> → mabuti<b>ng</b> anak"] },
        { t: "-g", items: ["kapag nagtatapos sa <b>n</b>", "baya<b>n</b> → bayan<b>g</b> magiliw", "luntia<b>n</b> → luntian<b>g</b> bukid"] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Isulat ang dalawang salita: <b>maganda</b> ___ <b>bulaklak</b>.",
        "Tingnan ang <b>huling titik</b> ng unang salita: maganda → <b>a</b>.",
        "Patinig ba, katinig, o <b>n</b>? → <b>patinig</b>.",
        "Piliin ang pang-angkop: patinig → <b>-ng</b> → <b>magandang</b> bulaklak.",
        "Bigkasin nang malakas para marinig kung maayos.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "malinis + <mark>na</mark> → <b>malinis na</b> kapaligiran", n: "nagtatapos sa <b>s</b> (katinig) → <b>na</b>" },
        { s: "dakila + <mark>-ng</mark> → <b>dakilang</b> bayani", n: "nagtatapos sa <b>a</b> (patinig) → <b>-ng</b>" },
        { s: "bayan + <mark>-g</mark> → <b>bayang</b> sinilangan", n: "nagtatapos sa <b>n</b> → <b>-g</b>" },
      ] },
    { h: "Subukan Natin", q: "Anong pang-angkop ang tama? <b>masaya ___ pamilya</b>",
      opts: ["-ng (masayang pamilya)", "na (masaya na pamilya)", "-g (masayag pamilya)"], a: 0, oneCol: true,
      ex: "Ang <b>masaya</b> ay nagtatapos sa <b>a</b> (patinig) → <b>-ng</b>.", hint: "Ano ang huling titik ng “masaya”?" },
    { h: "Isa Pa!", q: "Anong pang-angkop ang tama? <b>mabait ___ kapitbahay</b>",
      opts: ["na", "-ng", "-g"], a: 0, ex: "Nagtatapos sa <b>t</b> (katinig) → <b>na</b>.", hint: "Ano ang huling titik ng “mabait”?" },
  ],
  tandaan: "Tingnan ang <b>huling titik</b> ng unang salita: <b>katinig</b> → <b>na</b> · <b>patinig</b> → <b>-ng</b> · <b>n</b> → <b>-g</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🔗", t: "Pang-angkop", d: "Nag-uugnay sa <b>naglalarawan</b> at <b>inilalarawan</b>: <b>na, -ng, -g</b>." },
    { icon: "🔤", t: "na", d: "Kapag nagtatapos sa <b>katinig</b> (maliban sa n).", ex: "malinis na kapaligiran" },
    { icon: "🅰️", t: "-ng", d: "Kapag nagtatapos sa <b>patinig</b>.", ex: "lupang hinirang, mabuting Pilipino" },
    { icon: "🔚", t: "-g", d: "Kapag nagtatapos sa <b>n</b>.", ex: "bayang magiliw" },
    { icon: "📜", t: "Si Inong Pilipino", d: "Tula tungkol sa batang <b>mabuting mamamayan</b> at <b>tapat</b> sa bayan." },
  ],
  qs: [
    { q: "Anong pang-angkop ang tama? <b>matulungin ___ kapwa</b>", opts: ["-g", "na", "-ng"], a: 0, ex: "Nagtatapos sa <b>n</b> → <b>-g</b>: matulunging kapwa." },
    { q: "Anong pang-angkop ang tama? <b>malaya ___ bansa</b>", opts: ["-ng", "na", "-g"], a: 0, ex: "Nagtatapos sa <b>a</b> → <b>-ng</b>: malayang bansa." },
    { q: "Anong pang-angkop ang tama? <b>masipag ___ mag-aaral</b>", opts: ["na", "-ng", "-g"], a: 0, ex: "Nagtatapos sa <b>g</b> (katinig) → <b>na</b>." },
    { q: "Ano ang katangian ni Ino sa tula?", oneCol: true, opts: ["Mabuting mamamayan at tapat sa bayan", "Tamad at madaya", "Mayabang at magulo"], a: 0,
      ex: "Si Ino ay <b>mabuting mamamayan</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🏘️", kicker: "Isagawa · Pang-araw-araw na Gawain", title: "Mga Lugar sa Pamayanan",
    render(body, complete) {
      const PLACES = [
        { ico: "⛪", name: "Simbahan", phrase: ["luma", "ng", "simbahan"],
          ok: "Maging tahimik at magalang habang nasa loob.", bad: ["Magtakbuhan sa loob.", "Magkalat ng balat ng kendi.", "Sumigaw habang may misa."] },
        { ico: "🛣️", name: "Mahabang Daan", phrase: ["mahaba", "ng", "daan"],
          ok: "Huwag magtapon ng basura sa daan.", bad: ["Maglaro sa gitna ng kalsada.", "Magtapon ng basura kahit saan.", "Sirain ang mga karatula."] },
        { ico: "🚸", name: "Pedestrian Lane", phrase: ["malinis", "na", "daan"],
          ok: "Tumawid sa tamang tawiran at tumingin sa kaliwa't kanan.", bad: ["Tumawid kahit saan.", "Tumakbo habang may sasakyan.", "Huwag pansinin ang ilaw-trapiko."] },
        { ico: "🚌", name: "Sakayan", phrase: ["tama", "ng", "babaan"],
          ok: "Pumila nang maayos at bumaba sa tamang babaan.", bad: ["Makipagtulakan sa pila.", "Bumaba kahit saan.", "Sumingit sa unahan."] },
        { ico: "🛒", name: "Pamilihan", phrase: ["pamilihan", "g", "bayan"],
          ok: "Bumili ng sariling produkto at magbayad nang tapat.", bad: ["Mandaya sa bayad.", "Magkalat sa pamilihan.", "Makipag-away sa tindera."] },
      ];
      let i = 0;
      body.innerHTML = "";
      say(body, "owl", "masaya", "Magandang araw! 🌞 Suriin natin ang mga <b>lugar sa pamayanan</b>. Paano natin maipakikita ang <b>pagmamahal sa sarili, kapwa, at bansa</b> sa mga lugar na ito?");
      const area = el("div"); body.appendChild(area);
      const read = [];
      const next = () => {
        area.innerHTML = "";
        const P = PLACES[i];
        area.appendChild(el("div", "counter", `Lugar ${i + 1} / ${PLACES.length}`));
        area.appendChild(el("div", "frame", `<div class="scene">${P.ico}</div><div class="q-text" style="margin:6px 0 0">${P.name}</div>`));
        const opts = shuffle([P.ok, ...P.bad]);
        mcq(area, { q: `❤️ Paano maipakikita ang pagmamahal sa sarili, kapwa, at bansa sa <b>${P.name.toLowerCase()}</b>?`, oneCol: true, opts, answer: opts.indexOf(P.ok),
          onDone: () => {
            read.push(P);
            i++;
            if (i < PLACES.length) continueBtn(area, "Susunod na Lugar ▶", next); else phrases();
          } });
      };
      const phrases = () => continueBtn(area, "Basahin ang mga Parirala ▶", () => {
        area.innerHTML = "";
        say(area, "owl", "kalmado", "Basahin natin nang malakas ang mga <b>parirala</b> na naglalarawan sa mga lugar. Pansinin ang mga <b class='lk'>naka-kulay</b> na bahagi!");
        const list = el("div", "phrase-list");
        PLACES.forEach((P, k) => {
          const [a, lk, b] = P.phrase;
          const html = lk === "na" ? `${a} <b class="lk">na</b> ${b}` : `${a}<b class="lk">${lk}</b> ${b}`;
          const c = el("div", "phrase-card", `<span class="ico">${P.ico}</span>${html}`);
          c.style.animationDelay = `${k * 0.1}s`;
          list.appendChild(c);
        });
        area.appendChild(list);
        note(area, "🤔 Ano kaya ang tawag sa mga bahaging <b>na</b>, <b>-ng</b>, at <b>-g</b>? Malalaman natin ngayong araw!");
        complete();
      });
      next();
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Ilahad ang Layunin", title: "Tanggalin at Tingnan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🗣️ Magagamit ang <b>high frequency words</b> tungkol sa sarili at bansa.",
            "🔗 Matutukoy ang kahulugan ng mga salita ayon sa konteksto gamit ang <b>pang-angkop</b>.",
            "✏️ Mababasa at maisusulat nang wasto ang mga natutuhang salita.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa sarili at bansa.",
          ].forEach((t, k) => { const li = el("li", "", t); li.style.animationDelay = `${k * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Subukan natin! <b>I-tap ang naka-highlight na bahagi</b> para tanggalin ito. Ano ang nangyari sa parirala?");
          const PH = [["luma", "ng", "simbahan"], ["mahaba", "ng", "daan"], ["malinis", "na", "daan"], ["tama", "ng", "babaan"], ["pamilihan", "g", "bayan"]];
          const wrap = el("div", "remove-list");
          let removed = 0;
          PH.forEach(([a, lk, w]) => {
            const card = el("div", "rm-card");
            const lkEl = el("button", "rm-lk", lk === "na" ? " na " : lk);
            const line = el("div", "rm-line");
            line.appendChild(document.createTextNode(a));
            if (lk === "na") line.appendChild(document.createTextNode(" "));
            line.appendChild(lkEl);
            line.appendChild(document.createTextNode(" " + w));
            card.appendChild(line);
            lkEl.onclick = () => {
              if (card.dataset.r) return;
              card.dataset.r = "1"; sfx("tap");
              lkEl.classList.add("gone");
              card.appendChild(el("div", "rm-after", `➜ “<b>${a} ${w}</b>” — ❌ hindi maayos pakinggan at nagbago ang ayos!`));
              removed++;
              if (removed === PH.length) {
                owlSay("kalmado", "Nakita mo? Kapag <b>tinanggal</b> ang <b>na, -ng, -g</b>, nagiging <b>putol at hindi maayos</b> ang parirala. Mahalaga pala sila!");
                done();
              }
            };
            wrap.appendChild(card);
          });
          b.appendChild(wrap);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🧱", kicker: "Pagbuo ng Pangungusap", title: "Ang, Ng, Na, Ni, At",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "Bumuo tayo ng <b>pangungusap</b> gamit ang mga <b>high frequency words</b> na <b>ang, ng, na, ni,</b> at <b>at</b>. Pindutin ang 💡 kung kailangan mo ng tulong.");
      body.appendChild(el("div", "hfw-row", ["ang", "ng", "na", "ni", "at"].map(w => `<span>${w}</span>`).join("")));
      sentenceBuilder(body, [
        { word: "ang", emoji: "⛪", tiles: ["Maganda", "ang", "lumang", "simbahan."] },
        { word: "na · ni", emoji: "🛣️🧒", tiles: ["Malinis", "na", "daan", "ang", "dinaanan", "ni", "Ino."] },
        { word: "ng", emoji: "🛒🥬", tiles: ["Bumili", "si", "Nanay", "ng", "gulay", "sa", "pamilihang", "bayan."] },
        { word: "at", emoji: "🧒👧", tiles: ["Si", "Ino", "at", "si", "Nena", "ay", "mabuting", "magkaibigan."] },
      ], () => {
        owlSay("natatawa", "Mahusay! 🎉 Napansin mo ba? May <b>pang-angkop</b> din sa mga pangungusap: <b>lumang</b>, <b>malinis na</b>, <b>pamilihang</b>, <b>mabuting</b>!");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📜", kicker: "Pagbasa ng Tula", title: "Si Inong Pilipino",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin nang malakas ang tulang <b>“Si Inong Pilipino”</b> nang may <b>wastong bigkas</b>. 🗣️ Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>naka-dilaw</span> na parirala!");
          const poem = el("div", "poem");
          poem.innerHTML = `<div class="story-title">${POEM_TITLE}</div>` +
            POEM.map((st, k) => `<div class="stanza"><span class="group-badge">Saknong ${k + 1}</span>${st.map(l => `<p>${highlightPoemLine(l)}</p>`).join("")}</div>`).join("");
          b.appendChild(poem);
          doneButton(b, "✅ Nabasa ko na ang tula", () => { setDone("lecture_done"); owlSay("natatawa", "Ang galing ng iyong pagbigkas! 👏"); done(); });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-usapan natin ang tula.");
          const Q = [
            { q: "Tungkol saan ang tula?", opts: ["Tungkol kay Ino, isang batang Pilipinong mabuting mamamayan", "Tungkol sa isang hayop sa gubat", "Tungkol sa isang laro", "Tungkol sa pagkain"] },
            { q: "Ano ang katangian ni Ino?", opts: ["Mabuting mamamayan at tapat sa bayan", "Tamad at madaya", "Mayabang at magulo", "Duwag at mahiyain"] },
            { q: "Paano inilarawan ang bayan?", opts: ["May mahusay na namumuno, mula sa matatapang na ninuno, at gabay ang mapagpalang Diyos", "Magulo at marumi", "Walang namumuno", "Malungkot at tahimik"] },
            { q: "Ano ang tawag sa mga bahaging <b>na, -ng,</b> at <b>-g</b>?", opts: ["Pang-angkop", "Pangngalan", "Pandiwa", "Salitang-ugat"] },
          ];
          const area = el("div"); b.appendChild(area);
          let i = 0;
          const next = () => {
            area.innerHTML = "";
            const opts = shuffle(Q[i].opts);
            mcq(area, { counter: `Tanong ${i + 1} / ${Q.length}`, q: Q[i].q, oneCol: true, opts, answer: opts.indexOf(Q[i].opts[0]),
              onDone: () => { i++; if (i < Q.length) continueBtn(area, "Susunod na Tanong ▶", next); else done(); } });
          };
          next();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "💡", kicker: "Aralin", title: "Ano ang Pang-angkop?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>pang-angkop</b> ay <b>salitang nag-uugnay</b> sa <b>salitang naglalarawan</b> at sa <b>salitang inilalarawan</b>. Ginagawa nitong maganda at maayos pakinggan ang parirala.");
          b.appendChild(el("div", "def-card", `🔗 <b>PANG-ANGKOP</b><br>nag-uugnay sa salitang <b>naglalarawan</b> at salitang <b>inilalarawan</b>`));
          b.appendChild(el("div", "ak-anatomy", `
            <div class="an-part desc"><span>naglalarawan</span>tapat</div>
            <div class="an-part link"><span>pang-angkop</span>na</div>
            <div class="an-part noun"><span>inilalarawan</span>pinuno</div>`));
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "May <b>tatlong</b> pang-angkop. Tingnan ang <b>huling titik</b> ng unang salita! I-tap ang bawat kard.");
          flipCards(b, [
            { big: "na", t: "Katinig (maliban sa n)", back: "Kapag nagtatapos sa <b>katinig</b> maliban sa <b>n</b>, gumamit ng <b>na</b>.<br><br>tapa<b>t</b> → tapat <b>na</b> pinuno" },
            { big: "-ng", t: "Patinig", back: "Kapag nagtatapos sa <b>patinig</b> (a, e, i, o, u), idugtong ang <b>-ng</b>.<br><br>lup<b>a</b> → lupa<b>ng</b> hinirang" },
            { big: "-g", t: "Titik n", back: "Kapag nagtatapos sa <b>n</b>, idugtong ang <b>-g</b>.<br><br>baya<b>n</b> → bayan<b>g</b> magiliw" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Tandaan ang mga halimbawang ito mula sa ating <b>Pambansang Awit</b> at sa isang mabuting pinuno! 🇵🇭");
          const tbl = el("div", "rule-table");
          tbl.innerHTML = `
            <div class="rt-row head"><div>Parirala</div><div>Huling titik</div><div>Pang-angkop</div></div>
            <div class="rt-row"><div>tapat <b class="lk">na</b> pinuno</div><div>t (katinig)</div><div><b>na</b></div></div>
            <div class="rt-row"><div>lupa<b class="lk">ng</b> hinirang</div><div>a (patinig)</div><div><b>-ng</b></div></div>
            <div class="rt-row"><div>bayan<b class="lk">g</b> magiliw</div><div>n</div><div><b>-g</b></div></div>`;
          b.appendChild(tbl);
          note(b, "🗣️ <b>Payo:</b> Bigkasin muna nang malakas ang parirala bago isulat. Madalas, maririnig mo kung alin ang tama!");
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✅", kicker: "Pagsasanay", title: "Piliin ang Tamang Pang-angkop",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Piliin ang tamang <b>pang-angkop</b> para sa bawat <b>pares ng salita</b>.");
          angkopSeries(b, [
            { a: "masipag", b: "bata", ans: "na" },
            { a: "maganda", b: "bulaklak", ans: "ng" },
            { a: "malinis", b: "bakuran", ans: "na" },
            { a: "luntian", b: "bukid", ans: "g" },
            { a: "masaya", b: "pamilya", ans: "ng" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang pagsasanay!</b> 👥 Bawat pangkat ay may <b>pangungusap</b>. Bigkasin muna nang sama-sama ang parirala, saka piliin ang tamang pang-angkop.");
          angkopSeries(b, [
            { badge: "👥 Pangkat 1", pre: "Si Ino ay ", a: "tapat", b: "mamamayan", post: ".", ans: "na" },
            { badge: "👥 Pangkat 2", pre: "Ipinagmamalaki namin ang ating ", a: "bansa", b: "Pilipinas", post: ".", ans: "ng" },
            { badge: "👥 Pangkat 3", pre: "Nagsisimba kami sa ", a: "luma", b: "simbahan", post: " tuwing Linggo.", ans: "ng" },
            { badge: "👥 Pangkat 4", pre: "Tumutulong ang ", a: "mabait", b: "kapitbahay", post: " sa amin.", ans: "na" },
            { badge: "👥 Lahat", pre: "Mahal ko ang ", a: "bayan", b: "sinilangan", post: ".", ans: "g" },
          ], () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 🎉"); done(); });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧑‍🤝‍🧑", kicker: "Gawain · Pangkatan", title: "Talata ng Pagmamahal",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Oras na ng <b>Gawain</b>! Gawin ito <b>kasama ang inyong pangkat</b>, saka isulat sa <b>papel</b>. ✍️");
      panuto(body, "📋 PANUTO", [
        "Ipapakita ng guro ang mga <b>pares ng salita</b> sa ibaba. Sama-samang piliin ng pangkat ang <b>tamang pang-angkop</b> — itaas ang flashcard na <b>na</b>, <b>-ng</b>, o <b>-g</b>!",
        "Pagkatapos, ang bawat isa ay bubuo ng <b>maikling talata na may 3 pangungusap</b> tungkol sa <b>pagmamahal sa sarili, kapwa, o bansa</b>.",
        "Gumamit ng <b>hindi bababa sa dalawang pang-angkop</b> sa talata. Salungguhitan ang mga ito.",
        "Isulat ang talata sa <b>papel</b> at ipasa sa guro.",
      ]);
      body.appendChild(el("div", "pair-flash", [
        ["masipag", "mag-aaral"], ["malinis", "paligid"], ["mabuti", "anak"], ["bayan", "Pilipino"], ["matulungin", "kapwa"], ["malaya", "bansa"],
      ].map(([a, w]) => `<div class="pf">${a} <span>___</span> ${w}</div>`).join("")));
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Maaaring simulan sa:</b><br>“Ako ay isang <u>masipag na</u> mag-aaral…”<br>“Mahal ko ang aking <u>bayang</u> …”</div>
        <div><b>📝 Halimbawa:</b><br>“Ako ay <u>mabuting</u> anak. Tumutulong ako sa aming <u>malinis na</u> tahanan. Mahal ko ang <u>bayang</u> Pilipinas.”</div>`));
      note(body, "👩‍🏫 Maaaring magdikta ang guro para sa batang nangangailangan ng tulong sa pagsulat.");
      doneButton(body, "✅ Tapos na ang aming pangkat", () => {
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay! 🎉 Handa na kayo sa <b>maikling pagsusulit</b>.");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 7
  { icon: "📝", kicker: "Maikling Pagsusulit", title: "Isulat ang Tamang Pang-angkop",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-ng, 2-ng, 3-na, 4-ng, 5-g
      const QUIZ = [
        { a: "mabuti", b: "Pilipino", ans: "ng" }, { a: "dakila", b: "bayani", ans: "ng" },
        { a: "malinis", b: "kapaligiran", ans: "na" }, { a: "Lupa", b: "Hinirang", ans: "ng" },
        { a: "bayan", b: "magiliw", ans: "g" },
      ];
      const LBL = { na: "na", ng: "-ng", g: "-g" };
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang tamang pang-angkop: <b>na, -ng, o -g</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusulit<br><span>Panuto: Isulat ang tamang pang-angkop: na, ng, o -g.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.innerHTML = `<div class="quiz-q"><span class="qn">${i + 1}.</span> ${Q.a} <span class="ak-blank">___</span> ${Q.b}</div>`;
        const row = el("div", "ak-choices");
        ["na", "ng", "g"].forEach(v => {
          const bt = el("button", "ak-btn", LBL[v]);
          bt.dataset.v = v;
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = v;
            row.querySelectorAll(".ak-btn").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered");
            item.querySelector(".ak-blank").textContent = LBL[v];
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
          const btns = [...item.querySelectorAll(".ak-btn")];
          btns.forEach(b => { b.disabled = true; b.classList.remove("selected"); });
          const mine = btns.find(b => b.dataset.v === picks[i]), right = btns.find(b => b.dataset.v === Q.ans);
          item.querySelector(".quiz-q").innerHTML = `<span class="qn">${i + 1}.</span> ${joinAngkop(Q.a, Q.b, Q.ans)}`;
          if (picks[i] === Q.ans) { score++; mine.classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { mine.classList.add("wrong"); right.classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${LBL[Q.ans]}</b> — ${ruleOf(Q.a, Q.ans)}`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-ng, 2-ng, 3-na, 4-ng, 5-g</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: katinig → <b>na</b>, patinig → <b>-ng</b>, n → <b>-g</b>. May huling gawain pa — ang <b>Takdang-Aralin</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Mga Parirala sa Paligid",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. Maaari kang tulungan ng iyong <b>magulang o tagapag-alaga</b> sa pagbasa at pagsulat. 🏠");
      body.appendChild(el("div", "task-head", "🏠 MGA PARIRALA SA PALIGID"));
      body.appendChild(el("p", "task-lead", "<b>Magmasid sa tahanan o pamayanan</b> at magtala ng <b>limang parirala na may pang-angkop</b>.<br>Halimbawa: <i>malinis na bakuran, batang masipag, bayang tahimik</i>."));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "[]"); } catch (e) { return []; } })();
      const inputs = [];
      const list = el("div", "hw-list");
      for (let k = 0; k < 5; k++) {
        const row = el("div", "hw-row", `<span class="hw-num">${k + 1}.</span>`);
        const inp = el("input", "fill-in");
        inp.placeholder = ["hal. malinis na bakuran", "hal. batang masipag", "hal. bayang tahimik", "hal. mahabang daan", "hal. magandang halaman"][k];
        inp.value = saved[k] || "";
        row.appendChild(inp); list.appendChild(row); inputs.push(inp);
      }
      body.appendChild(list);
      note(body, "💡 Siguraduhing may <b>na</b>, <b>-ng</b>, o <b>-g</b> ang bawat parirala.");
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const vals = inputs.map(x => x.value.trim());
        const empty = vals.findIndex(v => v.split(/\s+/).filter(Boolean).length < 2);
        if (empty !== -1) { showToast("Isulat ang limang parirala (hindi bababa sa dalawang salita bawat isa)."); inputs[empty].focus(); return; }
        const noLinker = vals.findIndex(v => !/(\bna\b|ng\b|n?g\s)/i.test(v));
        if (noLinker !== -1) { showToast(`Tingnan ang bilang ${noLinker + 1} — wala pa itong pang-angkop.`); inputs[noLinker].focus(); return; }
        localStorage.setItem(K("hw"), JSON.stringify(vals));
        setDone("assignment_done");
        sfx("correct");
        inputs.forEach(x => x.disabled = true); btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave ang iyong takdang-aralin! Ibahagi ito sa susunod na klase. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Si Inong Pilipino",
    "parts": [
      2,
      3
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Ang Pang-angkop",
    "parts": [
      4,
      5
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Talata ng Pagmamahal",
    "parts": [
      6
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      7,
      8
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang pang-angkop na na, -ng, at -g. Huwag kalimutang gawin ang iyong takdang-aralin!", "Bumalik sa Linggo 4 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w4_d2" });
});
