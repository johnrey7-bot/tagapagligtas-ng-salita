// =====================================================================
// LINGGO 10 · ARAW 4 — Salitang-Ugat at Pangwakas na Talata (Pangako sa Kalikasan)
// DLL Filipino 3 (MATATAG) — Ikaapat na Sesyon · huling aralin ng Unang Markahan
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN:
//   1 Panimula    — gallery walk ng poster; balik sa salitang-ugat (galang/igalang…); layunin
//   2 Pagbasa     — gabay na pagbasa ng piling bahagi + buod sa dalawang pangungusap
//   3 Aralin      — i+galang, alaga+an, g+in+awa, ka+likas+an; Word Tree; pagbaybay
//   4 Gawain      — pangwakas na talata (rebisyon ng talata sa Ikalawang Sesyon) + pangako/pagninilay
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-A,2-B,3-A,4-B,5-C) + takdang-aralin
// =====================================================================

const WEEK_NUM = 10;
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
// NILALAMAN — LINGGO 10 · ARAW 4
// =====================================================================

// Mga salitang pinag-aralan (para sa checklist ng talata)
const NATUTUNANG_SALITA = ["kalikasan", "alagaan", "igalang", "respeto", "biyaya", "tigang", "matiwasay", "nagkabitak-bitak", "kalbuhin", "sinseridad", "malinis", "kabuhayan"];

// Pagbuo ng salita: [panlapi-bago, ugat, panlapi-pagkatapos, buong salita] — ang "-in-" ay gitlapi
const MODELO = [
  { pre: "i", ugat: "galang", post: "", word: "igalang", note: "unlapi (i-)" },
  { pre: "", ugat: "alaga", post: "an", word: "alagaan", note: "hulapi (-an)" },
  { pre: "", ugat: "gawa", post: "", inf: "in", word: "ginawa", note: "gitlapi (-in-)" },
  { pre: "ka", ugat: "likas", post: "an", word: "kalikasan", note: "kabilaan (ka-…-an)" },
];
function modelCard(M) {
  const ugat = M.inf ? `${M.ugat[0]}<b class="pl">${M.inf}</b>${M.ugat.slice(1)}` : M.ugat;
  return `<div class="wb-card">
    <div class="wb-eq">${M.pre ? `<span class="pl">${M.pre}</span> + ` : ""}${M.inf ? `<span class="ug">${M.ugat[0]}</span> + <span class="pl">${M.inf}</span> + <span class="ug">${M.ugat.slice(1)}</span>` : `<span class="ug">${M.ugat}</span>`}${M.post ? ` + <span class="pl">${M.post}</span>` : ""} = <b>${M.word}</b></div>
    <div class="wb-note">🌱 Ugat: <b class="ug">${M.ugat}</b> · ${M.note}</div></div>`;
}

function pangwakasCheck(text) {
  const t = text.trim();
  const sents = t.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  const low = t.toLowerCase();
  const used = NATUTUNANG_SALITA.filter(w => low.includes(w));
  return {
    bilang: sents.length >= 3 && sents.length <= 5,
    tambalan: /\s(at|ngunit|o|samantala|samantalang|sapagkat|subalit|dahil|kasi|kaya)\s/i.test(t),
    salita: used.length >= 2,
    pangako: /\b(ako|ko)\b/i.test(t) && /(pangako|ipinapangako|gagawin|mag[a-z]+|susubukin)/i.test(t),
    titik: sents.length > 0 && sents.every(s => /^[A-ZÑ“"]/.test(s)),
    bantas: sents.length > 0 && sents.every(s => /[.?!]["”]?$/.test(s)),
  };
}

// =====================================================================
// MGA HIMPILAN — "Ang Puno ng mga Salita"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Salitang-Ugat at Panlapi",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>salitang-ugat</b> at <b>panlapi</b> — hakbang-hakbang! 🌳",
  steps: [
    { h: "Ugat + Panlapi = Bagong Salita",
      html: "Ang <b>salitang-ugat</b> ay ang <b>pinakapayak</b> na anyo ng salita. Kapag dinagdagan ng <b>panlapi</b>, may nabubuong <b>bagong salita</b>: <b>ma</b> + linis = <b>malinis</b>; alaga + <b>an</b> = <b>alagaan</b>." },
    { h: "Saan Idinadagdag ang Panlapi?",
      cols: [
        { t: "⬅️ Sa unahan", items: ["<b>ma</b>linis", "<b>nag</b>linis", "<b>i</b>galang"] },
        { t: "⏺️ Sa loob", items: ["g<b>in</b>awa", "b<b>um</b>uhos"] },
        { t: "➡️ Sa hulihan", items: ["alaga<b>an</b>", "<b>ka</b>buhay<b>an</b> (unahan at hulihan)"] },
      ] },
    { h: "Paano Hanapin ang Ugat?",
      list: [
        "Hanapin ang dagdag sa <b>unahan</b>, <b>loob</b>, at <b>hulihan</b>.",
        "<b>Alisin</b> ang mga ito.",
        "Ang natira — na may sariling kahulugan — ang <b>salitang-ugat</b>.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>ka</mark>likas<mark>an</mark> → <b>likas</b>", n: "inalis ang <b>ka-</b> at <b>-an</b>" },
        { s: "g<mark>in</mark>awa → <b>gawa</b>", n: "inalis ang <b>-in-</b>" },
        { s: "<mark>i</mark>galang → <b>galang</b>", n: "inalis ang <b>i-</b>" },
      ] },
    { h: "Subukan Natin", q: "Ano ang salitang-ugat ng <b>“kabuhayan”</b>?",
      opts: ["buhay", "kabu", "hayan"], a: 0, ex: "Alisin ang <b>ka-</b> at <b>-an</b> → <b>buhay</b>.", hint: "Alisin ang dagdag sa unahan at hulihan." },
    { h: "Isa Pa!", q: "Alin ang may panlapi sa <b>loob</b> ng salita?",
      opts: ["ginawa", "malinis", "alagaan"], a: 0, ex: "g<b>in</b>awa — nasa <b>loob</b> ang -in-.", hint: "Saan nakapuwesto ang dagdag?" },
  ],
  tandaan: "<b>Salitang-ugat</b> + <b>panlapi</b> = bagong salita. Para makita ang ugat, <b>alisin</b> ang dagdag sa unahan, loob, at hulihan.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🌱", t: "Salitang-Ugat", d: "Ang <b>pinakapayak</b> na anyo ng salita.", ex: "linis, alaga, galang, likas" },
    { icon: "➕", t: "Panlapi", d: "Idinadagdag sa <b>unahan</b>, <b>loob</b>, o <b>hulihan</b> ng ugat." },
    { icon: "🌳", t: "Word Tree", d: "Mula sa isang ugat, maraming salita.", ex: "ulan → umulan, pag-ulan" },
    { icon: "📝", t: "Pangwakas na Talata", d: "Talatang nagbubuod ng natutuhan at may <b>pangako</b>." },
    { icon: "🤝", t: "Pangako sa Kalikasan", d: "Magtanim, magtipid ng tubig, at huwag magkalat." },
  ],
  qs: [
    { q: "Ano ang salitang-ugat ng <b>“naglinis”</b>?", opts: ["linis", "nag", "lini"], a: 0, ex: "Alisin ang <b>nag-</b> → <b>linis</b>." },
    { q: "Ano ang nabubuo sa <b>ka + likas + an</b>?", opts: ["kalikasan", "likasan", "kalikas"], a: 0, ex: "<b>kalikasan</b>" },
    { q: "Alin ang nagmula sa ugat na <b>“ulan”</b>?", opts: ["umulan", "umaga", "ulam"], a: 0, ex: "um + <b>ulan</b> = umulan." },
    { q: "Alin ang mabuting pangako para sa kalikasan?", oneCol: true,
      opts: ["Magtitipid ako ng tubig at hindi magtatapon ng basura.", "Hahayaan kong bukas ang gripo.", "Magsusunog ako ng plastik."], a: 0,
      ex: "Iyan ang <b>pag-aalaga</b> sa kalikasan." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Gallery Walk at Salitang-Ugat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Magdaos tayo ng maikling <b>gallery walk</b> 🖼️ ng mga <b>poster</b> mula sa nakaraang sesyon!");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          let P = null;
          try { P = JSON.parse(localStorage.getItem(`w${WEEK_NUM}_d3_poster`) || "null"); } catch (e) { P = null; }
          if (P && (P.title || (P.gawain || []).length)) {
            b.appendChild(el("div", "poster-preview", `<div class="pp-title">${(P.title || "Ang Aming Poster").replace(/[<>]/g, "")}</div>
              <div class="pp-icons">${(P.gawain || []).map(g => `<div><small>${g.replace(/[<>]/g, "")}</small></div>`).join("")}</div>
              ${P.line ? `<div class="pp-line">${P.line.replace(/[<>]/g, "")}</div>` : ""}`));
          }
          panuto(b, "🖼️ SA KLASE: GALLERY WALK", [
            "Ipaskil ang mga poster sa paligid ng silid.",
            "Maglakad at tingnan ang poster ng bawat pangkat.",
            "Ipasabi sa bawat pangkat ang <b>pinakamahalagang mensahe</b> ng kanilang poster.",
          ]);
          doneButton(b, "✅ Tapos na ang gallery walk", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Balikan ang <b>salitang-ugat</b>! Basahin ang magkakapares na salita:");
          b.appendChild(el("div", "pair-words", [["galang", "igalang"], ["alaga", "alagaan"], ["gawa", "ginawa"]]
            .map(([a, w]) => `<div><b class="ug">${a}</b> <span>➜</span> <b>${w}</b></div>`).join("")));
          mcq(b, { q: "🤔 Sa <b>galang</b> at <b>igalang</b>, alin ang <b>pinakasimpleng anyo</b> ng salita?", opts: ["galang", "igalang"], answer: 0,
            explain: "Ang <b>galang</b> ang pinakasimpleng anyo — iyan ang <b>salitang-ugat</b>!", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Tutukuyin natin ang salitang-ugat, babasahin at isusulat nang wasto ang mga salita, at tatapusin ang talatang nagpapahayag ng pangako sa kalikasan.</b>” 🌳"));
          const ul = el("ul", "obj-list");
          [
            "🌱 Matutukoy ang <b>salitang-ugat</b> at <b>panlapi</b> sa mga salitang mula sa alamat.",
            "✏️ Mababasa at maisusulat nang <b>wasto</b> ang mga natutuhang salita.",
            "📝 Mapapahusay ang maikling talata gamit ang <b>high frequency words</b> at <b>tambalang pangungusap</b>.",
            "💚 Maipaliliwanag ang sariling <b>pangako</b> sa pangangalaga at paggalang sa kalikasan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "📖", kicker: "Gabay na Pagbasa", title: "Piling Bahagi ng Alamat",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gabay na pagbasa</b> ng piling bahagi ng alamat. 📖 Pansinin ang mga salitang <b>may panlapi</b>!");
      body.appendChild(el("div", "task-help", `<div><b>🚀 Matatas na mambabasa:</b> basahin nang mag-isa at bumuo ng <b>buod sa dalawang pangungusap</b>.</div>
        <div><b>🌱 Nagsisimula:</b> <b>echo reading</b> kasama ang guro — may pinalaking teksto at agarang pagwawasto.</div>`));
      body.appendChild(el("div", "story", `<div class="story-title">Ang Alamat ng Ulan <small>(piling bahagi)</small></div>
        <p>Isang araw, tumigil ang <u>pag-ulan</u>. Naging tigang ang lupa at <u>nagkabitak-bitak</u> ito. <u>Nalanta</u> ang mga halaman at <u>natuyo</u> ang mga ilog.</p>
        <p>Nangako ang mga tao na <u>igagalang</u> at <u>aalagaan</u> ang <u>kalikasan</u>. Nagtanim sila ng puno at nilinis ang ilog. Isang umaga, <u>bumuhos</u> ang ulan!</p>`));
      body.appendChild(el("div", "sub-text", "✍️ <b>Buod sa dalawang pangungusap</b> (para sa matatas na mambabasa):"));
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Tumigil ang ulan kaya … Nang alagaan ng mga tao ang kalikasan, …";
      body.appendChild(ta);
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 🔁 Nag-echo reading kami kasama ang guro`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang pagbasa");
      btn.onclick = () => {
        if (ta.value.trim().split(/\s+/).length < 6 && !cb.checked) { showToast("Sumulat ng buod, o lagyan ng tsek kung nag-echo reading."); return; }
        localStorage.setItem(K("buod"), JSON.stringify({ text: ta.value.trim(), echo: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("lecture_done");
        owlSay("natatawa", "Magaling na pagbasa! 📖✨");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🌱", kicker: "Aralin", title: "Salitang-Ugat at Panlapi",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>salitang-ugat</b> ay ang <b>pinakasimpleng anyo</b> ng salita. Kapag dinagdagan ng <b>panlapi</b>, nagbabago ang <b>anyo</b> — ngunit nananatili ang <b>pangunahing kahulugan</b>!");
          b.appendChild(el("div", "wb-legend", `<span class="ug">🟩 salitang-ugat</span> <span class="pl">🟧 panlapi</span>`));
          b.appendChild(el("div", "wb-grid", MODELO.map(modelCard).join("")));
          mcq(b, { q: "🌳 Sa salitang <b>kalikasan</b>, alin ang <b>salitang-ugat</b>?", opts: ["likas", "kalika", "kasan"], answer: 0,
            explain: "<b>ka + likas + an</b> = kalikasan. Ang ugat ay <b>likas</b>.", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "🌳 <b>Word Tree!</b> Tukuyin ang <b>salitang-ugat</b> ng bawat salita. Bawat tamang sagot ay magpapalago sa ating puno!");
          b.appendChild(el("div", "word-tree-top", "🌳"));
          detailOrganizer(b, [
            { k: "🌧️ umulan", opts: ["ulan", "mulan", "uma"], a: 0 },
            { k: "☀️ matuyo", opts: ["tuyo", "matu", "uyo"], a: 0 },
            { k: "🙏 nagdasal", opts: ["dasal", "nag", "gdasal"], a: 0 },
            { k: "💃 sumayaw", opts: ["sayaw", "sumay", "yaw"], a: 0 },
            { k: "🧺 kabuhayan", opts: ["buhay", "kabuhay", "hayan"], a: 0 },
            { k: "〰️ nagkabitak-bitak", opts: ["bitak", "nagka", "kabitak"], a: 0 },
            { k: "✨ malinis", opts: ["linis", "mali", "malin"], a: 0 },
          ], () => {
            b.appendChild(el("div", "remember-card", `<div>🌳 <b>Magkakaugnay na salita:</b> ulan → <b>umulan</b>, <b>pag-ulan</b> · linis → <b>malinis</b>, <b>naglinis</b> · buhay → <b>kabuhayan</b>, <b>nabuhay</b></div>`));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, <b>isulat nang wasto</b> ang mga salitang-ugat gamit ang mga titik! 🔤");
          spellSeries(b, [
            { w: "ulan", e: "🌧️", hint: "Ugat ng <b>umulan</b>" },
            { w: "alaga", e: "🤲", hint: "Ugat ng <b>alagaan</b>" },
            { w: "likas", e: "🌏", hint: "Ugat ng <b>kalikasan</b>" },
          ], () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📝", kicker: "Gawain", title: "Pangwakas na Talata",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Word Tree at Pangwakas na Talata!</b> 📝 Ibalik ang talata mula sa <b>Ikalawang Sesyon</b> at tapusin ito bilang iyong <b>pangako sa kalikasan</b>.");
      why(body, "Pinagsasama mo ang <b>lahat ng natutuhan</b> ngayong linggo: salitang-ugat, tambalang pangungusap, pangatnig, at wastong pagsulat.");
      let orig = "";
      try { orig = (JSON.parse(localStorage.getItem(`w${WEEK_NUM}_d2_talata`) || "{}").text || "").trim(); } catch (e) { orig = ""; }
      body.appendChild(el("div", "story", `<div class="story-title">📝 Ang aking talata (Ikalawang Sesyon)</div><p>${orig ? orig.replace(/[<>]/g, "") : "<i>Walang naitalang talata sa device na ito — isulat muli ang iyong talata mula sa papel sa ibaba.</i>"}</p>`));
      body.appendChild(el("div", "task-help", `<div><b>📌 Kailangan:</b> 3–5 magkakaugnay na pangungusap · isang <b>tambalang pangungusap</b> na may angkop na pangatnig · hindi bababa sa <b>dalawang salitang pinag-aralan</b> · isang <b>pangako</b></div>
        <div><b>🗂️ Word bank:</b> ${NATUTUNANG_SALITA.join(" · ")}</div>
        <div><b>💬 Simula ng pangako:</b> “Ipinapangako kong ______ sapagkat ______.”</div>`));
      const ta = el("textarea", "write"); ta.rows = 6; ta.value = orig; ta.placeholder = "Ang kalikasan ay biyaya … Ipinapangako kong …";
      body.appendChild(ta);
      const chk = el("div", "tb-checklist"); body.appendChild(chk);
      const used = el("div", "sub-text"); body.appendChild(used);
      const upd = () => {
        const c = pangwakasCheck(ta.value);
        chk.innerHTML = [["bilang", "3–5 pangungusap"], ["tambalan", "May tambalang pangungusap"], ["salita", "2+ salitang pinag-aralan"], ["pangako", "May pangako"], ["titik", "Malaking titik"], ["bantas", "Wastong bantas"]]
          .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
        const u = NATUTUNANG_SALITA.filter(w => ta.value.toLowerCase().includes(w));
        used.innerHTML = `🌱 Mga salitang pinag-aralan na nagamit: <b>${u.join(", ") || "—"}</b>`;
        return Object.values(c).every(Boolean);
      };
      ta.oninput = upd; upd();
      body.appendChild(el("div", "note", "🔁 <b>Peer check</b> sa kapareha, saka maikling <b>teacher conference</b> para sa agarang feedback."));
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 📝 Isinulat ko ito sa papel / pasalita / assisted writing`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking pangwakas na talata");
      btn.onclick = () => {
        if (!upd() && !cb.checked) { showToast("Tapusin ang checklist ng talata, o lagyan ng tsek kung nasa papel."); return; }
        localStorage.setItem(K("pangwakas"), JSON.stringify({ before: orig, text: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang pangwakas na talata! 🌳🎉");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "💚", kicker: "Pagbabahagi at Pagninilay", title: "Ang Aking Pangako",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Ibahagi</b> ang iyong pangwakas na talata o pangako sa klase! 🗣️ Maaaring <b>bumasa</b>, <b>magpakita ng poster</b>, o <b>magrekord</b> ng maikling oral na sagot.");
      body.appendChild(el("div", "q-text", "💭 <b>Pagninilay:</b> Ano ang isang gawaing <b>sisimulan ko ngayong linggo</b> upang igalang at alagaan ang kalikasan?"));
      const row1 = el("div", "chips"); body.appendChild(row1);
      let pick = null;
      ["🚰 Isasara ko ang gripo", "🌱 Magtatanim ako", "🗑️ Itatapon ko nang tama ang basura", "🛍️ Gagamit ako ng eco bag", "✏️ Iba pa"].forEach(t => {
        const c = el("button", "chip", t);
        c.onclick = () => { sfx("tap"); pick = t; row1.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); };
        row1.appendChild(c);
      });
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Ngayong linggo, sisimulan kong …";
      body.appendChild(ta);
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "💚 Ito ang aking pangako!");
      btn.onclick = () => {
        if (!pick && !ta.value.trim()) { showToast("Pumili o sumulat ng iyong gawain."); return; }
        localStorage.setItem(K("pangako"), JSON.stringify({ pick, text: ta.value.trim() }));
        sfx("correct"); btn.disabled = true; ta.disabled = true;
        launchConfetti();
        owlSay("natatawa", "Salamat sa iyong pangako! 💚 Ang kalikasan ay <b>biyaya</b> — sama-sama nating <b>igalang at alagaan</b> ito!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-B, 3-A, 4-B, 5-C
      const QUIZ = [
        { q: "Ano ang salitang-ugat ng “igalang”?", opts: ["galang", "gala", "lang", "igal"], ans: 0 },
        { q: "Ano ang salitang-ugat ng “alagaan”?", opts: ["alag", "alaga", "gaan", "laan"], ans: 1 },
        { q: "Ano ang salitang-ugat ng “ginawa”?", opts: ["gawa", "gin", "awa", "nawa"], ans: 0 },
        { q: "Alin ang may salitang-ugat na “likas”?", opts: ["malinis", "kalikasan", "kabuhayan", "matuyo"], ans: 1 },
        { q: "Alin ang pinakamahusay na pangwakas na pangako?", opts: ["Magtatapon ako kung saan-saan.", "Hahayaan kong bukas ang gripo.", "Magtatanim ako ng puno at magtitipid ng tubig dahil mahalaga ang kalikasan.", "Hindi ko papansinin ang basura."], ans: 2 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-B, 3-A, 4-B, 5-C</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang <b>salitang-ugat</b> ang pinakasimpleng anyo ng salita.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Mga Salitang May Panlapi",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>huling Takdang-Aralin</b> ngayong markahan! 🏠");
      why(body, "Hahanapin mo ang salitang-ugat sa paligid — at ibabahagi mo ang iyong pangako sa pamilya!");
      panuto(body, "📋 PANUTO", [
        "Maghanap sa bahay ng <b>limang salitang may panlapi</b>.",
        "<b>Isulat</b> ang salita at tukuyin ang <b>salitang-ugat</b>.",
        "<b>Basahin</b> sa kapamilya ang iyong pangwakas na talata at tanungin kung <b>malinaw</b> ang mensahe at pangako sa kalikasan.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = [1, 2, 3, 4, 5].map(n => {
        const box = el("div", "go-box", `<div class="go-k">${n}. Salita → Ugat</div>`);
        const t = el("input", "hw-in"); t.placeholder = "hal. naglinis → linis"; t.value = (saved.d || [])[n - 1] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ins.some(t => t.value.trim()) && !cb.checked) { showToast("Isulat kahit isang salita, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! <b>Natapos mo ang buong Unang Markahan!</b> 🏆 Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Gallery Walk at Salitang-Ugat", parts: [0] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Piling Bahagi ng Alamat", parts: [1] },
  { icon: "🌱", kicker: "Himpilan 3 · Aralin", title: "Salitang-Ugat at Word Tree", parts: [2] },
  { icon: "📝", kicker: "Himpilan 4 · Gawain", title: "Pangwakas na Talata at Pangako", parts: [3, 4] },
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
    showPopup("🎉 Tapos na ang Araw 4 — ang Linggo 10 — at ang buong UNANG MARKAHAN!\nNatukoy mo ang SALITANG-UGAT at PANLAPI, at natapos mo ang iyong pangwakas na talata at pangako sa kalikasan. Napakahusay mo! 🏆", "Bumalik sa Linggo 10 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w10_d4" });
});
