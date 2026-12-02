// =====================================================================
// LINGGO 7 · ARAW 1 — "Babala at Ulat-Panahon" (Ang Bagyo)
// DLL Filipino 3 (MATATAG), Unang Termino — Unang Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula    — readiness check; larawan ng bagyo/baha/hangin/pinsala;
//                   pangungusap gamit ang mga salita; paksa vs detalye; layunin
//   2 Pagbasa     — paglinang ng salita (8 salita); "Ang Bagyo" (OPISYAL na teksto,
//                   Civil Defense PH) + bidyo + think-aloud + salungguhit ng ebidensiya
//   3 Pagpapalalim — gabay na pag-unawa + organizer Paksa-Ideya-Detalye 1–5;
//                   pangkatang aplikasyon (babala / ulat-panahon)
//   4 Gawain      — "Ulat-Panahon Information Board" + paglalahat
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-A,3-A,4-A,5-B) + takdang-aralin
// =====================================================================

const WEEK_NUM = 7;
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
// NILALAMAN — LINGGO 7 · ARAW 1
// =====================================================================

// Bidyo tungkol sa bagyo (Pagbasa).
const BAGYO_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790085097/bagyo.mp4";

// ---------------------------------------------------------------------
// "Ang Bagyo" — OPISYAL na teksto (batay sa Civil Defense PH, 2020)
// ---------------------------------------------------------------------
const TEXT_TITLE = "Ang Bagyo";
const TEXT_AUTHOR = "Tekstong impormatibo tungkol sa kahandaan sa kalamidad";
const TEXT_SOURCE = "Sanggunian: Civil Defense PH. (2020, May 13). <i>Maging handa sa anumang sakuna. Alamin ang mga dapat gawin bago, habang, at pagkatapos ng bagyo.</i> Facebook.";
const READ_MODES = {
  guro:      { b: "🐰 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig nang mabuti. Pansinin kung anong salita ang <b>paulit-ulit</b> — iyan ang <b>paksa</b>!" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Hanapin ang <b>mahahalagang detalye</b>." },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa. Paghambingin ang <b>lakas ng hangin</b> ng bawat uri ng bagyo." },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang malakas, may <b>tatas</b> at <b>damdamin</b>. Ano ang dapat gawin <b>BAGO</b> ang bagyo?" },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Ano ang dapat gawin <b>HABANG</b> may bagyo?" },
};
const TEXT_PARTS = [
  { art: "🌀🌧️🌊", mode: "guro", tag: "PAKSA",
    text: "Ang <b>bagyo</b> o <i>tropical cyclone</i> ay isang uri ng lagay ng panahon na nagdadala ng <b>mabilis na hangin</b> at <b>malakas na pagbuhos ng ulan</b>. Maaari itong maging sanhi ng <b>pagbaha</b>, <b>pagguho ng mga kalupaan</b>, at <b>pagkasira ng mga ari-arian</b>." },
  { art: "🇵🇭🗺️🌀", mode: "isahan", tag: "DETALYE",
    text: "Sa Pilipinas, inaasahang nasa <b>20 bagyo</b> ang pumapasok o nabubuo sa <b>Philippine Area of Responsibility (PAR)</b>. Kasalukuyan ay mayroon itong <b>limang klasipikasyon</b>: (1) tropical depression, (2) tropical storm, (3) severe tropical storm, (4) typhoon, at (5) super typhoon." },
  { art: "💨📊🌪️", mode: "pangkatan", tag: "DETALYE",
    text: "Ang <b>tropical depression</b> ay may lakas ng hangin na umaabot hanggang <b>61 kph</b> malapit sa gitna. Samantala, mayroong <b>62 kph hanggang 88 kph</b> na lakas ng hangin ang <b>tropical storm</b> at <b>89 hanggang 117 kph</b> naman ang sa <b>severe tropical storm</b>. Umaabot sa <b>118 hanggang 220 kph</b> naman ang dalang hangin ng <b>typhoon</b>, habang ’di naman bababa sa <b>220 kph</b> ang hanging dala ng <b>super typhoon</b>." },
  { art: "🎒📻🏫", mode: "lahatan", tag: "BAGO",
    text: "Sa opisyal na pagsisimula ng panahon ng tag-ulan sa bansa, narito ang mga dapat gawin <b>bago, habang, at pagkatapos</b> ng isang bagyo.<br><b>Mga dapat gawin BAGO ang bagyo:</b>",
    list: [
      "Alamin ang mga balita tungkol sa lagay ng panahon.",
      "Alamin ang evacuation plan ng iyong komunidad.",
      "Tukuyin ang evacuation center at ang mga contact number ng awtoridad sa iyong lugar.",
      "Suriin ang kalagayan ng iyong bahay. Maaaring kumpunihin ang mga sira nito.",
      "Ilikas ang mga alagang hayop sa ligtas na lugar.",
      "Ihanda ang <b>GO BAG</b> ng iyong pamilya. Siguraduhin na laman nito ang lahat ng inyong kakailanganin sakaling lumikas.",
      "Lumikas at magtungo sa ligtas na lugar kapag inabisuhan ng awtoridad.",
    ] },
  { art: "🏠🔦📱", mode: "tahimik", tag: "HABANG",
    text: "<b>Mga dapat gawin HABANG may bagyo:</b>",
    list: [
      "Manatili sa loob ng bahay o evacuation center.",
      "Manatiling updated sa mga balita.",
      "Magtipid ng baterya ng cellphone sakaling mawalan ng kuryente.",
      "Gumamit ng flashlight o emergency lamp.",
      "Maging maingat sa paggamit ng kandila. Ilayo ito sa abot ng mga bata.",
      "Umiwas sa mga salaming bintana lalo na kapag malakas ang hangin.",
    ] },
  { art: "🌳⚡🦟", mode: "isahan", tag: "PAGKATAPOS", tip: "Hanapin ang mga dapat gawin <b>PAGKATAPOS</b> ng bagyo. Bakit kailangang hintayin ang <b>abiso ng awtoridad</b>?",
    text: "<b>Mga dapat gawin PAGKATAPOS ng bagyo:</b>",
    list: [
      "Umiwas sa mga natumbang puno, poste ng kuryente, at gusali.",
      "Hintayin ang abiso ng awtoridad tungkol sa pagbalik sa mga tahanan.",
      "Maging maingat sa pagkumpuni ng mga nasirang bahagi ng tahanan.",
      "Tiyakin na walang basang outlet o kagamitan bago isaksak ang kuryente.",
      "Itapon ang mga tubig-ulan na naipon sa mga lata at paso na maaaring pamahayan ng lamok.",
    ] },
];

// ---------------------------------------------------------------------
// MGA BABALA AT ULAT-PANAHON (halimbawang teksto — palitan kung may opisyal)
// ---------------------------------------------------------------------
const BABALA_SIGNAL = {
  color: "red", head: "⚠️ BABALA! SIGNAL NO. 2 ⚠️", sub: "Mula sa Tanggapan ng MDRRMO",
  lines: [
    "Huwag lumabas ng bahay habang malakas ang bagyo.",
    "Lumayo sa mga puno, poste, at kable ng kuryente.",
    "Itali o ipasok ang mga bagay na maaaring liparin ng hangin.",
    "Makinig sa radyo para sa susunod na abiso.",
  ],
};
const BABALA_BAHA = {
  color: "green", head: "🌊 BABALA SA BAHA 🌊", sub: "Mula sa Kapitan ng Barangay",
  lines: [
    "Mabilis na tumataas ang tubig sa ilog.",
    "Ang mga nakatira malapit sa ilog ay lumikas na sa paaralan ng barangay.",
    "Dalhin ang emergency kit at mahahalagang gamit.",
    "Sundin ang mga tanod at rescuer para sa inyong kaligtasan.",
  ],
};
const ULAT_1 = {
  color: "blue", head: "🌀 ULAT-PANAHON", sub: "PAGASA · Ngayong Araw",
  lines: [
    "Isang malakas na bagyo ang papalapit sa Kabisayaan.",
    "Inaasahan ang hanging 60–100 kph.",
    "Magkakaroon ng malakas na ulan sa Iloilo, Capiz, at Antique.",
    "Nakataas ang Signal No. 2 sa Panay.",
    "Posible ang baha at pagguho ng lupa sa mabababang lugar.",
    "Pinapayuhan ang mga mangingisda na huwag munang pumalaot.",
  ],
};
const ULAT_2 = {
  color: "blue", head: "🌧️ ULAT-PANAHON", sub: "PAGASA · Bukas ng Umaga",
  lines: [
    "Isang bagyo ang lalapit sa Hilagang Luzon bukas.",
    "Inaasahan ang malakas na ulan buong araw.",
    "Aabot sa 80 kph ang lakas ng hangin.",
    "Nakataas ang Signal No. 1 sa Cagayan at Isabela.",
    "Walang pasok sa lahat ng antas sa mga lugar na may signal.",
    "Pinapayuhan ang lahat na maghanda ng emergency kit.",
  ],
};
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

// Pagbasa ng tekstong hinati sa mga bahagi (may kulay na tatak).
function readParts(parent, onEnd) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const part = () => {
    holder.innerHTML = "";
    const P = TEXT_PARTS[i], M = READ_MODES[P.mode];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${TEXT_TITLE}</div><div class="story-author">${TEXT_AUTHOR}</div>`;
    st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${TEXT_PARTS.length}</span>
      <div class="read-mode ${P.mode}">${M.b}</div>
      <div class="part-tag t-${P.tag.toLowerCase().replace(/[^a-z]/g, "")}">${P.tag}</div>
      <div class="story-art">${P.art}</div><p>${P.text}</p>` +
      (P.list ? `<ul class="part-list">${P.list.map(t => `<li>${t}</li>`).join("")}</ul>` : "") +
      (i === TEXT_PARTS.length - 1 ? `<div class="story-source">${TEXT_SOURCE}</div>` : "");
    holder.appendChild(st);
    owlSay(P.mode === "guro" ? "kalmado" : "masaya", P.tip || M.tip);
    if (i < TEXT_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
    else onEnd();
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Babala"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Paano Hanapin ang Paksa at Detalye?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano basahin ang <b>babala</b> at <b>ulat-panahon</b> — hakbang-hakbang! 🌀",
  steps: [
    { h: "Mga Bahagi ng Tekstong Impormatibo",
      html: "Sa <b>balita</b>, <b>babala</b>, at <b>ulat-panahon</b>, may <b>paksa</b>, <b>pangunahing ideya</b>, mga <b>detalye</b>, at <b>nais ipabatid ng awtor</b>. Kapag nahanap natin ang mga ito, alam natin kung <b>ano ang dapat gawin</b>." },
    { h: "Apat na Hahanapin",
      cols: [
        { t: "📌 Paksa", items: ["Tungkol saan?", "Hal. bagyo"] },
        { t: "💡 Pangunahing Ideya", items: ["Pinakamahalagang sinasabi", "Hal. May paparating na bagyo kaya maghanda."] },
        { t: "🔎 Detalye", items: ["Sumusuporta sa ideya", "Hal. 80 kph, Signal No. 1"] },
        { t: "📣 Nais Ipabatid", items: ["Gustong ipagawa o ipaalala", "Hal. Maghanda at mag-ingat."] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Hanapin ang salitang <b>paulit-ulit</b> → iyan ang <b>paksa</b>.",
        "Itanong: <b>Ano ang pinakamahalagang sinasabi</b> tungkol dito? → <b>pangunahing ideya</b>.",
        "Hanapin ang <b>bilang, lugar, oras,</b> at <b>gagawin</b> → mga <b>detalye</b>.",
        "Itanong: <b>Ano ang gustong ipagawa ng sumulat?</b> → <b>nais ipabatid</b>.",
        "Laging hanapin ang <b>pangungusap na ebidensiya</b> bilang patunay.",
      ] },
    { h: "Babala o Ulat-Panahon?",
      cols: [
        { t: "⚠️ Babala", items: ["Nagbibigay-ingat", "“Huwag lumusong sa baha!”"] },
        { t: "🌦️ Ulat-Panahon", items: ["Nagsasabi ng lagay ng panahon", "“Uulan nang malakas sa Cagayan.”"] },
      ] },
    { h: "Halimbawa",
      ex: [
        { s: "<mark>Ang heat index</mark> ngayong araw ay <mark>42°C</mark>. <mark>Uminom ng maraming tubig</mark> at iwasang maglaro sa ilalim ng araw tuwing tanghali.",
          n: "<b>Paksa:</b> matinding init · <b>Detalye:</b> 42°C · <b>Nais ipabatid:</b> mag-ingat sa init" },
      ] },
    { h: "Subukan Natin", q: "“Signal No. 2 sa Isabela. Walang pasok bukas. Ihanda ang emergency kit.” Ano ang <b>nais ipabatid</b>?",
      opts: ["Maghanda at mag-ingat sa bagyo", "Maglaro sa labas bukas", "Mamasyal sa Isabela"], a: 0, oneCol: true,
      ex: "Ipinaaalala nitong <b>maghanda at mag-ingat</b>.", hint: "Ano ang gustong ipagawa ng sumulat?" },
  ],
  tandaan: "<b>Paksa</b> = tungkol saan · <b>Pangunahing ideya</b> = pinakamahalagang sinasabi · <b>Detalye</b> = sumusuporta · <b>Nais ipabatid</b> = gustong ipagawa ng awtor. Laging may <b>ebidensiya</b>!",
};
const BALIK_ARAL = {
  cards: [
    { icon: "📌", t: "Paksa", d: "Ang <b>pinag-uusapan</b> ng teksto — madalas ang salitang <b>paulit-ulit</b>.", ex: "bagyo" },
    { icon: "💡", t: "Pangunahing Ideya", d: "Ang <b>pinakamahalagang</b> sinasabi tungkol sa paksa.", ex: "May paparating na bagyo kaya kailangang maghanda." },
    { icon: "🔎", t: "Detalye", d: "Mga impormasyong <b>sumusuporta</b> sa ideya — bilang, lugar, oras.", ex: "80 kph, Signal No. 1 sa Cagayan at Isabela" },
    { icon: "⚠️", t: "Babala", d: "Nagbibigay ng <b>ingat</b> o paalala para sa kaligtasan." },
    { icon: "🌦️", t: "Ulat-Panahon", d: "Nagsasabi ng <b>lagay ng panahon</b> at kung ano ang dapat ihanda." },
  ],
  qs: [
    { q: "Alin ang <b>detalye</b> sa isang ulat-panahon?", oneCol: true, opts: ["Inaasahan ang hanging 80 kph.", "Gusto ko ng tsokolate.", "Maganda ang bulaklak."], a: 0,
      ex: "Sumusuporta ito sa ideya — isang <b>detalye</b>." },
    { q: "Ano ang dapat laman ng emergency kit?", oneCol: true, opts: ["Flashlight, tubig, de-lata, at gamot", "Laruan at kendi", "Mga aklat-kuwento lamang"], a: 0,
      ex: "Mga bagay na <b>kailangan</b> sa sakuna." },
    { q: "“Bawal tumawid dito!” Anong uri ito?", opts: ["Babala", "Ulat-panahon", "Alamat"], a: 0, ex: "Nagbibigay-ingat — <b>babala</b>." },
    { q: "Paano mo mapatutunayang tama ang iyong sagot tungkol sa teksto?", oneCol: true,
      opts: ["May pangungusap na ebidensiya mula sa teksto", "Hula lamang", "Sabi ng kaklase"], a: 0, ex: "Ang <b>ebidensiya</b> ang patunay." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Kumusta Ka Ngayon?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuneho</b>, ang inyong guro ngayong <b>Linggo 7</b>. Bago tayo magsimula — <b>kumusta ka</b> ngayon?");
          mcq(b, { q: "✋ Ipakita ang iyong <b>hinlalaki</b>! Handa ka na bang matuto?", oneCol: true,
            opts: ["👍 Handang-handa na ako!", "👉 Medyo handa na", "👎 Hindi pa masyado"], answer: null,
            reply: (i) => [
              "Ayos! 🎉 Tara, simulan na natin!",
              "Okay lang iyan! Sabay-sabay tayong matututo. 😊",
              "Salamat sa pagiging tapat. 💛 Tutulungan kita sa bawat hakbang — huwag mag-alala!",
            ][i],
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tingnan ang mga <b>larawan</b>. Ano ang nakikita mo? I-tap ang bawat kard!");
          why(b, "Ang mga larawang ito ay tungkol sa <b>bagyo at kalamidad</b> — ang paksa natin ngayong araw. Iniuugnay natin ito sa <b>sarili mong karanasan</b>.");
          flipCards(b, [
            { big: "🌀", img: `${ASSETS}week7/bagyo.jpg`, t: "BAGYO", back: "Malakas na <b>sama ng panahon</b> na may marahas na hangin at ulan." },
            { big: "🌊", img: `${ASSETS}week7/baha.jpg`, t: "BAHA", back: "<b>Pagtaas ng tubig</b> sa kalsada, bahay, o bukid dahil sa malakas na ulan." },
            { big: "💨", img: `${ASSETS}week7/hangin.jpg`, t: "MALAKAS NA HANGIN", back: "Hanging kayang <b>magpatumba</b> ng puno at magpalipad ng bubong." },
            { big: "🏚️", img: `${ASSETS}week7/pinsala.jpg`, t: "PINSALA", back: "<b>Sira o pagkawasak</b> ng bahay, pananim, at iba pang bagay." },
          ], () => {
            multiPick(b, { q: "🗣️ Ano na ang <b>naranasan o nalalaman</b> mo tungkol sa bagyo? (Pumili ng kahit ilan)", personal: true, opts: [
                { t: "🌧️ Malakas na ulan buong araw" }, { t: "🌊 Bumaha sa aming lugar" }, { t: "🏫 Walang pasok dahil sa bagyo" },
                { t: "⚡ Nawalan ng kuryente" }, { t: "📻 Nakinig sa balita tungkol sa bagyo" }, { t: "🎒 Naghanda ng emergency kit" },
              ], reply: () => "Salamat sa pagbabahagi! Mahalaga ang iyong karanasan. 💛", onDone: () => {
                b.appendChild(el("div", "note", "🗣️ <b>Para sa klase:</b> Magbahagi ang ilang mag-aaral ng kanilang <b>karanasan</b> sa bagyo nang pasalita."));
                done();
              } });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🧩", kicker: "Panimula", title: "Salita, Paksa, at Detalye",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Gamitin natin ang mga salita sa <b>maikling pangungusap</b>! I-tap ang angkop na salita para sa bawat patlang.");
          fillBlanks(b, ["Dumating ang ", { a: "bagyo" }, " kagabi. Ang ", { a: "malakas na hangin" }, " ay nagpatumba ng mga puno. Dahil sa ",
              { a: "marahas" }, " na ulan, nagkaroon ng ", { a: "baha" }, " sa kalsada. Malaki ang ", { a: "pinsala" }, " sa mga pananim."],
            ["bagyo", "malakas na hangin", "marahas", "baha", "pinsala"], () => {
              panuto(b, "🗣️ SUBUKAN NANG PASALITA", ["Pumili ng <b>isang salita</b>: bagyo, baha, pinsala, marahas, o malakas na hangin.", "Gamitin ito sa <b>sariling maikling pangungusap</b> at sabihin sa katabi."]);
              doneButton(b, "✅ Nagawa ko na", () => done());
            });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Balikan natin ang kaibahan ng <b>PAKSA</b> at <b>DETALYE</b>. 🧩");
          b.appendChild(el("div", "def-card small", "📌 <b>PAKSA</b> — kung <b>tungkol saan</b> ang teksto (madalas <b>paulit-ulit</b> na binabanggit).<br>🔎 <b>DETALYE</b> — mga <b>tiyak na impormasyon</b> na nagpapaliwanag sa paksa."));
          b.appendChild(el("div", "story mini", `<div class="story-title">Ang Aso ni Ben</div><p>Si Bantay ang <b>aso</b> ni Ben. Kulay puti at itim ang <b>aso</b>. Mahilig itong tumakbo sa bakuran. Kumakain ito ng kanin at isda. Tumatahol ang <b>aso</b> kapag may bisita.</p>`));
          mcq(b, { q: "📌 Ano ang <b>paksa</b> ng maikling teksto?", oneCol: true, opts: ["Ang aso ni Ben", "Ang bakuran", "Ang kanin at isda"], answer: 0,
            explain: "Ang <b>aso</b> ang paulit-ulit na binabanggit — iyan ang <b>paksa</b>!", hint: "Aling salita ang paulit-ulit?",
            onDone: () => {
              say(b, "owl", "masaya", "Ngayon, alin ang <b>paksa</b> at alin ang <b>detalye</b>?");
              sortBins(b, [
                { t: "🐶 Ang aso ni Ben", bin: 0 },
                { t: "🎨 Kulay puti at itim", bin: 1 }, { t: "🏃 Mahilig tumakbo sa bakuran", bin: 1 },
                { t: "🍚 Kumakain ng kanin at isda", bin: 1 }, { t: "🔊 Tumatahol kapag may bisita", bin: 1 },
              ], ["📌 Paksa", "🔎 Detalye"], () => done());
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Matutukoy ko ang nais ipabatid ng awtor at ang mahahalagang impormasyon sa teksto.</b>”"));
          const ul = el("ul", "obj-list");
          [
            "🌀 Magagamit ang mga <b>high-frequency word</b> sa pangungusap tungkol sa <b>bagyo at kalamidad</b>.",
            "📣 Matutukoy ang <b>nais ipabatid ng awtor</b> sa isang babala o sa tekstong “Ang Bagyo.”",
            "🔍 Maibibigay ang <b>paksa</b>, <b>pangunahing ideya</b>, at <b>limang sumusuportang detalye</b> sa ulat-panahon.",
            "🗣️ Makababasa nang may <b>wastong bilis, damdamin, at pag-unawa</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔤", kicker: "Paglinang ng Salita", title: "Mga Salita sa Panahon ng Bagyo",
    render(body, complete) {
      const WORDS = [
        { w: "bagyo", e: "🌀", m: "malakas na sama ng panahon na may hangin at ulan", s: "May paparating na <b>bagyo</b> sa ating lugar." },
        { w: "kalamidad", e: "🌪️", m: "malaking sakuna na nagdudulot ng pinsala (hal. bagyo, lindol, baha)", s: "Ang bagyo ay isang uri ng <b>kalamidad</b>." },
        { w: "babala", e: "⚠️", m: "paalala upang mag-ingat sa panganib", s: "Nakinig kami sa <b>babala</b> ng PAGASA." },
        { w: "pinsala", e: "🏚️", m: "sira o pagkawasak", s: "Malaki ang <b>pinsala</b> ng bagyo sa bukid." },
        { w: "awtoridad", e: "👮", m: "mga taong may kapangyarihang mamahala (hal. kapitan, pulis, MDRRMO)", s: "Sumunod kami sa utos ng <b>awtoridad</b>." },
        { w: "komunidad", e: "🏘️", m: "mga taong magkakasamang naninirahan sa isang lugar", s: "Nagtulungan ang buong <b>komunidad</b>." },
        { w: "paghahanda", e: "🎒", m: "paggawa ng mga hakbang bago dumating ang panganib", s: "Mahalaga ang <b>paghahanda</b> bago ang bagyo." },
        { w: "paglikas", e: "🚸", m: "pag-alis sa mapanganib na lugar papunta sa ligtas na lugar", s: "Nagkaroon ng <b>paglikas</b> ang mga nakatira sa tabing-ilog." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin natin ang mga <b>susing salita</b>. I-tap ang bawat kard, basahin nang malakas, at alamin ang kahulugan!");
          why(b, "Ang mga salitang ito ay <b>makikita natin sa babala at ulat-panahon</b>. Kapag alam natin ang kahulugan nila, mas <b>madali nating maiintindihan</b> ang mahahalagang impormasyon — at mas <b>ligtas</b> tayo!");
          b.appendChild(el("div", "note", "💬 Maaari kang sumagot sa iba't ibang paraan: <b>pasalita</b>, <b>pasulat</b>, <b>pagturo</b>, o <b>pagpili ng word card</b>."));
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Piliin ang <b>angkop na salita</b> para sa bawat pangungusap!");
          mcqSeries(b, [
            { pre: "🗣️ “Lumikas na po kayo!” sabi ng kapitan. Sinunod namin ang ______.", q: "Anong salita ang angkop?", opts: ["awtoridad", "pinsala", "bagyo"], a: 0, ex: "Ang kapitan ay isang <b>awtoridad</b>." },
            { pre: "🎒 Naghanda kami ng tubig, pagkain, at flashlight. Ito ay ______.", q: "Anong salita ang angkop?", opts: ["paghahanda", "paglikas", "kalamidad"], a: 0, ex: "Ang paggawa ng mga hakbang bago ang panganib ay <b>paghahanda</b>." },
            { pre: "🚸 Umalis kami sa tabing-ilog papunta sa paaralan. Ito ay ______.", q: "Anong salita ang angkop?", opts: ["paglikas", "pinsala", "komunidad"], a: 0, ex: "Ang pag-alis papunta sa ligtas na lugar ay <b>paglikas</b>." },
            { pre: "⚠️ “Huwag lumusong sa baha!” Ito ay isang ______.", q: "Anong salita ang angkop?", opts: ["babala", "biro", "kuwento"], a: 0, ex: "Paalala ito upang mag-ingat — isang <b>babala</b>." },
            { pre: "🏘️ Nagtulungan ang lahat ng tao sa aming barangay. Nagkaisa ang ______.", q: "Anong salita ang angkop?", opts: ["komunidad", "bagyo", "awtoridad"], a: 0, ex: "Ang mga taong magkakasama sa isang lugar ay <b>komunidad</b>." },
          ], "Tanong", () => {
            b.appendChild(el("div", "hfw-row", WORDS.map(W => `<span>${W.w}</span>`).join("")));
            b.appendChild(el("div", "note", "📢 Basahin natin nang <b>sabay-sabay</b> ang mga salitang nasa itaas!"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Modelong Pagbasa at Think-Aloud", title: TEXT_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin nang may <b>tatas</b> ang tekstong <b>“Ang Bagyo.”</b> Pansinin ang <b>kulay na tatak</b> sa bawat bahagi! 📖");
          why(b, "Matututuhan natin kung paano hanapin ang <b>paksa</b>, <b>detalye</b>, at ang <b>nais ipabatid ng awtor</b> — ang mensaheng gusto niyang maintindihan natin.");
          if (BAGYO_VIDEO) {
            const vwrap = el("div", "story-video");
            const v = el("video");
            v.src = BAGYO_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
            vwrap.appendChild(v); b.appendChild(vwrap);
            body._cleanup = () => { try { v.pause(); } catch (e) {} };
          }
          readParts(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang teksto", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pakinggan ang aking <b>pag-iisip nang malakas</b> (think-aloud). 🤔");
          b.appendChild(el("div", "think-bubble", `🐰💭 “Hmm… Anong salita ang <b>paulit-ulit</b>? <b>Bagyo!</b> Kaya ang <b>paksa</b> ay <b>bagyo</b>.<br>
            Ano ang gusto ng awtor na gawin natin? Sinabi niya: ihanda ang GO BAG, alamin ang evacuation plan, manatili sa loob ng bahay, hintayin ang abiso ng awtoridad…<br>
            Kaya ang <b>nais ipabatid ng awtor</b> ay <b>maghanda at mag-ingat</b> tayo!”`));
          tapEvidence(b, {
            q: "✏️ Aling pangungusap ang nagsisilbing <b>EBIDENSIYA</b> na ang nais ipabatid ng awtor ay <b>maghanda at mag-ingat</b>?",
            lines: [
              "Sa Pilipinas, inaasahang nasa 20 bagyo ang pumapasok o nabubuo sa PAR.",
              "Ihanda ang GO BAG ng iyong pamilya. Siguraduhin na laman nito ang lahat ng inyong kakailanganin sakaling lumikas.",
              "Ang tropical depression ay may lakas ng hangin na umaabot hanggang 61 kph.",
              "Kasalukuyan ay mayroon itong limang klasipikasyon.",
            ],
            ok: 1,
            explain: "Tuwirang sinasabi ng pangungusap na ito na dapat tayong <b>maghanda</b> — ihanda ang GO BAG!",
            hint: "Hanapin ang pangungusap na nagsasabi kung <b>ano ang dapat nating gawin</b>.",
          }, () => {
            b.appendChild(el("div", "remember-card", `
              <div>📣 <b>Nais Ipabatid ng Awtor</b> — ang <b>mensahe</b> o <b>aral</b> na gustong iparating ng sumulat.</div>
              <div>✏️ Laging hanapin ang <b>pangungusap na ebidensiya</b> — ito ang <b>patunay</b> ng iyong sagot.</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔍", kicker: "Gabay na Pag-unawa", title: "Pag-usapan Natin ang Bagyo",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Sagutin natin ang mga <b>tanong</b> tungkol sa tekstong “Ang Bagyo.”");
          mcqSeries(b, [
            { q: "🌀 <b>Ano</b> ang bagyo?", oneCol: true, opts: ["Uri ng lagay ng panahon na nagdadala ng mabilis na hangin at malakas na pagbuhos ng ulan", "Isang uri ng laro sa labas", "Maaraw at maaliwalas na panahon"], a: 0,
              ex: "Ang bagyo o <b>tropical cyclone</b> ay nagdadala ng <b>mabilis na hangin</b> at <b>malakas na ulan</b>." },
            { q: "🇵🇭 Ilan ang inaasahang bagyong pumapasok o nabubuo sa <b>PAR</b>?", opts: ["Nasa 20", "Nasa 2", "Nasa 200"], a: 0,
              ex: "Inaasahang nasa <b>20 bagyo</b> ang pumapasok o nabubuo sa Philippine Area of Responsibility." },
            { q: "💨 <b>Gaano kalakas</b> ang bagyo?", oneCol: true, opts: ["Iba-iba — may limang klasipikasyon, mula tropical depression (hanggang 61 kph) hanggang super typhoon (di bababa sa 220 kph)", "Pare-pareho ang lakas ng lahat ng bagyo", "Laging mahina ang bagyo"], a: 0,
              ex: "May <b>limang klasipikasyon</b> ang bagyo ayon sa <b>lakas ng hangin</b>." },
            { q: "🏚️ Ano ang maaaring <b>idulot</b> ng bagyo?", oneCol: true, opts: ["Pagbaha, pagguho ng mga kalupaan, at pagkasira ng mga ari-arian", "Mas maraming prutas sa puno", "Mas mahabang bakasyon sa dagat"], a: 0,
              ex: "Maaaring maging sanhi ang bagyo ng <b>pagbaha</b>, <b>pagguho ng kalupaan</b>, at <b>pagkasira ng ari-arian</b>." },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ano ang dapat gawin <b>BAGO</b>, <b>HABANG</b>, at <b>PAGKATAPOS</b> ng bagyo? Ilagay sa tamang kahon!");
          sortBins(b, [
            { t: "🎒 Ihanda ang GO BAG ng pamilya", bin: 0 }, { t: "🗺️ Alamin ang evacuation plan ng komunidad", bin: 0 },
            { t: "🏠 Manatili sa loob ng bahay o evacuation center", bin: 1 }, { t: "🪟 Umiwas sa mga salaming bintana", bin: 1 },
            { t: "🌳 Umiwas sa natumbang puno at poste ng kuryente", bin: 2 }, { t: "🦟 Itapon ang naipong tubig-ulan sa lata at paso", bin: 2 },
          ], ["⏪ Bago", "⏸️ Habang", "⏩ Pagkatapos"], () => {
            owlSay("natatawa", "Mahusay! 🎉 Alam mo na kung paano <b>maging ligtas</b> sa bawat yugto ng bagyo.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Buuin natin ang <b>organizer</b>: <b>Paksa → Pangunahing Ideya → Detalye 1–5</b>. Piliin ang tamang sagot sa bawat kahon.");
          why(b, "Ang organizer ay <b>nag-aayos</b> ng impormasyon: nasa itaas ang <b>paksa</b>, kasunod ang <b>pangunahing ideya</b>, at sa ilalim ang mga <b>detalyeng sumusuporta</b> rito.");
          detailOrganizer(b, [
            { k: "📌 PAKSA", wide: true, opts: ["Ang bagyo", "Ang dagat", "Ang radyo"], a: 0 },
            { k: "💡 PANGUNAHING IDEYA", wide: true, opts: ["Mapanganib ang bagyo kaya dapat alamin ang gagawin bago, habang, at pagkatapos nito", "Masaya ang maglaro sa ulan", "Maganda ang panahon tuwing Hunyo"], a: 0 },
            { k: "🔎 DETALYE 1", opts: ["Nagdadala ng mabilis na hangin at malakas na ulan", "Nagdadala ng bahaghari tuwing umaga"], a: 0 },
            { k: "🔎 DETALYE 2", opts: ["Nasa 20 bagyo ang pumapasok o nabubuo sa PAR", "Isang bagyo lamang ang dumarating bawat taon"], a: 0 },
            { k: "🔎 DETALYE 3", opts: ["May limang klasipikasyon ang bagyo", "Iisa lamang ang uri ng bagyo"], a: 0 },
            { k: "🔎 DETALYE 4", opts: ["Ihanda ang GO BAG bago ang bagyo", "Mamasyal sa dagat bago ang bagyo"], a: 0 },
            { k: "🔎 DETALYE 5", opts: ["Hintayin ang abiso ng awtoridad bago bumalik sa tahanan", "Bumalik agad sa bahay kahit walang abiso"], a: 0 },
          ], () => {
            owlSay("natatawa", "🎉 Kumpleto ang organizer! Ang <b>limang detalye</b> ay <b>sumusuporta</b> sa pangunahing ideya.");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Pangkatang Aplikasyon", title: "Babala at Ulat-Panahon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Bawat pangkat ay tatanggap ng isang <b>babala</b> o <b>ulat-panahon</b>. <b>Pangkat 1:</b> Suriin ang babalang ito!");
          why(b, "Sa tunay na buhay, nakakakita tayo ng <b>babala</b> sa barangay at nakakarinig ng <b>ulat-panahon</b> sa radyo. Kailangan nating <b>maintindihan</b> ang mga ito para maging <b>ligtas</b>.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 1 · Babala: Signal No. 2"));
          noticeBoard(b, BABALA_SIGNAL);
          detailOrganizer(b, [
            { k: "📌 PAKSA", opts: ["Bagyong may Signal No. 2", "Paligsahan sa paaralan", "Pista ng bayan"], a: 0 },
            { k: "💡 PANGUNAHING IDEYA", opts: ["Mag-ingat at manatili sa loob habang malakas ang bagyo", "Maglaro sa labas habang umuulan", "Bumili ng bagong damit"], a: 0 },
            { k: "📣 NAIS IPABATID", opts: ["Maging ligtas sa panahon ng bagyo", "Magpatawa ng mga tao", "Magkuwento tungkol sa hayop"], a: 0 },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 2:</b> Basahin ang <b>ulat-panahon</b>. Hanapin ang <b>limang detalye</b> na sumusuporta sa pangunahing ideya!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 2 · Ulat-Panahon"));
          noticeBoard(b, ULAT_1);
          mcq(b, { q: "💡 Ano ang <b>pangunahing ideya</b> ng ulat-panahon?", oneCol: true,
            opts: ["May paparating na malakas na bagyo kaya kailangang maghanda", "Masarap mangisda bukas", "Maaraw buong linggo"], answer: 0,
            explain: "Tungkol ito sa <b>paparating na bagyo</b> at <b>paghahanda</b>.", onDone: () => {
              multiPick(b, { q: "🔎 Piliin ang <b>LIMANG detalye</b> mula sa ulat-panahon:", opts: [
                  { t: "💨 Hanging 60–100 kph", ok: true }, { t: "🌧️ Malakas na ulan sa Iloilo, Capiz, Antique", ok: true },
                  { t: "🚩 Signal No. 2 sa Panay", ok: true }, { t: "🌊 Posibleng baha at pagguho ng lupa", ok: true },
                  { t: "🚤 Huwag munang pumalaot ang mga mangingisda", ok: true },
                  { t: "🍉 Mura ang pakwan sa palengke", ok: false }, { t: "🎶 May konsiyerto sa plaza", ok: false },
                ], onDone: () => done() });
            } });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pangkat 3:</b> Basahin ang <b>babala sa baha</b>. Ang <b>tagapagsalita</b> ay magpapaliwanag kung <b>anong linya</b> ang kanilang batayan.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 3 · Babala sa Baha"));
          noticeBoard(b, BABALA_BAHA);
          mcq(b, { q: "📣 Ano ang <b>nais ipabatid</b> ng awtor ng babalang ito?", oneCol: true,
            opts: ["Lumikas na ang mga nakatira malapit sa ilog para maging ligtas", "Maligo sa ilog habang mataas ang tubig", "Magtinda ng pagkain sa paaralan"], answer: 0,
            explain: "Gusto ng Kapitan na <b>lumikas</b> ang mga tao para sa kanilang <b>kaligtasan</b>.", onDone: () => {
              tapEvidence(b, {
                q: "✏️ Anong <b>linya</b> ang inyong <b>batayan</b>?",
                lines: BABALA_BAHA.lines, ok: 1,
                explain: "Tuwirang sinasabi ng linyang ito na dapat <b>lumikas</b> ang mga nakatira malapit sa ilog.",
                hint: "Hanapin ang linyang nagsasabi kung <b>ano ang dapat gawin</b> ng mga tao.",
              }, () => {
                b.appendChild(el("div", "note", "🎤 <b>Para sa tagapagsalita:</b> “Ang batayan namin ay ang linyang ______ dahil ______.”"));
                owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏 Tandaan: <b>laging may ebidensiya</b> ang tamang sagot.");
                done();
              });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🗂️", kicker: "Gawain", title: "Ulat-Panahon Information Board",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Gawain: “Ulat-Panahon Information Board.”</b> Sa <b>pares o maliit na pangkat</b>, basahin ang ulat-panahon at punan ang organizer.");
      why(body, "Ngayon, <b>kayo na</b> ang maghahanap ng paksa, pangunahing ideya, nais ipabatid, at limang detalye. Dito makikita ng guro kung <b>kaya n'yo na</b> ito.");
      noticeBoard(body, ULAT_2);
      body.appendChild(el("div", "note", "📋 Maaaring <b>magsulat</b>, <b>magdikit ng sentence strips</b>, <b>gumuhit ng simbolo</b>, o <b>magpaliwanag nang pasalita</b>. Maaari mo ring i-type dito."));
      const org = el("div", "go-grid write");
      const mk = (k, wide) => {
        const box = el("div", "go-box" + (wide ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "Isulat…";
        box.appendChild(t); org.appendChild(box); return t;
      };
      const paksa = mk("📌 PAKSA", true), ideya = mk("💡 PANGUNAHING IDEYA", true), nais = mk("📣 NAIS IPABATID NG AWTOR", true);
      const det = [1, 2, 3, 4, 5].map(n => mk(`🔎 DETALYE ${n}`));
      body.appendChild(org);
      body.appendChild(el("div", "task-help", `<div><b>🗂️ Word bank:</b> bagyo · Hilagang Luzon · malakas na ulan · 80 kph · Signal No. 1 · Cagayan · Isabela · walang pasok · emergency kit · maghanda</div>`));
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat / naiguhit na namin ito sa papel`);
      body.appendChild(chk);
      const cb = chk.querySelector("input");
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang aming Gawain");
      btn.onclick = () => {
        const all = [paksa, ideya, nais, ...det];
        const typed = all.every(t => t.value.trim());
        if (!typed && !cb.checked) { showToast("Punan ang lahat ng kahon, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ paksa: paksa.value.trim(), ideya: ideya.value.trim(), nais: nais.value.trim(), d: det.map(t => t.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; all.forEach(t => t.disabled = true); cb.disabled = true;
        setDone("gawain_done");
        body.appendChild(el("div", "remember-card", `
          <div>✅ <b>Halimbawang sagot:</b> Paksa — <b>bagyo sa Hilagang Luzon</b>. Pangunahing ideya — <b>may paparating na bagyo kaya kailangang maghanda</b>.</div>
          <div>📣 Nais ipabatid — <b>maghanda at mag-ingat</b>. Detalye — malakas na ulan, 80 kph, Signal No. 1 sa Cagayan at Isabela, walang pasok, maghanda ng emergency kit.</div>`));
        owlSay("natatawa", "Mahusay! 🎉 Susuriin ng guro kung <b>tama</b> at kung <b>may ebidensiya</b> ang bawat sagot.");
        scrollDown(body);
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "💬", kicker: "Paglalahat at Agarang Feedback", title: "Kumpletuhin Mo!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Paglalahat!</b> Kumpletuhin ang mga pangungusap tungkol sa tekstong <b>“Ang Bagyo.”</b>");
          mcqSeries(b, [
            { pre: "📣 “Nais ipabatid ng awtor na ______.”", q: "Piliin ang pinakaangkop na sagot:", oneCol: true,
              opts: ["dapat tayong maghanda at mag-ingat sa bagyo", "masaya ang maglaro sa ulan", "gusto niya ng mainit na karagatan"], a: 0,
              ex: "Ang buong teksto ay nagtuturo ng <b>paghahanda</b> at <b>pag-iingat</b>.",
              hint: "Ano ang paulit-ulit na <b>ipinapagawa</b> sa atin ng teksto?" },
            { pre: "💡 “Alam kong ito ang pangunahing ideya dahil ______.”", q: "Aling sagot ang <b>may ebidensiya</b>?", oneCol: true,
              opts: ["inilista sa teksto ang mga dapat gawin bago, habang, at pagkatapos ng bagyo, gaya ng paghahanda ng GO BAG", "sa tingin ko lang", "nahulaan ko ito"], a: 0,
              ex: "Ang magandang sagot ay laging <b>nakabatay sa teksto</b> — may <b>ebidensiya</b>!",
              hint: "Ang tamang sagot ay may <b>patunay mula sa teksto</b>, hindi hula." },
          ], "Paglalahat", () => {
            b.appendChild(el("div", "note", "⚠️ <b>Tandaan:</b> Ang sagot na <b>walang ebidensiya</b> (hal. “sa tingin ko lang”) ay kailangang <b>itama</b>. Balikan ang teksto at hanapin ang patunay!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, <b>ikaw naman</b>! Isulat ang sarili mong pangungusap gamit ang mga simula sa ibaba. ✍️");
          const i1 = el("input", "hw-in wide"); i1.placeholder = "Nais ipabatid ng awtor na …";
          const i2 = el("input", "hw-in wide"); i2.placeholder = "Alam kong ito ang pangunahing ideya dahil …";
          b.appendChild(i1); b.appendChild(i2);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Sinabi ko na ito nang pasalita / sa papel`);
          b.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na");
          btn.onclick = () => {
            const ok = i1.value.trim().split(/\s+/).length >= 3 && i2.value.trim().split(/\s+/).length >= 3;
            if (!ok && !cb.checked) { showToast("Kumpletuhin ang dalawang pangungusap, o lagyan ng tsek kung nasabi na."); return; }
            localStorage.setItem(K("paglalahat"), JSON.stringify({ a: i1.value.trim(), b: i2.value.trim(), oral: cb.checked }));
            sfx("correct"); btn.disabled = true; i1.disabled = true; i2.disabled = true; cb.disabled = true;
            setDone("paglalapat_done");
            owlSay("natatawa", "Napakagaling! 🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-A, 4-A, 5-B
      const QUIZ = [
        { q: "Ano ang pangunahing layunin ng babala?", opts: ["Magpatawa", "Magbigay-ingat", "Magkuwento"], ans: 1 },
        { q: "Alin ang maaaring pangunahing ideya ng ulat-panahon?", opts: ["May paparating na malakas na bagyo kaya kailangang maghanda.", "Masarap ang prutas.", "Mahaba ang bakasyon."], ans: 0 },
        { q: "Alin ang sumusuportang detalye?", opts: ["Inaasahan ang hanging 60-100 kph.", "Mahilig ako sa musika.", "Pula ang lapis."], ans: 0 },
        { q: "Ang “huwag lumabas habang malakas ang bagyo” ay isang ______.", opts: ["babala", "biro", "alamat"], ans: 0 },
        { q: "Alin ang wastong kongklusyon mula sa mga detalye tungkol sa malakas na hangin at pag-ulan?", opts: ["Walang kailangang gawin.", "Kailangang maghanda at makinig sa awtoridad.", "Dapat maglaro sa labas."], ans: 1 },
      ];
      const letters = "ABC";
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-A, 4-A, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: hanapin ang <b>paksa</b>, <b>pangunahing ideya</b>, at <b>ebidensiya</b> sa teksto.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Babala sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, isasanay mo ang pagtukoy sa <b>nais ipabatid</b> ng isang <b>tunay na babala</b> — sa kusina, sa kalsada, sa gamot, o sa balita.");
      panuto(body, "📋 PANUTO", [
        "Sa tahanan, <b>maghanap o gumuhit</b> ng isang <b>babala</b> (hal. “Mag-ingat: Mainit!”, “Bawal Lumangoy”).",
        "Isulat o ipaliwanag nang <b>pasalita</b> ang <b>nais ipabatid</b> nito.",
        "Magbigay ng <b>dalawang detalyeng sumusuporta</b>.",
        "Maaaring tumulong ang <b>magulang o tagapag-alaga</b> sa pagsulat, pero ang <b>ideya ay mula sa iyo</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["⚠️ ANG BABALA", "📣 NAIS IPABATID", "🔎 DETALYE 1", "🔎 DETALYE 2"].map((k, i) => {
        const box = el("div", "go-box" + (i < 2 ? " wide" : ""), `<div class="go-k">${k}</div>`);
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
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat kahit ang BABALA at ang NAIS IPABATID, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>makinig sa babala</b> at <b>maging handa</b> — ligtas ang pamilyang handa! Pindutin ang <b>Tapusin</b>.");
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
    const f = el("div", "flip" + (c.img ? " has-img" : ""), `<div class="flip-in">
      <div class="flip-face flip-front">${c.img ? `<img class="flip-img" src="${c.img}" alt="${c.t}" onerror="this.outerHTML='<span class=&quot;big&quot;>${c.big}</span>'">` : `<span class="big">${c.big}</span>`}${c.t}</div>
      <div class="flip-face flip-back">${c.img ? `<img class="flip-img small" src="${c.img}" alt="">` : ""}<div>${c.back}</div></div></div>`);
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Bagyo at Kalamidad", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Ang Bagyo", parts: [2, 3] },
  { icon: "🔍", kicker: "Himpilan 3 · Pagpapalalim", title: "Pag-unawa at Pangkatang Aplikasyon", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Ulat-Panahon Information Board", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mong tukuyin ang NAIS IPABATID NG AWTOR, PAKSA, PANGUNAHING IDEYA, at mga DETALYE ng babala at ulat-panahon. Maging handa sa bagyo! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 7 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w7_d1" });
});
