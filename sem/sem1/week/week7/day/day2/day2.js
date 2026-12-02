// =====================================================================
// LINGGO 7 · ARAW 2 — "Kongklusyon at Mensahe" (Patalastas at Balita)
// DLL Filipino 3 (MATATAG), Unang Termino — Ikalawang Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula    — "Ano ang ipinahihiwatig ng larawan?" (pista, patalastas);
//                   magkasalungat na salita (5 pares) + pangungusap + sight words
//   2 Aralin      — kongklusyon, mensahe, ebidensiya; 2 posibleng mensahe; layunin;
//                   patalastas "Paligsahan sa Pagguhit" + "Hindi siya maaaring sumali dahil ___"
//   3 Pagpapalalim — balitang "Masayang Pista sa Barangay San Isidro" + frame ng mensahe
//                   + paggalang sa iba't ibang paniniwala; pangkatang pagganap (3 pangkat)
//   4 Gawain      — "Kongklusyon at Mensahe News Desk" + pagninilay (differentiated)
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-A,3-B,4-A,5-A) + takdang-aralin
// PANSAMANTALA ang patalastas at balita — palitan kapag may opisyal na teksto.
// =====================================================================

const WEEK_NUM = 7;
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
function goBack() { window.location.href = "../../week7.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO KUNEHO (rabbit). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang kuneho.
  owl:  { name: "Guro Kuneho", emoji: "🐰",
          img: (e) => `${ASSETS}expressions/rabbit-${({ masaya: "natutuwa", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                          natatawa: "natatawa", nagulat: "nalilito", natutuwa: "natutuwa", mahiyain: "mahiyain" })[e] || "natutuwa"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
  pido: { name: "Pido (kaklase)", img: (e) => `${ASSETS}expressions/fox-${e || "masaya"}.png`, emoji: "🦊" },
  oli:  { name: "Oli (kaklase)", img: (e) => `${ASSETS}expressions/owl-${e || "masaya"}.png`, emoji: "🦉" },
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
// Mga helper para sa nilalaman
// =====================================================================
// NILALAMAN — LINGGO 7 · ARAW 2
// =====================================================================

// ---------------------------------------------------------------------
// PATALASTAS AT BALITA — PANSAMANTALANG teksto (batay sa DLL).
// Palitan ng opisyal na teksto mula sa guro/LAS kapag mayroon na.
// ---------------------------------------------------------------------
const AD_GUHIT = {
  color: "green", head: "🎨 PALIGSAHAN SA PAGGUHIT! 🖍️", sub: "Buwan ng Kalikasan · Paaralang Elementarya ng San Isidro",
  lines: [
    "Tema: “Ang Malinis at Luntiang Barangay”",
    "Para lamang sa mga mag-aaral ng Baitang 3.",
    "Kailan: Biyernes, Oktubre 9, 1:00 n.h.",
    "Saan: Silid-aklatan ng paaralan",
    "Dalhin: krayola o kulay na lapis (may bond paper na ibibigay)",
    "Makipag-ugnayan kay Gng. Dela Cruz, tagapayo ng Baitang 3.",
  ],
};
const NEWS_TITLE = "Masayang Pista sa Barangay San Isidro";
const NEWS_DATELINE = "Balita · San Isidro, Iloilo";
const NEWS_PARAS = [
  "Masayang ipinagdiwang ng mga taga-Barangay San Isidro ang kanilang taunang pista noong Sabado.",
  "Nagsimula ang araw sa isang parada. Sumayaw ang mga bata at matatanda sa kalsada habang tumutugtog ang banda.",
  "Bago ang pista, <b>nagtulungan ang buong komunidad</b> sa paglilinis ng plaza at paglalagay ng makukulay na banderitas.",
  "Iba-iba ang paniniwala ng mga pamilya sa barangay, ngunit <b>lahat ay inanyayahan</b> at <b>iginalang</b> ang bawat isa. May nagdasal sa simbahan, at may nagdiwang sa kani-kanilang paraan.",
  "Ayon kay Kapitan Reyes, “Ang pista ay panahon ng <b>pagkakaisa</b> at <b>paggalang</b> sa isa't isa.”",
];

// Balita — ipinapakita bilang pahina ng pahayagan
function newsCard(parent) {
  const st = el("div", "story news");
  st.innerHTML = `<div class="story-author">${NEWS_DATELINE}</div><div class="story-title">📰 ${NEWS_TITLE}</div>
    <div class="story-art">🎉🥁🏮</div>` + NEWS_PARAS.map(p => `<p>${p}</p>`).join("");
  parent.appendChild(st);
  return st;
}

function noticeBoard(parent, N, tappable) {
  const card = el("div", `ad-poster notice ${N.color}`, `
    <div class="ad-head">${N.head}</div>
    <div class="ad-sub">${N.sub}</div>`);
  const bodyEl = el("div", "ad-body");
  N.lines.forEach((t, i) => {
    const ln = el("div", "notice-line" + (tappable ? " tap" : ""), `<span class="nl-dot">${i + 1}</span><span>${t}</span>`);
    ln.dataset.i = i;
    bodyEl.appendChild(ln);
  });
  card.appendChild(bodyEl);
  parent.appendChild(card);
  return card;
}

// Pagpili ng pangungusap na EBIDENSIYA (i-tap para salungguhitan).
// lines: [text], ok: index/indices ng tama
function tapEvidence(parent, cfg, onDone) {
  const box = el("div", "evidence-box");
  qText(box, cfg.q);
  box.appendChild(el("div", "sub-text", cfg.sub || "I-tap ang pangungusap para <u>salungguhitan</u> ito."));
  const okSet = new Set([].concat(cfg.ok));
  let done = false;
  cfg.lines.forEach((t, i) => {
    const b = el("button", "ev-line", t);
    b.onclick = () => {
      if (done) return;
      if (okSet.has(i)) {
        done = true; sfx("correct");
        b.classList.add("right");
        box.querySelectorAll(".ev-line").forEach(x => x.disabled = true);
        box.appendChild(el("div", "feedback good", "✅ Tama! " + (cfg.explain || "")));
        owlSay("natatawa", "✅ <b>Tama!</b> " + (cfg.explain || "Iyan ang ebidensiya!"));
        onDone && onDone();
      } else {
        sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
        owlSay("nag-iisip", cfg.hint ? `Hmm, hindi iyan ang pinakamalinaw na ebidensiya. 💡 ${cfg.hint}` : "Hmm, basahin muli. Aling pangungusap ang <b>nagpapatunay</b>?");
      }
      scrollDown(parent.closest(".stage-body") || parent);
    };
    box.appendChild(b);
  });
  parent.appendChild(box);
}

// Graphic organizer: bawat kahon ay pinupunan sa pagpili ng tamang sagot.
// slots: [{ k: "PAKSA", opts: [...], a: 0 }]
function detailOrganizer(parent, slots, onDone) {
  const org = el("div", "go-grid");
  parent.appendChild(org);
  let filled = 0;
  slots.forEach(S => {
    const box = el("div", "go-box" + (S.wide ? " wide" : ""), `<div class="go-k">${S.k}</div><div class="go-v">?</div>`);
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
          showToast("Basahin muli ang teksto. 🔎");
        }
      };
      chips.appendChild(c);
    });
    box.appendChild(chips);
    org.appendChild(box);
  });
}


// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Balita"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Paano Bumuo ng Kongklusyon?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano bumuo ng <b>kongklusyon</b> at hanapin ang <b>mensahe</b> — hakbang-hakbang! 🔍",
  steps: [
    { h: "Kongklusyon o Mensahe?",
      cols: [
        { t: "🔍 Kongklusyon", items: ["<b>ebidensiya + pag-iisip → pasya</b>", "Sagot sa: <b>Ano ang masasabi ko batay sa nabasa?</b>"] },
        { t: "💌 Mensahe", items: ["<b>aral o mahalagang kaisipan</b> ng buong teksto", "Sagot sa: <b>Ano ang itinuturo nito?</b>"] },
      ] },
    { h: "Mga Hakbang sa Pagbuo ng Kongklusyon",
      list: [
        "Basahin nang mabuti ang teksto o patalastas.",
        "Hanapin ang <b>ebidensiya</b> — ang mga totoong nakasulat.",
        "Ihambing ito sa <b>sitwasyon</b> na pinag-uusapan.",
        "Magpasya, at simulan sa <b>“Kaya…”</b>: “Kaya, hindi siya maaaring sumali.”",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "📎 “Para lamang sa <mark>Baitang 3</mark>.” Si Carlo ay nasa <mark>Baitang 4</mark>.", n: "🔍 Kongklusyon: <b>Hindi maaaring sumali si Carlo.</b>" },
        { s: "📎 <mark>Basa ang kalsada</mark> at <mark>may payong</mark> ang mga tao.", n: "🔍 Kongklusyon: <b>Umulan kanina.</b>" },
      ] },
    { h: "Paano Hanapin ang Mensahe?",
      list: [
        "Isipin ang <b>buong</b> teksto, hindi lang isang bahagi.",
        "Itanong: <b>Ano ang aral</b> na para sa lahat?",
        "Hal. Balitang nagtulungan ang barangay sa pista → <b>Mahalaga ang pagtutulungan.</b>",
      ] },
    { h: "Mga Salitang Magkasalungat",
      html: "Kasama rin sa aralin ang mga <b>magkasalungat</b> — magkabaligtad ang kahulugan: <b>maingay ↔ tahimik</b>, <b>malinis ↔ marumi</b>, <b>maaga ↔ huli</b>." },
    { h: "Subukan Natin", q: "Patalastas: “<b>Dalhin ang sariling krayola</b> at papel.” Walang krayola si Mia. Ano ang <b>kongklusyon</b>?",
      opts: ["Kailangan niyang magdala o humiram ng krayola", "Hindi na kailangan ng krayola", "Bibigyan siya agad ng premyo"], a: 0, oneCol: true,
      ex: "Batay sa <b>ebidensiya</b> (dalhin ang krayola), kailangan niya ito.", hint: "Ano ang sinasabi ng patalastas na dapat dalhin?" },
  ],
  tandaan: "<b>Kongklusyon</b> = ebidensiya + pag-iisip → pasya. <b>Mensahe</b> = aral ng buong teksto. Laging ibatay sa <b>ebidensiya</b>, hindi sa hula.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🔍", t: "Kongklusyon", d: "Pasya na nabuo mula sa <b>ebidensiya</b> at pag-iisip." },
    { icon: "📎", t: "Ebidensiya", d: "Ang <b>totoong nakasulat</b> sa teksto na batayan ng sagot.", ex: "“Para lamang sa Baitang 3.”" },
    { icon: "💌", t: "Mensahe", d: "Ang <b>aral</b> o mahalagang kaisipan ng buong teksto." },
    { icon: "↔️", t: "Magkasalungat", d: "Magkabaligtad ang kahulugan.", ex: "maingay ↔ tahimik" },
    { icon: "💬", t: "Reaksiyong May Batayan", d: "Sabihin ang opinyon at ang <b>dahilan</b>: “Mabuti ito <b>dahil</b>…”" },
  ],
  qs: [
    { q: "Ano ang kasalungat ng <b>malinis</b>?", opts: ["marumi", "maayos", "maganda"], a: 0, ex: "<b>malinis ↔ marumi</b>" },
    { q: "Basa ang lupa at may mga lusak sa daan. Ano ang kongklusyon?", opts: ["Umulan kanina", "Napakainit ng araw", "May pista sa bayan"], a: 0,
      ex: "Ang <b>basang lupa</b> ay ebidensiya ng ulan." },
    { q: "Nagtulungan ang buong barangay sa paghahanda ng pista. Ano ang mensahe?", oneCol: true,
      opts: ["Mahalaga ang pagtutulungan", "Mas mabuting mag-isa", "Huwag dumalo sa pista"], a: 0, ex: "<b>Pagtutulungan</b> ang aral." },
    { q: "Alin ang reaksiyong may batayan?", oneCol: true,
      opts: ["“Natuwa ako dahil malinis na ang plasa.”", "“Ewan ko.”", "“Ayoko lang.”"], a: 0, ex: "May <b>dahilan</b> ang reaksiyon." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Ano ang Ipinahihiwatig ng Larawan?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw muli! 🌞 Ako si <b>Guro Kuneho</b>. Kahapon, natutuhan natin ang <b>babala at ulat-panahon</b>. Ngayon, pag-aaralan natin ang <b>patalastas at balita</b>!");
          why(b, "Ang larawan ay may <b>sinasabi</b> kahit walang salita. Kapag tinitingnan natin ang mga <b>palatandaan</b> (clues), nakabubuo tayo ng <b>kongklusyon</b> — iyan ang gagawin natin ngayon!");
          b.appendChild(el("div", "picture-photo", `<img src="${ASSETS}week7/festival.jpg" alt="Larawan 1"
            onerror="this.outerHTML='<div class=&quot;ps-row&quot;>🏮 🥁🎺 💃🕺 🍢</div>'"><div class="ps-cap">Larawan 1</div>`));
          mcq(b, { q: "🖼️ Ano ang <b>ipinahihiwatig</b> ng Larawan 1?", oneCol: true,
            opts: ["May pista o pagdiriwang (festival) sa bayan", "May malakas na bagyo", "Nagsasara ang mga tindahan"], answer: 0,
            explain: "May <b>banderitas</b>, mga <b>mananayaw na naka-kostyum</b>, at <b>tambol</b> — mga palatandaan ng <b>pista</b>!",
            hint: "Tingnan ang mga palatandaan: banderitas, kostyum, tambol, sayaw…",
            onDone: () => done() });
        },
        (b, done) => {
          b.appendChild(el("div", "picture-photo poster", `<img src="${ASSETS}week7/patalastas.jpg" alt="Larawan 2"
            onerror="this.outerHTML='<div class=&quot;ps-row&quot;>📣 PROMO! 🥤🍞🍝</div>'"><div class="ps-cap">Larawan 2</div>`));
          mcq(b, { q: "🖼️ Ano naman ang <b>ipinahihiwatig</b> ng Larawan 2?", oneCol: true,
            opts: ["Isa itong patalastas na nanghihikayat bumili ng meryenda dahil mas mura ang presyo", "Isa itong babala sa bagyo", "Isa itong kuwento tungkol sa hayop"], answer: 0,
            explain: "Ang <b>₱250</b> (mula ₱610) at <b>“Limited time offer only!”</b> ay nagpapakitang ito ay <b>patalastas</b> na nanghihikayat bumili.",
            hint: "Tingnan ang presyo at ang mga salitang “HURRY!” at “Limited time offer.”",
            onDone: () => {
              b.appendChild(el("div", "note", "🗣️ <b>Para sa klase:</b> Ipasabi sa ilang mag-aaral kung <b>anong palatandaan</b> ang nakita nila sa larawan."));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "↔️", kicker: "Balik-aral at Talasalitaan", title: "Mga Salitang Magkasalungat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>magkasalungat</b> na salita ay may <b>magkabaligtad</b> na kahulugan. Itapat ang bawat salita sa kasalungat nito!");
          b.appendChild(el("div", "def-card small", "↔️ <b>Magkasalungat</b> — mga salitang <b>magkabaligtad</b> ang kahulugan.<br><i>Hal. mainit ↔ malamig</i>"));
          why(b, "Madalas gumamit ng magkasalungat ang <b>patalastas at balita</b> para ipakita ang <b>pagbabago</b> — hal. “Dati <b>marumi</b>, ngayon <b>malinis</b> na!”");
          tapPair(b, [
            { a: "💪 malakas", b: "mahina" }, { a: "🐘 malaki", b: "maliit" }, { a: "😠 masama", b: "mabuti" },
            { a: "🗑️ marumi", b: "malinis" }, { a: "📢 maingay", b: "tahimik" },
          ], () => {
            owlSay("natatawa", "Mahusay! 🎉 Naitapat mo ang <b>limang pares</b> ng magkasalungat!");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Gamitin natin ang magkasalungat sa <b>pangungusap</b>. Piliin ang <b>kasalungat</b> ng salitang may salungguhit!");
          mcqSeries(b, [
            { pre: "🎉 Noong pista, <u>maingay</u> ang plaza. Pagsapit ng gabi, naging ______ ito.", q: "Kasalungat ng <b>maingay</b>:", opts: ["tahimik", "magulo", "masaya"], a: 0, ex: "<b>maingay ↔ tahimik</b>" },
            { pre: "🌀 <u>Malakas</u> ang hangin kahapon. Ngayon, ______ na lamang ito.", q: "Kasalungat ng <b>malakas</b>:", opts: ["mahina", "mabilis", "malamig"], a: 0, ex: "<b>malakas ↔ mahina</b>" },
            { pre: "🧹 <u>Marumi</u> ang kalsada pagkatapos ng baha, kaya nilinis namin ito hanggang maging ______.", q: "Kasalungat ng <b>marumi</b>:", opts: ["malinis", "maputik", "malapad"], a: 0, ex: "<b>marumi ↔ malinis</b>" },
            { pre: "🙏 <u>Masama</u> ang manukso ng kaklase. ______ ang gumalang sa kapwa.", q: "Kasalungat ng <b>masama</b>:", opts: ["Mabuti", "Maingay", "Malaki"], a: 0, ex: "<b>masama ↔ mabuti</b>" },
            { pre: "🎈 <u>Malaki</u> ang lobo ni Ana, pero ______ ang lobo ni Ben.", q: "Kasalungat ng <b>malaki</b>:", opts: ["maliit", "mataas", "mabigat"], a: 0, ex: "<b>malaki ↔ maliit</b>" },
          ], "Pangungusap", () => {
            b.appendChild(el("div", "hfw-row", ["pista", "patalastas", "balita", "komunidad", "paggalang", "pagdiriwang", "sumali", "baitang"].map(w => `<span>${w}</span>`).join("")));
            b.appendChild(el("div", "note", "📢 Ito ang mga <b>sight words / high-frequency words</b> na makikita natin sa babasahin ngayon. Basahin nang <b>sabay-sabay</b>!"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🧠", kicker: "Paglalahad", title: "Kongklusyon at Mensahe",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>dalawang mahalagang salita</b> ngayon! I-tap ang bawat kard.");
          flipCards(b, [
            { big: "🔍", t: "KONGKLUSYON", back: "Ang <b>nabubuong pasya</b> mula sa <b>ebidensiya</b> sa teksto.<br><i>Hal. Basa ang kalsada → umulan kanina.</i>" },
            { big: "💌", t: "MENSAHE", back: "Ang <b>mahalagang kaisipan</b> na <b>nais ipaabot</b> ng teksto sa mambabasa.<br><i>Hal. Mahalaga ang pagtutulungan.</i>" },
            { big: "📎", t: "EBIDENSIYA", back: "Ang <b>patunay</b> mula sa teksto — ang <b>salita o pangungusap</b> na batayan ng sagot." },
          ], () => {
            b.appendChild(el("div", "remember-card", `
              <div>🔍 <b>Kongklusyon</b> = ebidensiya ➕ pag-iisip → <b>pasya</b></div>
              <div>💌 <b>Mensahe</b> = ang <b>aral o mahalagang kaisipan</b> ng buong teksto</div>`));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Basahin ang pangungusap. Alin sa <b>dalawang posibleng mensahe</b> ang tama?");
          b.appendChild(el("div", "vocab-sentence", "🧹 “Pagkatapos ng pista, sama-samang naglinis ng plaza ang mga bata at matatanda.”"));
          mcq(b, { q: "💌 Ano ang <b>mensahe</b> ng pangungusap?", oneCol: true,
            opts: ["Mahalaga ang pagtutulungan sa komunidad.", "Masayang magkalat pagkatapos ng pista."], answer: 0,
            explain: "Ang <b>sama-samang</b> paglilinis ay nagpapakita ng <b>pagtutulungan</b>.",
            hint: "Ano ang ginawa ng mga tao — nagtulungan ba o nagkalat?",
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Makabubuo ako ng kongklusyon mula sa ebidensiya at matutukoy ko ang mensahe ng teksto.</b>” 🔍💌"));
          const ul = el("ul", "obj-list");
          [
            "↔️ Makikilala at magagamit ang mga salitang <b>magkasalungat</b> sa makabuluhang pangungusap.",
            "🔍 Makabubuo ng <b>kongklusyon</b> batay sa <b>ebidensiya</b> mula sa patalastas o teksto.",
            "💌 Matutukoy ang <b>mensahe</b> ng isang balita at maipaliliwanag kung <b>paano ito nabuo</b>.",
            "✍️ Makasusulat o makapagpapahayag ng <b>maikling reaksiyon</b> na may paksa, pangunahing ideya, at detalye.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📣", kicker: "Pagbasa ng Patalastas", title: "Paligsahan sa Pagguhit",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang <b>patalastas</b> tungkol sa isang <b>paligsahang pampaaralan</b>. Basahin nang may <b>sigla</b>! 🎨");
          noticeBoard(b, AD_GUHIT);
          say(b, "owl", "kalmado", "Punan natin ang mga <b>detalye</b> ng patalastas.");
          detailOrganizer(b, [
            { k: "📌 PAKSA", wide: true, opts: ["Paligsahan sa pagguhit", "Paligsahan sa pag-awit", "Pista ng barangay"], a: 0 },
            { k: "👧 SINO ANG MAAARING SUMALI?", opts: ["Mag-aaral ng Baitang 3 lamang", "Lahat ng baitang", "Mga guro"], a: 0 },
            { k: "📅 KAILAN?", opts: ["Biyernes, Oktubre 9, 1:00 n.h.", "Lunes ng umaga", "Tuwing Sabado"], a: 0 },
            { k: "📍 SAAN?", opts: ["Silid-aklatan ng paaralan", "Plaza ng bayan", "Kantina"], a: 0 },
            { k: "📞 KANINO MAKIKIPAG-UGNAYAN?", opts: ["Kay Gng. Dela Cruz", "Kay Kapitan Reyes", "Sa tindero"], a: 0 },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, isang <b>sitwasyon</b>: Gustong sumali ni <b>Carlo</b>. Siya ay nasa <b>Baitang 4</b>. Maaari ba siyang sumali? 🤔");
          b.appendChild(el("div", "think-bubble", "🐰💭 “Tingnan natin ang <b>ebidensiya</b>. Sinasabi ng patalastas na <b>para lamang sa Baitang 3</b>. Si Carlo ay <b>Baitang 4</b>. Kaya ang aking <b>kongklusyon</b>…”"));
          mcq(b, { q: "🔍 “Hindi siya maaaring sumali dahil ______.”", oneCol: true,
            opts: ["para lamang sa Baitang 3 ang paligsahan at siya ay nasa Baitang 4", "hindi siya marunong gumuhit", "wala siyang krayola"], answer: 0,
            explain: "Ang kongklusyon ay <b>nakabatay sa ebidensiya</b> sa patalastas — hindi sa hula!",
            hint: "Balikan ang patalastas: <b>sino</b> lamang ang maaaring sumali?",
            onDone: () => {
              tapEvidence(b, {
                q: "📎 Aling linya ng patalastas ang <b>ebidensiya</b> ng kongklusyon?",
                lines: AD_GUHIT.lines, ok: 1,
                explain: "Ang linyang <b>“Para lamang sa mga mag-aaral ng Baitang 3”</b> ang patunay!",
              }, () => {
                b.appendChild(el("div", "remember-card", `
                  <div>📎 <b>Ebidensiya:</b> Para lamang sa Baitang 3.</div>
                  <div>🔍 <b>Kongklusyon:</b> Hindi maaaring sumali si Carlo (Baitang 4).</div>`));
                done();
              });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "📰", kicker: "Pagbasa ng Balita", title: NEWS_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang isang <b>maikling balita</b> tungkol sa <b>pista</b>. Babasahin ko muna, saka kayo ang <b>sabay-sabay</b> na babasa. 📰");
          why(b, "Ang <b>balita</b> ay nagbibigay ng <b>totoong impormasyon</b> tungkol sa nangyari. Sa bawat balita, may <b>mensahe</b> tayong maaaring matutuhan.");
          newsCard(b);
          setDone("lecture_done");
          doneButton(b, "✅ Nabasa na namin ang balita", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Hanapin natin ang <b>paksa</b>, <b>mahahalagang detalye</b>, at <b>mensahe</b> ng balita.");
          newsCard(b);
          detailOrganizer(b, [
            { k: "📌 PAKSA", wide: true, opts: ["Ang pista sa Barangay San Isidro", "Ang bagyo sa Iloilo", "Ang paligsahan sa pagguhit"], a: 0 },
            { k: "🔎 DETALYE 1", opts: ["Nagsimula sa parada", "Nagsimula sa pagsusulit"], a: 0 },
            { k: "🔎 DETALYE 2", opts: ["Nagtulungan sa paglilinis ng plaza", "Nag-away sa plaza"], a: 0 },
            { k: "🔎 DETALYE 3", opts: ["Lahat ay inanyayahan at iginalang", "Iilan lamang ang pinapasok"], a: 0 },
            { k: "💌 MENSAHE", wide: true, opts: ["Mahalaga ang pagkakaisa at paggalang sa isa't isa", "Masarap ang pagkain sa pista", "Dapat laging maingay"], a: 0 },
          ], () => {
            say(b, "owl", "nag-iisip", "Paano nabuo ang mensahe? Buuin natin ang <b>frame</b>!");
            fillBlanks(b, ["💌 “Ang mensahe ng teksto ay ", { a: "mahalaga ang pagkakaisa at paggalang" }, " sapagkat binanggit na ", { a: "nagtulungan ang komunidad at iginalang ang bawat isa" }, ".”"],
              ["mahalaga ang pagkakaisa at paggalang", "nagtulungan ang komunidad at iginalang ang bawat isa"], () => {
                owlSay("natatawa", "Tama! 🎉 Nabuo ang mensahe mula sa <b>mga detalye</b> ng balita.");
                done();
              });
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Pag-usapan natin ang <b>paggalang sa iba't ibang relihiyon at pagdiriwang</b>. 🙏");
          b.appendChild(el("div", "note", "🤝 Sa balita, <b>iba-iba ang paniniwala</b> ng mga pamilya, pero <b>lahat ay iginalang</b>. Ganito rin tayo sa paaralan — iginagalang natin ang kaklaseng iba ang <b>paniniwala</b> o <b>pagdiriwang</b>."));
          multiPick(b, { q: "🙏 Alin ang mga paraan ng <b>paggalang</b> sa pagdiriwang ng iba?", opts: [
              { t: "👂 Makinig kapag ikinukuwento ng kaklase ang kanilang pagdiriwang", ok: true },
              { t: "🤝 Batiin sila sa kanilang espesyal na araw", ok: true },
              { t: "🤫 Maging tahimik at magalang sa kanilang lugar ng pagsamba", ok: true },
              { t: "😝 Pagtawanan ang kanilang kaugalian", ok: false },
              { t: "🙅 Huwag silang isali sa laro", ok: false },
            ], explain: "Ang <b>paggalang</b> ay pagtanggap at pagpapahalaga sa <b>pagkakaiba</b>.", onDone: () => done() });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Pangkatang Pagganap", title: "Kongklusyon, Mensahe, Reaksiyon",
    render(body, complete) {
      const CHECK = ["✅ Malinaw ang ideya", "📎 May sapat na ebidensiya mula sa teksto", "💌 Angkop ang mensahe o reaksiyon"];
      const checklist = (b) => b.appendChild(el("div", "task-help", `<div><b>📋 Checklist ng Pangkat:</b><br>${CHECK.join("<br>")}</div>
        <div><b>🎭 Paraan ng paglalahad:</b> balita-style report · spoken poetry · poster · maikling talata</div>`));
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Pagganap!</b> 👥 Bawat pangkat ay may maikling teksto. <b>Pangkat 1:</b> Tukuyin ang <b>kongklusyon</b>!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 1 · Kongklusyon"));
          b.appendChild(el("div", "story mini", `<div class="story-title">Ang Bagong Silid-aklatan</div><p>Bukas na ang bagong silid-aklatan ng paaralan. Tuwing rises, <b>puno ng mga bata</b> ang loob. <b>Pila-pila</b> ang humihiram ng aklat, at <b>ubos agad</b> ang mga bagong kuwentong-aklat.</p>`));
          mcq(b, { q: "🔍 Ano ang <b>kongklusyon</b>?", oneCol: true,
            opts: ["Gustong-gusto ng mga bata ang bagong silid-aklatan", "Walang pumupunta sa silid-aklatan", "Sarado ang silid-aklatan"], answer: 0,
            explain: "Ebidensiya: <b>puno ng bata</b>, <b>pila-pila</b>, at <b>ubos agad</b> ang aklat.", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 2:</b> Tukuyin ang <b>mensahe</b> ng balita!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 2 · Mensahe"));
          b.appendChild(el("div", "story mini", `<div class="story-title">Tulong para sa Nasalanta</div><p>Matapos ang bagyo, nag-ipon ng <b>damit, pagkain, at tubig</b> ang mga mag-aaral ng Baitang 3. Dinala nila ito sa mga pamilyang <b>nawalan ng bahay</b>. Masaya ang mga pamilya sa natanggap na tulong.</p>`));
          mcq(b, { q: "💌 Ano ang <b>mensahe</b> ng balita?", oneCol: true,
            opts: ["Tumulong tayo sa kapwang nangangailangan", "Masaya ang bagyo", "Itago ang sariling pagkain"], answer: 0,
            explain: "Ang pagbibigay ng tulong ay nagtuturo ng <b>pagmamalasakit sa kapwa</b>.", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkat 3:</b> Bumuo ng <b>maikling reaksiyon</b> sa balitang “Tulong para sa Nasalanta.” Una, piliin ang reaksiyong <b>may batayan</b>!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 3 · Reaksiyon"));
          mcq(b, { q: "💬 Aling reaksiyon ang <b>may batayan sa teksto</b>?", oneCol: true,
            opts: ["“Natuwa ako dahil nagbigay ang mga bata ng pagkain at damit sa nasalanta.”", "“Ayoko nito dahil wala lang.”", "“Hindi ko ito binasa.”"], answer: 0,
            explain: "May <b>dahilan mula sa teksto</b> ang reaksiyon — iyan ang may batayan!", onDone: () => {
              b.appendChild(el("div", "sub-text", "✍️ Ngayon, isulat ang <b>sariling reaksiyon</b> ng pangkat:"));
              const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Ako ay … dahil …";
              b.appendChild(ta);
              checklist(b);
              doneButton(b, "✅ Naipakita na ng lahat ng pangkat", () => {
                localStorage.setItem(K("reaksiyon_pangkat"), ta.value.trim());
                owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏 Tandaan: ang magandang sagot ay <b>laging may ebidensiya</b>.");
                done();
              });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🎙️", kicker: "Gawain", title: "Kongklusyon at Mensahe News Desk",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: “Kongklusyon at Mensahe News Desk.”</b> 🎙️ Kayo na ang <b>tagapag-ulat</b>! Pumili ng isang teksto at gumawa ng <b>1-minutong news report</b>.");
      why(body, "Sa pag-uulat, ipinapakita ninyo na kaya ninyong sabihin ang <b>paksa</b>, magbigay ng <b>ebidensiya</b>, bumuo ng <b>kongklusyon</b>, at tukuyin ang <b>mensahe</b>.");
      const pick = el("div", "chips"), area = el("div");
      [["📣 Paligsahan sa Pagguhit", "ad"], ["📰 Masayang Pista sa San Isidro", "news"]].forEach(([lbl, kind]) => {
        const c = el("button", "chip", lbl);
        c.onclick = () => {
          if (pick.dataset.done) return;
          pick.dataset.done = "1"; sfx("pop"); c.classList.add("on");
          if (kind === "ad") noticeBoard(area, AD_GUHIT); else newsCard(area);
          area.appendChild(el("div", "note", "🎬 Maaaring gumamit ng <b>script</b>, <b>drawing cue</b>, o <b>oral presentation</b>. I-type dito ang inyong mga sagot o isulat sa papel."));
          const org = el("div", "go-grid write");
          const mk = (k, wide) => { const box = el("div", "go-box" + (wide ? " wide" : ""), `<div class="go-k">${k}</div>`);
            const t = el("input", "hw-in"); t.placeholder = "Isulat…"; box.appendChild(t); org.appendChild(box); return t; };
          const paksa = mk("📌 PAKSA", true), e1 = mk("📎 EBIDENSIYA 1"), e2 = mk("📎 EBIDENSIYA 2"),
                kong = mk("🔍 KONGKLUSYON", true), mens = mk("💌 MENSAHE", true);
          area.appendChild(org);
          const script = el("div", "news-script", "🎙️ <i>Lalabas dito ang inyong script habang nagsusulat…</i>");
          area.appendChild(script);
          const all = [paksa, e1, e2, kong, mens];
          const v = (t, ph) => t.value.trim() ? `<b>${t.value.trim()}</b>` : `<span class="blank">${ph}</span>`;
          const upd = () => {
            script.innerHTML = `🎙️ “Magandang araw! Ito ang inyong <b>News Desk</b>. Ang ating balita ngayon ay tungkol sa ${v(paksa, "paksa")}.
              Ayon sa teksto, ${v(e1, "ebidensiya 1")}, at ${v(e2, "ebidensiya 2")}.
              Kaya ang aming kongklusyon: ${v(kong, "kongklusyon")}.
              Ang mensahe ng teksto: ${v(mens, "mensahe")}. Maraming salamat!”`;
          };
          all.forEach(t => t.oninput = upd);
          area.appendChild(el("div", "task-help", `<div><b>⭐ Pamantayan ng feedback:</b><br>✅ Malinaw · 📎 May batayan · 💌 Angkop ang mensahe</div>`));
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎙️ Naiulat / naisulat na namin ito sa papel`);
          area.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na ang aming News Report");
          btn.onclick = () => {
            if (!all.every(t => t.value.trim()) && !cb.checked) { showToast("Punan ang lahat ng kahon, o lagyan ng tsek kung naiulat na."); return; }
            localStorage.setItem(K("gawain"), JSON.stringify({ text: lbl, d: all.map(t => t.value.trim()), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; all.forEach(t => t.disabled = true); cb.disabled = true;
            setDone("gawain_done");
            owlSay("natatawa", "Napakahusay na pag-uulat! 🎉 Susuriin ng guro kung <b>malinaw</b>, <b>may batayan</b>, at <b>angkop</b> ang mensahe.");
            scrollDown(body);
            complete();
          };
          row.appendChild(btn); area.appendChild(row);
          scrollDown(body);
        };
        pick.appendChild(c);
      });
      body.appendChild(pick); body.appendChild(area);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "💭", kicker: "Pagninilay", title: "Kongklusyon o Mensahe?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pagninilay:</b> Sagutin natin ang dalawang mahalagang tanong. 💭");
          mcqSeries(b, [
            { q: "🤔 Ano ang <b>kaibahan</b> ng kongklusyon at mensahe?", oneCol: true,
              opts: ["Ang kongklusyon ay pasyang nabuo mula sa ebidensiya; ang mensahe ay ang mahalagang kaisipang nais ipaabot ng teksto",
                     "Magkapareho lamang sila", "Ang mensahe ay hula lamang"], a: 0,
              ex: "<b>Kongklusyon</b> = pasya mula sa ebidensiya. <b>Mensahe</b> = aral o mahalagang kaisipan." },
            { q: "📎 <b>Bakit</b> kailangang may ebidensiya ang ating sagot?", oneCol: true,
              opts: ["Para mapatunayang tama at nakabatay sa teksto ang sagot", "Para mas mahaba ang sagot", "Hindi ito kailangan"], a: 0,
              ex: "Ang ebidensiya ang <b>patunay</b> na ang sagot ay galing sa teksto, hindi sa hula." },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Pumili ng <b>susunod mong gawain</b> ayon sa iyong nararamdaman:");
          const pick = el("div", "chips"), area = el("div");
          [["🧩 Kailangan ko pa ng gabay", "guide"], ["🌟 Kaya ko na!", "mastery"]].forEach(([lbl, kind]) => {
            const c = el("button", "chip", lbl);
            c.onclick = () => {
              if (pick.dataset.done) return;
              pick.dataset.done = "1"; sfx("pop"); c.classList.add("on");
              if (kind === "guide") {
                owlSay("kalmado", "Walang problema! 💛 Itapat ang <b>ebidensiya</b> sa tamang <b>kongklusyon</b>.");
                tapPair(area, [
                  { a: "☔ Basa ang lupa at may payong ang mga tao", b: "Umulan kanina" },
                  { a: "🎂 May keyk, lobo, at kantang “Happy Birthday”", b: "May nagdiriwang ng kaarawan" },
                  { a: "😴 Humihikab at pumipikit si Ana", b: "Inaantok si Ana" },
                ], () => { owlSay("natatawa", "Magaling! 🎉 Nabuo mo ang kongklusyon mula sa <b>ebidensiya</b>!"); done(); });
              } else {
                owlSay("masaya", "Mahusay! 🌟 Gumawa ng <b>sariling halimbawa</b>: isang ebidensiya at ang kongklusyon nito.");
                const i1 = el("input", "hw-in wide"); i1.placeholder = "📎 Ebidensiya: …";
                const i2 = el("input", "hw-in wide"); i2.placeholder = "🔍 Kaya ang kongklusyon ay …";
                area.appendChild(i1); area.appendChild(i2);
                doneButton(area, "✅ Tapos na", () => {
                  if (!i1.value.trim() || !i2.value.trim()) { showToast("Punan ang ebidensiya at kongklusyon."); area.querySelector(".btn-next").disabled = false; return; }
                  localStorage.setItem(K("pagninilay"), JSON.stringify({ e: i1.value.trim(), k: i2.value.trim() }));
                  i1.disabled = true; i2.disabled = true;
                  owlSay("natatawa", "Napakagaling! 🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
                  done();
                });
              }
              setDone("paglalapat_done");
              scrollDown(body);
            };
            pick.appendChild(c);
          });
          b.appendChild(pick); b.appendChild(area);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-B, 4-A, 5-A
      const QUIZ = [
        { q: "Ang kasalungat ng maingay ay ______.", opts: ["magulo", "tahimik", "mabilis"], ans: 1 },
        { q: "Ang kongklusyon ay dapat nakabatay sa ______.", opts: ["ebidensiya", "hula lamang", "sabi-sabi"], ans: 0 },
        { q: "Patalastas: “Para lamang sa Baitang 3.” Si Liza ay nasa Baitang 5. Ano ang kongklusyon?", opts: ["Maaari siyang sumali.", "Hindi siya maaaring sumali.", "Siya ang guro."], ans: 1 },
        { q: "Sa balitang nagkakaisa ang komunidad sa paglilinis, ano ang mensahe?", opts: ["Mahalaga ang pagtutulungan.", "Iwasang tumulong.", "Magkalat sa paligid."], ans: 0 },
        { q: "Alin ang reaksiyong may batayan?", opts: ["“Mabuti ang gawain dahil nagtulungan ang lahat.”", "“Ayoko dahil wala lang.”", "“Hindi ko binasa.”"], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>tamang sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin ang tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      QUIZ.forEach((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> ${Q.q}`));
        const opts = el("div", "opts one");
        Q.opts.forEach((t, k) => {
          const bt = el("button", "opt", `<span class="letter">${letters[k]}</span><span>${t}</span>`);
          bt.onclick = () => {
            if (sheet.dataset.locked) return;
            sfx("tap"); picks[i] = k;
            opts.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
            bt.classList.add("selected"); item.classList.add("answered");
            const n = picks.filter(p => p !== null).length;
            progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
            submit.disabled = n < QUIZ.length;
          };
          opts.appendChild(bt);
        });
        item.appendChild(opts);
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
          const Q = QUIZ[i], os = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          os.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; os[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { os[picks[i]].classList.add("wrong"); os[Q.ans].classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-B, 4-A, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang <b>kongklusyon</b> ay mula sa <b>ebidensiya</b>, at ang <b>mensahe</b> ay ang aral ng teksto.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Balita sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, isasanay mo ang pagtukoy ng <b>mensahe</b> at pagbuo ng <b>kongklusyon</b> gamit ang <b>tunay na patalastas o balita</b> — at ibabahagi mo ito sa pamilya!");
      panuto(body, "📋 PANUTO", [
        "Pumili ng isang <b>patalastas o balita</b> mula sa bahay o komunidad (TV, radyo, diyaryo, o karatula).",
        "<b>Ikuwento sa kapamilya</b> ang <b>mensahe</b> nito.",
        "Bumuo ng isang <b>kongklusyon</b> na may <b>dalawang ebidensiya</b>.",
        "Kung walang materyal, gamitin ang <b>printed card</b> na ibibigay ng guro.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["📰 PATALASTAS / BALITA", "💌 MENSAHE", "📎 EBIDENSIYA 1", "📎 EBIDENSIYA 2", "🔍 KONGKLUSYON"].map((k, i) => {
        const box = el("div", "go-box" + ([0, 1, 4].includes(i) ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa kuwaderno / naikuwento ko na sa pamilya`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat kahit ang PATALASTAS/BALITA at ang MENSAHE, o lagyan ng tsek."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: ang magaling na mambabasa ay laging naghahanap ng <b>ebidensiya</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Larawan at Magkasalungat", parts: [0, 1] },
  { icon: "📣", kicker: "Himpilan 2 · Aralin", title: "Kongklusyon mula sa Patalastas", parts: [2, 3] },
  { icon: "📰", kicker: "Himpilan 3 · Pagpapalalim", title: "Balita at Pangkatang Pagganap", parts: [4, 5] },
  { icon: "🎙️", kicker: "Himpilan 4 · Gawain", title: "News Desk at Pagninilay", parts: [6, 7] },
  { icon: "🧠", kicker: "Himpilan 5 · Pagtataya", title: "Pagsusulit at Takdang-Aralin", parts: [8, 9] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang MAGKASALUNGAT NA SALITA, ang pagbuo ng KONGKLUSYON mula sa ebidensiya, at ang pagtukoy sa MENSAHE ng balita. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 7 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w7_d2" });
});
