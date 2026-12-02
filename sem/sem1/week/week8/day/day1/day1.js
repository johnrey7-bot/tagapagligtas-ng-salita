// =====================================================================
// LINGGO 8 · ARAW 1 — "Ang Idolo ni Beatrice" (Mga Elemento ng Kuwento)
// DLL Filipino 3 (MATATAG) — Unang Sesyon
// Guro: Guro Zorro (fox) · Background: term2-bg
// 5 HIMPILAN:
//   1 Panimula    — kumustahan; balik-aral sa hudyat (paghahanda sa bagyo);
//                   larong "Ang Idolo Ko"; layunin
//   2 Pagbasa     — paghawan ng balakid (tungkulin, pinuno, anunsiyo, hudyat, lider);
//                   "Ang Idolo ni Beatrice" (OPISYAL) + bidyo, may paghinto + gabay na pag-unawa
//   3 Pagpapalalim — pangkatang gawain (5 pangyayari; organizer); tauhan/tagpuan/banghay;
//                   "Ang Nawawalang Pusa" — Agnes at Cathy (malayang pagsasanay)
//   4 Gawain      — Mapa ng Kuwento + 5 event card; paglalapat (talata tungkol sa idolo)
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-C,3-A,4-D,5-B) + takdang-aralin
// =====================================================================

const WEEK_NUM = 8;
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
// NILALAMAN — LINGGO 8 · ARAW 1
// =====================================================================

// Bidyo ng kuwento (Pagbasa).
const BEATRICE_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790133475/beatrice.mp4";

// ---------------------------------------------------------------------
// "Ang Idolo ni Beatrice" — OPISYAL na teksto (mula sa guro/LAS),
// hinati sa mga bahagi para sa gabay na pagbasa.
// ---------------------------------------------------------------------
const STORY_TITLE = "Ang Idolo ni Beatrice";
const STORY_PARTS = [
  { art: "\uD83C\uDFEB\uD83D\uDCE2\uD83D\uDDF3\uFE0F", tag: "SIMULA",
    text: "Pinagmasdan ni <b>Beatrice</b> ang maingay niyang klase. Hindi sila mapakali sa upuan. “Ester, may ideya ka ba kung anong sasabihin ni <b>Bb. Cabiles</b>?” Hindi na napigilan ni Beatrice magtanong sa katabi. Noong nakaraang linggo, sinabi ng kanilang guro na may mahalaga itong <b>anunsiyo</b>.<br><br>Sasagot na sana si Ester nang biglang tumahimik ang lahat. Nakatingin kay Bb. Cabiles ang buong klase. “Mga bata, magkakaroon tayo ng <b>botohan ng class officers</b>. May mga <b>tungkulin</b> ang bawat class officer. Nakalagay ang detalye dito sa poster na ididikit ko sa pisara.” Napangiti si Beatrice sa narinig.",
    stop: { q: "🛑 <b>Huminto muna!</b> Sino ang <b>pangunahing tauhan</b> ng kuwento?", opts: ["Si Beatrice", "Si Bb. Cabiles", "Si Ester"], a: 0,
            ex: "Ang kuwento ay umiikot kay <b>Beatrice</b> — siya ang <b>pangunahing tauhan</b>." } },

  { art: "\uD83C\uDF19\uD83D\uDCD6\uD83D\uDC69", tag: "SIMULA",
    text: "Sa gabi, palaging nag-uusap si Beatrice at ang kaniyang mama. Ikinuwento nito ang buhay ni <b>Apolinario Mabini</b>. “Ipinanganak si Apolinario noong Hulyo 22, 1864. Pangalawa siya sa walong magkakapatid. Ang tatay niyang si Inocencio ay isang magsasaka. Ang nanay niyang si Dionisia ay nagtitinda sa pamilihan ng <b>Tanauan</b>. Diyan nakatira ang lolo at lola mo.”<br><br>“Talaga po, Mama?” Nanlaki ang mata ni Beatrice sa gulat. Noong huli silang bumisita sa lolo at lola niya, <b>nakalalakad pa</b> ang mama niya. Nang mabundol ito ng sasakyan, hindi na siya makalakad at nanatili na lang sa kama.",
    stop: { q: "🛑 Ano ang <b>tagpuan</b> ng kuwento?", oneCol: true, opts: ["Sa paaralan at sa bahay ni Beatrice", "Sa palengke ng Tanauan", "Sa tabing-dagat"], a: 0,
            ex: "Ang <b>tagpuan</b> ay ang <b>lugar at panahon</b>: sa <b>klase ni Bb. Cabiles</b> sa umaga at sa <b>bahay</b> nila tuwing gabi." } },

  { art: "\uD83C\uDF93\u2696\uFE0F\uD83D\uDCDA", tag: "GITNA",
    text: "Kinabukasan sa klase: “Noong bata, nakakuha si Apolinario ng <b>iskolarsyip</b> sa Colegio de San Juan de Letran. Itinuloy niya ang pag-aaral ng <b>abogasya</b> sa University of Sto. Tomas. Para makabayad ng tuition, alam ninyo bang <b>nagturo</b> din si Apolinario sa mga bata?” mapanghikayat na tanong ni Bb. Cabiles.<br><br>“Wow…” Tumaas ang balahibo ni Beatrice sa narinig. Mayroon siyang dagdag na ikukuwento sa kaniyang mama. Nagtaas ng kamay si Beatrice, pero biglang tumunog ang kampana — <b>hudyat</b> na ng uwian." },

  { art: "\uD83D\uDD4A\uFE0F\uD83C\uDDF5\uD83C\uDDED\uD83D\uDCAD", tag: "GITNA",
    text: "Sa gabi, ipinagpatuloy ng mama ang kuwento: “Pagpapari ang talagang gusto ng mama ni Apolinario para sa kaniya. Sabi ng iba, gusto ni Apolinario na <b>maglingkod sa kapuwa Pilipino</b> kaya abogasya ang pinili niya.” Natigilan ang mama ni Beatrice sa pagkukuwento. Bigla itong <b>inubo</b>.<br><br>“Grabe pala, Mama.” Di mapigilan ni Beatrice ang paghanga. “Pero paano kaya siya naging <b>utak ng himagsikan</b>? Utak… ibig sabihin ang dami niyang naiisip. Naging class officer din kaya siya noong bata?” Napangiti si Beatrice sa iniisip." },

  { art: "\uD83D\uDCDC\uD83D\uDDF3\uFE0F\uD83E\uDD14", tag: "GITNA",
    text: "“Naging miyembro si Apolinario ng <b>La Liga Filipina</b>. Nagsulong ito ng mga batas at patakaran para sa ikabubuti ng bayan,” paliwanag ni Bb. Cabiles. Biglang tumunog ang kampana. Bago maghiwalay, nagbilin ang guro: “Kayo kaya, anong <b>patakaran</b> ang isusulong ninyo sa ating klase? Huwag kalimutan, malapit na ang botohan!”<br><br>Natawa ang buong klase sa hirit ni Bb. Cabiles. Pero si Beatrice, huminga nang malalim. Sa totoo lang, <b>gustong-gusto niyang maging class officer</b>. Gusto niyang maging bahagi ng <b>grupong naglilingkod</b> sa klase.",
    stop: { q: "🛑 <b>Bakit</b> gustong maging class officer ni Beatrice?", oneCol: true, opts: ["Gusto niyang maging bahagi ng grupong naglilingkod sa klase", "Gusto niyang makaiwas sa takdang-aralin", "Gusto niyang mapalakpakan lamang"], a: 0,
            ex: "Sinabi sa teksto: gusto niyang maging bahagi ng <b>grupong naglilingkod sa klase</b>." } },

  { art: "\u267F\uD83D\uDCD5\uD83D\uDC9B", tag: "GITNA",
    text: "“Noong 1895, nagkasakit si Apolinario at pagkatapos ng isang taon, tuluyan siyang <b>nalumpo</b>. Hindi niya mailakad ang dalawang binti. Tuwing aalis, kailangan siyang buhatin.”<br><br>Isinara ni Beatrice ang libro. “Bakit mo itinigil? Ituloy mo lang, iha,” sabi ng kaniyang mama. Napabuntong-hininga si Beatrice. Naisip niya si Apolinario: <b>hindi ito tumigil sa paglilingkod sa bayan</b> kahit pa nagkasakit. Napatingin din siya sa nanay na nakahiga sa kama — kahit hindi na makalakad, nananatiling <b>masayahin at puno ng pag-asa</b>.",
    stop: { q: "🛑 Anong <b>katangian</b> ni Apolinario ang hinangaan ni Beatrice?", oneCol: true, opts: ["Patuloy siyang naglingkod sa bayan kahit may kapansanan", "Mayaman siya at sikat", "Mahilig siyang magbasa lamang"], a: 0,
            ex: "Katulad ng mama ni Beatrice, <b>hindi hadlang ang kapansanan</b> sa paggawa ng mabuti." } },

  { art: "\uD83C\uDFDB\uFE0F\uD83D\uDD8B\uFE0F\uD83E\uDD17", tag: "GITNA",
    text: "“Noong itinatag ang pamahalaang rebolusyonaryo, ipinatawag ni <b>Emilio Aguinaldo</b> si Apolinario at ginawa siyang <b>tagapayo</b>. Isa sa mga naisulat ni Apolinario ang <b>unang konstitusyon</b> ng bansa — naglalaman ito ng mga karapatan at obligasyon ng bawat Pilipino.” Biglang tumunog ang kampana. “Tingnan natin kung anong patakaran ang maiisip ng magiging class officers.”<br><br>Napalunok si Beatrice. Hindi niya sigurado kung itutuloy niya ang pagtakbo. <b>Paano kung hindi siya manalo?</b> “Matalo ka man… hayaan mo na, anak. Tingnan mo nga si Apolinario: kahit nagkasakit, ginawa pa rin niya ang gusto,” yakap ng mama ang kinakabahang si Beatrice. Inilibot ni Beatrice ang mata sa mga <b>dibuho</b> sa kuwarto — pintor ang kaniyang mama. Nandoon sa isang sulok ang larawan ni Apolinario Mabini, matalas na nakatitig sa kaniya. Bigla siyang napangiti." },

  { art: "\uD83D\uDDF3\uFE0F\uD83E\uDE91\uD83D\uDE10", tag: "GITNA",
    text: "Kinabukasan, malaki ang ngiti ni Beatrice nang humarap sa mga kaklase. Sa halip na kabahan, inisip niya ang <b>reaction paper</b> niya kay Apolinario Mabini. Alin kaya ang pagtutuunan niya ng pansin — ang katapangan ba o ang katalinuhan?<br><br>Dumating ang pinakahihintay ng klase. Inanunsiyo ni Bb. Cabiles ang mga <b>nahalal na class officers</b>. Sa pulong, hindi makapagsalita si Beatrice: natatabunan ang boses niya ng malalakas na boses ng kalalakihan. “Ano, suko ka na ba, Beatrice?” sabi ni Henry. “Sayang,” bulong niya. Marami siyang gustong sabihin ngunit <b>namumula siya at nanunuyo ang lalamunan</b>. Si Beatrice ang <b>tanging babaeng class officer</b> sa kanilang grupo.",
    stop: { q: "🛑 Ano ang <b>suliranin</b> ni Beatrice sa mga pulong?", oneCol: true, opts: ["Hindi siya makapagsalita dahil natatabunan ang kaniyang boses", "Hindi siya pumapasok sa pulong", "Ayaw niyang maging class officer"], a: 0,
            ex: "Pahiwatig: “<i>namumula siya</i>”, “<i>nanunuyo ang kaniyang lalamunan</i>”, at natatabunan ang kaniyang boses." } },

  { art: "\uD83D\uDC69\u200D\uD83C\uDF93\uD83C\uDDF5\uD83C\uDDED\u2728", tag: "WAKAS",
    text: "Isang araw, nagtanong si Bb. Cabiles kung sino ang paborito nilang bayani. “Wala po bang babae?” tanong ng isang estudyante. “Ha? Asa. Di nila kaya,” sabat ni Henry. Namula si Beatrice.<br><br>Nagbasa si Bb. Cabiles tungkol sa mga <b>babaeng bayani</b>: si <b>Melchora Aquino</b>, ang <i>Ina ng Rebolusyon</i>, na nag-alaga sa mga sugatan at nagbigay ng pagkain at tirahan; si <b>Patrocinio Gamboa</b>, isang Bisayang Katipunera na tumulong sa paggawa ng bandila, naging espiya, tagapagdala ng mensahe, at nars ng rebolusyon; at si <b>Trinidad Tecson</b> o “Trining”, na lumahok sa maraming laban sa ilalim ni Heneral Mariano Llanera.<br><br>“Buti, Ma’am, di po nahuli? Baka sinuwerte,” sabat ni Henry. “<b>O baka magaling lang talaga</b>,” sagot ni Beatrice. Namula siya, ngunit ipinagpatuloy niya ang nasa isipan. Bago maghiwalay ang lahat, tumayo siya sa harapan ng klase: “Ahm, <b>excuse me</b>? Class officers, usap tayo bukas, ha. Di pa natin natapos ’yung mga dapat pag-usapan.”" },
];
const STORY_EVENTS = [
  { t: "\uD83D\uDCE2 Nag-anunsiyo si Bb. Cabiles ng botohan ng class officers." },
  { t: "\uD83C\uDF19 Ikinuwento ng mama ni Beatrice ang buhay ni Apolinario Mabini." },
  { t: "\uD83D\uDDF3\uFE0F Nahalal si Beatrice bilang class officer." },
  { t: "\uD83D\uDE10 Sa mga pulong, natatabunan ang boses niya at hindi siya makapagsalita." },
  { t: "\u2728 Naglakas-loob si Beatrice na magsalita sa harap ng klase." },
];

// "Ang Nawawalang Pusa" (Agnes at Cathy) — mula sa guro/LAS
const PUSA_EVENTS = [
  { t: "\uD83D\uDECF\uFE0F Nagising si Agnes at wala si Cathy sa kaniyang tabi." },
  { t: "\uD83C\uDFE0 Hinanap niya ito sa bawat sulok ng bahay at sa labas." },
  { t: "\uD83C\uDFD8\uFE0F Nagtanong siya sa mga kapitbahay ngunit walang nakakita." },
  { t: "\uD83D\uDC15 Habang hinahabol ni Cathy ang ibon, hinabol siya ng aso kaya umakyat siya sa puno." },
  { t: "\uD83D\uDE3A Nakita ni Agnes si Cathy na patalon-talon sa damuhan malapit sa punongkahoy." },
  { t: "\uD83C\uDF7D\uFE0F Pinakain ni Agnes si Cathy bilang pasasalamat sa muling pagtatagpo." },
];

function storyReader(parent, onEnd) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const part = () => {
    holder.innerHTML = "";
    const P = STORY_PARTS[i];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">Kuwentong pambata</div>`;
    st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
      <div class="part-tag t-${P.tag.toLowerCase()}">${P.tag}</div>
      <div class="story-art">${P.art}</div><p>${P.text}</p>`;
    holder.appendChild(st);
    const next = () => {
      if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
      else onEnd();
    };
    if (P.stop) {
      owlSay("nag-iisip", "🛑 Huminto tayo sandali at sagutin ang tanong!");
      mcq(holder, { q: P.stop.q, oneCol: true, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay("masaya", "Basahin nang malakas, may <b>tatas</b> at <b>damdamin</b>! 📖");
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Kuwento"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 5, icon: "🧑‍🏫", title: "Mga Elemento ng Kuwento",
  intro: "Pag-aralan pa natin nang <b>mabuti</b> ang mga <b>elemento ng kuwento</b> — hakbang-hakbang! 📚",
  steps: [
    { h: "Ano ang mga Elemento ng Kuwento?",
      html: "Bawat kuwento ay binubuo ng mga <b>elemento</b>: ang <b>tauhan</b>, ang <b>tagpuan</b>, at ang <b>banghay</b>. Kapag kilala natin ang mga ito, mas madali nating <b>maunawaan</b> at <b>maikuwento muli</b> ang binasa." },
    { h: "Tatlong Elemento",
      cols: [
        { t: "🧑 Tauhan — Sino?", items: ["Beatrice", "Bb. Cabiles", "ang mama ni Beatrice"] },
        { t: "📍 Tagpuan — Saan at Kailan?", items: ["sa silid-aralan", "sa bahay, tuwing gabi"] },
        { t: "📈 Banghay — Ano ang nangyari?", items: ["simula", "gitna", "wakas"] },
      ] },
    { h: "Ang Banghay: Simula, Gitna, Wakas",
      list: [
        "<b>Simula</b> — ipinakikilala ang <b>tauhan</b> at <b>tagpuan</b>.",
        "<b>Gitna</b> — ang <b>mahahalagang pangyayari</b> o problema.",
        "<b>Wakas</b> — ang <b>kinalabasan</b> ng kuwento.",
      ] },
    { h: "Halimbawa mula sa Kuwento",
      ex: [
        { s: "<b>Simula:</b> May <mark>mahalagang anunsiyo</mark> si Bb. Cabiles — malapit na ang <mark>botohan</mark> ng class officers.", n: "ipinakilala ang tauhan at ang sitwasyon" },
        { s: "<b>Gitna:</b> Natutuhan ni Beatrice ang buhay ni <mark>Apolinario Mabini</mark> mula sa guro at sa kaniyang mama.", n: "mahahalagang pangyayari" },
      ] },
    { h: "Ang Ating Idolo",
      html: "Ang <b>idolo</b> ay taong <b>hinahangaan</b> natin. Tinutularan natin ang kaniyang <b>mabubuting katangian</b>. Si <b>Apolinario Mabini</b> ay matalino at matapang, at <b>hindi tumigil sa paglilingkod sa bayan</b> kahit siya ay nalumpo." },
    { h: "Subukan Natin", q: "“Tuwing gabi, nag-uusap si Beatrice at ang kaniyang mama sa kanilang bahay.” Ano ang <b>tagpuan</b>?",
      opts: ["sa bahay, tuwing gabi", "si Beatrice", "nag-uusap"], a: 0, ex: "Ang <b>tagpuan</b> ay lugar at oras.", hint: "Itanong: Saan at kailan?" },
  ],
  tandaan: "<b>Tauhan</b> = sino · <b>Tagpuan</b> = saan at kailan · <b>Banghay</b> = simula, gitna, wakas. Tularan ang <b>mabubuting katangian</b> ng ating idolo.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🧑", t: "Tauhan", d: "Ang mga <b>gumaganap</b> sa kuwento.", ex: "Beatrice, Bb. Cabiles, Ester" },
    { icon: "📍", t: "Tagpuan", d: "Ang <b>lugar at panahon</b> ng kuwento.", ex: "sa silid-aralan; sa bahay tuwing gabi" },
    { icon: "📈", t: "Banghay", d: "Ang pagkakasunod-sunod ng pangyayari: <b>simula → gitna → wakas</b>." },
    { icon: "🇵🇭", t: "Apolinario Mabini", d: "Nag-aral ng <b>abogasya</b>, naging <b>tagapayo</b> ni Aguinaldo, at sumulat ng <b>unang konstitusyon</b> — naglingkod kahit nalumpo." },
    { icon: "⭐", t: "Idolo", d: "Taong hinahangaan; tularan ang kaniyang <b>mabubuting katangian</b>." },
  ],
  qs: [
    { q: "Anong kurso ang pinag-aralan ni Apolinario Mabini?", opts: ["abogasya", "medisina", "pagpapari"], a: 0, ex: "Pinili niya ang <b>abogasya</b> para maglingkod sa kapuwa Pilipino." },
    { q: "Ano ang ginawa ni Mabini kahit siya ay nalumpo?", oneCol: true, opts: ["Patuloy siyang naglingkod sa bayan", "Tumigil siya sa trabaho", "Umalis siya ng bansa"], a: 0,
      ex: "<b>Hindi siya tumigil</b> sa paglilingkod." },
    { q: "Ano ang tawag sa simula, gitna, at wakas ng kuwento?", opts: ["Banghay", "Tagpuan", "Tauhan"], a: 0, ex: "Ito ang <b>banghay</b>." },
    { q: "Sino ang guro ni Beatrice?", opts: ["Bb. Cabiles", "Bb. Cruz", "Gng. Reyes"], a: 0, ex: "Si <b>Bb. Cabiles</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Kumusta at Balik-aral",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Zorro</b>, ang inyong guro ngayong <b>Linggo 8</b>. Kumusta ka ngayon?");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin. Walang masama sa pagtatanong!"));
          mcq(b, { q: "✋ Handa ka na bang matuto?", oneCol: true, opts: ["👍 Handang-handa na ako!", "👉 Medyo handa na", "👎 Hindi pa masyado"], answer: null,
            reply: (i) => ["Ayos! 🎉 Tara na!", "Okay lang iyan! Sabay-sabay tayong matututo. 😊", "Salamat sa pagiging tapat. 💛 Tutulungan kita!"][i],
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Balik-aral!</b> Tandaan ang mga <b>hudyat ng pagkakasunod-sunod</b>. Ayusin ang mga hakbang sa <b>paghahanda bago ang bagyo</b>. 🌀");
          orderTask(b, { q: "🪜 Ayusin gamit ang <b>Una → Sumunod → Pagkatapos → Panghuli</b>:",
            items: [{ t: "1️⃣ Una, makinig sa balita tungkol sa bagyo." }, { t: "2️⃣ Sumunod, ihanda ang GO BAG." },
                    { t: "3️⃣ Pagkatapos, itali ang mga bagay sa labas ng bahay." }, { t: "4️⃣ Panghuli, lumikas kapag inabisuhan ng awtoridad." }],
            hint: "Sundan ang hudyat: Una, Sumunod, Pagkatapos, Panghuli." }, () => {
            mcq(b, { q: "🛡️ <b>Bakit</b> mahalaga ang tamang pagkakasunod-sunod ng hakbang?", oneCol: true,
              opts: ["Para maging ligtas at handa ang sarili at pamilya", "Para mas matagal ang gawain", "Hindi ito mahalaga"], answer: 0,
              explain: "Kapag tama ang ayos, <b>ligtas</b> tayo — ito ang ating <b>pananagutan</b> sa sarili at pamilya.",
              onDone: () => done() });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "⭐", kicker: "Panimula", title: "Ang Idolo Ko!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Maglaro tayo ng <b>“Ang Idolo Ko!”</b> ⭐ Sino ang <b>iniidolo</b> mo? Pumili at sabihin kung <b>bakit</b>.");
          why(b, "Bago natin basahin ang kuwento, iuugnay muna natin ang aralin sa <b>sarili mong karanasan</b> — sa taong hinahangaan mo.");
          b.appendChild(el("div", "def-card small", "⭐ <b>IDOLO</b> — taong <b>hinahangaan</b> dahil sa kaniyang <b>mabuting katangian</b> o <b>nagawa</b>."));
          mcq(b, { q: "⭐ Sino ang iyong idolo?", opts: ["👩 Nanay o 👨 Tatay", "👩‍🏫 Guro", "🦸 Bayani ng bansa", "👮 Frontliner (doktor, nars, pulis)"], answer: null,
            reply: () => "Magandang pili! 💛", onDone: () => {
              multiPick(b, { q: "💬 <b>Bakit</b> mo siya hinahangaan? (Pumili ng kahit ilan)", personal: true, opts: [
                  { t: "💪 Masipag" }, { t: "💛 Mapagmahal" }, { t: "🤝 Matulungin" }, { t: "🧠 Matalino" }, { t: "🙏 Magalang" }, { t: "🦁 Matapang" },
                ], reply: () => "Iyan ang mga <b>mabuting katangian</b> na dapat nating tularan! 🌟", onDone: () => {
                  b.appendChild(el("div", "note", "🗣️ <b>Para sa klase:</b> Magpapahayag ang ilang mag-aaral kung <b>sino</b> ang kanilang idolo at <b>bakit</b>."));
                  done();
                } });
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Tutukuyin natin ang mga elemento ng kuwento at aayusin ang mahahalagang pangyayari.</b>” 📚"));
          const ul = el("ul", "obj-list");
          [
            "🔤 Matutukoy at magagamit ang mga <b>high frequency word</b> tungkol sa <b>sarili at bansa</b>.",
            "🧑‍🤝‍🧑 Matutukoy ang <b>tauhan</b>, <b>tagpuan</b>, at <b>mahahalagang pangyayari</b> sa “Ang Idolo ni Beatrice.”",
            "🔢 Maisasaayos ang <b>limang pangyayari</b> ayon sa wastong pagkakasunod-sunod.",
            "✍️ Makasusulat ng <b>maikling talata</b> gamit ang mga salitang tinalakay.",
            "🗣️ Makababasa ng mga pangungusap nang may angkop na <b>tatas at damdamin</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Paghawan ng Balakid", title: "Mga Salitang Dapat Malaman",
    render(body, complete) {
      const WORDS = [
        { w: "tungkulin", e: "📋", m: "gawain o responsibilidad na dapat gampanan", s: "Tungkulin ng mag-aaral ang mag-aral nang mabuti." },
        { w: "pinuno", e: "👑", m: "taong namumuno o nangunguna sa isang grupo o bayan", s: "Ang pangulo ang pinuno ng ating bansa." },
        { w: "anunsiyo", e: "📢", m: "pabatid o paalala sa maraming tao", s: "Nakinig kami sa anunsiyo ng punong-guro." },
        { w: "hudyat", e: "🔔", m: "senyas o tanda na may gagawin na", s: "Tumunog ang kampana bilang hudyat ng rises." },
        { w: "lider", e: "🧭", m: "taong gumagabay at nangunguna sa iba", s: "Si Ana ang lider ng aming pangkat." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin muna natin ang mga <b>salitang makikita sa kuwento</b>. I-tap ang bawat kard!");
          why(b, "Kapag alam na natin ang <b>kahulugan</b> ng mahihirap na salita, mas <b>madaling maiintindihan</b> ang kuwento.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tukuyin ang kahulugan ayon sa <b>konteksto</b> ng pangungusap!");
          b.appendChild(el("div", "note", "💬 Maaari ring sumagot sa klase sa pamamagitan ng <b>pagkilos</b>, <b>larawan</b>, o <b>sariling paliwanag</b>."));
          mcqSeries(b, [
            { pre: "📢 “Mga bata, may <u>anunsiyo</u> ako: walang pasok bukas.”", q: "Ano ang ibig sabihin ng <b>anunsiyo</b>?", opts: ["pabatid o paalala", "laruan", "pagkain"], a: 0, ex: "Ang <b>anunsiyo</b> ay pabatid sa maraming tao." },
            { pre: "🔔 Pumito ang guro bilang <u>hudyat</u> na magsisimula na ang laro.", q: "Ano ang <b>hudyat</b>?", opts: ["senyas o tanda", "premyo", "palaruan"], a: 0, ex: "Ang <b>hudyat</b> ay senyas na may gagawin na." },
            { pre: "📋 <u>Tungkulin</u> ng bawat mag-aaral ang maglinis ng silid-aralan.", q: "Ano ang <b>tungkulin</b>?", opts: ["responsibilidad", "laro", "pahinga"], a: 0, ex: "Ang <b>tungkulin</b> ay responsibilidad na dapat gampanan." },
            { pre: "👑 Ang kapitan ang <u>pinuno</u> ng aming barangay.", q: "Ano ang <b>pinuno</b>?", opts: ["namumuno", "tindero", "bisita"], a: 0, ex: "Ang <b>pinuno</b> ay taong namumuno." },
            { pre: "🧭 Si Leo ang <u>lider</u> ng pangkat; siya ang gumagabay sa amin.", q: "Ano ang <b>lider</b>?", opts: ["taong gumagabay at nangunguna", "taong natutulog", "taong nagtitinda"], a: 0, ex: "Ang <b>lider</b> ay gumagabay sa iba." },
          ], "Salita", () => {
            b.appendChild(el("div", "hfw-row", ["idolo", "bayani", "bansa", "tungkulin", "pinuno", "lider", "masipag", "matalino"].map(w => `<span>${w}</span>`).join("")));
            b.appendChild(el("div", "note", "📢 Ito ang mga <b>high frequency word</b> tungkol sa <b>sarili at bansa</b>. Basahin nang <b>sabay-sabay</b>!"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa at Pakikinig", title: STORY_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin nang malakas ang <b>“Ang Idolo ni Beatrice.”</b> Sundan ang teksto — hihinto tayo sa <b>mahahalagang bahagi</b>! 📖");
          if (BEATRICE_VIDEO) {
            const vwrap = el("div", "story-video"), v = el("video");
            v.src = BEATRICE_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
            vwrap.appendChild(v); b.appendChild(vwrap);
            body._cleanup = () => { try { v.pause(); } catch (e) {} };
          }
          storyReader(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang kuwento", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gabay na Pag-unawa:</b> Sagutin natin ang mga tanong. 🤔");
          mcqSeries(b, [
            { q: "🧑‍🤝‍🧑 Sino-sino ang mga <b>tauhan</b> sa kuwento?", oneCol: true, opts: ["Si Beatrice, ang kaniyang mama, si Bb. Cabiles, si Henry, at si Ester", "Si Agnes at si Cathy", "Si Juan at si Pedro"], a: 0,
              ex: "Ang mga <b>tauhan</b> ay sina <b>Beatrice</b>, ang kaniyang <b>mama</b>, si <b>Bb. Cabiles</b>, si <b>Henry</b>, at si <b>Ester</b> (binanggit din si Apolinario Mabini)." },
            { q: "📍 Ano ang <b>tagpuan</b> ng kuwento?", oneCol: true, opts: ["Sa paaralan (klase ni Bb. Cabiles) at sa bahay ni Beatrice tuwing gabi", "Sa bukid, tuwing tanghali", "Sa ospital, tuwing Linggo"], a: 0,
              ex: "Ang <b>tagpuan</b> ay ang <b>lugar at panahon</b>: <b>klase</b> sa araw at <b>bahay</b> tuwing gabi." },
            { q: "⭐ Ano ang <b>pangunahing pangyayari</b>?", oneCol: true, opts: ["Tumakbo at nahalal si Beatrice bilang class officer habang natututo tungkol kay Apolinario Mabini", "Naligaw si Beatrice sa gubat", "Nagkasakit si Bb. Cabiles"], a: 0,
              ex: "Umiikot ang kuwento sa <b>botohan ng class officers</b> at sa <b>paghanga</b> ni Beatrice kay Mabini." },
            { q: "🇵🇭 Anong <b>katangian</b> ni Apolinario Mabini ang hinangaan ni Beatrice?", oneCol: true, opts: ["Matalino at patuloy na naglingkod sa bayan kahit nalumpo", "Maingay at mayabang", "Tamad at madaya"], a: 0,
              ex: "Nakakuha siya ng <b>iskolarsyip</b>, naging <b>tagapayo</b>, at <b>hindi tumigil sa paglilingkod</b> kahit nalumpo." },
            { q: "💛 Paano <b>isinabuhay</b> ni Beatrice ang katangiang ito?", oneCol: true, opts: ["Naglakas-loob siyang magsalita at gampanan ang tungkulin bilang class officer", "Naglaro siya buong araw", "Umalis siya sa pagiging class officer"], a: 0,
              ex: "Kahit <b>namumula</b> at <b>nanunuyo ang lalamunan</b>, ipinagpatuloy niya ang nasa isipan niya." },
          ], "Tanong", () => {
            b.appendChild(el("div", "task-help", `<div><b>🤝 Think-Pair-Share:</b> Pag-usapan sa katabi, saka ibahagi sa klase.</div>
              <div><b>💬 Sentence frame:</b> “Hinangaan ni Beatrice si Mabini dahil ______.” · “Tutularan ko ang ______ dahil ______.”</div>`));
            b.appendChild(el("div", "remember-card", `
              <div>🇵🇭 <b>Mga babaeng bayani sa kuwento:</b> Melchora Aquino (Ina ng Rebolusyon) · Patrocinio Gamboa (Katipunera, espiya, nars) · Trinidad Tecson (“Trining”)</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Ayusin at Punan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 <b>Pangkat 1:</b> Ayusin ang <b>limang mahahalagang pangyayari</b> sa kuwento!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 1 · Limang Pangyayari"));
          orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: STORY_EVENTS, hint: "Ano ang unang nangyari sa silid-aralan noong Lunes?",
            done: "🎉 Tama ang pagkakasunod-sunod ng limang pangyayari!" }, () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 2:</b> Punan ang <b>organizer</b> ng <b>tauhan, tagpuan, simula, gitna, at wakas</b>.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 2 · Story Organizer"));
          detailOrganizer(b, [
            { k: "🧑‍🤝‍🧑 TAUHAN", opts: ["Beatrice, ang kaniyang mama, Bb. Cabiles, Henry", "Agnes at Cathy"], a: 0 },
            { k: "📍 TAGPUAN", opts: ["Paaralan at bahay ni Beatrice", "Palengke ng Tanauan"], a: 0 },
            { k: "🌱 SIMULA", wide: true, opts: ["Nag-anunsiyo si Bb. Cabiles ng botohan ng class officers", "Naglakas-loob si Beatrice na magsalita sa klase"], a: 0 },
            { k: "🌿 GITNA", wide: true, opts: ["Natutuhan ni Beatrice ang buhay ni Mabini at nahalal siyang class officer", "Umuwi si Beatrice at natulog buong araw"], a: 0 },
            { k: "🌳 WAKAS", wide: true, opts: ["Naglakas-loob si Beatrice na magsalita sa harap ng klase", "Nag-anunsiyo si Bb. Cabiles ng botohan"], a: 0 },
          ], () => {
            b.appendChild(el("div", "note", "🎨 Sa klase, maaaring gumamit ng <b>larawan</b>, <b>salita</b>, o <b>maikling pangungusap</b> sa organizer."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🧩", kicker: "Pagpapalalim at Malayang Pagsasanay", title: "Tauhan, Tagpuan, at Banghay",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pagpapalalim:</b> Ito ang tatlong <b>elemento ng kuwento</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🧑‍🤝‍🧑", t: "TAUHAN", back: "Ang mga <b>gumaganap</b> sa kuwento.<br><i>Hal. Beatrice, Bb. Cabiles</i>" },
            { big: "📍", t: "TAGPUAN", back: "Ang <b>lugar, panahon, o kapaligiran</b> ng kuwento.<br><i>Hal. paaralan, Lunes</i>" },
            { big: "📈", t: "BANGHAY", back: "Ang <b>pagkakasunod-sunod ng mahahalagang pangyayari</b>: simula → gitna → wakas." },
          ], () => {
            say(b, "owl", "nag-iisip", "Alin ang <b>halimbawa</b> ng tauhan at alin ang <b>tagpuan</b>? Ilagay sa tamang kahon!");
            sortBins(b, [
              { t: "👧 Beatrice", bin: 0 }, { t: "👩‍🏫 Bb. Cabiles", bin: 0 }, { t: "😺 Si Cathy na pusa", bin: 0 },
              { t: "🏫 Silid-aralan", bin: 1 }, { t: "🏠 Kuwarto ng mama ni Beatrice", bin: 1 }, { t: "🌙 Tuwing gabi", bin: 1 },
            ], ["🧑‍🤝‍🧑 Tauhan", "📍 Tagpuan"], () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Malayang Pagsasanay:</b> Basahin ang <b>“Ang Nawawalang Pusa.”</b> Ayusin ang mga pangyayari — mula sa <b>pag-aalala ni Agnes</b> hanggang sa <b>pagkakita kay Cathy</b>! 😺");
          orderTask(b, { q: "😺 Ayusin ang mga pangyayari:", items: PUSA_EVENTS, hint: "Ano ang unang napansin ni Agnes nang magising siya?" }, () => {
            say(b, "owl", "nag-iisip", "Ngayon, <b>isalaysay muli</b> gamit ang mga <b>hudyat</b>!");
            fillBlanks(b, ["", { a: "Una" }, ", nagising si Agnes at wala na sa tabi niya si Cathy. ", { a: "Sumunod" }, ", hinanap niya ito sa bawat sulok ng bahay at sa labas. ",
                { a: "Pagkatapos" }, ", nagtanong siya sa mga kapitbahay ngunit walang nakakita. ", { a: "Panghuli" }, ", nakita niya si Cathy sa damuhan malapit sa punongkahoy at pinakain ito sa bahay."],
              ["Una", "Sumunod", "Pagkatapos", "Panghuli"], () => {
                owlSay("natatawa", "Mahusay! 🎉 Naisalaysay mo muli ang kuwento nang <b>maayos</b>!");
                done();
              });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🗺️", kicker: "Gawain", title: "Mapa ng Kuwento at Sunod-sunod na Pangyayari",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Gawain: “Mapa ng Kuwento.”</b> 🗺️ Sa <b>pares</b>, punan ang organizer ng <b>“Ang Idolo ni Beatrice.”</b>");
          why(b, "Ipinapakita ng mapa na alam mo ang <b>tauhan</b>, <b>tagpuan</b>, at ang <b>simula, gitna, at wakas</b> ng kuwento.");
          const org = el("div", "go-grid write");
          const mk = (k, wide) => { const box = el("div", "go-box" + (wide ? " wide" : ""), `<div class="go-k">${k}</div>`);
            const t = el("input", "hw-in"); t.placeholder = "Isulat…"; box.appendChild(t); org.appendChild(box); return t; };
          const ins = [mk("🧑‍🤝‍🧑 TAUHAN"), mk("📍 TAGPUAN"), mk("🌱 SIMULA", true), mk("🌿 GITNA", true), mk("🌳 WAKAS", true)];
          b.appendChild(org);
          b.appendChild(el("div", "task-help", `<div><b>🗂️ Word bank:</b> Beatrice · mama · Bb. Cabiles · Henry · paaralan · bahay · anunsiyo · botohan · class officer · tungkulin · Mabini · naglakas-loob</div>
            <div><b>✏️ Maaaring:</b> pagsulat · pagguhit · pagturo · pasalitang paliwanag</div>`));
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nagawa na namin ito sa papel`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aming mapa");
          btn.onclick = () => {
            if (!ins.every(t => t.value.trim()) && !cb.checked) { showToast("Punan ang lahat ng kahon, o lagyan ng tsek kung nasa papel na."); return; }
            localStorage.setItem(K("gawain_mapa"), JSON.stringify({ d: ins.map(t => t.value.trim()), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
            owlSay("natatawa", "Magaling! 🎉 Ngayon, ayusin ang <b>limang event card</b>.");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
        (b, done) => {
          orderTask(b, { q: "🃏 Ayusin ang <b>limang event card</b>:", items: STORY_EVENTS, hint: "Balikan ang simula ng kuwento." }, () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✍️", kicker: "Paglalapat at Pagbasa", title: "Ang Taong Hinahangaan Ko",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Paglalapat:</b> Sumulat ng <b>maikling talata</b> (2–3 pangungusap) tungkol sa isang <b>taong hinahangaan</b> mo. Gamitin ang mga <b>high frequency word</b>! ✍️");
      why(body, "Ginagamit mo ang mga bagong salita para ipahayag ang <b>sariling ideya</b> — at natututo kang pahalagahan ang <b>mabubuting katangian</b> ng iba.");
      body.appendChild(el("div", "hfw-row", ["idolo", "bayani", "bansa", "tungkulin", "pinuno", "lider", "masipag", "matalino", "matulungin", "magalang"].map(w => `<span>${w}</span>`).join("")));
      body.appendChild(el("div", "task-help", `<div><b>💬 Sentence starters:</b> “Ang aking idolo ay si ______.” · “Hinahangaan ko siya dahil ______.” · “Tutularan ko ang kaniyang ______.”</div>`));
      const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Ang aking idolo ay si …";
      body.appendChild(ta);
      const cnt = el("div", "counter", "Mga salitang HFW na nagamit: 0");
      body.appendChild(cnt);
      const HFW = ["idolo", "bayani", "bansa", "tungkulin", "pinuno", "lider", "masipag", "matalino", "matulungin", "magalang"];
      ta.oninput = () => { const v = ta.value.toLowerCase(); const n = HFW.filter(w => v.includes(w)).length; cnt.textContent = `Mga salitang HFW na nagamit: ${n}`; };
      body.appendChild(el("div", "note", "🗣️ Pagkatapos, <b>basahin ito nang malakas</b> nang may angkop na <b>tatas at damdamin</b>. Magbibigay ang guro ng <b>agarang feedback</b>."));
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
      btn.onclick = () => {
        if (ta.value.trim().split(/\s+/).length < 8 && !cb.checked) { showToast("Sumulat ng 2–3 pangungusap, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("talata"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang talata! 🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-C, 3-A, 4-D, 5-B
      const QUIZ = [
        { q: "Ano ang tawag sa mga gumaganap sa kuwento?", opts: ["Tagpuan", "Tauhan", "Wakas", "Pamagat"], ans: 1 },
        { q: "Ano ang tawag sa lugar at panahong pinangyarihan ng kuwento?", opts: ["Banghay", "Tauhan", "Tagpuan", "Aral"], ans: 2 },
        { q: "Sino ang iniidolo ni Beatrice?", opts: ["Apolinario Mabini", "Juan Luna", "Andres Bonifacio", "Emilio Aguinaldo"], ans: 0 },
        { q: "Alin ang nagpapakita ng wastong pagkakasunod-sunod?", opts: ["Wakas-simula-gitna", "Gitna-wakas-simula", "Wakas-gitna-simula", "Simula-gitna-wakas"], ans: 3 },
        { q: "Alin ang mahalagang aral sa paghanga sa isang idolo?", opts: ["Gayahin ang lahat ng kilos kahit mali.", "Tularan ang mabubuting katangian at paglilingkod.", "Pumili lamang ng sikat.", "Huwag alamin ang kaniyang nagawa."], ans: 1 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-C, 3-A, 4-D, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>tauhan</b> = gumaganap, <b>tagpuan</b> = lugar at panahon, <b>banghay</b> = simula-gitna-wakas.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Kuwento sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, isasanay mo ang pagtukoy sa <b>elemento ng kuwento</b> at pagsasaayos ng <b>pangyayari</b> — at ikukuwento mo ito sa pamilya!");
      panuto(body, "📋 PANUTO", [
        "Sa bahay, <b>magbasa o makinig</b> sa isang maikling <b>kuwentong pambata</b>.",
        "Itala o iguhit ang <b>tauhan</b>, <b>tagpuan</b>, at <b>limang pangyayari</b> sa wastong ayos.",
        "Maaaring <b>isalaysay</b> ito sa kapamilya gamit ang <b>una, sumunod, pagkatapos,</b> at <b>panghuli</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const labels = ["📖 PAMAGAT", "🧑‍🤝‍🧑 TAUHAN", "📍 TAGPUAN", "1️⃣ Pangyayari 1", "2️⃣ Pangyayari 2", "3️⃣ Pangyayari 3", "4️⃣ Pangyayari 4", "5️⃣ Pangyayari 5"];
      const ins = labels.map((k, i) => {
        const box = el("div", "go-box" + (i === 0 || i >= 3 ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat / naiguhit ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat kahit ang PAMAGAT at TAUHAN, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: ang bawat kuwento ay may <b>tauhan</b>, <b>tagpuan</b>, at <b>banghay</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Hudyat at Ang Idolo Ko", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Ang Idolo ni Beatrice", parts: [2, 3] },
  { icon: "🧩", kicker: "Himpilan 3 · Pagpapalalim", title: "Elemento at Banghay ng Kuwento", parts: [4, 5] },
  { icon: "🗺️", kicker: "Himpilan 4 · Gawain", title: "Mapa ng Kuwento", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mo ang mga ELEMENTO NG KUWENTO — tauhan, tagpuan, at banghay — at ang pagsasaayos ng mga pangyayari. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 8 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w8_d1" });
});
