// =====================================================================
// LINGGO 10 · ARAW 2 — Sapagkat, Dahil, Kasi (Tambalang Pangungusap tungkol sa Kalikasan)
// DLL Filipino 3 (MATATAG) — Ikalawang Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN:
//   1 Panimula    — awit (“Batang Bibo Kalikasan”); balikan ang alamat at sanhi-bunga;
//                   sabayang pagbasa ng salitang kalikasan; paraan ng pangangalaga; layunin
//   2 Pagbasa     — choral reading ng salitang kalikasan + thumbs up/down check
//   3 Aralin      — tambalang pangungusap; sapagkat/dahil/kasi; pagsasanib ng dalawang payak na pangungusap
//   4 Gawain      — sentence strips sa pares + peer checklist; “Para sa Kalikasan” (Tagabuo ng Tambalang Pangungusap)
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-C,2-B,3-A,4-D,5-B) + takdang-aralin
// =====================================================================

const WEEK_NUM = 10;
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
// NILALAMAN — LINGGO 10 · ARAW 2
// =====================================================================

// Mga pangyayari sa "Ang Alamat ng Ulan" (Araw 1) para sa balik-aral
const ULAN_EVENTS = [
  { t: "🏞️ Matiwasay ang buhay ng mga tao sa nayon." },
  { t: "🪓 Kinalbo ng mga tao ang bundok at dinumihan ang ilog." },
  { t: "☀️ Tumigil ang pag-ulan at naging tigang ang lupa." },
  { t: "✨ Nagbigay si Alitaptap ng kondisyon: alagaan ang kalikasan." },
  { t: "🌧️ Tinupad ng mga tao ang pangako at bumuhos ang ulan." },
];

// Mga pangatnig na nagpapakilala ng SANHI o DAHILAN
const SANHI_PG = ["sapagkat", "dahil", "kasi"];
const PG_INFO = {
  sapagkat: { e: "💭", cls: "pg-sapagkat", note: "pormal; madalas sa pagsulat" },
  dahil:    { e: "➡️", cls: "pg-dahil", note: "karaniwan sa pagsasalita at pagsulat" },
  kasi:     { e: "🗣️", cls: "pg-kasi", note: "di-pormal; madalas sa usapan" },
};
const isPg = (word, pg) => word.replace(/[.,!?;:“”"]/g, "").toLowerCase() === pg;

// Tambalang pangungusap: i-tap ang PANGATNIG; lalabas ang dalawang sugnay.
function markTambalan(parent, s, pg, onDone) {
  const wrap = el("div", "tb-wrap");
  const line = el("div", "tb-line");
  const words = s.split(" ");
  const pgIdx = words.findIndex(w => isPg(w, pg));
  words.forEach((w, i) => {
    const b = el("button", "tb-w", w);
    b.onclick = () => {
      if (wrap.classList.contains("done")) return;
      if (i === pgIdx) {
        sfx("correct"); wrap.classList.add("done");
        line.querySelectorAll(".tb-w").forEach((x, k) => { x.disabled = true; x.classList.add(k < pgIdx ? "s1" : k > pgIdx ? "s2" : "pg"); });
        wrap.appendChild(el("div", "tb-legend", `<span class="s1">Unang sugnay</span> <span class="pg">pangatnig</span> <span class="s2">Ikalawang sugnay (sanhi)</span>`));
        onDone && onDone();
      } else {
        sfx("wrong"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        showToast("Hanapin ang PANGATNIG — ang salitang nag-uugnay sa dalawang ideya.");
      }
    };
    line.appendChild(b);
  });
  wrap.appendChild(el("div", "sub-text", "👆 I-tap at <b>bilugan</b> ang <b>pangatnig</b>."));
  wrap.appendChild(line);
  parent.appendChild(wrap);
}

// Pagsusuri ng isang tambalang pangungusap na may sapagkat/dahil/kasi
function tambalanCheck(text) {
  const t = text.trim();
  const words = t.split(/\s+/).filter(Boolean);
  const k = words.findIndex(w => SANHI_PG.some(p => isPg(w, p)));
  return {
    ideya: k >= 2 && words.length - k - 1 >= 2,
    pangatnig: k >= 0,
    titik: /^[A-ZÑ“"]/.test(t),
    bantas: /[.?!]["”]?$/.test(t),
  };
}
function talataCheck(text) {
  const t = text.trim();
  const sents = t.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  return {
    bilang: sents.length >= 3 && sents.length <= 5,
    tambalan: sents.some(s => { const c = tambalanCheck(s); return c.ideya && c.pangatnig; }),
    kalikasan: /(kalikasan|puno|ilog|tubig|basura|plastik|plastic|halaman|recycle|linis|tanim|hangin)/i.test(t),
    titik: sents.length > 0 && sents.every(s => /^[A-ZÑ“"]/.test(s)),
    bantas: /[.?!]["”]?$/.test(t),
  };
}
function sanhiPreview(text) {
  const e = (s) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  return text.trim().split(/(?<=[.?!])\s+/).map(sent => {
    const ws = sent.split(" ");
    const k = ws.findIndex(w => SANHI_PG.some(p => isPg(w, p)));
    if (k < 1) return e(sent);
    return `<u class="s1">${e(ws.slice(0, k).join(" "))}</u> <b class="pg-circle">${e(ws[k])}</b> <u class="s2">${e(ws.slice(k + 1).join(" "))}</u>`;
  }).join(" ");
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Batang Bibo sa Kalikasan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Paano Gamitin ang Sapagkat, Dahil, at Kasi?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang mga pangatnig na <b>sapagkat, dahil,</b> at <b>kasi</b> — hakbang-hakbang! 🌱",
  steps: [
    { h: "Pangatnig ng Sanhi",
      html: "Ang <b>sapagkat</b>, <b>dahil</b>, at <b>kasi</b> ay mga pangatnig na nagpapakilala ng <b>sanhi</b> o <b>dahilan</b>. Ginagamit natin ang mga ito para ipaliwanag <b>kung bakit</b>." },
    { h: "Ang Ayos ng Pangungusap",
      cols: [
        { t: "1️⃣ Ideya", items: ["Nagtitipid kami ng tubig"] },
        { t: "2️⃣ Pangatnig", items: ["<b>sapagkat</b>"] },
        { t: "3️⃣ Dahilan", items: ["mahalaga ito sa buhay."] },
      ] },
    { h: "Kailan Gagamitin?",
      list: [
        "<b>sapagkat</b> — mas <b>pormal</b>; madalas sa pagsulat.",
        "<b>dahil</b> — karaniwang ginagamit sa pagsulat at pagsasalita.",
        "<b>kasi</b> — madalas sa <b>usapan</b> o pakikipag-usap.",
      ] },
    { h: "Mga Hakbang sa Pagbuo",
      list: [
        "Isulat ang <b>ideya</b>.",
        "Idagdag ang <b>pangatnig</b>.",
        "Isulat ang <b>dahilan</b> na may buong ideya.",
        "<b>Malaking titik</b> sa simula, <b>tuldok</b> sa dulo.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Magtanim tayo ng puno <mark>dahil</mark> nagbibigay ito ng sariwang hangin.", n: "dahilan: nagbibigay ng sariwang hangin" },
        { s: "Hindi kami nagsusunog ng plastik <mark>sapagkat</mark> nakasasama ito sa hangin.", n: "dahilan: nakasasama sa hangin" },
      ] },
    { h: "Subukan Natin", q: "“Pinapatay namin ang ilaw ____ nagtitipid kami ng kuryente.”",
      opts: ["dahil", "ngunit", "o"], a: 0, ex: "Dahilan → <b>dahil</b>.", hint: "Ang ikalawang bahagi ba ay dahilan?" },
  ],
  tandaan: "<b>sapagkat, dahil, kasi</b> → nagpapakilala ng <b>dahilan</b>. Ayos: <b>ideya + pangatnig + dahilan</b>, may malaking titik at tuldok.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🔗", t: "Pangatnig ng Sanhi", d: "<b>sapagkat</b>, <b>dahil</b>, <b>kasi</b> — nagpapakilala ng <b>dahilan</b>." },
    { icon: "📝", t: "Tambalang Pangungusap", d: "Dalawang ideya na pinag-ugnay ng pangatnig.", ex: "Nagpulot si Ana ng basura kaya naging malinis ang bakuran." },
    { icon: "🔠", t: "Wastong Pagsulat", d: "<b>Malaking titik</b> sa simula, <b>tuldok</b> sa dulo, <b>malinaw</b> ang dalawang ideya." },
    { icon: "🌳", t: "Para sa Kalikasan", d: "Magtanim, magtipid ng tubig, at huwag magsunog ng plastik." },
  ],
  qs: [
    { q: "“Nagtatanim si Lolo dahil mahal niya ang kalikasan.” Ano ang pangatnig?", opts: ["dahil", "Lolo", "kalikasan"], a: 0, ex: "<b>dahil</b> ang nag-uugnay." },
    { q: "Alin ang mas <b>pormal</b> at madalas gamitin sa pagsulat?", opts: ["sapagkat", "kasi"], a: 0, ex: "Mas pormal ang <b>sapagkat</b>." },
    { q: "“Nililinis namin ang kanal ____ ayaw naming bumaha.”", opts: ["dahil", "o", "ngunit"], a: 0, ex: "Dahilan → <b>dahil</b>." },
    { q: "Alin ang wastong pangungusap?", oneCol: true,
      opts: ["Nagdidilig ako ng halaman dahil kailangan nila ng tubig.", "nagdidilig ako dahil", "Dahil kailangan"], a: 0, ex: "Buo, may malaking titik at tuldok." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Batang Bibo sa Kalikasan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Awitin natin ang <b>“Batang Bibo Kalikasan.”</b> 🎵🌳");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          panuto(b, "🎵 SA KLASE: AWITIN O IPARINIG", [
            "Awitin o iparinig ang <b>“Batang Bibo Kalikasan.”</b>",
            "Pakinggan ang mga <b>paraan ng pangangalaga sa kalikasan</b> na binabanggit sa awit.",
          ]);
          doneButton(b, "🎵 Naawit / narinig na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Balikan</b> natin ang <b>“Ang Alamat ng Ulan.”</b> Ayusin ang mga pangunahing pangyayari!");
          orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: ULAN_EVENTS, hint: "Ano ang buhay sa nayon sa simula ng alamat?",
            done: "🎉 Naaalala mo pa ang alamat!" }, () => {
            mcq(b, { q: "➜ Alin ang <b>sanhi</b> kung bakit naging tigang ang lupa?", oneCol: true,
              opts: ["Tumigil ang pag-ulan", "Bumuhos ang ulan", "Nagtanim ang mga tao"], answer: 0,
              explain: "<b>Tumigil ang pag-ulan</b> kaya naging tigang ang lupa.", onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Basahin nang <b>sabayan</b> ang mga <b>salitang kalikasan</b>! 📢");
          b.appendChild(el("div", "hfw-row", ["alagaan", "igalang", "respeto", "biyaya", "tigang", "matiwasay"].map(w => `<span>${w}</span>`).join("")));
          multiPick(b, { q: "🌍 Anong mga <b>paraan ng pangangalaga sa kalikasan</b> ang nabanggit sa awit o ginagawa mo? (Pumili ng kahit ilan)", personal: true, noShuffle: true, opts: [
              { t: "🚰 Pagtitipid ng tubig" }, { t: "🌱 Pagtatanim ng puno" }, { t: "🗑️ Pagtatapon ng basura sa tamang lugar" },
              { t: "♻️ Pag-re-recycle" }, { t: "🛍️ Paggamit ng eco bag" }, { t: "🧹 Paglilinis ng paligid" },
            ], reply: () => "Napakahusay! 🌟 Ikaw ay isang <b>batang bibo sa kalikasan</b>!", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Gagamit tayo ng pangatnig upang pagdugtungin ang dalawang buong ideya at makabuo ng maikling talata tungkol sa pangangalaga sa kalikasan.</b>” 🌳"));
          const ul = el("ul", "obj-list");
          [
            "🔤 Magagamit nang wasto ang mga salitang <b>high frequency</b> at <b>salitang pangkalikasan</b> sa pangungusap.",
            "✂️ Matutukoy ang <b>dalawang sugnay na nakapag-iisa</b> at ang <b>pangatnig</b> sa tambalang pangungusap.",
            "💭 Magagamit ang <b>sapagkat</b>, <b>dahil</b>, at <b>kasi</b> sa pagpapahayag ng <b>sanhi o dahilan</b>.",
            "✍️ Makabubuo ng maikling talata na may <b>hindi bababa sa isang wastong tambalang pangungusap</b> tungkol sa pangangalaga sa kalikasan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Choral Reading", title: "Mga Salitang Kalikasan",
    render(body, complete) {
      const WORDS = [
        { w: "kalikasan", e: "🌏", m: "ang mundo sa ating paligid: puno, ilog, hayop, hangin", s: "Mahalin natin ang kalikasan." },
        { w: "alagaan", e: "🤲", m: "ingatan at bantayan nang may pagmamahal", s: "Alagaan natin ang mga halaman." },
        { w: "igalang", e: "🙇", m: "pahalagahan at huwag sirain", s: "Igalang natin ang mga hayop." },
        { w: "respeto", e: "💛", m: "paggalang", s: "May respeto siya sa kalikasan." },
        { w: "biyaya", e: "🎁", m: "regalo o pagpapala", s: "Biyaya ang malinis na tubig." },
        { w: "nagkabitak-bitak", e: "〰️", m: "nagkaroon ng maraming lamat o biyak", s: "Nagkabitak-bitak ang tigang na lupa." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Choral reading!</b> 📢 Basahin nang sabay-sabay ang bawat salita, saka i-tap ang kard para makita ang kahulugan.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Mabilis na check!</b> 👍 o 👎 — Tama ba ang gamit ng salita?");
          mcqSeries(b, [
            { q: "“<b>Alagaan</b> natin ang puno sa pamamagitan ng pagdidilig.”", opts: ["👍 Tama", "👎 Mali"], a: 0, ex: "Tama! Ang pagdidilig ay pag-aalaga." },
            { q: "“Itinapon niya ang basura sa ilog dahil may <b>respeto</b> siya sa kalikasan.”", opts: ["👍 Tama", "👎 Mali"], a: 1, ex: "Mali! Ang pagtatapon sa ilog ay <b>walang respeto</b> sa kalikasan." },
            { q: "“Ang ulan ay <b>biyaya</b> sa mga magsasaka.”", opts: ["👍 Tama", "👎 Mali"], a: 0, ex: "Tama! Ang ulan ay regalo sa mga pananim." },
          ], "Check", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "💭", kicker: "Aralin", title: "Sapagkat, Dahil, at Kasi",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Balik-aral:</b> Ang <b>tambalang pangungusap</b> ay binubuo ng <b>dalawang sugnay na nakapag-iisa</b> na kapuwa may <b>buong ideya</b>.");
          b.appendChild(el("div", "def-card", "🧩 <span class='s1'>sugnay na nakapag-iisa</span> + <b>pangatnig</b> + <span class='s2'>sugnay na nakapag-iisa</span>"));
          markTambalan(b, "Malinis ang ilog dahil walang nagtatapon ng basura.", "dahil", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ang <b>sapagkat</b>, <b>dahil</b>, at <b>kasi</b> ay mga pangatnig na nagpapakilala ng <b>SANHI o DAHILAN</b> — sumasagot sa tanong na <b>“Bakit?”</b>");
          b.appendChild(el("div", "pg-cards", SANHI_PG.map(k => { const P = PG_INFO[k];
            return `<div class="pg-card ${P.cls}"><div class="pg-e">${P.e}</div><div class="pg-w">${k}</div><div class="pg-g">${P.note}</div></div>`; }).join("")));
          say(b, "owl", "nag-iisip", "Ihambing ang <b>dalawang payak na pangungusap</b>, saka tingnan kung paano sila <b>pinagsama</b>:");
          b.appendChild(el("div", "sb-arrows", `
            <div class="sba-row"><div class="sba bunga"><small>PAYAK NA PANGUNGUSAP 1</small>Muling umulan sa bayan.</div><div class="sba-arrow">＋</div><div class="sba sanhi"><small>PAYAK NA PANGUNGUSAP 2 (dahilan)</small>Naging ulap ang mga alitaptap mula sa diwata.</div></div>`));
          markTambalan(b, "Muling umulan sa bayan dahil naging ulap ang mga alitaptap mula sa diwata.", "dahil", () => {
            b.appendChild(el("div", "remember-card", `<div>🔠 <b>Malaking titik</b> sa simula · <b>Tuldok</b> sa dulo · <b>Malinaw</b> ang dalawang ideya.</div>`));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Alin ang <b>sanhi</b>? I-tap ang pangatnig, saka sagutin!");
          mcqSeries(b, [
            { pre: "🚰 “Nagtitipid kami ng tubig <u>sapagkat</u> mahalaga ito sa buhay.”", q: "Ano ang <b>dahilan</b> kung bakit sila nagtitipid?", opts: ["mahalaga ito sa buhay", "nagtitipid kami ng tubig", "sapagkat"], a: 0, oneCol: true, ex: "Ang kasunod ng <b>sapagkat</b> ang <b>dahilan</b>." },
            { pre: "🛍️ “Gumagamit si Lea ng eco bag <u>kasi</u> ayaw niya ng plastik na basura.”", q: "Ano ang <b>dahilan</b>?", opts: ["ayaw niya ng plastik na basura", "gumagamit si Lea ng eco bag", "kasi"], a: 0, oneCol: true, ex: "Ang kasunod ng <b>kasi</b> ang <b>dahilan</b>." },
          ], "Dahilan", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🧩", kicker: "Sa Pares", title: "Pagdugtungin ang Sentence Strips",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Sa pares!</b> 👫 Itugma ang bawat <b>gawain</b> (kaliwa) sa tamang <b>dahilan</b> (kanan).");
          b.appendChild(el("div", "task-help", `<div><b>💬 Pagdudugtungin gamit ang:</b> sapagkat · dahil · kasi</div>`));
          tapPair(b, [
            { a: "🚰 Nagtitipid kami ng tubig", b: "mahalaga ito sa buhay" },
            { a: "🛍️ Umiiwas ako sa single-use plastic", b: "nagiging basura ito sa dagat" },
            { a: "🌱 Nagtatanim kami ng puno", b: "nagbibigay ito ng sariwang hangin" },
            { a: "♻️ Nagre-recycle kami ng bote", b: "nababawasan ang basura" },
            { a: "🧹 Naglilinis kami ng bakuran", b: "ayaw naming magkasakit" },
          ], () => {
            b.appendChild(el("div", "note", "✅ Ngayon, <b>pagdugtungin</b> ang bawat pares gamit ang <b>sapagkat, dahil, o kasi</b>. Hal.: “Nagtitipid kami ng tubig <b>sapagkat</b> mahalaga ito sa buhay.”"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Bumuo ng sariling</b> tambalang pangungusap! Gamitin ang <b>isa</b> sa tatlong pangatnig.");
          const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Nagtatanim kami ng puno dahil …";
          b.appendChild(ta);
          const chk = el("div", "tb-checklist"); b.appendChild(chk);
          const prev = el("div", "talata-preview"); b.appendChild(prev);
          const upd = () => {
            const c = tambalanCheck(ta.value);
            chk.innerHTML = [["ideya", "Dalawang buong ideya"], ["pangatnig", "Wastong pangatnig"], ["titik", "Malaking titik"], ["bantas", "Bantas"]]
              .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
            prev.innerHTML = ta.value.trim() ? sanhiPreview(ta.value) : "<i>(lalabas dito ang iyong pangungusap)</i>";
            return Object.values(c).every(Boolean);
          };
          ta.oninput = upd; upd();
          b.appendChild(el("div", "note", "🔁 <b>Magpalitan ng papel</b> at gamitin ang checklist sa pangungusap ng kapareha."));
          const pc = el("label", "hw-drawn", `<input type="checkbox"> 📝 Ginawa namin ito sa papel / pasalita`);
          b.appendChild(pc); const cb = pc.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na");
          btn.onclick = () => {
            if (!upd() && !cb.checked) { showToast("Tapusin ang checklist, o lagyan ng tsek kung nasa papel."); return; }
            sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
            owlSay("natatawa", "Mahusay! 🎉 Nakabuo ka ng <b>tambalang pangungusap</b> na may sanhi!");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🌳", kicker: "Gawain", title: "Para sa Kalikasan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Tagabuo ng Tambalang Pangungusap!</b> 🌳 Pumili ng <b>dalawang sentence strip</b>, pagdugtungin, saka gamitin sa talatang <b>“Para sa Kalikasan.”</b>");
      why(body, "Ipinapakita mo ang iyong <b>pananagutan</b> sa kalikasan — at ginagamit mo ang <b>tamang pangatnig</b> sa pagsulat!");
      const STRIPS_A = ["Nagtitipid ako ng tubig", "Nagtatanim kami ng puno", "Gumagamit ako ng eco bag", "Naglilinis kami ng paligid"];
      const STRIPS_B = ["mahalaga ito sa buhay.", "nagbibigay ito ng sariwang hangin.", "ayaw kong dumami ang plastik.", "ayaw naming magkasakit."];
      let a = null, pg = null, bb = null;
      const step = (label, list, set) => {
        body.appendChild(el("div", "sub-text", label));
        const row = el("div", "chips"); body.appendChild(row);
        list.forEach(t => { const c = el("button", "chip", t); c.onclick = () => { sfx("tap"); set(t); row.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); show(); }; row.appendChild(c); });
      };
      step("1️⃣ Pumili ng <b>unang sugnay</b> (gawain):", STRIPS_A, t => a = t);
      step("2️⃣ Pumili ng <b>pangatnig</b>:", SANHI_PG, t => pg = t);
      step("3️⃣ Pumili ng <b>ikalawang sugnay</b> (dahilan):", STRIPS_B, t => bb = t);
      const built = el("div", "join-line"); body.appendChild(built);
      const show = () => {
        built.innerHTML = `<span class="jn s1">${a || "____"}</span> <span class="jn ${pg ? "pg" : "blank"}">${pg || "____"}</span> <span class="jn s2">${bb || "____"}</span>`;
      };
      show();
      body.appendChild(el("div", "sub-text", "4️⃣ Isulat ang talatang <b>“Para sa Kalikasan”</b> (3–5 pangungusap). Isama ang iyong nabuong tambalang pangungusap!"));
      body.appendChild(el("div", "task-help", `<div><b>💬 Sentence frame:</b> “Ang gagawin ko para alagaan ang kalikasan ay ______. Susubukin ko ring ______ sapagkat ______.”</div>
        <div><b>🤝 Maaari ring:</b> pasalitang pagbuo muna, o magdikta sa guro o kapareha.</div>`));
      const ta = el("textarea", "write"); ta.rows = 5; ta.placeholder = "Ang gagawin ko para alagaan ang kalikasan ay …";
      body.appendChild(ta);
      const chk = el("div", "tb-checklist"); body.appendChild(chk);
      const prev = el("div", "talata-preview"); body.appendChild(prev);
      const upd = () => {
        const c = talataCheck(ta.value);
        chk.innerHTML = [["bilang", "3–5 pangungusap"], ["tambalan", "May tambalang pangungusap (sapagkat/dahil/kasi)"], ["kalikasan", "Tungkol sa kalikasan"], ["titik", "Malaking titik"], ["bantas", "Bantas"]]
          .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
        prev.innerHTML = ta.value.trim() ? sanhiPreview(ta.value) : "<i>(lalabas dito ang iyong talata)</i>";
        return Object.values(c).every(Boolean);
      };
      ta.oninput = upd; upd();
      const add = el("button", "btn btn-soft", "➕ Idagdag ang nabuong pangungusap sa talata");
      add.onclick = () => { if (!(a && pg && bb)) { showToast("Pumili muna ng dalawang strip at pangatnig."); return; } sfx("tap"); ta.value = (ta.value.trim() + " " + `${a} ${pg} ${bb}`).trim(); upd(); };
      const r0 = el("div", "btn-row"); r0.appendChild(add); body.insertBefore(r0, ta);
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 📝 Isinulat ko ito sa papel / nagdikta sa guro`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
      btn.onclick = () => {
        if (!upd() && !cb.checked) { showToast("Tapusin ang checklist ng talata, o lagyan ng tsek kung nasa papel."); return; }
        localStorage.setItem(K("talata"), JSON.stringify({ built: [a, pg, bb], text: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true; add.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang talata! 🌳🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-C, 2-B, 3-A, 4-D, 5-B
      const QUIZ = [
        { q: "Alin ang pangatnig na nagpapakilala ng sanhi?", opts: ["ngunit", "o", "dahil", "at"], ans: 2 },
        { q: "Alin ang tambalang pangungusap?", opts: ["Malinis ang ilog.", "Magtanim tayo ng puno dahil nagbibigay ito ng sariwang hangin.", "Sa malawak na bukid.", "Dahil sa kalikasan."], ans: 1 },
        { q: "Sa pangungusap na “Nagtitipid kami ng tubig sapagkat mahalaga ito sa buhay,” alin ang pangatnig?", opts: ["sapagkat", "tubig", "mahalaga", "buhay"], ans: 0 },
        { q: "Alin ang dalawang sugnay na may buong ideya?", opts: ["Dahil malinis", "At naglinis", "Sa paaralan at tahanan", "Nagpulot si Ana ng basura / Naging malinis ang bakuran"], ans: 3 },
        { q: "Alin ang wastong pangungusap?", opts: ["inalagaan namin ang puno dahil nagbibigay ito ng lilim.", "Inalagaan namin ang puno dahil nagbibigay ito ng lilim.", "Inalagaan namin ang puno Dahil nagbibigay ito ng lilim", "inalagaan namin ang puno, dahil nagbibigay ito ng lilim?"], ans: 1 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-C, 2-B, 3-A, 4-D, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>sapagkat</b>, <b>dahil</b>, at <b>kasi</b> ay nagpapakilala ng <b>dahilan</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Gawaing Pangkalikasan sa Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Isasabuhay mo ang pangangalaga sa kalikasan — at ipaliliwanag mo kung <b>bakit</b> ito mahalaga!");
      panuto(body, "📋 PANUTO", [
        "Pumili ng isang <b>gawaing pangkalikasan</b> na kayang gawin sa bahay, gaya ng <b>pagsasara ng gripo</b> o <b>paggamit ng eco bag</b>.",
        "<b>Isagawa</b> ito.",
        "Bumuo ng isang <b>tambalang pangungusap</b> gamit ang <b>dahil, sapagkat, o kasi</b> upang ipaliwanag kung bakit ito mahalaga.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "(opsiyonal) Isinasara ko ang gripo sapagkat …"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisagawa ko na at naisulat sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ta.value.trim() && !cb.checked) { showToast("Isulat ang iyong pangungusap, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Ikaw ay isang tunay na <b>batang bibo sa kalikasan</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Batang Bibo sa Kalikasan", parts: [0] },
  { icon: "🔤", kicker: "Himpilan 2 · Pagbasa", title: "Mga Salitang Kalikasan", parts: [1] },
  { icon: "💭", kicker: "Himpilan 3 · Aralin", title: "Sapagkat, Dahil, at Kasi", parts: [2, 3] },
  { icon: "🌳", kicker: "Himpilan 4 · Gawain", title: "Para sa Kalikasan", parts: [4] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nNagamit mo ang SAPAGKAT, DAHIL, at KASI upang ipahayag ang dahilan, at nakabuo ka ng talatang “Para sa Kalikasan”! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 10 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w10_d2" });
});
