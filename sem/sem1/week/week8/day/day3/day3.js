// =====================================================================
// LINGGO 8 · ARAW 3 — "Si Miguel, Ang Batang May Pangarap" (Damdamin ng Tauhan)
// DLL Filipino 3 (MATATAG) — Ikatlong Sesyon
// Guro: Guro Zorro (fox) · Background: term2-bg
// 5 HIMPILAN:
//   1 Panimula    — balik-aral (pamagat ↔ tauhan); word web ng PANGARAP; "Ano ang
//                   iyong pangarap?"; paliwanag ng mga salita; tuntunin sa pakikinig; layunin
//   2 Pakikinig   — "Si Miguel, Ang Batang May Pangarap" (OPISYAL) + bidyo, may paghula
//                   ng damdamin; pag-unawa sa teksto + pag-uugnay sa sariling karanasan
//   3 Pagpapalalim — tsart ng kuwento at damdamin (pangkatan); tsart ng damdamin (larawan);
//                   gabay na pagsasanay (5 pahayag + ebidensiya)
//   4 Gawain      — Damdamin at Ebidensiya + talata ng pangarap; pagbasa at pagbabahagi
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-A,3-C,4-D,5-A) + takdang-aralin
// =====================================================================

const WEEK_NUM = 8;
const DAY_NUM  = 3;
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
// NILALAMAN — LINGGO 8 · ARAW 3
// =====================================================================

// Bidyo ng kuwento (Pakikinig).
const MIGUEL_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1790257061/miguel.mp4";
// Tsart ng mga damdamin (larawan mula sa guro)
const DAMDAMIN_CHART = `${ASSETS}week8/damdamin.jpg`;

// ---------------------------------------------------------------------
// "Si Miguel, Ang Batang May Pangarap" — OPISYAL na teksto (mula sa guro/LAS)
// ---------------------------------------------------------------------
const STORY_TITLE = "Si Miguel, Ang Batang May Pangarap";
const STORY_PARTS = [
  { art: "\uD83E\uDDD2\uD83C\uDFEB\uD83D\uDE4A", tag: "SIMULA",
    text: "Sa isang maliit na bayan ng <b>Bagong Pag-asa</b>, may isang batang nagngangalang <b>Miguel</b>. Siya ay <b>matalino</b> at <b>mabait</b>, ngunit <b>madalas siyang mahiyain</b>. Hindi siya palaging nagtataas ng kamay sa klase at <b>nahihiya kapag tinatanong</b> ni <b>Bb. Cruz</b>, ang kaniyang guro sa Filipino.",
    stop: { q: "💭 Ano ang <b>damdamin</b> ni Miguel sa simula?", opts: ["Mahiyain", "Galit", "Mapagmataas"], a: 0,
            ex: "<b>Pahiwatig:</b> hindi siya nagtataas ng kamay at nahihiya kapag tinatanong — siya ay <b>mahiyain</b>." } },

  { art: "\uD83E\uDE7A\uD83C\uDF1F\uD83D\uDCAC", tag: "GITNA",
    text: "Isang araw, dumalaw sa kanilang paaralan si <b>Dr. Santos</b>, isang kilalang doktor sa kanilang bayan. Ikinuwento niya kung paano niya natupad ang pangarap niyang maging isang <b>manggagamot</b> at tumulong sa maraming tao.<br><br>“Noong bata pa ako, mahiyain din ako tulad ninyo,” ani Dr. Santos. “Ngunit natutuhan kong <b>harapin ang aking takot</b> at <b>magsikap sa pag-aaral</b>. Ang isang pangarap ay <b>nagiging totoo kapag pinagsisikapan</b>!”" },

  { art: "\uD83D\uDE1F\uD83D\uDCAD\u2753", tag: "GITNA",
    text: "<b>Napaisip si Miguel.</b> Gusto rin niyang makatulong sa iba ngunit <b>paano kung hindi siya magtagumpay?</b>",
    stop: { q: "💭 Ano ang nadarama ni Miguel dito?", opts: ["Nag-aalala", "Natutuwa", "Naiinip"], a: 0,
            ex: "<b>Pahiwatig:</b> ang tanong niyang “paano kung hindi siya magtagumpay?” — siya ay <b>nag-aalala</b>." } },

  { art: "\uD83D\uDC68\uD83C\uDFE0\uD83D\uDCAA", tag: "GITNA",
    text: "Pagkauwi niya, kinausap siya ng kaniyang ama, si <b>G. Dela Cruz</b>, at sinabing, “Miguel, ang <b>tagumpay</b> ay hindi dumarating sa mga taong natatakot. Kailangang <b>magpursige</b> at <b>magtiwala sa sarili</b>.”" },

  { art: "\uD83D\uDE4B\u2728\uD83D\uDC69\u200D\uD83C\uDFEB", tag: "GITNA",
    text: "Kinabukasan, <b>naglakas-loob si Miguel</b> na sagutin ang tanong ni Bb. Cruz. Napangiti ang guro at sinabing, “<b>Tama ka, Miguel! Napakagaling ang inyong sagot!</b>”",
    stop: { q: "💭 Ano ang ipinakita ni Miguel, at ano ang malamang na nadama niya matapos siyang purihin?", oneCol: true,
            opts: ["Katapangan at tiwala sa sarili; nadama niya ang saya at pag-asa", "Katamaran; nadama niya ang inis", "Pagkalito; nadama niya ang takot"], a: 0,
            ex: "<b>Pahiwatig:</b> “naglakas-loob” (kilos) at ang <b>papuri</b> ni Bb. Cruz (sitwasyon)." } },

  { art: "\uD83E\uDD1D\uD83C\uDFD8\uFE0F\uD83C\uDF1F", tag: "WAKAS",
    text: "<b>Lalong lumakas ang loob ni Miguel.</b> Nagsimula siyang magsalita sa klase, <b>tumulong sa kaniyang mga kaklase</b>, at maging aktibo sa mga proyekto ng paaralan. Napansin ito ni <b>Kap. Ramirez</b>, ang kanilang kapitan, at <b>inimbitahan</b> siyang sumali sa <b>programang pangkabataan</b> ng kanilang barangay." },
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
      owlSay("nag-iisip", "🛑 Huminto tayo! <b>Hulaan</b> ang damdamin ni Miguel. Tingnan ang kaniyang <b>sinabi at ginawa</b>.");
      mcq(holder, { q: P.stop.q, oneCol: true, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay("masaya", "Basahin nang may <b>damdamin</b>! 📖");
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Word web (salitang nasa gitna + mga kaugnay na salita sa paligid)
function wordWeb(parent, center, words) {
  const w = el("div", "word-web", `<div class="ww-center">${center}</div>` + words.map((t, i) => {
    const ang = (-90 + 360 / words.length * i) * Math.PI / 180;
    const x = 50 + 36 * Math.cos(ang), y = 50 + 40 * Math.sin(ang);
    return `<div class="ww-node" style="left:${x}%;top:${y}%;animation-delay:${i * 0.1}s">${t}</div>`;
  }).join(""));
  parent.appendChild(w);
  return w;
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pangarap"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 5, icon: "🧑‍🏫", title: "Damdamin at Ebidensiya",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano tukuyin ang <b>damdamin</b> at ipaliwanag ito gamit ang <b>ebidensiya</b> — hakbang-hakbang! 💭",
  steps: [
    { h: "Bakit Kailangan ng Ebidensiya?",
      html: "Hindi sapat na sabihing “masaya siya.” Dapat nating ipakita ang <b>patunay</b> mula sa kuwento — ang <b>ebidensiya</b>. Halimbawa: “Masaya si Miguel <b>dahil pinuri siya ni Bb. Cruz</b>.”" },
    { h: "Saan Makikita ang Damdamin?",
      cols: [
        { t: "💬 Pahayag", items: ["“Kaya ko ito!”", "→ tiwala sa sarili"] },
        { t: "🏃 Kilos", items: ["hindi nagtataas ng kamay", "→ mahiyain"] },
        { t: "🌦️ Pangyayari", items: ["pinuri ng guro", "→ saya at pag-asa"] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Hanapin ang <b>sinabi, ginawa,</b> o <b>nangyari</b> sa tauhan.",
        "<b>Pangalanan</b> ang damdamin: masaya, nag-aalala, mahiyain, matapang…",
        "Sabihin ang <b>ebidensiya</b> gamit ang <b>“dahil”</b>.",
      ] },
    { h: "Mga Halimbawa mula sa Kuwento",
      ex: [
        { s: "Hindi siya nagtataas ng kamay at <mark>nahihiya kapag tinatanong</mark>.", n: "Damdamin: <b>mahiyain</b>" },
        { s: "<mark>Paano kung hindi siya magtagumpay?</mark>", n: "Damdamin: <b>nag-aalala</b>" },
        { s: "<mark>Naglakas-loob</mark> si Miguel na sagutin ang tanong.", n: "Damdamin: <b>katapangan at tiwala sa sarili</b>" },
      ] },
    { h: "Mga Salitang Damdamin",
      html: "😄 masaya · 😢 malungkot · 😨 takot · 😟 nag-aalala · 🙈 mahiyain · 💪 matapang · 😲 nagulat · 🥹 nagmamalaki" },
    { h: "Subukan Natin", q: "“<b>Napaiyak sa tuwa</b> si Ana nang makita ang kaniyang lola.” Alin ang tamang damdamin at ebidensiya?",
      opts: ["Masaya — napaiyak sa tuwa", "Galit — nakita ang lola", "Takot — napaiyak"], a: 0, oneCol: true,
      ex: "Ang <b>“sa tuwa”</b> ang ebidensiya ng saya.", hint: "Anong salita ang nagsasabi ng damdamin?" },
  ],
  tandaan: "Tukuyin ang <b>damdamin</b> mula sa <b>pahayag, kilos, at pangyayari</b>, at laging sabihin ang <b>ebidensiya</b>: “…<b>dahil</b>…”",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🧒", t: "Si Miguel", d: "Mahiyain sa simula, pero <b>naglakas-loob</b> na sumagot. Pinuri siya ni <b>Bb. Cruz</b> at inimbitahan ni <b>Kap. Ramirez</b> sa programang pangkabataan." },
    { icon: "💭", t: "Damdamin", d: "Ang <b>nararamdaman</b> ng tauhan: mahiyain, nag-aalala, matapang, masaya." },
    { icon: "📎", t: "Ebidensiya", d: "Ang <b>patunay</b> mula sa kuwento: “…<b>dahil</b>…”" },
    { icon: "💌", t: "Mensahe", d: "Ang pangarap ay nakakamit sa <b>pagsisikap</b> at <b>pagtitiwala sa sarili</b>." },
    { icon: "👏", t: "Papuri at Mungkahi", d: "Magbigay ng <b>tiyak na papuri</b> at <b>magalang na mungkahi</b>." },
  ],
  qs: [
    { q: "Sino ang bumisita sa paaralan at nagkuwento tungkol sa kaniyang pangarap?", opts: ["Dr. Santos", "Kap. Ramirez", "G. Dela Cruz"], a: 0,
      ex: "Si <b>Dr. Santos</b>, isang doktor." },
    { q: "Ano ang payo ng ama ni Miguel?", oneCol: true, opts: ["Magpursige at magtiwala sa sarili", "Huwag nang sumagot sa klase", "Maglaro na lamang"], a: 0,
      ex: "“Ang tagumpay ay hindi dumarating sa mga taong natatakot.”" },
    { q: "“Nanginginig ang boses ni Lito habang nag-uulat.” Ano ang damdamin?", opts: ["Kinakabahan", "Galit", "Inaantok"], a: 0,
      ex: "Ang <b>nanginginig na boses</b> ay ebidensiya ng kaba." },
    { q: "Alin ang mabuting papuri?", oneCol: true, opts: ["“Ang linaw ng iyong pagbasa!”", "“Ang pangit!”", "“Wala lang.”"], a: 0, ex: "Tiyak at magalang ang papuri." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Word Web ng Pangarap",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🦊 Balikan natin ang <b>pamagat</b> at <b>pangunahing tauhan</b> ng mga kuwentong nabasa na natin. Itapat ang bawat isa!");
          tapPair(b, [
            { a: "⭐ Ang Idolo ni Beatrice", b: "Beatrice" },
            { a: "🐜 Si Langgam at si Tipaklong", b: "Langgam" },
            { a: "🍲 May Sakit si Ina", b: "Trina" },
            { a: "😺 Ang Nawawalang Pusa", b: "Bunso" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Bumuo tayo ng <b>word web</b> para sa salitang <b>PANGARAP</b>! 🌟 Piliin ang mga salitang <b>kaugnay</b> nito.");
          why(b, "Ang mga salitang ito ay makikita natin sa kuwento. Kapag kilala na natin sila, mas <b>maiintindihan</b> natin ang <b>damdamin</b> at <b>aral</b> ng kuwento.");
          multiPick(b, { q: "🌟 Aling mga salita ang <b>kaugnay</b> ng PANGARAP?", opts: [
              { t: "💪 magsikap", ok: true }, { t: "🙌 magtiwala", ok: true }, { t: "🏆 tagumpay", ok: true },
              { t: "🤝 tumulong", ok: true }, { t: "🔥 magpursigi", ok: true },
              { t: "😴 tamad", ok: false }, { t: "🏳️ sumuko", ok: false },
            ], explain: "Ang mga ito ay mga <b>susi</b> sa pag-abot ng pangarap!", onDone: () => {
              wordWeb(b, "🌟 PANGARAP", ["💪 magsikap", "🙌 magtiwala", "🏆 tagumpay", "🤝 tumulong", "🔥 magpursigi"]);
              b.appendChild(el("div", "note", "📢 Basahin ang mga salita nang <b>sabay-sabay</b>, <b>pangkatan</b>, o <b>kasama ang kapareha</b>. Maaaring sumagot nang <b>pasalita</b>, sa <b>larawan</b>, o <b>pasulat</b>."));
              done();
            } });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ikaw naman! 💭 <b>Ano ang iyong pangarap?</b>");
          mcq(b, { q: "🌟 Ano ang pangarap mo paglaki?", opts: ["🩺 Doktor o nars", "👩‍🏫 Guro", "👮 Pulis o sundalo", "👷 Engineer o iba pa"], answer: null,
            reply: () => "Napakagandang pangarap! 💛", onDone: () => {
              multiPick(b, { q: "💪 Ano ang maaari mong gawin upang <b>makamit</b> ito?", personal: true, opts: [
                  { t: "📚 Mag-aral nang mabuti" }, { t: "🙌 Magtiwala sa sarili" }, { t: "🙏 Makinig sa guro at magulang" }, { t: "🔥 Huwag sumuko" },
                ], reply: () => "Iyan ang tamang daan patungo sa <b>tagumpay</b>! 🌟", onDone: () => done() });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎧", kicker: "Paglalahad at Paghahanda", title: "Handa na sa Pakikinig",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ipaliwanag natin ang mga <b>salita mula sa word web</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🌟", t: "PANGARAP", back: "Isang <b>mithiin</b> o bagay na nais mong makamit.<br><i>Pangarap kong maging guro.</i>" },
            { big: "💌", t: "INIMBITAHAN", back: "<b>Inanyayahan</b> o sinabihang dumalo.<br><i>Inimbitahan kami sa programa.</i>" },
            { big: "🙌", t: "MAGTIWALA", back: "<b>Maniwala</b> na kaya mo o kaya ng iba.<br><i>Magtiwala ka sa iyong sarili.</i>" },
            { big: "💪", t: "MAGSIKAP", back: "<b>Magpursigi</b> at gawin ang lahat ng makakaya.<br><i>Nagsikap siyang mag-aral.</i>" },
            { big: "🏆", t: "TAGUMPAY", back: "Ang <b>pagkamit</b> ng layunin o pangarap.<br><i>Nakamit niya ang tagumpay.</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Bago makinig sa kuwento, tandaan ang ating mga <b>tuntunin</b>:");
          panuto(b, "🎧 TUNTUNIN SA PAKIKINIG", [
            "🤫 Makinig nang <b>tahimik</b>.",
            "👀 Pansinin ang <b>pahayag</b> (sinabi) at <b>kilos</b> (ginawa) ng tauhan.",
            "✋ Gumamit ng <b>help signal</b> (itaas ang kamay) kung may salitang <b>hindi naunawaan</b>.",
          ]);
          b.appendChild(el("div", "def-card", "🎯 “<b>Makikinig tayo sa kuwento at tutukuyin ang damdamin ng mga tauhan batay sa kanilang sinabi at ginawa.</b>” 💭"));
          const ul = el("ul", "obj-list");
          [
            "🔤 Matutukoy at magagamit ang mga <b>high frequency word</b> at salitang may tuon sa <b>GMRC at MAKABANSA</b>.",
            "💭 Matutukoy ang <b>damdamin</b> ng mga tauhan batay sa <b>pahayag, kilos, at pangyayari</b>.",
            "🌱 Maipapaliwanag ang <b>pagbabagong naganap</b> kay Miguel at ang <b>aral</b> ng kuwento.",
            "✍️ Makasusulat ng maikling talata tungkol sa <b>pangarap at pagsisikap</b>.",
            "🗣️ Makababasa nang may tamang <b>tatas, bilis, at damdamin</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pakikinig sa Kuwento", title: STORY_TITLE,
    render(body, complete) {
      say(body, "owl", "masaya", "Pakinggan at basahin natin nang may <b>damdamin</b> ang <b>“Si Miguel, Ang Batang May Pangarap.”</b> Hihinto tayo para <b>hulaan ang damdamin</b> ni Miguel! 📖");
      if (MIGUEL_VIDEO) {
        const vwrap = el("div", "story-video"), v = el("video");
        v.src = MIGUEL_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
        vwrap.appendChild(v); body.appendChild(vwrap);
        body._cleanup = () => { try { v.pause(); } catch (e) {} };
      }
      storyReader(body, () => {
        setDone("lecture_done");
        doneButton(body, "✅ Napakinggan / nabasa na namin ang kuwento", () => complete());
      });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🔍", kicker: "Pag-unawa sa Teksto", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Talakayin natin ang kuwento. 🤔");
          mcqSeries(b, [
            { q: "🌟 Ano ang <b>pangarap</b> ni Miguel?", oneCol: true, opts: ["Makatulong sa iba, tulad ni Dr. Santos na manggagamot", "Maging piloto", "Maging mang-aawit"], a: 0, ex: "Gusto niyang <b>makatulong sa iba</b> matapos marinig ang kuwento ni <b>Dr. Santos</b>." },
            { q: "🏆 Ano ang <b>dahilan</b> ng kaniyang tagumpay?", oneCol: true, opts: ["Hinarap niya ang takot, nagpursige, at nagtiwala sa sarili", "Sinuwerte lamang siya", "May gumawa ng lahat para sa kaniya"], a: 0, ex: "Sinunod niya ang payo ni Dr. Santos at ng kaniyang ama: <b>magsikap</b> at <b>magtiwala sa sarili</b>." },
            { q: "💬 Ano ang <b>payo</b> ng kaniyang amang si G. Dela Cruz?", oneCol: true, opts: ["Magpursige at magtiwala sa sarili", "Huwag nang sumali", "Hintayin ang iba"], a: 0, ex: "“Ang tagumpay ay <b>hindi dumarating sa mga taong natatakot</b>.”" },
            { q: "🌱 Anong <b>pagbabago</b> ang naganap kay Miguel?", oneCol: true, opts: ["Mula mahiyain, naging matapang, matulungin, at aktibo sa paaralan", "Mula masaya, naging malungkot", "Walang nagbago"], a: 0, ex: "Nagsalita siya sa klase, tumulong sa kaklase, at <b>inimbitahan</b> siya ni Kap. Ramirez sa programang pangkabataan." },
            { q: "💌 Ano ang <b>mensahe</b> ng kuwento?", oneCol: true, opts: ["Ang pangarap ay nakakamit sa pagsisikap at pagtitiwala sa sarili", "Iwasang sumali sa programa", "Laging mahiya"], a: 0, ex: "Iyan ang <b>aral</b> ng kuwento!" },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Iugnay natin sa <b>sariling karanasan</b>. 💛");
          mcq(b, { q: "🪞 Naranasan mo na bang <b>mahiya</b> tulad ni Miguel?", opts: ["Oo, madalas", "Minsan", "Hindi pa"], answer: null,
            reply: (i) => ["Normal lang iyan! Tulad ni Miguel, kaya mo ring maging matapang. 💪", "Ayos lang! Unti-unti, lalakas ang iyong loob. 🌱", "Mahusay! Tulungan mo rin ang kaklaseng nahihiya. 🤝"][i],
            onDone: () => done() });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Tsart ng Kuwento at Damdamin",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Punan ang <b>tsart</b> ng kuwento.");
          detailOrganizer(b, [
            { k: "🧑 PANGUNAHING TAUHAN", opts: ["Miguel", "Dr. Santos", "Kap. Ramirez"], a: 0 },
            { k: "📍 TAGPUAN", opts: ["Bayan ng Bagong Pag-asa — paaralan at tahanan", "Palengke at dagat"], a: 0 },
            { k: "⭐ PINAKAMAHALAGANG PANGYAYARI", wide: true, opts: ["Naglakas-loob si Miguel na sagutin ang tanong ni Bb. Cruz", "Natulog si Miguel sa klase"], a: 0 },
            { k: "🌳 WAKAS", wide: true, opts: ["Inimbitahan si Miguel ni Kap. Ramirez sa programang pangkabataan ng barangay", "Tumigil si Miguel sa pag-aaral"], a: 0 },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Sa <b>hiwalay na tsart</b>, itapat ang bawat tauhan sa kaniyang <b>damdamin</b> batay sa kaniyang <b>pahayag o kilos</b>.");
          tapPair(b, [
            { a: "🧒 Miguel (sa simula) — hindi nagtataas ng kamay, nahihiya kapag tinatanong", b: "Mahiyain" },
            { a: "🧒 Miguel (sa gitna) — “paano kung hindi siya magtagumpay?”", b: "Nag-aalala" },
            { a: "🩺 Dr. Santos — ikinuwento kung paano natupad ang pangarap niya", b: "Nag-eengganyo at matulungin" },
            { a: "👨 G. Dela Cruz (ama) — “Kailangang magpursige at magtiwala sa sarili.”", b: "Nagmamalasakit" },
            { a: "👩‍🏫 Bb. Cruz — “Tama ka, Miguel! Napakagaling ang inyong sagot!”", b: "Masaya at humahanga" },
            { a: "🏘️ Kap. Ramirez — inimbitahan si Miguel sa programang pangkabataan", b: "Humahanga at nagtitiwala" },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "💭", kicker: "Pagpapalalim at Gabay na Pagsasanay", title: "Paano Natin Nalalaman ang Damdamin?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pagpapalalim:</b> Natutukoy natin ang <b>damdamin</b> sa pamamagitan ng mga <b>pahiwatig</b>:");
          b.appendChild(el("div", "clue-grid", [
            ["💬", "Tuwirang SALITA", "“Masaya ako!”"], ["🏃", "KILOS", "nakayuko, tumalon sa tuwa"],
            ["😊", "EKSPRESYON", "ngumiti, namumula, kumunot ang noo"], ["🌦️", "SITWASYON", "pinuri, napagalitan, nanalo"],
          ].map(([e, t, x]) => `<div class="clue-card"><div class="cc-e">${e}</div><b>${t}</b><small>${x}</small></div>`).join("")));
          say(b, "owl", "masaya", "Narito ang <b>tsart ng mga damdamin</b>. Pag-aralan ang mga mukha at pangalan ng bawat damdamin! 😊");
          const chart = el("div", "story-photo chart");
          chart.innerHTML = `<img src="${DAMDAMIN_CHART}" alt="Tsart ng mga damdamin" onerror="this.outerHTML='<div class=&quot;story-art&quot;>😀 😢 😟 😳 😴 😲</div>'">`;
          b.appendChild(chart);
          b.appendChild(el("div", "note", "🗣️ Ipakita ang mukha ng bawat damdamin! Piliin ang isa sa tsart at <b>gayahin</b> ito sa harap ng kaklase."));
          doneButton(b, "✅ Napag-aralan ko na ang tsart", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Gabay na Pagsasanay:</b> Tukuyin ang <b>damdamin</b> sa limang pahayag mula sa kuwento at ang <b>ebidensiya</b>!");
          mcqSeries(b, [
            { pre: "“Hindi siya palaging nagtataas ng kamay sa klase at nahihiya kapag tinatanong ni Bb. Cruz.”", q: "Damdamin?", opts: ["Mahiyain", "Galit", "Masaya"], a: 0, ex: "Ebidensiya: ang kaniyang <b>kilos</b> (hindi nagtataas ng kamay)." },
            { pre: "“Napaisip si Miguel… paano kung hindi siya magtagumpay?”", q: "Damdamin?", opts: ["Nag-aalala", "Mapagmataas", "Naiinip"], a: 0, ex: "Ebidensiya: ang kaniyang <b>iniisip at sinabi</b>." },
            { pre: "“Noong bata pa ako, mahiyain din ako tulad ninyo,” ani Dr. Santos.", q: "Ano ang layunin niya sa pagsasabi nito?", opts: ["Engganyuhin si Miguel", "Pagtawanan si Miguel", "Pagalitan si Miguel"], a: 0, ex: "Ebidensiya: ang <b>sitwasyon</b> — nagbabahagi siya para magbigay ng pag-asa." },
            { pre: "“Kinabukasan, naglakas-loob si Miguel na sagutin ang tanong ni Bb. Cruz.”", q: "Damdamin o katangian?", opts: ["Matapang at may tiwala sa sarili", "Mahiyain", "Nalilito"], a: 0, ex: "Ebidensiya: ang kaniyang <b>kilos</b> — naglakas-loob." },
            { pre: "“Napangiti ang guro: ‘Tama ka, Miguel! Napakagaling ang inyong sagot!’”", q: "Ano ang malamang na nadama ni Miguel?", opts: ["Saya at pag-asa", "Galit", "Lungkot"], a: 0, ex: "Ebidensiya: ang <b>papuri</b> at ang <b>ngiti</b> ng guro (sitwasyon at ekspresyon)." },
          ], "Pahayag", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Damdamin at Ebidensiya",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Gawain: “Damdamin at Ebidensiya.”</b> ✏️ Para sa bawat <b>pahayag o pangyayari</b>, piliin ang <b>damdamin</b> ng tauhan.");
          why(b, "Kapag natutukoy natin ang damdamin ng iba batay sa <b>ebidensiya</b>, natututo tayong <b>umunawa</b> at <b>makiramdam</b> sa kapwa.");
          detailOrganizer(b, [
            { k: "1️⃣ “Nahihiya siya kapag tinatanong ni Bb. Cruz.”", wide: true, opts: ["Mahiyain", "Mapagmataas"], a: 0 },
            { k: "2️⃣ “Paano kung hindi siya magtagumpay?”", wide: true, opts: ["Nag-aalala", "Natutuwa"], a: 0 },
            { k: "3️⃣ “Tama ka, Miguel! Napakagaling ang inyong sagot!” — Bb. Cruz", wide: true, opts: ["Masaya at humahanga (Bb. Cruz)", "Galit (Bb. Cruz)"], a: 0 },
            { k: "4️⃣ “Nagsimula siyang magsalita sa klase at tumulong sa mga kaklase.”", wide: true, opts: ["May tiwala sa sarili at matulungin", "Natatakot"], a: 0 },
          ], () => {
            b.appendChild(el("div", "note", "🗣️ Sa klase, <b>salungguhitan o sabihin</b> ang <b>pahiwatig</b> (salita o kilos) na nagpapatunay ng bawat damdamin."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, sumulat ng <b>maikling talata</b> tungkol sa <b>sarili mong pangarap</b>. Gumamit ng <b>tatlong salitang GMRC/MAKABANSA</b>!");
          const W = ["magsikap", "tumulong", "pangarap", "pakikiisa", "magtagumpay", "magpursigi", "magtiwala", "bayan"];
          b.appendChild(el("div", "hfw-row", W.map(w => `<span>${w}</span>`).join("")));
          b.appendChild(el("div", "task-help", `<div><b>💬 Sentence starters:</b> “Ang pangarap ko ay ______.” · “Upang makamit ito, ako ay ______.” · “Tutulong ako sa ______.”</div>
            <div><b>🎨 Maaari ring:</b> emotion cards · pagguhit · oral rehearsal · peer scribe</div>`));
          const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Ang pangarap ko ay …";
          b.appendChild(ta);
          const cnt = el("div", "counter", "Mga salitang GMRC/MAKABANSA na nagamit: 0 / 3");
          b.appendChild(cnt);
          ta.oninput = () => { const v = ta.value.toLowerCase(); cnt.textContent = `Mga salitang GMRC/MAKABANSA na nagamit: ${W.filter(w => v.includes(w)).length} / 3`; };
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat / naiguhit ko na ito sa papel`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
          btn.onclick = () => {
            const n = W.filter(w => ta.value.toLowerCase().includes(w)).length;
            if (n < 3 && !cb.checked) { showToast("Gumamit ng kahit tatlong salita mula sa listahan, o lagyan ng tsek kung nasa papel na."); return; }
            localStorage.setItem(K("talata"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
            setDone("gawain_done");
            owlSay("natatawa", "Napakagandang pangarap! 🌟 Ngayon, <b>basahin</b> natin ito sa klase.");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🗣️", kicker: "Pagbasa at Pagbabahagi", title: "Papuri at Mungkahi",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pagbasa at Pagbabahagi:</b> Basahin ang iyong talata nang may tamang <b>bilis, tatas, at damdamin</b>. 🗣️ Magbibigay ang kaklase ng <b>isang papuri</b> at <b>isang mungkahi</b>.");
          const saved = (() => { try { return JSON.parse(localStorage.getItem(K("talata")) || "{}"); } catch (e) { return {}; } })();
          if (saved.text) b.appendChild(el("div", "story mini", `<div class="story-title">🌟 Ang Aking Pangarap</div><p>${saved.text.replace(/</g, "&lt;")}</p>`));
          const p1 = el("input", "hw-in wide"); p1.placeholder = "👏 Papuri ng kaklase: “Maganda ang … mo.”";
          const p2 = el("input", "hw-in wide"); p2.placeholder = "💡 Mungkahi ng kaklase: “Mas maganda kung …”";
          b.appendChild(p1); b.appendChild(p2);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Nabasa ko na nang malakas sa klase`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na");
          btn.onclick = () => {
            if (!(p1.value.trim() && p2.value.trim()) && !cb.checked) { showToast("Isulat ang papuri at mungkahi, o lagyan ng tsek kung nabasa na."); return; }
            localStorage.setItem(K("pagbabahagi"), JSON.stringify({ papuri: p1.value.trim(), mungkahi: p2.value.trim(), read: cb.checked }));
            sfx("correct"); btn.disabled = true; p1.disabled = true; p2.disabled = true; cb.disabled = true;
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tapusin natin sa isang tanong: 💭");
          mcq(b, { q: "🇵🇭 Paano makatutulong sa <b>sarili at bayan</b> ang pagsisikap at pagtitiwala sa sarili?", oneCol: true,
            opts: ["Nakakamit natin ang pangarap at nakatutulong tayo sa kapwa at komunidad", "Wala itong naitutulong", "Para lamang ito sa matatanda"], answer: 0,
            explain: "Tulad ni Miguel, ang batang nagsisikap ay nagiging <b>pag-asa ng bayan</b>! 🌟", onDone: () => {
              setDone("paglalapat_done");
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-C, 4-D, 5-A
      const QUIZ = [
        { q: "Hindi nagtataas ng kamay si Miguel kahit alam niya ang sagot. Ano ang kaniyang damdamin?", opts: ["Galit", "Mahiyain", "Naiinip", "Mapagmataas"], ans: 1 },
        { q: "Nais ni Miguel tumulong ngunit nag-aalala siyang hindi magtagumpay. Ano ang nadarama niya?", opts: ["Nag-aalala", "Natutuwa", "Nanggagalaiti", "Nabibigla"], ans: 0 },
        { q: "Naglakas-loob si Miguel na sumagot sa klase. Ano ang ipinakita niya?", opts: ["Katamaran", "Pagmamataas", "Katapangan at tiwala sa sarili", "Pagkalito"], ans: 2 },
        { q: "Pinuri ni Bb. Cruz ang tamang sagot ni Miguel. Ano ang malamang na nadama ni Miguel?", opts: ["Takot", "Lungkot", "Inis", "Saya at pag-asa"], ans: 3 },
        { q: "Ano ang pangunahing mensahe ng kuwento?", opts: ["Ang pangarap ay nakakamit sa pagsisikap at pagtitiwala sa sarili.", "Iwasan ang pagsagot sa klase.", "Hintayin lamang ang tulong ng iba.", "Ang tagumpay ay para lamang sa matatanda."], ans: 0 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-A, 3-C, 4-D, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: tingnan ang <b>sinabi, kilos, ekspresyon,</b> at <b>sitwasyon</b> para malaman ang damdamin.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Kapanayamin ang Kapamilya",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa pakikipag-usap sa kapamilya, matututuhan mo ang kanilang <b>pangarap</b> at <b>pagsisikap</b> — at masasanay kang tukuyin ang <b>damdamin</b> batay sa pahiwatig.");
      panuto(body, "📋 PANUTO", [
        "<b>Kapanayamin</b> ang isang kapamilya tungkol sa kaniyang <b>pangarap at pagsisikap</b>.",
        "Itala ang <b>dalawang damdaming</b> naramdaman niya at ang <b>pahiwatig</b> na nagpatunay dito.",
        "Bumuo ng <b>3–4 na pangungusap</b> tungkol sa iyong natutuhan.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const labels = ["👤 KAPAMILYANG KINAPANAYAM", "🌟 KANIYANG PANGARAP", "💭 DAMDAMIN 1", "🔎 PAHIWATIG 1", "💭 DAMDAMIN 2", "🔎 PAHIWATIG 2"];
      const ins = labels.map((k, i) => {
        const box = el("div", "go-box" + (i < 2 ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const ta = el("textarea", "write"); ta.rows = 3; ta.placeholder = "Natutuhan ko na …"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat kahit ang kinapanayam at ang kaniyang pangarap, o lagyan ng tsek."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>magsikap</b> at <b>magtiwala sa sarili</b> — makakamit mo ang iyong pangarap! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Pangarap at Paghahanda", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pakikinig", title: "Si Miguel, Ang Batang May Pangarap", parts: [2, 3] },
  { icon: "💭", kicker: "Himpilan 3 · Pagpapalalim", title: "Damdamin ng mga Tauhan", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Damdamin at Ebidensiya", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mong tukuyin ang DAMDAMIN NG TAUHAN batay sa kanilang pahayag, kilos, at mga pangyayari. Tandaan: ang pangarap ay nakakamit sa pagsisikap at pagtitiwala sa sarili! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 8 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w8_d3" });
});
