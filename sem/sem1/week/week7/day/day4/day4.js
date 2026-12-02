// =====================================================================
// LINGGO 7 · ARAW 4 — "Hudyat ng Pagsusunod-sunod"
// DLL Filipino 3 (MATATAG), Unang Termino — Ikaapat na Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula    — ayusin ang 4 na larawan (paghuhugas ng kamay) + palatandaan;
//                   echo reading ng hudyat; punan ang nawawalang hudyat; layunin
//   2 Aralin      — pagmomodelo (kamay, sandwich, bagyo, lindol);
//                   "May Sakit si Ina" (OPISYAL) — i-tap ang hudyat, ayusin,
//                   gender responsiveness sa gawaing-bahay
//   3 Pagpapalalim — lindol (Duck-Cover-Hold), sunog (bago/habang/pagkatapos),
//                   plastik na basura (sanhi-epekto); performance task (3 pangkat)
//   4 Gawain      — "Ligtas at Maayos na Proseso" + synthesis at self-check
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-A,2-A,3-B,4-A,5-A) + takdang-aralin
// =====================================================================

const WEEK_NUM = 7;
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

const HUDYAT = ["Una", "Ikalawa", "Sumunod", "Pagkatapos", "Kasunod", "Sa huli", "Panghuli"];

// Sunod-sunod na larawan ng proseso (card strip)
function stepStrip(parent, steps) {
  const strip = el("div", "step-strip");
  steps.forEach((S, i) => {
    const c = el("div", "step-card", `<div class="sc-art">${S.e}</div><div class="sc-hud">${S.h}</div><div class="sc-t">${S.t}</div>`);
    c.style.animationDelay = `${i * 0.12}s`;
    strip.appendChild(c);
  });
  parent.appendChild(strip);
  return strip;
}

// ---------------------------------------------------------------------
// MGA TEKSTO — PANSAMANTALA (batay sa DLL). Palitan kung may opisyal.
// ---------------------------------------------------------------------
const PROCESSES = {
  kamay: { lbl: "🧼 Paghuhugas ng Kamay", steps: [
    { e: "💧", h: "Una,", t: "basain ang mga kamay." },
    { e: "🧼", h: "Ikalawa,", t: "sabunin nang mabuti ang kamay at pagitan ng mga daliri." },
    { e: "🚿", h: "Pagkatapos,", t: "banlawan ang kamay sa malinis na tubig." },
    { e: "🧻", h: "Panghuli,", t: "patuyuin ang kamay gamit ang malinis na tuwalya." },
  ] },
  sandwich: { lbl: "🥪 Paggawa ng Sandwich", steps: [
    { e: "🍞", h: "Una,", t: "kumuha ng dalawang hiwa ng tinapay." },
    { e: "🧈", h: "Sumunod,", t: "palamanan ang isang hiwa." },
    { e: "🥬", h: "Pagkatapos,", t: "lagyan ng gulay o itlog." },
    { e: "🥪", h: "Sa huli,", t: "takpan ng isa pang hiwa ng tinapay." },
  ] },
  bagyo: { lbl: "🌀 Paghahanda sa Bagyo", steps: [
    { e: "📻", h: "Una,", t: "makinig sa balita at abiso." },
    { e: "🎒", h: "Sumunod,", t: "ihanda ang emergency kit." },
    { e: "🏠", h: "Pagkatapos,", t: "manatili sa loob ng bahay habang may bagyo." },
    { e: "🚸", h: "Panghuli,", t: "lumikas kung sasabihin ng awtoridad." },
  ] },
  lindol: { lbl: "🌍 Kaligtasan sa Lindol", steps: [
    { e: "🙇", h: "Una,", t: "yumuko (DUCK)." },
    { e: "🪑", h: "Sumunod,", t: "sumilong sa ilalim ng matibay na mesa (COVER)." },
    { e: "✊", h: "Pagkatapos,", t: "kumapit nang mahigpit (HOLD) hanggang tumigil ang pagyanig." },
    { e: "🚶", h: "Panghuli,", t: "lumabas nang maayos papunta sa ligtas na lugar." },
  ] },
};

// "May Sakit si Ina" — OPISYAL na teksto
const INA_TITLE = "May Sakit si Ina";
const INA_PARAS = [
  "Mabait at masipag na bata si Trina. Lagi siyang tumutulong sa mga gawaing bahay.",
  "Isang araw, nagising si Trina na may sakit ang kaniyang ina. Maaga pa nang pumunta sa trabaho ang kaniyang ama. Inutusan siya ng ina na bumili ng {{gamot}}. Dali-dali naman siyang sumunod. Alalang-alala si Trina. Naisip niyang ipagluto ang kaniyang ina ngunit hindi siya marunong.",
  "“Inay, ipagluluto ko po kayo ng lugaw, ituro po ninyo sa akin kung paano,” pakiusap ni Trina.",
  "“Naku, maraming salamat, anak,” sabi ng kaniyang ina.",
  "“Makinig kang mabuti. [[Una]], maglagay ka ng kalahating takal ng bigas sa {{kaldero}}. [[Sunod]] naman ay hugasan mo ang bigas. [[Pagkatapos]] ay lagyan mo ito ng tatlong basong tubig para sa sabaw. Isalang mo sa kalan at hintaying kumulo. Hayaan mong kumulo nang sampung minuto. [[Panghuli]], timplahan mo ng {{asin}} kapag luto na,” sabi ng ina.",
  "“Madali lang pala. Hayaan po ninyo, susundin ko nang maayos ang inyong sinabi,” masayang sabi ni Trina. Masayang pinanood ng nanay si Trina habang abala sa pagluluto.",
  "“Maaasahan talaga si Trina,” bulong ng ina.",
];
const INA_ORDER = [
  { t: "🍚 Maglagay ng kalahating takal ng bigas sa kaldero" },
  { t: "🚿 Hugasan ang bigas" },
  { t: "💧 Lagyan ng tatlong basong tubig" },
  { t: "🔥 Isalang sa kalan at pakuluan nang sampung minuto" },
  { t: "🧂 Timplahan ng asin kapag luto na" },
];

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Hudyat"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Paano Gamitin ang mga Hudyat?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang mga <b>hudyat ng pagsusunod-sunod</b> — hakbang-hakbang! 🪜",
  steps: [
    { h: "Ano ang Hudyat ng Pagsusunod-sunod?",
      html: "Ang <b>hudyat</b> ay salitang nagsasabi ng <b>ayos</b> ng mga hakbang o pangyayari. Tinutulungan tayo nitong malaman kung <b>ano ang gagawin muna</b> at <b>ano ang susunod</b>." },
    { h: "Mga Hudyat sa Simula, Gitna, at Wakas",
      cols: [
        { t: "🥇 Simula", items: ["una", "sa simula", "unang-una"] },
        { t: "➡️ Gitna", items: ["sumunod", "pagkatapos", "saka", "matapos"] },
        { t: "🏁 Wakas", items: ["panghuli", "sa huli", "sa wakas"] },
      ] },
    { h: "Paano Gamitin?",
      list: [
        "Ilista ang lahat ng <b>hakbang</b>.",
        "Ayusin ayon sa <b>dapat mangyari muna</b>.",
        "Lagyan ng <b>hudyat</b> ang bawat hakbang.",
        "Basahin muli — <b>malinaw</b> ba ang gagawin?",
      ] },
    { h: "Halimbawa: Paghuhugas ng Kamay",
      ex: [
        { s: "<mark>Una</mark>, basain ang kamay. <mark>Sumunod</mark>, sabunin ito nang 20 segundo. <mark>Pagkatapos</mark>, banlawan. <mark>Panghuli</mark>, punasan ng malinis na tuwalya.",
          n: "Apat na hakbang, apat na hudyat — malinaw ang ayos!" },
      ] },
    { h: "Bakit Mahalaga sa Babala?",
      html: "Sa oras ng sakuna, kailangang <b>malinaw</b> ang gagawin: “<b>Una</b>, makinig sa abiso. <b>Pagkatapos</b>, lumikas kung kailangan.” Kapag mali ang ayos, maaaring <b>hindi ligtas</b> ang kalalabasan." },
    { h: "Subukan Natin", q: "“____, isuot ang uniporme. Panghuli, pumasok sa paaralan.” Alin ang angkop sa patlang?",
      opts: ["Una", "Panghuli", "Sa wakas"], a: 0, ex: "Unang hakbang → <b>Una</b>.", hint: "Ito ba ang simula, gitna, o wakas?" },
  ],
  tandaan: "<b>Una / sa simula</b> → simula · <b>sumunod / pagkatapos / saka</b> → gitna · <b>panghuli / sa wakas</b> → wakas. Ang hudyat ay nagpapalinaw ng <b>ayos</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🪜", t: "Hudyat ng Pagsusunod-sunod", d: "Mga salitang nagsasabi ng <b>ayos</b> ng hakbang o pangyayari." },
    { icon: "🥇➡️🏁", t: "Simula, Gitna, Wakas", d: "<b>una</b> · <b>sumunod, pagkatapos</b> · <b>panghuli, sa wakas</b>" },
    { icon: "🧼", t: "Wastong Ayos", d: "Basain → sabunin → banlawan → punasan." },
    { icon: "🤝", t: "Pagtutulungan sa Tahanan", d: "Tulad ni <b>Trina</b>, tumulong sa gawaing-bahay — gawain ito ng <b>lahat</b>, babae man o lalaki." },
    { icon: "⚠️", t: "Kaligtasan", d: "Sa babala, ang malinaw na ayos ay tumutulong para <b>ligtas</b> ang lahat." },
  ],
  qs: [
    { q: "Alin ang hudyat ng <b>gitnang</b> hakbang?", opts: ["pagkatapos", "una", "panghuli"], a: 0, ex: "<b>Pagkatapos</b> — nasa gitna." },
    { q: "Ano ang <b>huling</b> hakbang sa paghuhugas ng kamay?", oneCol: true, opts: ["Punasan ng malinis na tuwalya", "Basain ang kamay", "Sabunin ang kamay"], a: 0,
      ex: "<b>Panghuli</b>, punasan ang kamay." },
    { q: "Sino ang dapat tumulong sa gawaing-bahay?", oneCol: true, opts: ["Lahat — babae man o lalaki", "Babae lamang", "Si Nanay lamang"], a: 0,
      ex: "Gawain ito ng <b>lahat</b>." },
    { q: "Bakit mahalaga ang wastong ayos sa isang babala?", oneCol: true, opts: ["Para malinaw at ligtas ang gagawin", "Para humaba ang babala", "Para malito ang tao"], a: 0,
      ex: "Malinaw na ayos = <b>ligtas</b> na kilos." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Ayusin ang mga Larawan", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuneho</b>. Ito na ang <b>huling araw</b> ng Linggo 7! Tingnan ang <b>apat na larawan</b> ng paghuhugas ng kamay. Ginulo ang mga ito — ayusin natin!");
          why(b, "Maraming gawain ang may <b>tamang ayos</b>. Kapag mali ang ayos, maaaring <b>hindi gumana</b> o <b>hindi ligtas</b> ang ginagawa natin.");
          orderTask(b, { q: "🧼 Ayusin ang mga larawan ng <b>paghuhugas ng kamay</b>:",
            items: [{ t: "💧 Basain ang kamay" }, { t: "🧼 Sabunin ang kamay" }, { t: "🚿 Banlawan ang kamay" }, { t: "🧻 Patuyuin ang kamay" }],
            hint: "Ano ang dapat unang gawin bago magsabon?" }, () => {
            mcq(b, { q: "🔍 Ano ang <b>palatandaan</b> ng tamang ayos?", oneCol: true,
              opts: ["Hindi masasabon ang tuyong kamay, at hindi mapapatuyo ang kamay na may sabon pa", "Ang kulay ng sabon", "Ang laki ng lababo"], answer: 0,
              explain: "Bawat hakbang ay <b>nakasalalay</b> sa naunang hakbang — iyan ang palatandaan ng <b>tamang ayos</b>!",
              onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Balikan natin ang mga <b>hudyat ng pagsusunod-sunod</b> sa <b>echo reading</b>: Babasahin ko, uulitin ninyo! 🗣️ I-tap ang bawat kard.");
          flipCards(b, [
            { big: "1️⃣", t: "UNA", back: "Hudyat ng <b>simula</b>.<br><i>“Una, basain ang kamay.”</i>" },
            { big: "2️⃣", t: "IKALAWA / SUMUNOD", back: "Hudyat ng <b>susunod na hakbang</b>.<br><i>“Sumunod, sabunin ang kamay.”</i>" },
            { big: "3️⃣", t: "PAGKATAPOS / KASUNOD", back: "Hudyat ng <b>gitnang hakbang</b>.<br><i>“Pagkatapos, banlawan.”</i>" },
            { big: "🏁", t: "SA HULI / PANGHULI", back: "Hudyat ng <b>huling hakbang</b>.<br><i>“Panghuli, patuyuin.”</i>" },
          ], () => {
            b.appendChild(el("div", "hfw-row", HUDYAT.map(w => `<span>${w}</span>`).join("")));
            b.appendChild(el("div", "note", "🗣️ <b>Echo reading:</b> Basahin muna ng guro ang bawat hudyat, saka <b>uulitin</b> ng klase nang malakas."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🧩", kicker: "Panimula", title: "Punan ang Nawawalang Hudyat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "Narito ang isang <b>pang-araw-araw na proseso</b>: ang <b>paghahanda sa pagpasok sa paaralan</b>. Punan ang <b>nawawalang hudyat</b>!");
          fillBlanks(b, ["🌅 ", { a: "Una" }, ", gumising nang maaga. ", { a: "Sumunod" }, ", maligo at magbihis. ", { a: "Pagkatapos" }, ", kumain ng almusal. ", { a: "Panghuli" }, ", magpaalam sa magulang at pumasok."],
            ["Una", "Sumunod", "Pagkatapos", "Panghuli"], () => {
              owlSay("natatawa", "Mahusay! 🎉 Dahil sa mga <b>hudyat</b>, malinaw kung <b>ano ang uunahin</b> at <b>ano ang huli</b>.");
              done();
            });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Gagamitin ko ang mga hudyat upang maging malinaw ang pagkakasunod-sunod ng ideya at gawain.</b>” 🪜"));
          const ul = el("ul", "obj-list");
          [
            "🪜 Matutukoy ang mga <b>hudyat ng pagsusunod-sunod</b> gaya ng <b>una, sumunod, pagkatapos,</b> at <b>panghuli</b>.",
            "🔢 Maisasaayos ang mga <b>hakbang o pangyayari</b> sa wastong pagkakasunod-sunod.",
            "📣 Makabubuo ng maikling <b>patalastas, babala, o ulat</b> na may malinaw na pagkakasunod-sunod.",
            "🛡️ Makapagpapahayag ng <b>praktikal na hakbang</b> sa paghahanda sa sakuna o pangangalaga sa kalikasan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🪜", kicker: "Pagmomodelo ng mga Hudyat", title: "Pakinggan ang Guro",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Pumili ng isang <b>proseso</b>. Ikukuwento ko ito gamit ang mga <b>hudyat</b>. Pansinin ang <b>kulay dilaw</b> na salita! 🟨");
          const pick = el("div", "chips"), area = el("div");
          let seen = 0;
          Object.entries(PROCESSES).forEach(([k, P]) => {
            const c = el("button", "chip", P.lbl);
            c.onclick = () => {
              sfx("pop"); pick.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); c.classList.add("on");
              area.innerHTML = "";
              stepStrip(area, P.steps);
              owlSay("masaya", P.steps.map(S => `<b>${S.h}</b> ${S.t}`).join(" "));
              if (!c.dataset.seen) { c.dataset.seen = "1"; seen++; }
              if (seen === 2) { b.appendChild(el("div", "note", "✅ Magaling! Maaari ka pang tumingin ng iba, o magpatuloy na.")); done(); }
            };
            pick.appendChild(c);
          });
          b.appendChild(el("div", "sub-text", "👆 Tingnan ang <b>kahit dalawang</b> proseso."));
          b.appendChild(pick); b.appendChild(area);
        },
        (b, done) => {
          mcqSeries(b, [
            { q: "🪜 Aling hudyat ang ginagamit sa <b>simula</b> ng proseso?", opts: ["Una", "Panghuli", "Pagkatapos"], a: 0, ex: "<b>Una</b> — hudyat ng simula." },
            { q: "🏁 Aling hudyat ang ginagamit sa <b>huling</b> hakbang?", opts: ["Panghuli", "Sumunod", "Una"], a: 0, ex: "<b>Panghuli</b> o <b>Sa huli</b> — hudyat ng wakas." },
            { q: "🤔 Paano nakatutulong ang mga hudyat?", oneCol: true, opts: ["Ipinapakita nila ang tamang ayos ng mga hakbang", "Pinahahaba nila ang teksto", "Itinatago nila ang mga hakbang"], a: 0,
              ex: "Ang hudyat ay nagsasabi kung <b>ano ang uunahin</b> at <b>ano ang susunod</b>." },
          ], "Tanong", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🤒", kicker: "Guided Sequencing", title: INA_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang tekstong <b>“May Sakit si Ina.”</b> Habang nagbabasa, <b>i-tap (salungguhitan)</b> ang lahat ng <b>hudyat</b>! 📖");
          tapWords(b, { title: `🤒 ${INA_TITLE}`, paras: INA_PARAS, done: "🎉 Nahanap mo ang <b>apat na hudyat</b>: Una, Sunod, Pagkatapos, at Panghuli!" }, () => {
            setDone("lecture_done");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, <b>ayusin</b> ang mga hakbang sa <b>pagluluto ng lugaw</b> ayon sa itinuro ng ina. Gamitin ang mga <b>hudyat</b> bilang gabay!");
          orderTask(b, { q: "🍲 Ayusin ang mga hakbang sa pagluluto ng lugaw:", items: INA_ORDER, hint: "Balikan ang hudyat: Una → Sunod → Pagkatapos → Panghuli." }, () => {
            mcqSeries(b, [
              { q: "🪜 Paano nakatulong ang mga <b>hudyat</b> kay Trina?", oneCol: true,
                opts: ["Nalaman niya ang tamang ayos ng pagluluto ng lugaw", "Mas humaba ang kuwento", "Hindi sila nakatulong"], a: 0,
                ex: "Dahil sa <b>Una, Sunod, Pagkatapos,</b> at <b>Panghuli</b>, naluto ni Trina nang tama ang lugaw!" },
              { q: "🧑‍🍳 Si Trina (babae) ang nagluto ng lugaw. Kaya rin ba ng isang <b>batang lalaki</b> na gawin ito?", oneCol: true,
                opts: ["Oo — kayang gawin ng babae at lalaki ang mga gawaing-bahay", "Hindi — pambabae lamang ang pagluluto", "Hindi — ang ina lamang ang dapat magluto"], a: 0,
                ex: "<b>Kayang gawin ng babae at lalaki</b> ang mga gawaing-bahay tulad ng pagluluto!" },
            ], "Tanong", () => {
              b.appendChild(el("div", "remember-card", `
                <div>🤝 <b>Pagtutulungan sa tahanan:</b> Ang pagluluto, paghuhugas, pagwawalis, at paglalaba ay gawain ng <b>lahat</b> — babae man o lalaki.</div>
                <div>💛 Tulad ni Trina, maging <b>maaasahan</b> tayo sa ating pamilya!</div>`));
              done();
            });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🛡️", kicker: "Sitwasyong Pangkaligtasan at Pangkapaligiran", title: "Maging Handa at Ligtas",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Pag-aralan natin ang <b>tamang gagawin</b> kapag may <b>lindol</b>. Huwag mag-alala — kapag <b>alam natin ang hakbang</b>, mas <b>ligtas</b> tayo! 💛");
          orderTask(b, { q: "🌍 Ayusin ang mga hakbang kapag may <b>lindol</b>:",
            items: [{ t: "🙇 DUCK — Yumuko" }, { t: "🪑 COVER — Sumilong sa ilalim ng mesa" }, { t: "✊ HOLD — Kumapit nang mahigpit" }, { t: "🚶 Lumabas nang maayos kapag tumigil na" }],
            hint: "Tandaan: Duck, Cover, and Hold!" }, () => {
            stepStrip(b, PROCESSES.lindol.steps);
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ano ang dapat gawin <b>BAGO</b>, <b>HABANG</b>, at <b>PAGKATAPOS</b> ng sunog? 🔥 Ilagay sa tamang kahon.");
          sortBins(b, [
            { t: "🔌 Huwag iwanang nakasaksak ang plantsa", bin: 0 }, { t: "🗺️ Alamin ang daanan palabas", bin: 0 },
            { t: "🧎 Yumuko at takpan ang ilong at bibig", bin: 1 }, { t: "🚪 Lumabas nang mahinahon — huwag tumakbo", bin: 1 },
            { t: "🧑‍🚒 Huwag nang bumalik sa loob", bin: 2 }, { t: "👨‍👩‍👧 Magtipon sa ligtas na lugar kasama ang pamilya", bin: 2 },
          ], ["⏪ Bago", "⏸️ Habang", "⏩ Pagkatapos"], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Isa pang sitwasyon: ang <b>plastik na basura</b>. Ayusin ang <b>sanhi at epekto</b>! ♻️");
          orderTask(b, { q: "🥤 Ano ang nangyayari kapag itinapon kung saan-saan ang plastik?",
            items: [{ t: "🥤 Itinapon ang plastik sa kalsada" }, { t: "🌧️ Inanod ito ng ulan papunta sa kanal" }, { t: "🚫 Nabarahan ang kanal" }, { t: "🌊 Nagkaroon ng baha" }],
            hint: "Magsimula sa ginawa ng tao, saka ang sunod-sunod na epekto." }, () => {
            b.appendChild(el("div", "note", "❓ <b>May tanong ka ba?</b> Itaas ang kamay at magtanong sa guro tungkol sa lindol, sunog, o basura. Walang maling tanong! 🙋"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Performance Task", title: "Babala, Patalastas, at Balita",
    render(body, complete) {
      const GROUPS = [
        { badge: "👥 Pangkat 1 · Babala sa Tabing-dagat 🌊", head: "⚠️ BABALA PARA SA MGA NAKATIRA SA TABING-DAGAT",
          parts: ["", { a: "Una" }, ", makinig sa abiso tungkol sa malalaking alon. ", { a: "Sumunod" }, ", ilayo ang bangka sa dalampasigan. ", { a: "Pagkatapos" }, ", lumikas sa mataas na lugar. ", { a: "Panghuli" }, ", huwag bumalik hangga't walang pahintulot."] },
        { badge: "👥 Pangkat 2 · Patalastas: Pagsugpo sa Lamok 🦟", head: "📣 SUGPUIN ANG LAMOK!",
          parts: ["", { a: "Una" }, ", hanapin ang mga lalagyang may naipong tubig. ", { a: "Sumunod" }, ", itapon o takpan ang mga ito. ", { a: "Pagkatapos" }, ", linisin ang paligid ng bahay. ", { a: "Panghuli" }, ", gumamit ng kulambo sa pagtulog."] },
        { badge: "👥 Pangkat 3 · Balita: Ligtas na Pagtawid 🚸", head: "📰 BATA, LIGTAS NA TUMAWID SA TULONG NG TANOD",
          parts: ["Ayon sa tanod, ", { a: "una" }, ", tumigil sa gilid ng kalsada. ", { a: "Sumunod" }, ", tumingin sa kaliwa at kanan. ", { a: "Pagkatapos" }, ", tumawid sa tamang tawiran. ", { a: "Panghuli" }, ", huwag tumakbo habang tumatawid."] },
      ];
      runPhases(body, GROUPS.map((G, gi) => (b, done) => {
        if (gi === 0) {
          say(b, "owl", "masaya", "<b>Performance Task!</b> 👥 Bawat pangkat ay gagawa ng output na may <b>hindi bababa sa apat na hudyat</b>. Punan muna ang halimbawang output!");
          why(b, "Ginagamit natin ang hudyat sa <b>tunay na buhay</b> — sa babala, patalastas, at balita — para malinaw ang <b>dapat gawin</b>.");
        }
        b.appendChild(el("span", "group-badge", G.badge));
        b.appendChild(el("div", "sub-text", `<b>${G.head}</b>`));
        const bank = G.parts.filter(p => typeof p !== "string").map(p => p.a);
        fillBlanks(b, G.parts, bank, () => {
          b.appendChild(el("div", "task-help", `<div><b>🎭 Paraan ng output:</b> poster · role-play · oral report · maikling teksto</div>
            <div><b>✅ Checklist:</b> Tama ang ayos? · Malinaw ang pananda? · Kumpleto ang ideya? · Angkop ang mensahe?</div>`));
          doneButton(b, "✅ Naipresenta na ng pangkat", () => {
            if (gi === GROUPS.length - 1) owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏 Malinaw ang <b>hudyat</b> at <b>ligtas</b> ang mga hakbang!");
            done();
          });
        });
      }), complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Ligtas at Maayos na Proseso",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: “Ligtas at Maayos na Proseso.”</b> ✏️ Bumuo ng maikling <b>babala, patalastas, o ulat</b> gamit ang <b>hindi bababa sa apat na hudyat</b>.");
      why(body, "Ipinapakita mo na kaya mong <b>ayusin ang mga praktikal na hakbang</b> para sa kaligtasan ng iyong pamilya at komunidad.");
      let kind = "", topic = "";
      const area = el("div");
      const kinds = el("div", "chips small"), topics = el("div", "chips small");
      const setOn = (wrap, c) => { wrap.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); c.classList.add("on"); };
      [["⚠️ Babala", "Babala"], ["📣 Patalastas", "Patalastas"], ["📰 Ulat", "Ulat"]].forEach(([l, v]) => {
        const c = el("button", "chip", l); c.onclick = () => { sfx("tap"); kind = v; setOn(kinds, c); build(); }; kinds.appendChild(c);
      });
      [["🌀 Paghahanda sa Bagyo", "Paghahanda sa Bagyo"], ["🦟 Pag-iwas sa Dengue", "Pag-iwas sa Dengue"], ["🚸 Ligtas na Pagtawid", "Ligtas na Pagtawid"]].forEach(([l, v]) => {
        const c = el("button", "chip", l); c.onclick = () => { sfx("tap"); topic = v; setOn(topics, c); build(); }; topics.appendChild(c);
      });
      body.appendChild(el("div", "sub-text", "1️⃣ Uri ng output:")); body.appendChild(kinds);
      body.appendChild(el("div", "sub-text", "2️⃣ Paksa:")); body.appendChild(topics);
      body.appendChild(area);
      let built = false;
      function build() {
        if (!kind || !topic || built) { if (built) upd(); return; }
        built = true;
        area.appendChild(el("div", "note", "🪜 Para sa bawat hakbang, <b>piliin ang hudyat</b> at isulat ang gagawin. Maaari ring <b>poster, role-play,</b> o <b>audio report</b> ang output sa klase."));
        const rows = [0, 1, 2, 3, 4].map(i => {
          const r = el("div", "hud-row");
          const sel = el("select", "hud-sel");
          sel.innerHTML = `<option value="">— hudyat —</option>` + HUDYAT.map(h => `<option>${h}</option>`).join("");
          sel.value = ["Una", "Sumunod", "Pagkatapos", "Panghuli", ""][i];
          const t = el("input", "hw-in"); t.placeholder = i === 4 ? "(opsiyonal na dagdag na hakbang)" : `Hakbang ${i + 1}…`;
          r.appendChild(sel); r.appendChild(t); area.appendChild(r);
          sel.onchange = upd; t.oninput = upd;
          return { sel, t };
        });
        const prev = el("div", "list-preview"); area.appendChild(prev);
        area._rows = rows; area._prev = prev;
        area.appendChild(el("div", "task-help", `<div><b>✅ Peer checklist:</b> 🔢 Tama ang pagkakasunod-sunod · 🪜 Malinaw ang pananda · 🛡️ Praktikal ang hakbang · 💌 Angkop ang mensahe</div>`));
        const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎨 Nagawa ko na ito sa papel / poster / role-play`);
        area.appendChild(chk);
        const cb = chk.querySelector("input");
        const row = el("div", "btn-row");
        const btn = el("button", "btn btn-next", "✅ Tapos na ang aking Gawain");
        btn.onclick = () => {
          const filled = rows.filter(R => R.sel.value && R.t.value.trim()).length;
          if (filled < 4 && !cb.checked) { showToast("Kailangan ng kahit apat na hakbang na may hudyat, o lagyan ng tsek kung nasa papel na."); return; }
          localStorage.setItem(K("gawain"), JSON.stringify({ kind, topic, steps: rows.map(R => [R.sel.value, R.t.value.trim()]), paper: cb.checked }));
          sfx("correct"); btn.disabled = true; rows.forEach(R => { R.sel.disabled = true; R.t.disabled = true; }); cb.disabled = true;
          kinds.querySelectorAll(".chip").forEach(c => c.disabled = true); topics.querySelectorAll(".chip").forEach(c => c.disabled = true);
          setDone("gawain_done");
          owlSay("natatawa", "Napakahusay! 🎉 Malinaw at <b>ligtas</b> ang iyong proseso!");
          scrollDown(body);
          complete();
        };
        row.appendChild(btn); area.appendChild(row);
        upd();
        scrollDown(body);
      }
      function upd() {
        if (!area._rows) return;
        const icon = { Babala: "⚠️", Patalastas: "📣", Ulat: "📰" }[kind];
        const lines = area._rows.filter(R => R.t.value.trim()).map(R => `<div class="mk-row"><span class="hud-tag">${R.sel.value || "?"}</span><span>${R.t.value.trim()}</span></div>`).join("");
        area._prev.innerHTML = `<div class="lp-title">${icon} ${kind.toUpperCase()}: ${topic}</div>` + (lines ? `<div class="mk-list">${lines}</div>` : `<div class="sub-text">Lalabas dito ang iyong output…</div>`);
      }
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🪞", kicker: "Synthesis at Self-Check", title: "Suriin ang Sarili",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Self-check:</b> Balikan ang iyong ginawa. Lagyan ng tsek ang <b>totoo</b> sa iyong output. 🪞");
      const items = ["🔢 Tama ba ang ayos ng mga hakbang?", "🪜 Malinaw ba ang mga pananda (hudyat)?", "🧩 Kumpleto ba ang ideya?", "💌 Angkop ba ang mensahe?"];
      const list = el("div", "self-check");
      items.forEach(t => list.appendChild(el("label", "hw-drawn", `<input type="checkbox"> ${t}`)));
      body.appendChild(list);
      body.appendChild(el("div", "sub-text", "⏱️ <b>One-minute reflection:</b> Kumpletuhin ang pangungusap."));
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Mahalaga ang wastong pagkakasunod-sunod dahil …";
      body.appendChild(ta);
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang aking pagninilay");
      btn.onclick = () => {
        const checks = [...list.querySelectorAll("input")].filter(i => i.checked).length;
        if (ta.value.trim().split(/\s+/).length < 4) { showToast("Kumpletuhin ang pangungusap: “Mahalaga ang wastong pagkakasunod-sunod dahil …”"); return; }
        localStorage.setItem(K("reflection"), JSON.stringify({ checks, text: ta.value.trim() }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; list.querySelectorAll("input").forEach(i => i.disabled = true);
        setDone("paglalapat_done");
        owlSay("natatawa", checks === 4 ? "Kumpleto ang iyong self-check! 🌟 Handa ka na sa <b>pagsusulit</b>!" : "Salamat sa tapat na pagsusuri! 💛 Balikan ang hindi mo pa natsekan, saka tayo magsusulit.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-A, 3-B, 4-A, 5-A
      const QUIZ = [
        { q: "______ basain ang mga kamay.", opts: ["Una", "Panghuli", "Kahapon"], ans: 0 },
        { q: "Matapos sabunin ang kamay, ano ang susunod?", opts: ["Banlawan", "Matulog", "Maglaro"], ans: 0 },
        { q: "Alin ang hudyat ng panghuling hakbang?", opts: ["Sa simula", "Panghuli", "Una"], ans: 1 },
        { q: "“<u>Una</u>, makinig sa abiso. <u>Pagkatapos</u>, lumikas kung kailangan.” Ang mga salitang may salungguhit ay ______.", opts: ["hudyat ng pagsusunod-sunod", "pangngalan", "salitang magkasalungat"], ans: 0 },
        { q: "Bakit mahalaga ang wastong pagkakasunod-sunod sa isang babala?", opts: ["Para malinaw ang gagawin", "Para dumami ang salita", "Para malito ang tao"], ans: 0 },
      ];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>wastong hudyat</b> o sagot. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin o isulat ang wastong hudyat.</span>"));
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
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-A, 3-B, 4-A, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan ang mga hudyat: <b>Una → Sumunod → Pagkatapos → Panghuli</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Ang Aking Pang-araw-araw na Gawain",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, isasanay mo ang mga hudyat sa <b>tunay mong gawain</b> — at maaari mo itong ipakita sa iyong pamilya!");
      panuto(body, "📋 PANUTO", [
        "Sumulat o <b>magsalaysay</b> ng isang <b>pang-araw-araw na gawain</b>.",
        "Gamitin ang <b>una, sumunod, pagkatapos,</b> at <b>panghuli</b>.",
        "Maaaring paksa: <b>paghahanda ng bag, paglilinis, paghuhugas ng kamay,</b> o <b>paghahanda sa masamang panahon</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const t0 = el("input", "hw-in wide"); t0.placeholder = "📌 Paksa (hal. Paghahanda ng Bag)"; t0.value = saved.title || "";
      body.appendChild(t0);
      const ins = ["Una,", "Sumunod,", "Pagkatapos,", "Panghuli,"].map((h, i) => {
        const r = el("div", "hud-row"); r.appendChild(el("span", "hud-tag", h));
        const t = el("input", "hw-in"); t.placeholder = "…"; t.value = (saved.d || [])[i] || "";
        r.appendChild(t); body.appendChild(r); return t;
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito / naisalaysay ko na sa pamilya`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const n = ins.filter(t => t.value.trim()).length;
        if ((n < 4 || !t0.value.trim()) && !cb.checked) { showToast("Isulat ang paksa at apat na hakbang, o lagyan ng tsek kung naisalaysay na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ title: t0.value.trim(), d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        [t0, ...ins].forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Natapos mo ang buong <b>Linggo 7</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Mga Larawan ng Proseso", parts: [0, 1] },
  { icon: "🪜", kicker: "Himpilan 2 · Aralin", title: "Pagmomodelo at May Sakit si Ina", parts: [2, 3] },
  { icon: "🛡️", kicker: "Himpilan 3 · Pagpapalalim", title: "Kaligtasan at Performance Task", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Ligtas at Maayos na Proseso", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 4 — at ang buong Linggo 7!\nNatutuhan mo ang mga HUDYAT NG PAGSUSUNOD-SUNOD: una, sumunod, pagkatapos, at panghuli. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 7 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w7_d4" });
});
