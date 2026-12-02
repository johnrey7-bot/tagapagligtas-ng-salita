// =====================================================================
// LINGGO 6 · ARAW 1 — "Ang Patalastas"
// DLL Filipino 3 (MATATAG), Unang Termino — Unang Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula   — awit na patalastas "Makulay ang Buhay sa Sinabawang Gulay",
//                  ginulong salita TAPATASLAS; ano ang patalastas (layunin, uri)
//   2 Pagbasa    — paghawan ng balakid (magkasingkahulugan), pagbasa ng
//                  "Taunang Pambansang Paligsahan sa Pagtula!" + 5 detalye
//   3 Pagpapalalim — paanyaya BSP/GSP Day Camp + limang pangkatang gawain
//   4 Gawain     — "Detalye ng Patalastas" + talata ng reaksiyon
//   5 Pagtataya  — pagsusulit (eksakto sa DLL) + takdang-aralin
// =====================================================================

const WEEK_NUM = 6;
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
function goBack() { window.location.href = "../../week6.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong araw: si GURO ZORRO (fox). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang fox.
  // Guro ngayong linggo: si GURO KUWAGO (owl).
  owl:  { name: "Guro Kuwago", emoji: "🦉",
          img: (e) => `${ASSETS}expressions/owl-${({ masaya: "masaya", kalmado: "kalmado", "nag-iisip": "nag-iisip",
                                                       natatawa: "natatawa", nagulat: "nagulat", natutuwa: "masaya", mahiyain: "kalmado" })[e] || "masaya"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
  oli:  { name: "Oli (kaklase)", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
  // Mga tauhan sa komiks
  tino: { name: "Tino", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
  lira: { name: "Lira", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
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
// Si Guro Kuwago → nasa guide dock (labas ng card), pinapalitan ang linya.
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

// "Bakit natin ito ginagawa?" — ipinapaliwanag sa bata ang LAYUNIN ng bawat gawain.
function why(parent, html) { parent.appendChild(el("div", "why-card", `<span class="why-tag">🎯 Bakit natin ito ginagawa?</span>${html}`)); }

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

// Sunod-sunod na mcq. list: [{q, opts, a, ex, pre?, hint?, oneCol?}]
function mcqSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const Q = list[i];
    if (Q.pre) area.appendChild(el("div", "vocab-sentence", Q.pre));
    const opts = shuffle(Q.opts);
    mcq(area, { counter: `${label} ${i + 1} / ${list.length}`, q: Q.q, oneCol: !!Q.oneCol, opts,
      answer: opts.indexOf(Q.opts[Q.a]), explain: Q.ex, hint: Q.hint,
      onDone: () => {
        if (Q.after) area.appendChild(el("div", "note", Q.after));
        i++;
        if (i < list.length) continueBtn(area, "Susunod ▶", next); else onDone();
      } });
  };
  next();
}

// ---------------------------------------------------------------------
// PAGTUKOY NG SIMUNO (tap lamang)
// cfg: { chunks: ["Si kuya", "ay naglalaro."], ans: 0, badge?, ex? }
// I-tap ang bahaging SIMUNO — sagot sa tanong na "Sino o ano ang pinag-uusapan?"
// ---------------------------------------------------------------------
function simunoTask(parent, cfg, onDone) {
  const box = el("div", "sm-task");
  parent.appendChild(box);
  if (cfg.badge) box.appendChild(el("span", "group-badge", cfg.badge));
  const sent = el("div", "sm-sentence");
  const btns = cfg.chunks.map((t, i) => {
    const b = el("button", "sm-chunk", t);
    sent.appendChild(b);
    return b;
  });
  box.appendChild(sent);
  const prompt = el("div", "sm-prompt", "👆 I-tap ang <b>SIMUNO</b> — <b>Sino o ano</b> ang pinag-uusapan?");
  box.appendChild(prompt);
  let finished = false;
  btns.forEach((b, i) => {
    b.onclick = () => {
      if (finished) return;
      if (i === cfg.ans) {
        finished = true;
        sfx("correct");
        b.classList.add("is-sim");
        btns.forEach(o => { if (o !== b) o.classList.add("is-pan"); o.disabled = true; });
        prompt.className = "feedback good";
        prompt.innerHTML = `✅ Tama! Ang simuno ay <b>“${cfg.chunks[cfg.ans].replace(/[.!?]$/, "")}.”</b> ${cfg.ex || ""}`;
        onDone && onDone();
      } else {
        sfx("wrong");
        b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        owlSay("nag-iisip", "Hmm, hindi iyan. 💡 Itanong: <b>Sino o ano ang pinag-uusapan</b> sa pangungusap? Hindi ito ang <b>ginagawa</b> — ito ang <b>gumagawa</b> o ang <b>paksa</b>.");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
  });
}
function simunoSeries(parent, list, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    area.appendChild(el("div", "counter", `${label} ${i + 1} / ${list.length}`));
    simunoTask(area, list[i], () => {
      i++;
      if (i < list.length) continueBtn(area, "Susunod ▶", next); else onDone();
    });
  };
  next();
}

// Pagpuno ng patlang gamit ang word bank (sunod-sunod ang patlang).
// parts: ["Tayong lahat, ", {a:"lalaki"}, " man o ", {a:"babae"}, ...]
function fillBlanks(parent, parts, bank, onDone) {
  const wrap = el("div", "fb-wrap");
  const line = el("div", "fb-line");
  const blanks = [];
  parts.forEach(p => {
    if (typeof p === "string") { line.appendChild(document.createTextNode(p)); return; }
    const s = el("span", "fb-blank", "_____"); s.dataset.a = p.a; blanks.push(s); line.appendChild(s);
  });
  wrap.appendChild(line);
  const pool = el("div", "chips");
  let cur = 0;
  const mark = () => { blanks.forEach((b, k) => b.classList.toggle("now", k === cur)); };
  shuffle(bank).forEach(w => {
    const c = el("button", "chip", w);
    c.onclick = () => {
      if (cur >= blanks.length || c.classList.contains("used")) return;
      if (w === blanks[cur].dataset.a) {
        sfx("correct");
        c.classList.add("used");
        blanks[cur].textContent = w; blanks[cur].classList.add("filled");
        cur++; mark();
        if (cur === blanks.length) onDone && onDone();
      } else {
        sfx("wrong");
        c.classList.add("wrong"); setTimeout(() => c.classList.remove("wrong"), 450);
        showToast("Basahin muli ang pangungusap. Aling salita ang angkop dito?");
      }
    };
    pool.appendChild(c);
  });
  wrap.appendChild(pool);
  parent.appendChild(wrap);
  mark();
}

// Pagbaybay: i-tap ang mga titik ayon sa tamang ayos. words: [{w, e}]
function spellSeries(parent, words, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const W = words[i];
    area.appendChild(el("div", "counter", `Salita ${i + 1} / ${words.length}`));
    area.appendChild(el("div", "sb-emoji", W.e));
    area.appendChild(el("div", "sub-text", W.hint));
    const line = el("div", "sp-line");
    const letters = W.w.split("");
    const slots = letters.map(() => { const s = el("span", "sp-slot", ""); line.appendChild(s); return s; });
    area.appendChild(line);
    const pool = el("div", "sp-pool");
    let k = 0;
    shuffle(letters.map((l, idx) => ({ l, idx }))).forEach(o => {
      const t = el("button", "tile", o.l.toUpperCase());
      t.onclick = () => {
        if (t.disabled) return;
        if (o.l === letters[k]) {
          sfx("tap"); t.disabled = true; t.style.visibility = "hidden";
          slots[k].textContent = o.l.toUpperCase(); slots[k].classList.add("on"); k++;
          if (k === letters.length) {
            sfx("correct"); line.classList.add("good");
            area.appendChild(el("div", "feedback good", `✅ Mahusay! Basahin nang malakas: <b>${W.w}</b>`));
            i++;
            if (i < words.length) continueBtn(area, "Susunod na Salita ▶", next); else onDone();
          }
        } else {
          sfx("wrong"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = "shake 0.4s";
        }
      };
      pool.appendChild(t);
    });
    area.appendChild(pool);
  };
  next();
}

// ---------------------------------------------------------------------
// LINGGO 6 · ARAW 1 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------

// Bidyo/awit ng "Makulay ang Buhay sa Sinabawang Gulay" (Isagawa).
// Ilagay ang Cloudinary .mp4 link dito kapag mayroon na. Kapag walang link,
// ipinapakita ang maikling halimbawang patalastas at ang guro ang magpapatugtog.
const JINGLE_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790000419/makulayangbuhay.mp4";
// Bidyo ng patalastas kontra dengue (Pangkat 2)
const DENGUE_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790001208/dengue.mp4";

// ---------------------------------------------------------------------
// MGA PATALASTAS (halimbawang teksto — palitan kung may opisyal mula sa LAS)
// ---------------------------------------------------------------------
const AD_TULA = {
  kind: "nakalimbag", color: "gold",
  head: "📣 TAUNANG PAMBANSANG PALIGSAHAN SA PAGTULA!",
  sub: "Ipakita ang galing, ipagmalaki ang wikang atin!",
  rows: [
    ["🎤 Ano", "Paligsahan sa pagtula na may temang “Mahal Ko ang Aking Bayan”"],
    ["👧 Sino", "Bukas sa lahat ng mag-aaral mula Baitang 3 hanggang 6"],
    ["📍 Saan", "Sa entablado ng Plaza ng Bayan"],
    ["📅 Kailan", "Ika-15 ng Agosto, ika-8:00 ng umaga (Buwan ng Wika)"],
    ["📝 Paano", "Magpalista sa inyong guro sa Filipino bago mag-ika-10 ng Agosto. Bigkasin nang pasalita ang sariling tula sa loob ng tatlong minuto."],
    ["🏆 Gantimpala", "Una – ₱3,000 at medalya · Ikalawa – ₱2,000 · Ikatlo – ₱1,000 · Sertipiko para sa lahat!"],
  ],
  foot: "May nakalimbag na kopya ng tuntunin sa tanggapan ng punong-guro. Abangan ang anunsiyo sa social media page ng ating paaralan!",
};
const AD_CAMP = {
  kind: "nakalimbag", color: "green",
  head: "🏕️ PAANYAYA: BSP at GSP DAY CAMP!",
  sub: "Halina’t matuto, maglaro, at makipagkaibigan!",
  rows: [
    ["⛺ Ano", "Day Camp ng Boy Scouts of the Philippines (BSP) at Girl Scouts of the Philippines (GSP)"],
    ["🧒 Sino", "Lahat ng kasaping iskawt sa Baitang 3 hanggang 6"],
    ["📍 Saan", "Sa oval ng paaralan"],
    ["📅 Kailan", "Ika-20 ng Setyembre, 7:00 ng umaga hanggang 4:00 ng hapon"],
    ["🎒 Paano", "Magpalista kay Gng. Reyes. Dalhin ang uniporme, baon, tubig, at liham-pahintulot ng magulang."],
    ["🔥 Mga Gawain", "Pagtatayo ng tolda, first aid, mga laro, at campfire"],
  ],
  foot: "Ibabahagi rin ang paanyayang ito sa radyo ng barangay at sa social media page ng paaralan.",
};
const AD_PABATID = {
  kind: "pabatid", color: "blue",
  head: "📢 PABATID SA MADLA",
  sub: "Mula sa Tanggapan ng Barangay San Jose",
  rows: [
    ["💧 Ano", "Mawawalan ng tubig dahil sa pagkukumpuni ng tubo"],
    ["🏘️ Sino", "Lahat ng residente ng Purok 1 hanggang 4"],
    ["📅 Kailan", "Sabado, ika-8:00 ng umaga hanggang ika-5:00 ng hapon"],
    ["🪣 Paano", "Mag-ipon ng sapat na tubig bago ang Sabado."],
  ],
  foot: "Salamat sa inyong pag-unawa!",
};
function adPoster(parent, ad) {
  const rows = ad.rows.map(r => `<div class="ad-row"><span class="ad-k">${r[0]}</span><span class="ad-v">${r[1]}</span></div>`).join("");
  parent.appendChild(el("div", `ad-poster ${ad.color}`, `
    <div class="ad-head">${ad.head}</div>
    <div class="ad-sub">${ad.sub}</div>
    <div class="ad-body">${rows}</div>
    ${ad.foot ? `<div class="ad-foot">${ad.foot}</div>` : ""}`));
}

// Graphic organizer: bawat kahon ay pinupunan sa pagpili ng tamang sagot.
// slots: [{ k: "Ano?", opts: [...], a: 0 }]
function detailOrganizer(parent, slots, onDone) {
  const org = el("div", "go-grid");
  parent.appendChild(org);
  let filled = 0;
  slots.forEach(S => {
    const box = el("div", "go-box", `<div class="go-k">${S.k}</div><div class="go-v">?</div>`);
    const chips = el("div", "chips small");
    const opts = shuffle(S.opts.map((t, i) => ({ t, ok: i === S.a })));
    opts.forEach(o => {
      const c = el("button", "chip", o.t);
      c.onclick = () => {
        if (box.classList.contains("done")) return;
        if (o.ok) {
          sfx("correct"); box.classList.add("done");
          box.querySelector(".go-v").textContent = o.t;
          chips.remove(); filled++;
          if (filled === slots.length) onDone();
        } else {
          sfx("wrong"); c.classList.add("wrong");
          showToast("Basahin muli ang patalastas. 🔎");
        }
      };
      chips.appendChild(c);
    });
    box.appendChild(chips);
    org.appendChild(box);
  });
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Patalastas"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Paano Basahin ang Patalastas?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano basahin at unawain ang <b>patalastas</b> — hakbang-hakbang! 📣",
  steps: [
    { h: "Ano ang Patalastas?",
      html: "Ang <b>patalastas</b> ay paraan ng <b>pagpapabatid</b>, <b>pagpapakilala</b>, o <b>pagpo-promote</b> ng produkto, serbisyo, ideya, o mahalagang impormasyon sa publiko. Nakikita o naririnig natin ito sa <b>poster</b>, <b>karatula</b>, <b>radyo</b>, <b>TV</b>, at <b>internet</b>." },
    { h: "Dalawang Anyo ng Patalastas",
      cols: [
        { t: "📰 Nakalimbag", items: ["poster", "karatula", "flyer", "pahayagan"] },
        { t: "📺 Napakikinggan / Napapanood", items: ["anunsiyo sa radyo", "patalastas sa TV", "video sa internet"] },
      ] },
    { h: "Limang Tanong sa Pagbasa ng Patalastas",
      list: [
        "<b>Ano?</b> — Ano ang ibinabalita o inaalok?",
        "<b>Sino?</b> — Para kanino ito? Sino ang maaaring sumali?",
        "<b>Saan?</b> — Saang lugar ito gaganapin o mabibili?",
        "<b>Kailan?</b> — Anong petsa at oras?",
        "<b>Paano?</b> — Paano sasali o ano ang dapat gawin?",
      ] },
    { h: "Halimbawa",
      ex: [
        { s: "📢 <mark>Mawawalan ng tubig</mark> sa <mark>Purok 1–4</mark> sa <mark>Sabado, 8:00 n.u.–5:00 n.h.</mark> <mark>Mag-ipon ng tubig</mark> bago ang Sabado.",
          n: "<b>Ano:</b> walang tubig · <b>Sino:</b> residente ng Purok 1–4 · <b>Kailan:</b> Sabado · <b>Paano:</b> mag-ipon ng tubig" },
      ] },
    { h: "Maging Matalinong Mambabasa",
      list: ["<b>Totoo ba ito?</b>", "<b>Sino ang naglabas</b> ng patalastas?", "<b>Kailangan ko ba talaga</b> ito?"] },
    { h: "Subukan Natin", q: "“Bukas na ang bagong silid-aklatan <b>sa ikalawang palapag ng paaralan</b>!” Anong detalye ang naka-bold?",
      opts: ["Saan?", "Kailan?", "Sino?"], a: 0, ex: "Ito ay <b>lugar</b> — sumasagot sa <b>Saan?</b>", hint: "Lugar ba, oras, o tao?" },
  ],
  tandaan: "Ang <b>patalastas</b> ay nagpapabatid at nanghihikayat. Basahin ito gamit ang <b>Ano? Sino? Saan? Kailan? Paano?</b> at suriin muna kung <b>totoo</b> bago maniwala.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "📣", t: "Patalastas", d: "Paraan ng <b>pagpapabatid</b>, pagpapakilala, o pagpo-promote ng produkto, serbisyo, o impormasyon." },
    { icon: "📰", t: "Mga Anyo", d: "<b>Nakalimbag</b> (poster, karatula) at <b>napakikinggan/napapanood</b> (radyo, TV, internet)." },
    { icon: "🔍", t: "Limang Detalye", d: "<b>Ano? Sino? Saan? Kailan? Paano?</b> — minsan may dagdag na <b>gantimpala</b> o <b>dapat dalhin</b>." },
    { icon: "🎤", t: "Paligsahan sa Pagtula", d: "Para sa <b>Baitang 3–6</b>, sa <b>Plaza ng Bayan</b>, <b>ika-15 ng Agosto</b>; tema: “Mahal Ko ang Aking Bayan.”" },
    { icon: "🧠", t: "Matalinong Mambabasa", d: "Itanong: <b>Totoo ba ito? Sino ang naglabas? Kailangan ko ba ito?</b>" },
  ],
  qs: [
    { q: "Saan gaganapin ang Paligsahan sa Pagtula?", oneCol: true, opts: ["Sa entablado ng Plaza ng Bayan", "Sa oval ng paaralan", "Sa barangay hall"], a: 0,
      ex: "Sa <b>entablado ng Plaza ng Bayan</b>." },
    { q: "Alin ang halimbawa ng patalastas na <b>napakikinggan</b>?", opts: ["anunsiyo sa radyo", "poster sa pader", "flyer"], a: 0,
      ex: "Ang <b>radyo</b> ay naririnig — napakikinggan." },
    { q: "Ano ang dapat dalhin sa BSP at GSP Day Camp?", oneCol: true,
      opts: ["Uniporme, baon, tubig, at liham-pahintulot", "Laruan at cellphone", "Unan at kumot"], a: 0, ex: "Nakasaad ito sa <b>Paano?</b> ng patalastas." },
    { q: "Bago maniwala sa isang patalastas, ano ang dapat itanong?", opts: ["Totoo ba ito?", "Ilan ang kulay nito?", "Gaano ito kahaba?"], a: 0,
      ex: "Suriin muna kung <b>totoo</b> ang impormasyon." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Makulay ang Buhay sa Sinabawang Gulay",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuwago</b>. Simulan natin sa isang <b>awit na patalastas</b>: <b>“Makulay ang Buhay sa Sinabawang Gulay.”</b> 🥬🎶");
          why(b, "Ang awit na ito ay isang <b>patalastas</b> — ang paksa natin ngayong linggo! Mapapansin mong nagbibigay ito ng <b>impormasyon</b> at <b>nanghihikayat</b>.");
          if (JINGLE_VIDEO) {
            const vwrap = el("div", "story-video");
            const v = el("video");
            v.src = JINGLE_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
            vwrap.appendChild(v); b.appendChild(vwrap);
            body._cleanup = () => { try { v.pause(); } catch (e) {} };
            doneButton(b, "✅ Napanood / Naawit na namin", () => { v.pause(); done(); });
          } else {
            b.appendChild(el("div", "ad-poster tv", `
              <div class="ad-head">📺 🥬🥕🍅 SINABAWANG GULAY! 🍲</div>
              <div class="ad-sub">Halimbawang patalastas</div>
              <div class="ad-body"><p>Gusto mo bang <b>lumakas</b> at <b>sumigla</b>? Kumain ng <b>sinabawang gulay</b>! May <b>kalabasa</b>, <b>malunggay</b>, <b>sitaw</b>, at <b>talong</b> — makukulay at masusustansiya. Mabibili ang sariwang gulay sa <b>palengke</b> o maitatanim sa inyong <b>bakuran</b>.</p>
              <p class="ad-slogan">🎶 “Makulay ang buhay sa sinabawang gulay!” 🎶</p></div>`));
            b.appendChild(el("div", "note", "🎬 <b>Para sa guro:</b> Ipanood o ipaawit ang tunay na awit/bidyo na “Makulay ang Buhay sa Sinabawang Gulay” sa klase."));
            doneButton(b, "✅ Napanood / Naawit na namin", () => done());
          }
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-usapan natin ang awit!");
          mcqSeries(b, [
            { q: "🎵 <b>Tungkol saan</b> ang awitin?", oneCol: true, opts: ["Ang kahalagahan ng pagkain ng gulay", "Ang paglalaro sa palengke", "Ang pagluluto ng kendi"], a: 0,
              ex: "Tungkol ito sa <b>gulay</b> at kung bakit ito <b>mabuti</b> sa katawan." },
            { q: "🛒 <b>Saan</b> kadalasang makakakita ng gulay?", oneCol: true, opts: ["Sa palengke, sa taniman, o sa bakuran", "Sa silid-aklatan", "Sa sinehan"], a: 0,
              ex: "Makikita ang gulay sa <b>palengke</b>, <b>taniman</b>, o sariling <b>bakuran</b>." },
            { q: "💪 <b>Paano</b> ipinakita sa awitin ang kahalagahan ng gulay?", oneCol: true, opts: ["Sinabi nitong nagpapalakas at nagpapasigla ang gulay", "Sinabi nitong masama ang gulay", "Hindi nito binanggit ang gulay"], a: 0,
              ex: "Ipinakita nitong ang gulay ay <b>nagpapalakas</b> at <b>nagpapasigla</b> — kaya <b>hinihikayat</b> tayong kumain nito!" },
          ], "Tanong", () => {
            multiPick(b, { q: "🥬 Ano-ano ang <b>paborito mong gulay</b>? (Pumili ng kahit ilan)", personal: true, opts: [
                { t: "🎃 Kalabasa" }, { t: "🌿 Malunggay" }, { t: "🫛 Sitaw" }, { t: "🍆 Talong" }, { t: "🥕 Karot" }, { t: "🥬 Pechay" },
              ], reply: () => "Ang sarap! 😋", onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Buuin natin ang <b>ginulong salita</b>: <b>T A P A T A S L A S</b>. I-tap ang mga titik ayon sa <b>tamang ayos</b>!");
          spellSeries(b, [{ w: "patalastas", e: "📣📺📰", hint: "Ang awit tungkol sa gulay ay isang halimbawa nito." }], () => {
            b.appendChild(el("div", "def-card", "📣 <b>PATALASTAS</b> — makikita o maririnig sa <b>maiikling video, larawan, anunsiyo sa radyo, TV, internet, o social media</b>. Ito ay <b>nagbibigay-impormasyon</b> at <b>nanghihikayat</b>."));
            owlSay("natatawa", "Tama! 🎉 Ang ating paksa ngayong linggo ay ang <b>PATALASTAS</b>!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "📣", kicker: "Paglalahad", title: "Ano ang Patalastas?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 📣");
          b.appendChild(el("div", "def-card", "📣 Ang <b>PATALASTAS</b> ay paraan ng <b>pagpapabatid, pagpapakilala, o pagpo-promote</b><br>ng <b>produkto, serbisyo, ideya,</b> o <b>mahalagang impormasyon</b> sa publiko."));
          why(b, "Araw-araw tayong nakakakita ng patalastas. Kapag naiintindihan natin ito, <b>alam natin ang mahalagang impormasyon</b> — tulad ng mga paligsahan, paalala sa kalusugan, at mga pabatid sa ating barangay.");
          say(b, "owl", "masaya", "Ano ang <b>layunin</b> ng patalastas? I-tap ang bawat kard!");
          flipCards(b, [
            { big: "📢", t: "MAGPABATID", back: "Nagbibigay ng <b>impormasyon</b>.<br><i>Hal. Walang pasok bukas.</i>" },
            { big: "🙋", t: "MAGPAKILALA", back: "Ipinakikilala ang <b>bagong produkto o serbisyo</b>.<br><i>Hal. Bagong bukas na klinika.</i>" },
            { big: "👍", t: "MANGHIKAYAT", back: "Hinihikayat tayong <b>gumawa, bumili, o sumali</b>.<br><i>Hal. Kumain ng gulay! Sumali sa paligsahan!</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "May iba't ibang <b>uri</b> ng patalastas ayon sa kung <b>paano</b> ito ipinapahayag. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "📰", t: "NAKALIMBAG", back: "Nakasulat o nakaimprenta.<br><i>Poster, flyer, diyaryo, karatula</i>" },
            { big: "📻", t: "PASALITA", back: "Binibigkas o naririnig.<br><i>Radyo, anunsiyo sa paaralan, awit</i>" },
            { big: "📱", t: "DIGITAL / SOCIAL MEDIA", back: "Nasa internet o screen.<br><i>TV, video online, Facebook, YouTube</i>" },
          ], () => {
            say(b, "owl", "masaya", "Subukan natin! Saang uri nabibilang ang bawat patalastas?");
            sortBins(b, [
              { t: "📄 Poster sa pader ng paaralan", bin: 0 }, { t: "📰 Anunsiyo sa diyaryo", bin: 0 },
              { t: "📻 Anunsiyo sa radyo", bin: 1 }, { t: "🎤 Pabatid ng punong-guro sa flag ceremony", bin: 1 },
              { t: "📱 Post sa Facebook page ng barangay", bin: 2 }, { t: "▶️ Video ad sa YouTube", bin: 2 },
            ], ["📰 Nakalimbag", "📻 Pasalita", "📱 Digital"], () => {
              owlSay("natatawa", "Mahusay! 🎉 Kahit iba-iba ang <b>anyo</b>, pareho ang layunin: <b>magbigay-impormasyon at manghikayat</b>.");
              done();
            });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🟰 Makikilala ang mga salitang <b>magkasingkahulugan</b>.",
            "🇵🇭 Magagamit ang <b>high frequency words</b> tungkol sa <b>sitwasyong pambansa</b>.",
            "🔍 Maibibigay ang <b>limang mahahalagang detalye</b> ng patalastas.",
            "🗣️ Makababasa ng patalastas nang may <b>damdamin at tamang bilis</b>.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa karanasan o reaksiyon sa isang patalastas.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Paghawan ng Balakid", title: "Mga Susing Salita",
    render(body, complete) {
      const WORDS = [
        { w: "entablado", syn: "plataporma", e: "🎭", s: "Tumula si Ana sa <b>entablado</b> ng plaza." },
        { w: "pagtula", syn: "pagbigkas ng tula", e: "🎤📜", s: "Mahusay sa <b>pagtula</b> ang aking kaklase." },
        { w: "gantimpala", syn: "premyo", e: "🏆", s: "Medalya ang <b>gantimpala</b> ng nanalo." },
        { w: "pasalita", syn: "binibigkas", e: "🗣️", s: "Ang anunsiyo sa radyo ay <b>pasalita</b>." },
        { w: "nakalimbag", syn: "nakaimprenta", e: "📰", s: "Ang poster ay <b>nakalimbag</b> na patalastas." },
        { w: "social media", syn: "mga app o website sa internet para magbahagi", e: "📱", s: "Nakita ko ang patalastas sa <b>social media</b>." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Bago tayo magbasa ng patalastas, kilalanin muna ang mga <b>susing salita</b>. Alamin din natin ang kanilang <b>MAGKASINGKAHULUGAN</b>!");
          b.appendChild(el("div", "def-card small", "🟰 <b>Magkasingkahulugan</b> — mga salitang <b>magkapareho</b> o <b>halos pareho</b> ang kahulugan.<br><i>Hal. gantimpala = premyo</i>"));
          why(b, "Ang mga salitang ito ay <b>makikita natin sa patalastas</b>. Kapag alam natin ang kahulugan nila, <b>hindi tayo mahihirapan</b> sa pag-unawa.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `🟰 <b>${W.syn}</b><br><i>${W.s}</i>` })), () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Sagutin ang mga <b>pagpipilian</b>: Ano ang <b>kasingkahulugan</b> ng salitang may salungguhit?");
          mcqSeries(b, [
            { pre: "Tumayo ang mga kalahok sa <u>entablado</u>.", q: "Kasingkahulugan ng <b>entablado</b>:", opts: ["plataporma", "silid-aklatan", "palaruan"], a: 0, ex: "<b>entablado = plataporma</b>" },
            { pre: "Pera at medalya ang <u>gantimpala</u> sa paligsahan.", q: "Kasingkahulugan ng <b>gantimpala</b>:", opts: ["premyo", "parusa", "takdang-aralin"], a: 0, ex: "<b>gantimpala = premyo</b>" },
            { pre: "<u>Nakalimbag</u> sa diyaryo ang pabatid.", q: "Kasingkahulugan ng <b>nakalimbag</b>:", opts: ["nakaimprenta", "nakatago", "nabura"], a: 0, ex: "<b>nakalimbag = nakaimprenta</b>" },
            { pre: "<u>Pasalita</u> ang anunsiyo ng punong-guro.", q: "Kasingkahulugan ng <b>pasalita</b>:", opts: ["binibigkas", "iginuguhit", "isinusulat"], a: 0, ex: "<b>pasalita = binibigkas</b>" },
            { pre: "Sumali si Ben sa paligsahan sa <u>pagtula</u>.", q: "Ano ang ibig sabihin ng <b>pagtula</b>?", opts: ["pagbigkas ng tula", "pag-awit ng kanta", "pagguhit ng larawan"], a: 0, ex: "<b>pagtula = pagbigkas ng tula</b>" },
          ], "Pagpipilian", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Gamitin natin ang mga salita sa <b>payak na pangungusap</b>! I-tap ang angkop na salita para sa bawat patlang.");
          fillBlanks(b, ["Sumali ako sa paligsahan sa ", { a: "pagtula" }, ". Bumigkas ako sa ", { a: "entablado" }, " at nanalo ng ", { a: "gantimpala" }, ". Nakita ko ang patalastas nito sa ", { a: "social media" }, "."],
            ["pagtula", "entablado", "gantimpala", "social media"], () => {
              b.appendChild(el("div", "hfw-row", ["pambansa", "paligsahan", "bayan", "mamamayan", "Buwan ng Wika", "kalusugan"].map(w => `<span>${w}</span>`).join("")));
              b.appendChild(el("div", "note", "🇵🇭 Ang mga salitang nasa itaas ay <b>high frequency words</b> tungkol sa <b>sitwasyong pambansa</b> — madalas natin itong makikita sa mga patalastas. Basahin natin nang <b>sabay-sabay</b>!"));
              panuto(b, "🗣️ SUBUKAN NANG PASALITA", ["Pumili ng <b>isang susing salita</b>.", "Gamitin ito sa <b>sariling payak na pangungusap</b> at sabihin sa katabi."]);
              doneButton(b, "✅ Nagawa ko na", () => done());
            });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa sa Mahahalagang Pag-unawa", title: "Taunang Pambansang Paligsahan sa Pagtula!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang patalastas nang may <b>tatas</b>, <b>damdamin</b>, at <b>tamang bilis</b>! Babasahin ko muna, saka kayo ang <b>sabay-sabay</b> na babasa. 📖");
          b.appendChild(el("div", "note", "🗣️ <b>Tip sa pagbasa ng patalastas:</b> Basahin nang may <b>sigla</b> ang pamagat at ang slogan — ang patalastas ay <b>nanghihikayat</b>, kaya dapat <b>masigla</b> ang boses!"));
          adPoster(b, AD_TULA);
          doneButton(b, "✅ Nabasa na namin nang may damdamin", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Hanapin natin ang <b>mahahalagang detalye</b> ng patalastas gamit ang mga tanong na <b>Ano? Sino? Saan? Kailan? Paano?</b> at <b>Ano ang gantimpala?</b>");
          why(b, "Ang limang tanong na ito ang <b>susi</b> para makuha ang buong impormasyon ng anumang patalastas — para alam natin kung <b>paano sumali</b> at <b>hindi tayo mahuli</b>!");
          adPoster(b, AD_TULA);
          detailOrganizer(b, [
            { k: "🎤 ANO?", opts: ["Paligsahan sa pagtula", "Paligsahan sa pag-awit", "Paligsahan sa pagguhit"], a: 0 },
            { k: "👧 SINO?", opts: ["Mag-aaral sa Baitang 3–6", "Mga guro lamang", "Mga magulang"], a: 0 },
            { k: "📍 SAAN?", opts: ["Entablado ng Plaza ng Bayan", "Sa palengke", "Sa ospital"], a: 0 },
            { k: "📅 KAILAN?", opts: ["Ika-15 ng Agosto, 8:00 n.u.", "Ika-25 ng Disyembre", "Tuwing Linggo"], a: 0 },
            { k: "📝 PAANO?", opts: ["Magpalista sa guro bago mag-Agosto 10", "Pumunta nang walang paalam", "Magbayad sa tindahan"], a: 0 },
            { k: "🏆 GANTIMPALA?", opts: ["₱3,000 at medalya sa una", "Walang gantimpala", "Isang kahon ng kendi"], a: 0 },
          ], () => {
            b.appendChild(el("div", "remember-card", `
              <div>🔍 <b>Limang Mahahalagang Detalye:</b> <b>Ano? Sino? Saan? Kailan? Paano?</b></div>
              <div>🏆 Minsan may dagdag na detalye tulad ng <b>gantimpala</b>, <b>oras</b>, o <b>dapat dalhin</b>.</div>`));
            owlSay("natatawa", "🎉 Nakuha mo ang lahat ng <b>mahahalagang detalye</b>!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🏕️", kicker: "Pagpapaunlad at Pagpapalalim", title: "Paanyaya: BSP at GSP Day Camp",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Suriin natin ang isa pang patalastas — isang <b>paanyaya</b>! Basahin ito nang may <b>sigla</b>. 🏕️");
          adPoster(b, AD_CAMP);
          mcqSeries(b, [
            { q: "📰 Anong <b>uri</b> ng patalastas ang paanyayang ito (nakasulat sa papel)?", opts: ["Nakalimbag", "Pasalita", "Wala sa nabanggit"], a: 0,
              ex: "Ito ay <b>nakalimbag</b> — nakasulat o nakaimprenta. Pero ibabahagi rin ito sa <b>radyo</b> (pasalita) at <b>social media</b> (digital)!" },
            { q: "📅 <b>Kailan</b> ang Day Camp?", opts: ["Ika-20 ng Setyembre", "Ika-15 ng Agosto", "Tuwing Sabado"], a: 0, ex: "<b>Ika-20 ng Setyembre</b>, 7:00 n.u. hanggang 4:00 n.h." },
            { q: "🎒 <b>Paano</b> sumali?", oneCol: true, opts: ["Magpalista kay Gng. Reyes at dalhin ang kailangan", "Pumunta sa palengke", "Tumawag sa radyo"], a: 0, ex: "Magpalista kay <b>Gng. Reyes</b> at dalhin ang uniporme, baon, tubig, at pahintulot ng magulang." },
          ], "Suriin", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Paano <b>nakatutulong</b> ang bawat uri ng patalastas sa pagkuha natin ng impormasyon?");
          flipCards(b, [
            { big: "📰", t: "NAKALIMBAG", back: "Maaaring <b>basahin muli</b> anumang oras. Nakikita ang <b>lahat ng detalye</b>." },
            { big: "📻", t: "PASALITA", back: "<b>Mabilis</b> maabot ang maraming tao, kahit ang <b>hindi pa marunong bumasa</b>." },
            { big: "📱", t: "DIGITAL / SOCIAL MEDIA", back: "Mabilis <b>maibahagi</b> at maaaring may <b>larawan at video</b>." },
          ], () => {
            b.appendChild(el("div", "note", "⚠️ <b>Tandaan:</b> Hindi lahat ng patalastas ay tama. Maging <b>responsable</b> — suriin muna kung <b>totoo</b> ang impormasyon at <b>sino</b> ang naglabas nito."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Limang Pangkat, Limang Gawain",
    render(body, complete) {
      const DENGUE = [
        { s: "Search and destroy", f: "Hanapin at sirain ang pinamumugaran ng lamok (hal. stagnant na tubig).", e: "🔎🪣" },
        { s: "Secure self-protection", f: "Protektahan ang sarili: mahabang manggas, kulambo, pantaboy ng lamok.", e: "👕🛏️" },
        { s: "Seek early consultation", f: "Magpatingin agad sa health center kapag may lagnat.", e: "🏥🤒" },
        { s: "Support fogging/spraying", f: "Suportahan ang fogging kung may pagkalat ng dengue sa lugar.", e: "💨🦟" },
        { s: "Sustain hydration", f: "Uminom ng sapat na tubig, lalo na kung may sakit.", e: "💧🥤" },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Hahatiin ang klase sa <b>limang pangkat</b>. <b>Pangkat 1:</b> Punan ang <b>detalye</b> ng pabatid sa madla!");
          why(b, "Bawat pangkat ay may <b>ibang gawain</b>, pero iisa ang layunin: <b>maunawaan at masuri nang responsable</b> ang impormasyon mula sa patalastas.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 1 · Pabatid sa Madla"));
          adPoster(b, AD_PABATID);
          detailOrganizer(b, [
            { k: "💧 ANO?", opts: ["Mawawalan ng tubig", "Mawawalan ng kuryente", "May pista"], a: 0 },
            { k: "🏘️ SINO?", opts: ["Residente ng Purok 1–4", "Mga guro", "Mga turista"], a: 0 },
            { k: "📅 KAILAN?", opts: ["Sabado, 8:00 n.u.–5:00 n.h.", "Lunes ng gabi", "Buong linggo"], a: 0 },
            { k: "🪣 PAANO?", opts: ["Mag-ipon ng sapat na tubig", "Bumili ng kendi", "Matulog nang maaga"], a: 0 },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 2:</b> Iulat ang <b>5S kontra dengue</b> — isang patalastas pangkalusugan! Itugma ang bawat <b>S</b> sa kahulugan nito.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 2 · 5S Kontra Dengue 🦟"));
          if (DENGUE_VIDEO) {
            b.appendChild(el("div", "sub-text", "🎬 Panoorin muna ang <b>patalastas kontra dengue</b>:"));
            const vwrap = el("div", "story-video");
            const v = el("video");
            v.src = DENGUE_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
            v.setAttribute("controlsList", "nodownload");
            vwrap.appendChild(v); b.appendChild(vwrap);
            const prev = body._cleanup;
            body._cleanup = () => { try { v.pause(); } catch (e) {} if (prev) prev(); };
          }
          tapPair(b, DENGUE.map(D => ({ a: `${D.e} ${D.s}`, b: D.f })), () => {
            b.appendChild(el("div", "note", "🦟 Ang <b>5S</b> ay paalala mula sa <b>Kagawaran ng Kalusugan (DOH)</b>. Ito ay patalastas na <b>nagbibigay ng impormasyon</b> para <b>protektahan</b> ang ating kalusugan."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkat 3:</b> <b>Iarte</b> ang isang patalastas! Narito ang halimbawang iskrip. 🎭");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 3 · Iarte ang Patalastas"));
          b.appendChild(el("div", "ad-poster tv", `
            <div class="ad-head">🎬 “GULAY PARA SA LAKAS!”</div>
            <div class="ad-body script">
              <p><b>Bata 1:</b> (pagod) “Hay, nanghihina ako…”</p>
              <p><b>Bata 2:</b> “Kumain ka ng sinabawang gulay! Ako, araw-araw kumakain nito.”</p>
              <p><b>Bata 1:</b> (kumain, biglang sumigla) “Wow! Ang lakas ko na!”</p>
              <p><b>Lahat:</b> “Makulay ang buhay sa sinabawang gulay!” 🥬</p>
            </div>`));
          panuto(b, "📋 PARA SA PANGKAT 3", ["Hatiin ang mga papel sa pangkat.", "Magsanay nang <b>limang minuto</b>.", "Iarte ang patalastas nang may <b>damdamin</b> at <b>malinaw na boses</b>."]);
          doneButton(b, "✅ Naiarte na ng Pangkat 3", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 4:</b> <b>Gumuhit ng telebisyon</b> at sumulat ng pangungusap tungkol sa <b>kahalagahan ng patalastas</b>. 📺");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 4 · Iguhit at Isulat"));
          b.appendChild(el("div", "tv-frame", `<div class="tv-screen">“Mahalaga ang patalastas dahil <b>nagbibigay ito ng impormasyon</b> na kailangan ng mga mamamayan.”</div><div class="tv-stand"></div>`));
          panuto(b, "📋 PARA SA PANGKAT 4", ["Gumuhit ng <b>telebisyon</b> sa manila paper.", "Sa loob ng screen, isulat ang isang <b>pangungusap</b> kung <b>bakit mahalaga ang patalastas</b>.", "Ipakita at basahin ito sa klase."]);
          doneButton(b, "✅ Naipakita na ng Pangkat 4", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pangkat 5:</b> Ilista ang <b>mabuti</b> at <b>hindi mabuting dulot</b> ng patalastas. I-tap ang tamang kahon!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 5 · Mabuti o Hindi Mabuti?"));
          sortBins(b, [
            { t: "Nagbibigay ng mahalagang impormasyon", bin: 0 },
            { t: "Nagpapaalala tungkol sa kalusugan", bin: 0 },
            { t: "Tumutulong pumili ng produkto o serbisyo", bin: 0 },
            { t: "Maaaring may maling impormasyon", bin: 1 },
            { t: "Maaaring pinalalaki ang galing ng produkto", bin: 1 },
            { t: "Nahihikayat bumili ng hindi naman kailangan", bin: 1 },
          ], ["👍 Mabuting Dulot", "👎 Hindi Mabuting Dulot"], () => {
            b.appendChild(el("div", "remember-card", `
              <div>🧠 <b>Responsableng Pagsusuri ng Impormasyon</b> — bago maniwala sa patalastas, itanong:</div>
              <div>✅ <b>Totoo ba ito?</b> &nbsp; 👤 <b>Sino ang naglabas nito?</b> &nbsp; 🤔 <b>Kailangan ko ba talaga ito?</b></div>`));
            owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏 Tandaan: maging <b>matalino</b> at <b>responsable</b> sa pagbasa ng patalastas.");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Detalye ng Patalastas",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain: “Detalye ng Patalastas.”</b> Pumili ng <b>isang patalastas</b> na babasahin mo.");
          why(b, "Ngayon, <b>ikaw na mag-isa</b> ang maghahanap ng limang detalye. Dito makikita ng guro kung <b>kaya mo na</b> o kailangan mo pa ng gabay.");
          const pick = el("div", "chips");
          const area = el("div");
          [["🎤 Paligsahan sa Pagtula", AD_TULA], ["🏕️ Paanyaya sa Day Camp", AD_CAMP]].forEach(([lbl, ad]) => {
            const c = el("button", "chip", lbl);
            c.onclick = () => {
              if (pick.dataset.done) return;
              pick.dataset.done = "1"; sfx("pop"); c.classList.add("on");
              adPoster(area, ad);
              area.appendChild(el("div", "note", "📋 <b>Graphic organizer:</b> Isulat sa papel ang <b>Ano, Sino, Saan, Kailan,</b> at <b>Paano</b>. Maaari mo ring i-type dito. Maaaring <b>magtanong sa kapareha</b> o <b>sumagot muna nang pasalita</b>."));
              const org = el("div", "go-grid write");
              const ins = ["🎤 ANO?", "👤 SINO?", "📍 SAAN?", "📅 KAILAN?", "📝 PAANO?"].map(k => {
                const box = el("div", "go-box", `<div class="go-k">${k}</div>`);
                const t = el("input", "hw-in"); t.placeholder = "Isulat ang detalye…";
                box.appendChild(t); org.appendChild(box); return t;
              });
              area.appendChild(org);
              area.appendChild(el("div", "task-help", `<div><b>🗂️ Word bank:</b> paligsahan · pagtula · day camp · mag-aaral · iskawt · entablado · oval · Agosto · Setyembre · magpalista</div>`));
              area.appendChild(el("div", "sub-text", "✍️ Sumulat ng <b>isang pangungusap</b> kung <b>bakit mahalagang basahin nang mabuti</b> ang patalastas:"));
              const why1 = el("textarea", "write"); why1.rows = 2; why1.placeholder = "Mahalagang basahin nang mabuti ang patalastas dahil …";
              area.appendChild(why1);
              const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
              area.appendChild(chk);
              const cb = chk.querySelector("input");
              const row = el("div", "btn-row");
              const btn = el("button", "btn btn-next", "✅ Tapos na ang aking Gawain");
              btn.onclick = () => {
                const typed = ins.every(t => t.value.trim()) && why1.value.trim().split(/\s+/).length >= 4;
                if (!typed && !cb.checked) { showToast("Punan ang limang detalye at ang pangungusap, o lagyan ng tsek kung nasa papel na."); return; }
                localStorage.setItem(K("gawain"), JSON.stringify({ ad: lbl, d: ins.map(t => t.value.trim()), why: why1.value.trim(), paper: cb.checked }));
                sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); why1.disabled = true; cb.disabled = true;
                setDone("gawain_done");
                owlSay("natatawa", "Mahusay! 🎉 Nahanap mo ang <b>limang detalye</b> nang mag-isa!");
                done();
              };
              row.appendChild(btn); area.appendChild(row);
              scrollDown(body);
            };
            pick.appendChild(c);
          });
          b.appendChild(pick); b.appendChild(area);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "📝", kicker: "Paglalapat", title: "Ang Aking Reaksiyon sa Patalastas",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Paglalapat:</b> Sumulat ng <b>maikling talata</b> tungkol sa iyong <b>karanasan o reaksiyon</b> sa isang patalastas na napanood, narinig, o nabasa mo. ✍️");
      why(body, "Iniuugnay natin ang aralin sa <b>sarili mong karanasan</b> — dahil araw-araw tayong nakakakita ng patalastas sa TV, radyo, at social media.");
      panuto(body, "📋 PANUTO", [
        "Pumili ng <b>isang patalastas</b> (hal. ang awit tungkol sa gulay, ang paligsahan sa pagtula, o ang 5S kontra dengue).",
        "Sumulat ng <b>3 pangungusap</b>: <b>Anong patalastas</b> ito? <b>Ano ang naramdaman o natutuhan</b> mo? <b>Ano ang gagawin</b> mo dahil dito?",
      ]);
      body.appendChild(el("div", "task-help", `
        <div><b>💬 Sentence starters:</b><br>“Ang patalastas na napanood ko ay tungkol sa ______.”<br>“Naramdaman ko na ______.”<br>“Dahil dito, ______.”</div>
        <div><b>📝 Halimbawa:</b><br>“Ang patalastas na napanood ko ay tungkol sa sinabawang gulay. Natuwa ako dahil makukulay ang mga gulay. Dahil dito, kakain na ako ng gulay araw-araw.”</div>`));
      const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Ang patalastas na napanood ko ay tungkol sa …";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
      body.appendChild(chk);
      const cb = chk.querySelector("input");
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
      btn.onclick = () => {
        const sentences = ta.value.split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 3).length;
        if (sentences < 3 && !cb.checked) { showToast("Sumulat ng kahit 3 pangungusap, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("talata"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("paglalapat_done");
        owlSay("natatawa", "Napakaganda! 🎉 Basahin ang iyong talata nang may <b>damdamin</b> kapag tinawag.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL.
      // Susi: 1-B, 2-A, 3-A, 4-anumang angkop (ano/sino/saan/kailan/paano/oras/gantimpala),
      //       5-anumang makatuwirang sagot (nagbibigay ng impormasyon, paalala, o gabay sa pagpili)
      const MC = [
        { q: "Ang patalastas ay ginagamit upang ____.", opts: ["magtago ng impormasyon", "magpabatid o manghikayat", "magbilang ng tao"], ans: 1 },
        { q: "Alin ang halimbawa ng nakalimbag na patalastas?", opts: ["poster", "awit sa radyo", "usapan sa daan"], ans: 0 },
        { q: "Sa patalastas na “Paligsahan sa Pagtula,” anong detalye ang sinasagot ng tanong na “Saan?”", opts: ["lugar", "oras", "gantimpala"], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(MC.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Basahin at <b>piliin o isulat</b> ang tamang sagot. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Basahin at piliin/isulat ang tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", "Nasagutan: 0 / 5");
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      let open4, open5;
      const upd = () => {
        const n = picks.filter(p => p !== null).length + (open4.value.trim() ? 1 : 0) + (open5.value.trim() ? 1 : 0);
        progress.textContent = `Nasagutan: ${n} / 5`;
        submit.disabled = n < 5;
      };
      MC.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> ${Q.q}`));
        const opts = el("div", "opts one");
        Q.opts.forEach((t, k) => {
          const bt = el("button", "opt", `<span class="letter">${letters[k]}</span><span>${t}</span>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = k;
            opts.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered"); upd();
          };
          opts.appendChild(bt);
        });
        item.appendChild(opts);
        item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      const mkOpen = (n, q, ph) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${n}.</span> ${q}`));
        const t = el("input", "hw-in wide"); t.placeholder = ph;
        t.oninput = () => { item.classList.toggle("answered", !!t.value.trim()); upd(); };
        item.appendChild(t);
        item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
        return t;
      };
      open4 = mkOpen(4, "Isulat ang isang mahalagang detalye na dapat hanapin sa patalastas.", "hal. …");
      open5 = mkOpen(5, "Bakit mahalaga ang patalastas?", "Mahalaga ang patalastas dahil …");
      body.appendChild(sheet);
      body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        const items = [...sheet.children];
        MC.forEach((Q, i) => {
          const item = items[i], os = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          os.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; os[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { os[picks[i]].classList.add("wrong"); os[Q.ans].classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`; }
        });
        // Bilang 4: anumang angkop na detalye
        const a4 = open4.value.toLowerCase();
        const ok4 = /\b(ano|sino|saan|kailan|paano|oras|gantimpala|lugar|petsa|araw|premyo|presyo|layunin|produkto)\b/.test(a4);
        // Bilang 5: anumang makatuwirang sagot (kahit 3 salita)
        const a5 = open5.value.trim();
        const ok5 = a5.split(/\s+/).length >= 3;
        [[open4, ok4, "ano / sino / saan / kailan / paano / oras / gantimpala"], [open5, ok5, "Nagbibigay ito ng impormasyon, paalala, o gabay sa pagpili."]].forEach(([inp, ok, key]) => {
          inp.disabled = true;
          const fb = inp.parentElement.querySelector(".feedback");
          if (ok) { score++; fb.className = "feedback good"; fb.innerHTML = `✅ Tama! <small>(Halimbawang sagot: ${key})</small>`; }
          else { fb.className = "feedback bad"; fb.innerHTML = `❌ Halimbawang tamang sagot: <b>${key}</b>`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-A, 4-Anumang angkop, 5-Anumang makatuwirang sagot</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan ang limang detalye: <b>Ano? Sino? Saan? Kailan? Paano?</b>`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Patalastas sa Aming Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, <b>isasanay mo nang mag-isa</b> ang paghahanap ng detalye sa <b>tunay na patalastas</b> — sa TV, radyo, diyaryo, o internet.");
      panuto(body, "📋 PANUTO", [
        "<b>Manood o magbasa</b> ng isang <b>ligtas at angkop</b> na patalastas sa bahay (kasama ang magulang).",
        "Isulat ang <b>Ano, Sino,</b> at <b>Saan/Kailan/Paano</b> kung mayroon.",
        "Sumulat ng <b>isang pangungusap</b> kung ano ang <b>natutuhan o naunawaan</b> mo mula rito.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["🎤 ANO?", "👤 SINO?", "📍 SAAN / 📅 KAILAN / 📝 PAANO?"].map((k, i) => {
        const box = el("div", "go-box", `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      body.appendChild(el("label", "hw-label", "💡 Ang natutuhan ko:"));
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Natutuhan ko na …"; ta.value = saved.learn || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ta.value.trim()) && !cb.checked) { showToast("Isulat kahit ang ANO at ang natutuhan mo, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), learn: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: maging <b>matalino at responsable</b> sa bawat patalastas na makikita mo. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Awit at Patalastas",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Paligsahan sa Pagtula",
    "parts": [
      2,
      3
    ]
  },
  {
    "icon": "🏕️",
    "kicker": "Himpilan 3 · Pagpapalalim",
    "title": "Paanyaya at Pangkatang Gawain",
    "parts": [
      4,
      5
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Detalye ng Patalastas",
    "parts": [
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mo ang PATALASTAS at ang limang mahahalagang detalye nito: Ano? Sino? Saan? Kailan? Paano? Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 6 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w6_d1" });
});
