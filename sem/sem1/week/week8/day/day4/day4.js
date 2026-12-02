// =====================================================================
// LINGGO 8 · ARAW 4 — "Magalang na Usapan" (Katawagan at Magagalang na Pananalita)
// DLL Filipino 3 (MATATAG) — Ikaapat na Sesyon
// Guro: Guro Zorro (fox) · Background: term2-bg
// 5 HIMPILAN:
//   1 Panimula    — 3 sitwasyon (damdamin/katangian + pahiwatig); awit "Magagalang na
//                   Pagbati" (bidyo + maikling tugma); katawagan ↔ buong anyo; kanino/kailan; layunin
//   2 Aralin      — balik-aral sa "Si Miguel" (i-tap ang katawagan); buong anyo + bakit pormal
//   3 Pagpapalalim — uriin ang ekspresyon (pagbati/pahintulot/tanong/paumanhin/pasasalamat);
//                   pagmomodelo; gabay na pagsasanay; role-play (dialogue builder)
//   4 Gawain      — Magalang na Usapan sa Paaralan (awtomatikong checklist) + tala ng
//                   pasasalamat (peer check) + pagbubuod ng apat na sesyon
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-C,2-A,3-B,4-D,5-A) + takdang-aralin
// =====================================================================

const WEEK_NUM = 8;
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
function goBack() { window.location.href = "../../week8.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO ZORRO (fox). Ang mga ekspresyon ng dating
  // kuwago ay itinutugma sa mga larawang mayroon ang fox.
  owl:  { name: "Guro Zorro", emoji: "🦊",
          img: (e) => `${ASSETS}expressions/fox-${({ masaya: "masaya", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                       natatawa: "natatawa", nagulat: "nalilito", natutuwa: "natutuwa", mahiyain: "mahiyain" })[e] || "masaya"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "🐰" },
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
// NILALAMAN — LINGGO 7 · ARAW 4
// =====================================================================

// Pag-aayos ayon sa tamang pagkakasunod-sunod (Line Up).
// items: [{t}] nasa TAMANG ayos; ipinapakita nang ginulo.
function orderTask(parent, cfg, onDone) {
  const wrap = el("div", "order-wrap");
  if (cfg.q) qText(wrap, cfg.q);
  const slots = el("div", "order-slots");
  cfg.items.forEach((_, i) => slots.appendChild(el("div", "order-slot", `<span class="os-n">${i + 1}</span><span class="os-v">?</span>`)));
  const pool = el("div", "chips");
  let cur = 0;
  shuffle(cfg.items.map((it, i) => ({ ...it, i }))).forEach(it => {
    const c = el("button", "chip", it.t);
    c.onclick = () => {
      if (c.classList.contains("used")) return;
      if (it.i === cur) {
        sfx("correct"); c.classList.add("used");
        const s = slots.children[cur]; s.classList.add("done"); s.querySelector(".os-v").innerHTML = it.t;
        cur++;
        if (cur === cfg.items.length) { owlSay("natatawa", cfg.done || "🎉 Tama ang pagkakasunod-sunod!"); onDone && onDone(); }
      } else {
        sfx("wrong"); c.classList.add("wrong"); setTimeout(() => c.classList.remove("wrong"), 450);
        showToast(cfg.hint || "Hindi pa iyan ang susunod. Subukan muli!");
      }
    };
    pool.appendChild(c);
  });
  wrap.appendChild(slots); wrap.appendChild(pool);
  parent.appendChild(wrap);
}

// Listahang maaaring palitan ang pananda: bilang / letra / bullet
const MARKERS = {
  bilang: (i) => `${i + 1}.`,
  letra:  (i) => `${"abcdefghij"[i]}.`,
  bullet: () => "•",
};
function markedList(items, kind) {
  return `<div class="mk-list">${items.map((t, i) => `<div class="mk-row"><span class="mk">${MARKERS[kind](i)}</span><span>${t}</span></div>`).join("")}</div>`;
}
function markerSwitcher(parent, title, items) {
  const box = el("div", "list-preview");
  const tabs = el("div", "chips small");
  const out = el("div");
  const show = (k) => {
    tabs.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.k === k));
    out.innerHTML = `<div class="lp-title">${title}</div>${markedList(items, k)}`;
  };
  [["bilang", "🔢 Bilang"], ["letra", "🔤 Letra"], ["bullet", "⚫ Bullet"]].forEach(([k, lbl]) => {
    const c = el("button", "chip", lbl); c.dataset.k = k;
    c.onclick = () => { sfx("tap"); show(k); };
    tabs.appendChild(c);
  });
  box.appendChild(tabs); box.appendChild(out);
  parent.appendChild(box);
  show("bilang");
  return box;
}


// I-tap ang mga salitang HUDYAT sa teksto.
// Sa text: [[salita]] = hudyat (tama), {{salita}} = hindi hudyat (distractor).
function tapWords(parent, cfg, onDone) {
  const box = el("div", "story tapwords");
  if (cfg.title) box.innerHTML = `<div class="story-title">${cfg.title}</div>`;
  let need = 0, found = 0;
  cfg.paras.forEach(p => {
    const para = el("p");
    para.innerHTML = p.replace(/\[\[(.+?)\]\]/g, (_, w) => { need++; return `<button class="tw ok">${w}</button>`; })
                      .replace(/\{\{(.+?)\}\}/g, (_, w) => `<button class="tw no">${w}</button>`);
    box.appendChild(para);
  });
  const counter = el("div", "counter", `Nahanap: 0 / ${need}`);
  parent.appendChild(box); parent.appendChild(counter);
  box.querySelectorAll(".tw").forEach(b => {
    b.onclick = () => {
      if (b.classList.contains("hit")) return;
      if (b.classList.contains("ok")) {
        sfx("correct"); b.classList.add("hit"); found++;
        counter.textContent = `Nahanap: ${found} / ${need}`;
        if (found === need) { owlSay("natatawa", cfg.done || "🎉 Nahanap mo ang lahat ng hudyat!"); onDone && onDone(); }
      } else {
        sfx("wrong"); b.classList.add("miss"); setTimeout(() => b.classList.remove("miss"), 500);
        showToast("Hindi hudyat iyan. Hanapin ang salitang nagsasabi ng AYOS (una, sumunod…)");
      }
    };
  });
}









// =====================================================================
// NILALAMAN — LINGGO 8 · ARAW 4
// =====================================================================

// Pinoy Henyo: unti-unting lumalabas ang clue; hulaan ang salita.
// rounds: [{ clues: [...], opts: [...], a: index }]
function pinoyHenyo(parent, rounds, onDone) {
  let r = 0;
  const holder = el("div"); parent.appendChild(holder);
  const play = () => {
    holder.innerHTML = "";
    const R = rounds[r];
    const card = el("div", "henyo-card", `<div class="henyo-head">🧠 PINOY HENYO · Salita ${r + 1} / ${rounds.length}</div><div class="henyo-forehead">❓❓❓</div>`);
    const clues = el("div", "henyo-clues"); card.appendChild(clues);
    holder.appendChild(card);
    let shown = 0;
    const more = el("button", "btn btn-go small", "💡 Susunod na clue");
    const addClue = () => {
      if (shown >= R.clues.length) return;
      clues.appendChild(el("div", "henyo-clue", `${shown + 1}. ${R.clues[shown]}`));
      shown++;
      if (shown >= R.clues.length) more.disabled = true;
    };
    more.onclick = () => { sfx("tap"); addClue(); };
    addClue();
    const row = el("div", "btn-row"); row.appendChild(more); holder.appendChild(row);
    const opts = el("div", "chips");
    let solved = false;
    shuffle(R.opts.map((t, i) => ({ t, ok: i === R.a }))).forEach(o => {
      const c = el("button", "chip", o.t);
      c.onclick = () => {
        if (solved) return;
        if (o.ok) {
          solved = true; sfx("correct"); c.classList.add("on"); more.disabled = true;
          card.querySelector(".henyo-forehead").textContent = R.opts[R.a].toUpperCase();
          card.classList.add("solved");
          owlSay("natatawa", `🎉 Tama! Ang salita ay <b>${R.opts[R.a]}</b>. ${R.say || ""}`);
          continueBtn(holder, r < rounds.length - 1 ? "Susunod na Salita ▶" : "Tapos na ang Pinoy Henyo ▶", () => {
            r++; if (r < rounds.length) play(); else onDone();
          });
        } else {
          sfx("wrong"); c.classList.add("wrong"); c.disabled = true;
          if (shown < R.clues.length) addClue();
        }
      };
      opts.appendChild(c);
    });
    holder.appendChild(el("div", "sub-text", "🤔 Ano ang salita?"));
    holder.appendChild(opts);
  };
  play();
}

// Isulat ang dinaglat — sinusuri ang malaking titik at tuldok.
// items: [{ q, ans }]
function typeAbbrev(parent, items, onDone) {
  const wrap = el("div", "type-list");
  let solved = 0;
  items.forEach((I, i) => {
    const row = el("div", "type-row");
    row.appendChild(el("div", "type-q", `<span class="qn">${i + 1}.</span> ${I.q}`));
    const inp = el("input", "hw-in"); inp.placeholder = "Isulat ang dinaglat…";
    const btn = el("button", "btn btn-check small", "Suriin");
    const fb = el("div", "feedback");
    btn.onclick = () => {
      const v = inp.value.trim().replace(/\s+/g, " ");
      if (!v) { showToast("Isulat muna ang sagot."); return; }
      if (v === I.ans) {
        sfx("correct"); fb.className = "feedback good"; fb.innerHTML = `✅ Tama! <b>${I.ans}</b>`;
        inp.disabled = true; btn.disabled = true; row.classList.add("done"); solved++;
        if (solved === items.length) onDone();
      } else {
        sfx("wrong");
        let hint = "Balikan ang tsart ng dinaglat.";
        const first = v.charAt(0);
        if (first && first === first.toLowerCase() && first !== first.toUpperCase()) hint = "Nagsisimula sa <b>malaking titik</b> ang dinaglat!";
        else if (!v.includes(".")) hint = "Huwag kalimutan ang <b>tuldok (.)</b> sa dulo ng dinaglat!";
        fb.className = "feedback bad"; fb.innerHTML = `❌ Subukan muli. 💡 ${hint}`;
        owlSay("nag-iisip", `Malapit na! 💡 ${hint}`);
      }
    };
    const line = el("div", "type-line"); line.appendChild(inp); line.appendChild(btn);
    row.appendChild(line); row.appendChild(fb);
    wrap.appendChild(row);
  });
  parent.appendChild(wrap);
}


// Usapang may mga hakbang: sa bawat hakbang, piliin ang pinakamagalang na linya.
// steps: [{ who, opts: [...], a, ex }] — lumalabas bilang chat bubbles
function dialogueBuilder(parent, cfg, onDone) {
  const chat = el("div", "chat-box");
  if (cfg.title) chat.appendChild(el("div", "chat-title", cfg.title));
  parent.appendChild(chat);
  const area = el("div"); parent.appendChild(area);
  let s = 0;
  const step = () => {
    area.innerHTML = "";
    const S = cfg.steps[s];
    if (S.reply) { chat.appendChild(el("div", "bub them", `<b>${cfg.them}:</b> ${S.reply}`)); }
    if (!S.opts) { s++; if (s < cfg.steps.length) step(); else onDone(); return; }
    area.appendChild(el("div", "sub-text", `🗣️ <b>Ikaw:</b> ${S.q || "Piliin ang pinakamagalang na sasabihin:"}`));
    const opts = el("div", "opts one");
    shuffle(S.opts.map((t, i) => ({ t, ok: i === S.a }))).forEach(o => {
      const b = el("button", "opt", `<span>${o.t}</span>`);
      b.onclick = () => {
        if (o.ok) {
          sfx("correct");
          chat.appendChild(el("div", "bub me", `<b>Ikaw:</b> ${o.t}`));
          if (S.ex) owlSay("natatawa", "✅ " + S.ex);
          s++;
          if (s < cfg.steps.length) step(); else { area.innerHTML = ""; onDone(); }
          chat.scrollIntoView({ behavior: "smooth", block: "end" });
        } else {
          sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
          owlSay("nag-iisip", S.hint || "Hmm, hindi pa iyan ang pinakamagalang. Hanapin ang may <b>pagbati</b>, <b>po</b>, at <b>wastong katawagan</b>.");
        }
      };
      opts.appendChild(b);
    });
    area.appendChild(opts);
  };
  step();
}

// Checklist na awtomatikong nagtsetsek habang nagsusulat
function politeChecks(text) {
  const t = text || "";
  return {
    dinaglat: /\b(Dr|G|Gng|Bb|Kgg|Kap|Atty|Engr|Gob|Cong)\.\s*[A-Z]/.test(t),
    pagbati: /magandang (umaga|hapon|gabi|araw)/i.test(t),
    po: /\b(po|opo)\b/i.test(t),
    pakiusap: /\?|maaari|paki/i.test(t),
    salamat: /salamat/i.test(t),
  };
}
// Bidyo ng awit na "Magagalang na Pagbati"
const SONG_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790257061/magalangsong.mp4";

const CHECK_LABELS = {
  dinaglat: "🏷️ Wastong dinaglat na katawagan (hal. Dr. Santos)",
  pagbati: "👋 Pagbati (Magandang umaga/hapon…)",
  po: "🙏 Paggamit ng po/opo",
  pakiusap: "❓ Malinaw na pakiusap o tanong",
  salamat: "💛 Pasasalamat",
};

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Magalang na Usapan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Makipag-usap nang Magalang?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>magalang na pakikipag-usap</b> — hakbang-hakbang! 🙏",
  steps: [
    { h: "Pormal at Di-pormal na Usapan",
      cols: [
        { t: "🎩 Pormal", items: ["sa <b>nakatatanda, guro, opisyal</b>", "may <b>po/opo</b> at <b>katawagan</b>", "“Magandang umaga po, Kap. Ramirez.”"] },
        { t: "👕 Di-pormal", items: ["sa <b>kaibigan</b> at kaedad", "mas simple ang salita", "“Uy, Joyce, tara laro!”"] },
      ] },
    { h: "Mga Magalang na Ekspresyon",
      cols: [
        { t: "🙏 Pagbati", items: ["Magandang umaga po.", "Paalam po."] },
        { t: "🙋 Paghingi", items: ["Maaari po ba…?", "Paki-abot po."] },
        { t: "💛 Salamat at Paumanhin", items: ["Salamat po.", "Paumanhin po."] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Alamin kung <b>sino</b> ang kausap — nakatatanda ba? → gumamit ng <b>po/opo</b> at <b>katawagan</b>.",
        "<b>Bumati</b> muna.",
        "Sabihin ang pakay nang <b>magalang</b>: “Maaari po ba…?”",
        "<b>Magpasalamat</b> sa dulo.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Magandang umaga po, <mark>Kap. Ramirez</mark>. <mark>Maaari po ba</mark> akong magtanong tungkol sa programang pangkabataan?", n: "katawagan + magalang na paghingi" },
        { s: "<mark>Paumanhin po</mark>, Bb. Ramos, nahuli po ako sa klase.", n: "magalang na paghingi ng paumanhin" },
      ] },
    { h: "Subukan Natin", q: "Gusto mong humiram ng lapis sa guro. Ano ang sasabihin mo?",
      opts: ["“Maaari po ba akong humiram ng lapis, Bb. Ramos?”", "“Akin na ang lapis!”", "“Pahiram nga!”"], a: 0, oneCol: true,
      ex: "May <b>po</b>, <b>katawagan</b>, at <b>magalang na paghingi</b>.", hint: "Alin ang may po at katawagan?" },
  ],
  tandaan: "Sa <b>pormal</b> na usapan: bumati, gumamit ng <b>po/opo</b> at <b>wastong katawagan</b> (Dr., Atty., Engr., Bb., Gng., G., Kap.), at magpasalamat.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🏷️", t: "Katawagan", d: "Titulo ayon sa propesyon o katungkulan.", ex: "Dr. Santos, Atty. Reyes, Kap. Ramirez" },
    { icon: "🙏", t: "Magalang na Pagbati", d: "“Magandang umaga po.” “Paalam po.”" },
    { icon: "💬", t: "Po at Opo", d: "Ginagamit sa <b>nakatatanda</b> bilang tanda ng <b>paggalang</b>." },
    { icon: "🎩", t: "Pormal at Di-pormal", d: "<b>Pormal</b> sa guro at opisyal; <b>di-pormal</b> sa kaibigan." },
    { icon: "📚", t: "Linggo 8", d: "Elemento ng kuwento · dinaglat · damdamin · magalang na usapan" },
  ],
  qs: [
    { q: "Sino ang angkop tawaging <b>Dr.</b>?", oneCol: true, opts: ["Taong gumagamot ng maysakit", "Taong nagdidisenyo ng tulay", "Taong nagtatanggol sa hukuman"], a: 0,
      ex: "Ang <b>doktor</b> ay gumagamot ng maysakit." },
    { q: "Alin ang angkop na pagbati sa kapitan ng barangay?", oneCol: true, opts: ["“Magandang hapon po, Kap. Ramirez.”", "“Uy, Kap!”", "“Hoy!”"], a: 0,
      ex: "May <b>pagbati</b>, <b>po</b>, at <b>katawagan</b>." },
    { q: "Ano ang sasabihin kapag may nagawa kang mali?", opts: ["Paumanhin po.", "Bahala ka.", "Ewan ko."], a: 0, ex: "Humingi ng <b>paumanhin</b>." },
    { q: "Bakit tayo gumagamit ng po at opo?", oneCol: true, opts: ["Para ipakita ang paggalang", "Para humaba ang usapan", "Para magbiro"], a: 0,
      ex: "Tanda ito ng <b>paggalang</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Tatlong Sitwasyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🦊 Ito na ang <b>huling araw</b> ng Linggo 8! Balikan natin ang ilang <b>sitwasyon</b> mula sa kuwentong kilala na natin. Tukuyin ang <b>damdamin o katangian</b> ng tauhan at ang <b>pahiwatig</b>.");
          mcqSeries(b, [
            { pre: "🐜 Nag-ipon ng pagkain si Langgam buong tag-araw, kahit mainit.", q: "Anong <b>katangian</b> ni Langgam?", opts: ["Masipag", "Tamad", "Mayabang"], a: 0, ex: "Pahiwatig: <b>nag-ipon buong tag-araw</b> — siya ay <b>masipag</b>." },
            { pre: "🧒 Hindi nagtataas ng kamay si Miguel at nahihiya kapag tinatanong ni Bb. Cruz.", q: "Anong <b>damdamin</b> ni Miguel?", opts: ["Mahiyain", "Galit", "Masaya"], a: 0, ex: "Pahiwatig: <b>hindi nagtataas ng kamay</b> at <b>nahihiya</b>." },
            { pre: "🍲 Nagluto si Trina ng lugaw para sa kaniyang inang may sakit.", q: "Anong <b>katangian</b> ni Trina?", opts: ["Maalalahanin at matulungin", "Pabaya", "Madamot"], a: 0, ex: "Pahiwatig: <b>nagluto</b> para sa <b>maysakit</b> na ina." },
          ], "Sitwasyon", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎵", kicker: "Panimula", title: "Magagalang na Pagbati",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Panoorin at awitin natin ang <b>“Magagalang na Pagbati”</b>! 🎵 Pansinin ang mga <b>magagalang na salita</b>.");
          if (SONG_VIDEO) {
            const vwrap = el("div", "story-video"), v = el("video");
            v.src = SONG_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
            vwrap.appendChild(v); b.appendChild(vwrap);
            body._cleanup = () => { try { v.pause(); } catch (e) {} };
          }
          b.appendChild(el("div", "note", "🎶 Pagkatapos panoorin, basahin natin ang <b>maikling awit-tugma</b> sa ibaba bilang pagsasanay."));
          b.appendChild(el("div", "story lyric", `<div class="story-title">🎵 Magagalang na Pagbati</div>
            <p>Sa umaga, “<b>Magandang umaga po!</b>”<br>Sa hapon, “<b>Magandang hapon po!</b>”<br>
            Kung hihingi, “<b>Maaari po ba?</b>”<br>Kung nagkamali, “<b>Paumanhin po.</b>”<br>
            Kapag tinulungan, “<b>Salamat po!</b>”<br>Magalang na bata, <b>lagi pong ganiyan!</b></p>`));
          multiPick(b, { q: "📝 Itala: Aling mga <b>magalang na pagbati at ekspresyon</b> ang narinig mo?", opts: [
              { t: "Magandang umaga po", ok: true }, { t: "Maaari po ba", ok: true }, { t: "Paumanhin po", ok: true }, { t: "Salamat po", ok: true },
              { t: "Hoy, ikaw!", ok: false }, { t: "Bilisan mo!", ok: false },
            ], explain: "Ito ang mga <b>magagalang na ekspresyon</b> — isusulat ito ng guro sa pisara!", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ipares ang bawat <b>katawagan</b> sa <b>buong anyo</b> nito!");
          tapPair(b, [
            { a: "🩺 Dr.", b: "Doktor" }, { a: "👨 G.", b: "Ginoo" }, { a: "👧 Bb.", b: "Binibini" }, { a: "🏛️ Kgg.", b: "Kagalang-galang" },
            { a: "🏘️ Kap.", b: "Kapitan" }, { a: "⚖️ Atty.", b: "Attorney" }, { a: "👷 Engr.", b: "Engineer" }, { a: "👩 Gng.", b: "Ginang" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Kanino</b> at <b>kailan</b> ginagamit ang bawat katawagan?");
          mcqSeries(b, [
            { q: "🏛️ Ang <b>Kgg.</b> ay ginagamit para sa…", oneCol: true, opts: ["Mataas na opisyal gaya ng alkalde o gobernador", "Isang batang kaklase", "Isang alagang aso"], a: 0, ex: "Ang <b>Kgg.</b> (Kagalang-galang) ay para sa matataas na <b>opisyal</b>." },
            { q: "🏘️ Ang <b>Kap.</b> ay ginagamit para sa…", oneCol: true, opts: ["Pinuno ng barangay", "Doktor sa ospital", "Guro sa paaralan"], a: 0, ex: "Ang <b>Kap.</b> (Kapitan) ay ang <b>pinuno ng barangay</b>." },
            { q: "👧 Ang <b>Bb.</b> ay ginagamit para sa…", oneCol: true, opts: ["Babaeng wala pang asawa", "Lalaking may asawa", "Babaeng may asawa"], a: 0, ex: "<b>Bb.</b> = Binibini; <b>Gng.</b> = Ginang (may asawa)." },
          ], "Tanong", () => {
            b.appendChild(el("div", "def-card", "🎯 “<b>Gagamit tayo ng wastong katawagan at magagalang na pananalita sa mga sitwasyon sa paaralan at komunidad.</b>” 🙏"));
            const ul = el("ul", "obj-list");
            [
              "🏷️ Matutukoy ang mga <b>katawagan</b> at kaugnay na dinaglat.",
              "✍️ Magagamit nang <b>wasto</b> ang mga katawagang dinaglat sa pangungusap.",
              "🙏 Magagamit ang <b>magalang na pananalita</b> sa guro, librarian, doktor, opisyal, at iba pa.",
              "🎭 Makabubuo at makapagsasagawa ng maikling <b>magalang na diyalogo</b>.",
              "💬 Maipaliliwanag kung paano nagpapakita ng <b>paggalang</b> ang wastong katawagan at pananalita.",
            ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
            b.appendChild(ul);
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Balik-aral", title: "Katawagan sa Kuwento ni Miguel",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin nang <b>pangkatan</b> ang maikling buod ng <b>“Si Miguel, Ang Batang May Pangarap.”</b> 📖 I-tap ang mga <b>katawagang nakasulat bago ang pangalan</b>!");
          tapWords(b, { title: "📖 Si Miguel, Ang Batang May Pangarap (Buod)", paras: [
            "Sa bayan ng Bagong Pag-asa, {{mahiyain}} si Miguel sa klase ni [[Bb.]] Cruz.",
            "Dumalaw sa paaralan si [[Dr.]] Santos at ikinuwento kung paano niya natupad ang kaniyang pangarap. Pinayuhan naman si Miguel ng kaniyang amang si [[G.]] Dela Cruz na magpursige at magtiwala sa sarili.",
            "Naglakas-loob si Miguel na sumagot sa klase. Napansin ang kaniyang {{tapang}} ni [[Kap.]] Ramirez, kaya inimbitahan siya sa programang pangkabataan ng barangay.",
          ], done: "🎉 Nahanap mo ang apat na katawagan: Bb., Dr., G., at Kap.!" }, () => {
            mcqSeries(b, [
              { q: "💭 Ano ang naging damdamin ni Miguel sa <b>simula</b> ng kuwento?", opts: ["Mahiyain", "Mayabang", "Galit"], a: 0, ex: "Siya ay <b>mahiyain</b> sa simula." },
              { q: "💭 Ano ang naging damdamin niya sa <b>wakas</b>?", opts: ["Matapang at may tiwala sa sarili", "Takot", "Lungkot"], a: 0, ex: "Naging <b>matapang</b>, <b>matulungin</b>, at <b>aktibo</b> si Miguel sa paaralan." },
            ], "Damdamin", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🏷️", kicker: "Pagtukoy sa Salitang Dinaglat", title: "Bakit Pormal at Magalang?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Suriin natin ang mga katawagan sa kuwento at sa komunidad. Ibigay ang <b>buong anyo</b> ng bawat isa!");
          mcqSeries(b, [
            { pre: "🩺 <b>Dr.</b> Santos", q: "Buong anyo:", opts: ["Doktor Santos", "Direktor Santos", "Drayber Santos"], a: 0, ex: "<b>Dr.</b> = Doktor" },
            { pre: "👨 <b>G.</b> Dela Cruz", q: "Buong anyo:", opts: ["Ginoong Dela Cruz", "Gobernador Dela Cruz", "Guro Dela Cruz"], a: 0, ex: "<b>G.</b> = Ginoo" },
            { pre: "👧 <b>Bb.</b> Cruz", q: "Buong anyo:", opts: ["Binibining Cruz", "Barangay Cruz", "Bayaning Cruz"], a: 0, ex: "<b>Bb.</b> = Binibini" },
            { pre: "🏛️ <b>Kgg.</b> Alkalde Mendoza <i>(katawagan sa komunidad)</i>", q: "Buong anyo:", opts: ["Kagalang-galang na Alkalde Mendoza", "Kapitan Alkalde Mendoza", "Kaibigang Alkalde Mendoza"], a: 0, ex: "<b>Kgg.</b> = Kagalang-galang" },
            { pre: "🏘️ <b>Kap.</b> Ramirez", q: "Buong anyo:", opts: ["Kapitan Ramirez", "Kapatid Ramirez", "Kapitbahay Ramirez"], a: 0, ex: "<b>Kap.</b> = Kapitan" },
          ], "Katawagan", () => {
            mcq(b, { q: "🤔 <b>Bakit</b> magalang at pormal ang paggamit ng mga katawagang ito?", oneCol: true,
              opts: ["Dahil ipinapakita nito ang paggalang sa propesyon at tungkulin ng tao", "Dahil mas maikli lamang ito", "Dahil pinapatawa nito ang kausap"], answer: 0,
              explain: "Ang katawagan ay <b>pagkilala</b> sa <b>propesyon at tungkulin</b> ng isang tao — iyan ay <b>paggalang</b>!", onDone: () => done() });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🗂️", kicker: "Paglinang at Pagmomodelo", title: "Uriin ang mga Ekspresyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Mula sa awit, <b>uriin</b> ang mga ekspresyon ayon sa <b>gamit</b>! 🗂️");
          sortBins(b, [
            { t: "Magandang umaga po!", bin: 0 }, { t: "Magandang hapon po, Gng. Reyes!", bin: 0 },
            { t: "Maaari po ba akong lumabas?", bin: 1 }, { t: "Puwede po ba akong humiram?", bin: 1 },
            { t: "Saan po ang silid-aklatan?", bin: 2 }, { t: "Ano po ang ibig sabihin nito?", bin: 2 },
            { t: "Paumanhin po, nahuli ako.", bin: 3 }, { t: "Pasensya na po.", bin: 3 },
            { t: "Salamat po!", bin: 4 }, { t: "Maraming salamat po, Dr. Santos.", bin: 4 },
          ], ["👋 Pagbati", "🙋 Pahintulot", "❓ Pagtatanong", "🙇 Paumanhin", "💛 Pasasalamat"], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pagmomodelo:</b> Ganito makipag-usap nang wasto sa <b>guro</b> at <b>librarian</b>. Pakinggan!");
          b.appendChild(el("div", "chat-box", `<div class="chat-title">📚 Sa Silid-aklatan</div>
            <div class="bub me"><b>Mag-aaral:</b> “<span class="m-cap">M</span>agandang umaga <span class="m-po">po</span><span class="m-comma">,</span> <span class="m-abbr">Bb.</span> Ramos<span class="m-dot">.</span> Maaari <span class="m-po">po</span> ba akong magtanong?”</div>
            <div class="bub them"><b>Bb. Ramos:</b> “Oo naman. Ano iyon?”</div>
            <div class="bub me"><b>Mag-aaral:</b> “Ipagpaumanhin <span class="m-po">po</span>, maaari <span class="m-po">po</span> ba ninyo akong tulungan sa paghahanap ng aklat?”</div>`));
          b.appendChild(el("div", "legend-row", `<span class="m-cap">Malaking titik</span> <span class="m-abbr">Dinaglat</span> <span class="m-comma">Kuwit</span> <span class="m-po">po / opo</span>`));
          doneButton(b, "✅ Naunawaan ko", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🎭", kicker: "Gabay na Pagsasanay at Role-Play", title: "Tamang Katawagan, Magalang na Usapan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Gabay na Pagsasanay:</b> Kumpletuhin ang mga pangungusap gamit ang <b>Dr., Kap., Atty., Engr.,</b> at <b>Gng.</b>");
          fillBlanks(b, ["🩺 Ginamot ako ni ", { a: "Dr." }, " Lim sa klinika. 🏘️ Nagpulong si ", { a: "Kap." }, " Ramirez sa barangay hall. ⚖️ Tinulungan kami ni ",
              { a: "Atty." }, " Gomez sa kaso. 👷 Si ", { a: "Engr." }, " Lopez ang nagplano ng bagong tulay. 👩‍🏫 Nagturo si ", { a: "Gng." }, " Reyes ng Filipino."],
            ["Dr.", "Kap.", "Atty.", "Engr.", "Gng."], () => {
              mcq(b, { q: "🔍 Bakit <b>Engr.</b> ang ginamit para kay Lopez?", oneCol: true, opts: ["Dahil siya ang nagplano ng tulay — gawain ng engineer", "Dahil gumagamot siya", "Dahil nagtuturo siya"], answer: 0,
                explain: "Ang <b>batayan</b> ng pagpili ay ang <b>propesyon o tungkulin</b> ng tao.", onDone: () => done() });
            });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Role-Play!</b> 🎭 Pumili ng <b>sitwasyon</b> at buuin ang <b>magalang na diyalogo</b>.");
          const SIT = {
            guro: { lbl: "👩‍🏫 Guro", them: "Gng. Reyes", steps: [
              { opts: ["Magandang umaga po, Gng. Reyes.", "Uy, Reyes!", "Teacher, dito!"], a: 0, ex: "May <b>pagbati</b>, <b>po</b>, at <b>Gng.</b>" },
              { reply: "Magandang umaga rin. Ano iyon?", opts: ["Maaari po ba akong magtanong tungkol sa takdang-aralin?", "Ano ang takdang-aralin, sabihin mo na!", "Ayoko ng takdang-aralin."], a: 0, ex: "Malinaw at magalang na <b>tanong</b>." },
              { reply: "Basahin mo ang pahina 10.", opts: ["Maraming salamat po!", "Sige na nga.", "Ang dami naman!"], a: 0, ex: "Nagtapos sa <b>pasasalamat</b>." },
            ] },
            librarian: { lbl: "📚 Librarian", them: "Bb. Ramos", steps: [
              { opts: ["Magandang hapon po, Bb. Ramos.", "Psst, librarian!", "Hoy!"], a: 0, ex: "Magalang na <b>pagbati</b>." },
              { reply: "Magandang hapon. Paano kita matutulungan?", opts: ["Maaari po ba ninyo akong tulungang hanapin ang aklat tungkol sa bayani?", "Hanapin mo ang aklat ko.", "Nasaan ang aklat? Bilis!"], a: 0, ex: "May <b>po</b> at <b>magalang na pakiusap</b>." },
              { reply: "Narito ang aklat.", opts: ["Salamat po, Bb. Ramos!", "Ok.", "Tagal naman."], a: 0, ex: "Nagpasalamat nang may <b>katawagan</b>." },
            ] },
            doktor: { lbl: "🩺 Doktor", them: "Dr. Santos", steps: [
              { opts: ["Magandang umaga po, Dr. Santos.", "Doc, bilis!", "Ikaw ba ang doktor?"], a: 0, ex: "Wastong <b>Dr.</b> at <b>pagbati</b>." },
              { reply: "Magandang umaga. Ano ang nararamdaman mo?", opts: ["Masakit po ang aking lalamunan.", "Ewan ko.", "Bahala ka na."], a: 0, ex: "Malinaw at may <b>po</b>." },
              { reply: "Uminom ka ng maraming tubig at magpahinga.", opts: ["Opo, maraming salamat po!", "Sige.", "Ayoko."], a: 0, ex: "May <b>opo</b> at <b>pasasalamat</b>." },
            ] },
            kapitan: { lbl: "🏘️ Kapitan", them: "Kap. Ramirez", steps: [
              { opts: ["Magandang hapon po, Kap. Ramirez.", "Kap!", "Uy, Ramirez!"], a: 0, ex: "Wastong <b>Kap.</b> at <b>pagbati</b>." },
              { reply: "Magandang hapon, iho. May kailangan ka?", opts: ["Maaari po ba akong sumali sa programa ng barangay?", "Isali mo ako!", "Sali ako, ha."], a: 0, ex: "Magalang na <b>paghingi ng pahintulot</b>." },
              { reply: "Oo naman! Magparehistro ka lamang.", opts: ["Maraming salamat po, Kap. Ramirez!", "Ok lang.", "Sige na."], a: 0, ex: "Nagpasalamat nang wasto." },
            ] },
            engineer: { lbl: "👷 Engineer", them: "Engr. Lopez", steps: [
              { opts: ["Magandang umaga po, Engr. Lopez.", "Hoy, engineer!", "Lopez!"], a: 0, ex: "Wastong <b>Engr.</b>" },
              { reply: "Magandang umaga! Ano ang maitutulong ko?", opts: ["Kailan po matatapos ang bagong tulay?", "Tapusin mo na ang tulay!", "Ang bagal naman."], a: 0, ex: "Magalang na <b>tanong</b>." },
              { reply: "Sa susunod na buwan.", opts: ["Salamat po sa impormasyon!", "Tagal pa.", "Hmp."], a: 0, ex: "Nagtapos sa <b>pasasalamat</b>." },
            ] },
          };
          const pick = el("div", "chips"), area = el("div");
          Object.entries(SIT).forEach(([k, S]) => {
            const c = el("button", "chip", S.lbl);
            c.onclick = () => {
              if (pick.dataset.done) return;
              pick.dataset.done = "1"; sfx("pop"); c.classList.add("on");
              dialogueBuilder(area, { title: `🎭 Pakikipag-usap sa ${S.lbl}`, them: S.them, steps: S.steps }, () => {
                area.appendChild(el("div", "note", "🎭 Ngayon, <b>isagawa ito nang malakas</b> kasama ang iyong kapareha! Isa ang gaganap bilang " + S.them + "."));
                owlSay("natatawa", "🎉 Napakagalang na usapan! May <b>pagbati</b>, <b>katawagan</b>, <b>po/opo</b>, at <b>malinaw na layunin</b>.");
                done();
              });
              scrollDown(body);
            };
            pick.appendChild(c);
          });
          b.appendChild(pick); b.appendChild(area);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Magalang na Usapan sa Paaralan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: “Magalang na Usapan sa Paaralan.”</b> ✏️ Sa <b>pares</b>, bumuo ng <b>3–4 na linyang diyalogo</b> para sa isang sitwasyon: guro, librarian, doktor, kapitan, o engineer.");
      why(body, "Isinasabuhay natin ang lahat ng natutuhan: <b>wastong katawagan</b>, <b>pagbati</b>, <b>po/opo</b>, at <b>malinaw na pakiusap</b> — para sa <b>tunay na buhay</b>!");
      const sit = el("input", "hw-in wide"); sit.placeholder = "🎯 Sitwasyon (hal. Pakikipag-usap sa librarian)";
      body.appendChild(sit);
      const lines = [["A", "Mag-aaral"], ["B", "Kausap"], ["A", "Mag-aaral"], ["B", "Kausap (opsiyonal)"]].map(([s, w]) => {
        const r = el("div", "hud-row"); r.appendChild(el("span", "hud-tag", `🗣️ ${w}`));
        const t = el("input", "hw-in"); t.placeholder = s === "A" ? "hal. Magandang umaga po, Bb. Ramos…" : "…";
        r.appendChild(t); body.appendChild(r); return t;
      });
      const box = el("div", "self-check live"); body.appendChild(box);
      const upd = () => {
        const c = politeChecks(lines.map(t => t.value).join(" "));
        box.innerHTML = `<div class="sub-text"><b>📋 Checklist (awtomatiko):</b></div>` + Object.keys(CHECK_LABELS).map(k => `<div class="lc ${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${CHECK_LABELS[k]}</div>`).join("");
      };
      lines.forEach(t => t.oninput = upd); upd();
      body.appendChild(el("div", "note", "🎙️ Maaaring <b>isulat</b>, <b>irekord</b>, o <b>bigkasin</b> ang diyalogo. Magbibigay ang <b>kapareha at guro</b> ng feedback gamit ang checklist."));
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎭 Naisagawa / naisulat na namin ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aming diyalogo");
      btn.onclick = () => {
        const c = politeChecks(lines.map(t => t.value).join(" "));
        const n = Object.values(c).filter(Boolean).length;
        if (n < 4 && !cb.checked) { showToast("Kailangan ng kahit 4 sa 5 bahagi ng checklist, o lagyan ng tsek kung nasa papel na."); owlSay("nag-iisip", "💡 Tingnan ang <b>checklist</b> — ano pa ang kulang?"); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ sit: sit.value.trim(), d: lines.map(t => t.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; lines.forEach(t => t.disabled = true); sit.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagalang na diyalogo! 🎉");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧩", kicker: "Pagsulat, Peer Check, at Pagbubuod", title: "Pagbubuod ng Linggo 8",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pagsulat at Peer Check:</b> Sumulat ng isang maikling <b>tala ng pasasalamat</b> para sa isang tao sa paaralan. Susuriin ito ng kapareha.");
          const ta = el("textarea", "write"); ta.rows = 3; ta.placeholder = "Magandang araw po, Gng. Reyes. Maraming salamat po sa …";
          b.appendChild(ta);
          const box = el("div", "self-check live"); b.appendChild(box);
          const upd = () => {
            const c = politeChecks(ta.value);
            box.innerHTML = ["dinaglat", "pagbati", "po", "salamat"].map(k => `<div class="lc ${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${CHECK_LABELS[k]}</div>`).join("");
          };
          ta.oninput = upd; upd();
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na sa papel / idinikta ko sa guro`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking tala");
          btn.onclick = () => {
            if (ta.value.trim().split(/\s+/).length < 5 && !cb.checked) { showToast("Sumulat ng maikling tala, o lagyan ng tsek."); return; }
            localStorage.setItem(K("tala"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pagbubuod:</b> Iugnay natin ang <b>apat na araw</b> ng Linggo 8! Itapat ang bawat araw sa natutuhan.");
          tapPair(b, [
            { a: "📚 Araw 1 — Ang Idolo ni Beatrice", b: "Ang pag-unawa sa tauhan at pangyayari ay tumutulong sa pagkuha ng aral" },
            { a: "🐜 Balik-aral — Si Langgam at si Tipaklong", b: "Ang katangian ng tauhan ay makikita sa kaniyang ginagawa" },
            { a: "🏷️ Araw 2 — Dinaglat", b: "Ang katawagan ay may wastong dinaglat na may malaking titik at tuldok" },
            { a: "💭 Araw 3 — Si Miguel, Ang Batang May Pangarap", b: "Ang damdamin ay natutukoy sa pahiwatig" },
            { a: "🙏 Araw 4 — Magalang na Usapan", b: "Ang wastong katawagan at pananalita ay nagpapakita ng paggalang" },
          ], () => {
            mcq(b, { q: "💬 Paano nagpapakita ng <b>paggalang</b> ang wastong katawagan at pananalita?", oneCol: true,
              opts: ["Kinikilala nito ang tungkulin ng kausap at ginagawang maayos ang pakikipag-usap sa paaralan, tahanan, at komunidad", "Pinahahaba lamang nito ang usapan", "Wala itong kinalaman sa paggalang"], answer: 0,
              explain: "Ang magalang na pananalita ay nagpapakita ng <b>paggalang</b> sa <b>paaralan, tahanan, at komunidad</b>. 🌟", onDone: () => {
                setDone("paglalapat_done");
                done();
              } });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-C, 2-A, 3-B, 4-D, 5-A
      const QUIZ = [
        { q: "Alin ang wastong katawagan sa isang abogado?", opts: ["Engr.", "Kap.", "Atty.", "Dr."], ans: 2 },
        { q: "Ano ang wastong daglat ng Kapitan?", opts: ["Kap.", "Kptn.", "K.", "Kapt."], ans: 0 },
        { q: "Alin ang angkop na pagbati sa guro?", opts: ["Uy, Joyce!", "Magandang umaga po, Bb. Ramos.", "Hoy, titser!", "Psst, guro!"], ans: 1 },
        { q: "Sino ang angkop tawaging Engr.?", opts: ["Taong gumagamot ng maysakit", "Taong nagtuturo sa paaralan", "Taong nagtatanggol sa hukuman", "Taong nagdidisenyo o namamahala sa gusali at tulay"], ans: 3 },
        { q: "Bakit ginagamit ang magagalang na katawagan at pananalita?", opts: ["Upang ipakita ang paggalang at malinaw na pakikipag-usap", "Upang pahabain lamang ang usapan", "Upang takutin ang kausap", "Upang maiwasan ang pagbati"], ans: 0 },
      ];
      const letters = "ABCD";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>titik ng tamang sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin ang titik ng tamang sagot.</span>"));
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
          <div class="sub-text">Susi sa Pagwawasto: 1-C, 2-A, 3-B, 4-D, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>wastong katawagan</b> + <b>pagbati</b> + <b>po/opo</b> = <b>magalang na usapan</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Magalang na Usapan sa Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Isasabuhay mo ang <b>magalang na pananalita</b> hindi lamang sa paaralan kundi pati sa <b>tahanan at komunidad</b>.");
      panuto(body, "📋 PANUTO", [
        "Bumuo ng maikling <b>magalang na usapan</b> para sa isang sitwasyon sa <b>bahay o komunidad</b>.",
        "Gumamit ng <b>wastong katawagan</b>, <b>pagbati</b>, <b>po/opo</b>, at <b>pasasalamat</b>.",
        "Maaaring <b>isulat</b>, <b>iguhit bilang comic strip</b>, o <b>irekord</b> ang usapan.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const sit = el("input", "hw-in wide"); sit.placeholder = "🎯 Sitwasyon (hal. Pagbili sa tindahan ni Gng. Cruz)"; sit.value = saved.sit || "";
      body.appendChild(sit);
      const ins = [1, 2, 3, 4].map(n => { const t = el("input", "hw-in wide"); t.placeholder = `🗣️ Linya ${n}…`; t.value = (saved.d || [])[n - 1] || ""; body.appendChild(t); return t; });
      const box = el("div", "self-check live"); body.appendChild(box);
      const upd = () => {
        const c = politeChecks(ins.map(t => t.value).join(" "));
        box.innerHTML = ["dinaglat", "pagbati", "po", "salamat"].map(k => `<div class="lc ${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${CHECK_LABELS[k]}</div>`).join("");
      };
      ins.forEach(t => t.oninput = upd); upd();
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎨 Naisulat / naiguhit (comic strip) / nairekord ko na ito`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (ins.filter(t => t.value.trim()).length < 2 && !cb.checked) { showToast("Sumulat kahit dalawang linya, o lagyan ng tsek kung nagawa na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ sit: sit.value.trim(), d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); sit.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Natapos mo ang buong <b>Linggo 8</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Sitwasyon at Magagalang na Pagbati", parts: [0, 1] },
  { icon: "🏷️", kicker: "Himpilan 2 · Aralin", title: "Katawagan sa Kuwento", parts: [2, 3] },
  { icon: "🗣️", kicker: "Himpilan 3 · Pagpapalalim", title: "Pagmomodelo at Role-Play", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Magalang na Usapan sa Paaralan", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 4 — at ang buong Linggo 8!\nNatutuhan mo ang WASTONG KATAWAGAN at MAGALANG NA PANANALITA sa paaralan at komunidad. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 8 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w8_d4" });
});
