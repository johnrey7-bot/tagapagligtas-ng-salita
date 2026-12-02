// =====================================================================
// LINGGO 10 · ARAW 3 — Iugnay ang Alamat sa Sariling Karanasan
// DLL Filipino 3 (MATATAG) — Ikatlong Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN:
//   1 Panimula    — awit; “Lights, Camera, Action!”; pamantayan ng pares na pagbasa; layunin
//   2 Pagbasa     — pares na pagbasa ng “Ang Alamat ng Ulan” (salitan, may checklist)
//   3 Talakayan   — sa tunay na buhay: bunga ng hindi pangangalaga sa kalikasan; pagbabahagi
//   4 Gawain      — Poster at Pagsasadula (2–3 gawain); pagrerebisa ng talata mula sa Unang Sesyon
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-D,2-A,3-B,4-C,5-B) + takdang-aralin
// =====================================================================

const WEEK_NUM = 10;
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
function goBack() { window.location.href = "../../week10.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO KUNEHO (rabbit).
  owl:  { name: "Guro Kuneho", emoji: "🐰",
          img: (e) => `${ASSETS}expressions/rabbit-${({ masaya: "natutuwa", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                          natatawa: "natatawa", nagulat: "nalilito", natutuwa: "natutuwa", mahiyain: "mahiyain" })[e] || "natutuwa"}.png` },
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
// NILALAMAN — LINGGO 10 · ARAW 3
// =====================================================================

// "Ang Alamat ng Ulan" — parehong teksto ng Araw 1, para sa pares na pagbasa
const ALAMAT_TITLE = "Ang Alamat ng Ulan";
const ALAMAT_PARAS = [
  "Noong unang panahon, may isang nayon sa paanan ng bundok. Matiwasay ang buhay ng mga tao roon. Luntian ang mga puno, malinaw ang mga ilog, at masagana ang kanilang ani.",
  "Ngunit unti-unting nakalimot ang mga tao. Pinutol nila ang mga puno hanggang kalbuhin ang bundok. Itinatapon nila ang basura sa ilog, at sinasayang nila ang tubig.",
  "Isang araw, tumigil ang pag-ulan. Naging tigang ang lupa at nagkabitak-bitak ito. Nalanta ang mga halaman, natuyo ang mga ilog, at nagutom ang mga hayop at tao.",
  "Isang gabi, lumitaw si Alitaptap. “Babalik ang ulan,” sabi niya, “ngunit dapat ninyong igalang at alagaan ang kalikasan nang may sinseridad.”",
  "Nangako ang mga tao. Nagtanim sila ng puno, nilinis ang ilog, at nagtipid ng tubig. Isang umaga, bumuhos ang ulan! Mula noon, itinuring nilang biyaya ang ulan at ang kalikasan.",
];

// Mga gawaing kayang gawin ng bata para sa kalikasan
const GAWAIN = [
  { e: "🚰", t: "Isara ang gripo kapag hindi ginagamit" },
  { e: "🌱", t: "Magtanim at magdilig ng halaman" },
  { e: "🗑️", t: "Itapon ang basura sa tamang lalagyan" },
  { e: "♻️", t: "I-recycle ang bote at papel" },
  { e: "🛍️", t: "Gumamit ng eco bag" },
  { e: "💡", t: "Patayin ang ilaw kapag hindi kailangan" },
];

function revisionCheck(text) {
  const t = text.trim();
  const sents = t.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  return {
    bilang: sents.length >= 3 && sents.length <= 5,
    titik: sents.length > 0 && sents.every(s => /^[A-ZÑ“"]/.test(s)),
    bantas: sents.length > 0 && sents.every(s => /[.?!]["”]?$/.test(s)),
    sarili: /\b(ako|ko|akin|namin|kami|aming|ating|tayo)\b/i.test(t),
  };
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Batang Makakalikasan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Iugnay at Pagandahin ang Talata",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano <b>iugnay</b> ang alamat sa tunay na buhay at <b>pagandahin</b> ang ating talata — hakbang-hakbang! ✏️",
  steps: [
    { h: "Alamat at Tunay na Buhay",
      cols: [
        { t: "📖 Sa Alamat", items: ["Pinutol ang mga puno at hindi inalagaan ang kalikasan.", "Nagtulong-tulong magtanim ang mga tao."] },
        { t: "🌏 Sa Tunay na Buhay", items: ["Kapag kinalbo ang bundok → <b>pagguho ng lupa at baha</b>.", "<b>Tree planting</b> at paglilinis sa barangay."] },
      ] },
    { h: "Paano Iugnay?",
      list: [
        "Alalahanin ang <b>nangyari</b> sa kuwento.",
        "Itanong: <b>Nangyayari din ba ito sa atin?</b>",
        "Magbigay ng <b>halimbawa</b> mula sa sariling karanasan.",
        "Sabihin ang <b>maaari mong gawin</b> para makatulong.",
      ] },
    { h: "Mga Tanong sa Pagrerebisa",
      list: [
        "<b>Malinaw</b> ba ang ideya?",
        "<b>Wasto</b> ba ang mga salita?",
        "May <b>malaking titik</b> ba sa simula?",
        "May tamang <b>bantas</b> ba sa dulo (. ? !)?",
      ] },
    { h: "Halimbawa ng Rebisyon",
      ex: [
        { s: "❌ nagtatapon kami ng basura sa ilog", n: "walang malaking titik, mali ang ideya, walang bantas" },
        { s: "✅ <mark>Hindi</mark> kami nagtatapon ng basura sa ilog <mark>dahil</mark> gusto naming malinis ito<mark>.</mark>", n: "inayos ang ideya, malaking titik, at bantas" },
      ] },
    { h: "Subukan Natin", q: "Alin ang tamang rebisyon ng “magtanim tayo ng puno”?",
      opts: ["Magtanim tayo ng puno.", "magtanim tayo ng puno", "Magtanim Tayo Ng Puno"], a: 0, oneCol: true,
      ex: "May <b>malaking titik</b> lamang sa simula at <b>tuldok</b> sa dulo.", hint: "Saan lamang dapat ang malaking titik?" },
  ],
  tandaan: "<b>Iugnay</b> ang kuwento sa tunay na buhay. Sa <b>pagrerebisa</b>, suriin ang <b>linaw, wastong salita, malaking titik,</b> at <b>bantas</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "👥", t: "Pares na Pagbasa", d: "Nagbabasa ang isa, <b>nakikinig at tumutulong</b> ang kapareha." },
    { icon: "🔗", t: "Pag-uugnay", d: "Paghahambing ng kuwento sa <b>tunay na buhay</b>." },
    { icon: "✏️", t: "Pagrerebisa", d: "Linaw · wastong salita · malaking titik · bantas" },
    { icon: "🎭", t: "Poster at Pagsasadula", d: "Pagpapakita ng <b>pakikipagtulungan</b> at <b>malasakit</b> sa kalikasan." },
  ],
  qs: [
    { q: "Ano ang maaaring mangyari kapag kinalbo ang bundok?", oneCol: true, opts: ["Pagguho ng lupa at baha", "Mas maraming prutas", "Lalamig ang ilog"], a: 0,
      ex: "Walang ugat na kakapit sa lupa — <b>pagguho at baha</b>." },
    { q: "Alin ang gawaing nagpapakita ng malasakit sa kalikasan?", oneCol: true,
      opts: ["Pagpulot ng basura sa paaralan", "Pagsusunog ng plastik", "Pag-iwan ng gripong bukas"], a: 0, ex: "<b>Malasakit</b> ang pagpulot ng basura." },
    { q: "Sa pares na pagbasa, ano ang ginagawa ng kapareha?", opts: ["Nakikinig at tumutulong", "Naglalaro", "Natutulog"], a: 0, ex: "<b>Nagtutulungan</b> ang magkapareha." },
    { q: "Ano ang dapat ilagay sa dulo ng pangungusap?", oneCol: true, opts: ["Bantas gaya ng tuldok o tandang pananong", "Malaking titik", "Guhit"], a: 0,
      ex: "Laging may <b>bantas</b> sa dulo." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Lights, Camera, Action!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 <b>Muling awitin</b> natin ang <b>“Batang Bibo Kalikasan.”</b> 🎵");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          doneButton(b, "🎵 Naawit na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "🎬 <b>Lights, Camera, Action!</b> Ano ang isang <b>gawaing pangkalikasan</b> na <b>nagawa mo na</b>?");
          multiPick(b, { q: "🌍 Pumili ng iyong nagawa na (kahit ilan):", personal: true, noShuffle: true,
            opts: GAWAIN.map(g => ({ t: `${g.e} ${g.t}` })),
            reply: () => "Ang galing mo! 🌟 Ibahagi ito sa klase — <b>ipakita sa kilos</b>!", onDone: () => {
              b.appendChild(el("div", "note", "🎭 <b>Sa maliliit na pangkat:</b> Maghanda ng maikling pagsasadula ng <b>2–3 wastong gawi</b>."));
              done();
            } });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Bago tayo magbasa nang <b>magkapares</b>, tandaan ang <b>pamantayan ng mahusay na pares na pagbasa</b>:");
          b.appendChild(el("div", "pg-cards four", [
            ["🗣️", "Malinaw", "naririnig at naiintindihan"], ["💛", "May damdamin", "angkop ang ekspresyon"],
            ["⏱️", "Tamang bilis", "hindi mabagal, hindi mabilis"], ["🤝", "Magalang", "nagtutulungan ang magkapares"],
          ].map(([e, w, g]) => `<div class="pg-card pg-at"><div class="pg-e">${e}</div><div class="pg-w">${w}</div><div class="pg-g">${g}</div></div>`).join("")));
          done();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Iuugnay natin ang alamat sa sariling karanasan, babasahin ito nang matatas kasama ang kapares, gagawa ng poster, at pagagandahin ang ating talata.</b>” 🌏"));
          const ul = el("ul", "obj-list");
          [
            "📖 Mababasa ang alamat nang may <b>tatas</b> sa tulong ng kapares.",
            "🔗 Maiuugnay ang <b>pangyayari at mensahe</b> ng alamat sa <b>sariling karanasan</b>.",
            "🎭 Maisasadula at mailalarawan sa <b>poster</b> ang <b>2–3 gawaing</b> kayang gawin ng bata para sa kalikasan.",
            "✏️ Marerebisa ang naunang talata batay sa <b>linaw, wastong salita, malaking titik, at bantas</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "👫", kicker: "Pares na Pagbasa", title: ALAMAT_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Pares na pagbasa!</b> 👫 Magsalitan bawat talata: <b>Mambabasa A</b> at <b>Mambabasa B</b>. Gumamit ng <b>finger tracking</b> at basahin muli kapag nahirapan.");
      body.appendChild(el("div", "task-help", `<div><b>💡 Kapag nahirapan:</b> ituro ang salita 👆 · hatiin ang mahabang salita (<i>nag-ka-bi-tak-bi-tak</i>) · basahin muli</div>`));
      const st = el("div", "story");
      st.innerHTML = `<div class="story-title">${ALAMAT_TITLE}</div>` + ALAMAT_PARAS.map((p, i) =>
        `<div class="pair-para"><span class="group-badge ${i % 2 ? "rb" : "ra"}">${i % 2 ? "🅱️ Mambabasa B" : "🅰️ Mambabasa A"}</span><p>${p}</p></div>`).join("");
      body.appendChild(st);
      body.appendChild(el("div", "sub-text", "✅ <b>Checklist ng kapares</b> — lagyan ng tsek ang nagawa ng iyong kapares:"));
      const box = el("div", "lmm-check");
      box.innerHTML = [["🗣️", "Malinaw ang pagbasa"], ["💛", "May damdamin"], ["⏱️", "Tamang bilis"], ["🤝", "Magalang na nagtulungan"]]
        .map(([e, k]) => `<label class="lmm-row"><input type="checkbox"><span class="lmm-e">${e}</span><span><b>${k}</b></span></label>`).join("");
      body.appendChild(box);
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na kaming magbasa");
      btn.onclick = () => {
        const n = [...box.querySelectorAll("input")].filter(x => x.checked).length;
        sfx("correct"); btn.disabled = true;
        owlSay("natatawa", n === 4 ? "Napakahusay na pares na pagbasa! 🌟 Malinaw, may damdamin, tama ang bilis, at magalang!" : `Magaling! 👏 Nakuha ninyo ang <b>${n}/4</b>. Subukan muli ang kulang sa susunod!`);
        setDone("lecture_done");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🌍", kicker: "Talakayan", title: "Sa Tunay na Buhay",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "🤔 <b>Sa tunay na buhay</b>, ano ang maaaring mangyari kapag <b>hindi inalagaan ang kalikasan</b>? Itugma ang <b>gawain</b> sa maaaring <b>bunga</b>.");
          tapPair(b, [
            { a: "🪓 Pinutol ang lahat ng puno", b: "🌊 Pagbaha at pagguho ng lupa" },
            { a: "☀️ Sinayang ang tubig", b: "🏜️ Tagtuyot — kakulangan ng tubig" },
            { a: "🗑️ Itinapon ang basura sa ilog", b: "🤢 Maruming ilog" },
            { a: "🔥 Sinira ang kagubatan", b: "🐒 Nasira ang tirahan ng mga hayop" },
            { a: "🐟 Nadumihan ang dagat", b: "🎣 Nawalan ng kabuhayan ang mangingisda" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "May <b>nakita</b> ka na bang ganito sa inyong lugar? Maaari kang <b>magbahagi</b> — hindi ito sapilitan. 💛");
          b.appendChild(el("div", "task-help", `<div><b>💬 Halimbawa:</b> “Nakita ko na ______ sa aming lugar.” · “Noong ______, naranasan namin ang ______.”</div>`));
          mcq(b, { q: "🗣️ Gusto mo bang magbahagi?", opts: ["Oo, magbabahagi ako", "Makikinig muna ako"], answer: null,
            reply: (i) => ["Salamat sa pagbabahagi! 💛 Natututo tayo sa karanasan ng isa't isa.", "Ayos lang iyan! 👂 Ang pakikinig ay mahalaga rin."][i],
            onDone: () => {
              b.appendChild(el("div", "remember-card", `<div>🔗 Tulad sa <b>alamat</b>: kapag hindi inalagaan ang kalikasan, <b>tayo rin</b> ang nahihirapan. Kaya dapat itong <b>igalang at alagaan</b>.</div>`));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🎨", kicker: "Gawain", title: "Poster at Pagsasadula",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Poster at Pagsasadula!</b> 🎨🎭 Sa pangkat, pumili ng <b>2–3 gawaing</b> kayang gawin ng bata para sa kalikasan.");
      why(body, "Ipinapakita natin ang <b>paggalang</b>, <b>pananagutan</b>, <b>pakikipagtulungan</b>, at <b>malasakit</b> sa kalikasan.");
      const picked = new Set();
      body.appendChild(el("div", "sub-text", "1️⃣ Pumili ng <b>2–3 gawain</b>:"));
      const row1 = el("div", "chips"); body.appendChild(row1);
      GAWAIN.forEach((g, i) => {
        const c = el("button", "chip", `${g.e} ${g.t}`);
        c.onclick = () => {
          if (picked.has(i)) picked.delete(i); else { if (picked.size >= 3) { showToast("Hanggang 3 gawain lamang."); return; } picked.add(i); }
          sfx("tap"); c.classList.toggle("on", picked.has(i)); upd();
        };
        row1.appendChild(c);
      });
      body.appendChild(el("div", "sub-text", "2️⃣ Isulat ang <b>pamagat</b> ng poster:"));
      const title = el("input", "hw-in poster-title-in"); title.placeholder = "Hal.: Alagaan ang Kalikasan!"; body.appendChild(title);
      body.appendChild(el("div", "sub-text", "3️⃣ Sumulat ng <b>maikling pangungusap</b> para sa poster:"));
      const line = el("input", "hw-in"); line.placeholder = "Hal.: Magtanim tayo ng puno dahil nagbibigay ito ng sariwang hangin."; body.appendChild(line);
      const poster = el("div", "poster-preview"); body.appendChild(poster);
      const upd = () => {
        const items = [...picked].map(i => GAWAIN[i]);
        poster.innerHTML = `<div class="pp-title">${(title.value.trim() || "Pamagat ng Poster").replace(/[<>]/g, "")}</div>
          <div class="pp-icons">${items.map(g => `<div><span>${g.e}</span><small>${g.t}</small></div>`).join("") || "<i>(pumili ng gawain)</i>"}</div>
          <div class="pp-line">${line.value.trim().replace(/[<>]/g, "") || "<i>(maikling pangungusap)</i>"}</div>`;
      };
      title.oninput = upd; line.oninput = upd; upd();
      body.appendChild(el("div", "task-help", `<div><b>🖍️ Maaaring:</b> gumuhit · magsulat · magdikta · gumamit ng cut-out pictures o cue cards — ayon sa kakayahan.</div>`));
      panuto(body, "🎭 PAGSASADULA AT PRESENTASYON", [
        "<b>Isadula</b> muna ng pangkat ang napiling mga gawain.",
        "<b>Ipresenta</b> ang poster. Bawat kasapi ay <b>magpapaliwanag ng isang bahagi</b> at iuugnay ito sa sariling karanasan.",
        "Ang mga kaklase ay magbibigay ng <b>isang papuri</b> 👏 at <b>isang mungkahi</b> 💡.",
      ]);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎨 Nagawa na namin ang poster at naisadula ito`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aming poster");
      btn.onclick = () => {
        if (picked.size < 2 && !cb.checked) { showToast("Pumili ng 2–3 gawain, o lagyan ng tsek kung nagawa na sa papel."); return; }
        localStorage.setItem(K("poster"), JSON.stringify({ gawain: [...picked].map(i => GAWAIN[i].t), title: title.value.trim(), line: line.value.trim(), done: cb.checked }));
        sfx("correct"); btn.disabled = true; title.disabled = true; line.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang poster! 🎨🎉 Ngayon, <b>pagagandahin</b> natin ang iyong talata.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "✏️", kicker: "Pagrerebisa", title: "Pagandahin ang Talata",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Pagrerebisa!</b> ✏️ Ibalik ang talata mo mula sa <b>Unang Sesyon</b> at pagandahin ito gamit ang gabay.");
      let orig = "";
      try { orig = (JSON.parse(localStorage.getItem(`w${WEEK_NUM}_d1_reaksiyon`) || "{}").text || "").trim(); } catch (e) { orig = ""; }
      body.appendChild(el("div", "story", `<div class="story-title">📝 Ang aking talata (Unang Sesyon)</div><p>${orig ? orig.replace(/[<>]/g, "") : "<i>Walang naitalang talata sa device na ito — isulat muli ang iyong talata mula sa papel sa ibaba.</i>"}</p>`));
      body.appendChild(el("div", "sub-text", "✏️ Isulat dito ang <b>rebisadong talata</b>. <b>Magdagdag</b> ng isang pangungusap na nag-uugnay sa <b>sariling karanasan</b>!"));
      const ta = el("textarea", "write"); ta.rows = 5; ta.value = orig; ta.placeholder = "Kapag hindi natin inalagaan ang kalikasan, …";
      body.appendChild(ta);
      const chk = el("div", "tb-checklist"); body.appendChild(chk);
      const manual = el("div", "lmm-check");
      manual.innerHTML = `<div class="lmm-h">✅ Gabay sa pagrerebisa</div>` + [["💡", "Malinaw ba ang mga ideya?"], ["🔤", "Wasto ba ang mga salita?"]]
        .map(([e, k]) => `<label class="lmm-row"><input type="checkbox"><span class="lmm-e">${e}</span><span><b>${k}</b></span></label>`).join("");
      body.appendChild(manual);
      const upd = () => {
        const c = revisionCheck(ta.value);
        chk.innerHTML = [["bilang", "3–5 pangungusap"], ["titik", "Malaking titik sa bawat pangungusap"], ["bantas", "Wastong bantas"], ["sarili", "May sariling karanasan"]]
          .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
        return Object.values(c).every(Boolean);
      };
      ta.oninput = upd; upd();
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nirebisa ko ito sa papel`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking rebisyon");
      btn.onclick = () => {
        if (!upd() && !cb.checked) { showToast("Tapusin ang gabay sa pagrerebisa, o lagyan ng tsek kung nasa papel."); return; }
        localStorage.setItem(K("rebisyon"), JSON.stringify({ before: orig, after: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        owlSay("natatawa", "Ang ganda ng iyong rebisyon! ✨ Mas malinaw at mas wasto na ang iyong talata.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-D, 2-A, 3-B, 4-C, 5-B
      const QUIZ = [
        { q: "Alin ang gawaing nagpapakita ng pangangalaga sa kalikasan?", opts: ["Pagtatapon sa kanal", "Pagsusunog ng plastik", "Pag-iiwan ng gripo na bukas", "Pagtatanim at pagdidilig ng halaman"], ans: 3 },
        { q: "Alin ang pinakamahusay na reaksiyon sa maruming ilog?", opts: ["Makikiisa ako sa paglilinis at iiwas magtapon ng basura.", "Hahayaan ko na lamang.", "Dadagdagan ko ang basura.", "Lilipat ako agad ng lugar."], ans: 0 },
        { q: "Bakit mahalaga ang pares na pagbasa?", opts: ["Para walang makinig", "Para magtulungan at mapahusay ang pagbasa", "Para mabilis matapos nang walang pag-unawa", "Para isang bata lamang ang gumawa"], ans: 1 },
        { q: "Alin ang dapat tingnan sa pagrerebisa ng talata?", opts: ["Kulay lamang ng papel", "Dami ng guhit", "Linaw, wastong salita, malaking titik, at bantas", "Haba lamang ng pamagat"], ans: 2 },
        { q: "Ano ang pagpapahalagang ipinakikita ng pangkatang poster?", opts: ["Pagmamataas", "Pakikipagtulungan at malasakit", "Pag-iwas sa gawain", "Pagwawalang-bahala"], ans: 1 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-D, 2-A, 3-B, 4-C, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang kalikasan ay <b>biyaya</b> — <b>igalang at alagaan</b> natin ito.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Paalala sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Ibabahagi mo ang aral ng alamat sa iyong pamilya — at tutulong ka sa pangangalaga ng kalikasan sa inyong tahanan!");
      panuto(body, "📋 PANUTO", [
        "<b>Ikuwento</b> sa kapamilya ang alamat gamit ang <b>sariling salita</b>.",
        "Gumawa ng maliit na <b>paalala o simbolo</b> tungkol sa pangangalaga sa kalikasan (hal. 🚰 “Isara ang gripo!”).",
        "<b>Ilagay</b> ito sa angkop na bahagi ng bahay.",
        "<b>Ibahagi</b> sa susunod na klase kung paano ito nakatulong.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["📝 Ang aking paalala", "📍 Saan ko ito inilagay"].map((k, i) => {
        const box = el("div", "go-box wide", `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Nagawa ko na ang paalala at naikuwento ang alamat`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ins[0].value.trim() && !cb.checked) { showToast("Isulat ang iyong paalala, o lagyan ng tsek kung nagawa na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Ikaw ay isang <b>batang makakalikasan</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Lights, Camera, Action!", parts: [0] },
  { icon: "👫", kicker: "Himpilan 2 · Pares na Pagbasa", title: "Ang Alamat ng Ulan", parts: [1] },
  { icon: "🌍", kicker: "Himpilan 3 · Talakayan", title: "Sa Tunay na Buhay", parts: [2] },
  { icon: "🎨", kicker: "Himpilan 4 · Gawain", title: "Poster, Pagsasadula, at Rebisyon", parts: [3, 4] },
  { icon: "🧠", kicker: "Himpilan 5 · Pagtataya", title: "Pagsusulit at Takdang-Aralin", parts: [5, 6] },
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
    showPopup("🎉 Tapos na ang Araw 3!\nNaiugnay mo ang alamat sa sariling karanasan, nakabasa ka nang may tatas kasama ang kapares, gumawa ng poster, at pinaganda ang iyong talata! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 10 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w10_d3" });
});
