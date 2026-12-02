// =====================================================================
// LINGGO 6 · ARAW 4 — "Mga Ngalan ng Tao, Lugar, Hayop, Bagay, at Pangyayari"
// DLL Filipino 3 (MATATAG), Unang Termino — Ikaapat na Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula  — balik-aral: suliranin at solusyon (5 sitwasyon);
//                 "Bunot-Salita"; paghawan ng balakid; layunin
//   2 Pagbasa   — kuwento tungkol kay Aling Ising (opisyal na teksto) + mga tanong
//   3 Aralin    — limang uri ng ngalan; pagtukoy ayon sa konteksto;
//                 pag-uuri ng salita mula sa kuwento; pangkatang talata
//   4 Gawain    — "Uriin Mo ang Ngalan" + dalawang pangungusap
//   5 Pagtataya — pagsusulit (eksakto sa DLL) + dagdag na pagsasanay + takdang-aralin
// =====================================================================

const WEEK_NUM = 6;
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
// LINGGO 6 · ARAW 4 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------

const KATEGORYA = [
  { k: "tao", lbl: "👤 Tao", q: "Sino?" },
  { k: "lugar", lbl: "📍 Lugar", q: "Saan?" },
  { k: "hayop", lbl: "🐟 Hayop", q: "Anong hayop?" },
  { k: "bagay", lbl: "📦 Bagay", q: "Anong bagay?" },
  { k: "pangyayari", lbl: "🎬 Pangyayari", q: "Ano ang nangyari?" },
];

// Kuwento tungkol kay Aling Ising — OPISYAL NA TEKSTO mula sa guro.
const STORY_TITLE = "Si Aling Ising at ang Kanyang Tuyong Bukirin";
const STORY_AUTHOR = "Maikling Kuwento";
const STORY_PARTS = [
  { art: "👵🏜️🌾", mode: "guro",
    text: "Si Aling Ising, isang matandang babae na may mga mata na puno ng kuwento, ay malungkot na nakatanaw sa kanyang tuyong bukirin. Dati, ang kanyang palayan ay isang luntiang karpet, hitik sa mga tanim na palay na umaalon sa hangin. Ang mga palay na ito ay ang kanyang ikabubuhay, ang kanyang pinagkukunan ng pagkain para sa kanyang pamilya." },
  { art: "🟫🏞️🐟❌", mode: "isahan",
    text: "Ngunit ngayon, ang dating luntiang tanawin ay naging isang mapusyaw na kayumanggi, isang malungkot na alaala ng dating kasaganaan. Ang ilog, na dati'y umaagos nang masigla, ay halos tuyo na. Wala nang mga isda, wala nang buhay." },
  { art: "🌧️🌊🌀⛰️", mode: "pangkatan",
    text: "Ang mga matitinding ulan sa ibang lugar ay nagdudulot ng pagbaha sa kanilang bayan, habang ang mga bagyo naman ay sumisira sa mga pananim. Ang panahon ay naging pabago-bago, mainit na mainit minsan, tapos ay biglang bubuhos ang malakas na ulan, na nagdudulot ng pagguho ng lupa." },
  { art: "👵🌱🤝🧹🌳", mode: "lahatan",
    text: "Ngunit kahit na ganito ang sitwasyon, hindi pa rin sumusuko si Aling Ising. Araw-araw, paulit-ulit siyang nagtatanim, umaasa sa isang masaganang ani. Kasama ang kanyang mga kapitbahay, nagtutulungan sila sa paglilinis ng daluyan ng tubig sa ilog, inaayos ang mga sirang kanal, at nagtatanim ng mga puno upang mapanatili ang sustansiya ng lupa." },
  { art: "✨🏡🌾💚", mode: "tahimik",
    text: "Ang kanilang pagkakaisa ay isang maliwanag na liwanag sa gitna ng patunay na kahit gaano pa kahirap ang sitwasyon, ang pag-asa ay nananatiling buhay. Nais nilang maibalik ang dating ganda at kasaganaan ng kanilang nayon, isang nayon na puno ng buhay at pag-asa." },
];
const READ_MODES = {
  guro:      { b: "🦉 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig nang mabuti. Pansinin ang mga <b>ngalan</b> ng tao, lugar, hayop, bagay, at pangyayari sa kuwento!" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Ano ang <b>nangyari</b> sa palayan?" },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa. Anong <b>mga pangyayari</b> ang naganap?" },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang may <b>damdamin</b>." },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Ano ang <b>solusyon</b> ng nayon?" },
};
const STORY_WORDS = [
  { w: "Aling Ising", c: "tao" }, { w: "mga kapitbahay", c: "tao" },
  { w: "bukirin", c: "lugar" }, { w: "palayan", c: "lugar" }, { w: "bayan", c: "lugar" }, { w: "ilog", c: "lugar" }, { w: "nayon", c: "lugar" },
  { w: "isda", c: "hayop" },
  { w: "palay", c: "bagay" }, { w: "tanim", c: "bagay" }, { w: "lupa", c: "bagay" }, { w: "puno", c: "bagay" }, { w: "tubig", c: "bagay" }, { w: "kanal", c: "bagay" },
  { w: "pagbaha", c: "pangyayari" }, { w: "bagyo", c: "pangyayari" }, { w: "pagguho ng lupa", c: "pangyayari" }, { w: "pagtatanim", c: "pangyayari" }, { w: "pagkakaisa", c: "pangyayari" },
];

// ---------------------------------------------------------------------
// BUNOT-SALITA — bumunot ng word card mula sa kahon, saka sabihin kung
// anong uri ng ngalan ito.
// ---------------------------------------------------------------------
function bunotSalita(parent, words, onDone) {
  const deck = shuffle(words);
  let i = 0, score = 0;
  const box = el("div", "bs-box", `<div class="bs-kahon">📦<span>KAHON NG SALITA</span></div><div class="bs-card">?</div>`);
  parent.appendChild(box);
  const counter = el("div", "counter", `Bunot 0 / ${deck.length}`);
  parent.appendChild(counter);
  const btns = el("div", "bs-cats");
  const pull = el("button", "btn btn-go", "🎵 Bunutin!");
  const rowP = el("div", "btn-row"); rowP.appendChild(pull);
  parent.appendChild(rowP);
  parent.appendChild(btns);
  let current = null, tries = 0;
  KATEGORYA.forEach(K => {
    const b = el("button", "bs-cat", K.lbl);
    b.disabled = true;
    b.onclick = () => {
      if (!current) return;
      if (K.k === current.c) {
        sfx("correct"); if (tries === 0) score++;
        box.querySelector(".bs-card").classList.add("ok");
        box.querySelector(".bs-card").innerHTML = `${current.w}<small>${K.lbl}</small>`;
        current = null;
        btns.querySelectorAll(".bs-cat").forEach(x => x.disabled = true);
        if (i < deck.length) { pull.disabled = false; pull.textContent = "🎵 Bumunot Ulit!"; }
        else { rowP.remove(); btns.remove(); parent.appendChild(el("div", "def-card small", `🏆 Tamang sagot sa unang subok: <b>${score} / ${deck.length}</b>`)); onDone(); }
      } else {
        sfx("wrong"); tries++; b.classList.add("wrong"); setTimeout(() => b.classList.remove("wrong"), 450);
        showToast(`Hmm, itanong: “${KATEGORYA.find(x => x.k === current.c).q}”`);
      }
    };
    btns.appendChild(b);
  });
  pull.onclick = () => {
    sfx("pop"); pull.disabled = true;
    const card = box.querySelector(".bs-card");
    card.classList.remove("ok"); card.classList.add("spin");
    card.textContent = "🎵…";
    setTimeout(() => {
      card.classList.remove("spin");
      current = deck[i++]; tries = 0;
      card.textContent = current.w;
      counter.textContent = `Bunot ${i} / ${deck.length}`;
      btns.querySelectorAll(".bs-cat").forEach(x => x.disabled = false);
    }, 700);
  };
}

// Pagtukoy ng ngalan sa pangungusap (ayon sa konteksto): i-tap ang salita.
// cfg: { chunks: [...], ans: idx, target: "LUGAR" }
function ngalanTask(parent, cfg, onDone) {
  const box = el("div", "sm-task");
  parent.appendChild(box);
  const sent = el("div", "sm-sentence");
  let finished = false;
  cfg.chunks.forEach((t, i) => {
    const b = el("button", "sm-chunk", t);
    b.onclick = () => {
      if (finished) return;
      if (i === cfg.ans) {
        finished = true; sfx("correct"); b.classList.add("is-sim");
        sent.querySelectorAll(".sm-chunk").forEach(o => o.disabled = true);
        fb.className = "feedback good"; fb.innerHTML = `✅ Tama! Ang <b>“${t.replace(/[.!?,]$/, "")}”</b> ay ngalan ng <b>${cfg.target.toLowerCase()}</b>.`;
        onDone && onDone();
      } else {
        sfx("wrong"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        fb.className = "feedback bad"; fb.innerHTML = `Hindi iyan. 💡 Itanong: <b>${KATEGORYA.find(x => x.lbl.toUpperCase().includes(cfg.target)).q}</b>`;
      }
    };
    sent.appendChild(b);
  });
  box.appendChild(el("div", "sm-prompt", `👆 I-tap ang ngalan ng <b>${cfg.target}</b>:`));
  box.appendChild(sent);
  const fb = el("div", "feedback"); box.appendChild(fb);
}

// Uriin Mo ang Ngalan — pumili ng salita, saka i-tap ang tamang hanay.
function uriinMo(parent, words, onDone) {
  const bank = el("div", "chips uri-bank");
  const cols = el("div", "uri-cols");
  let sel = null, placed = 0;
  const colEls = {};
  KATEGORYA.forEach(K => {
    const c = el("div", "uri-col", `<h4>${K.lbl}</h4>`);
    c.onclick = () => {
      if (!sel) { showToast("Pumili muna ng salita sa itaas. 👆"); return; }
      const W = words.find(x => x.w === sel.textContent);
      if (W.c === K.k) {
        sfx("correct"); c.appendChild(el("div", "placed", W.w)); sel.remove(); sel = null; placed++;
        if (placed === words.length) onDone();
      } else {
        sfx("wrong"); c.classList.add("shake"); setTimeout(() => c.classList.remove("shake"), 400);
        showToast(`Itanong: “${KATEGORYA.find(x => x.k === W.c).q}” — saang hanay ito?`);
      }
    };
    colEls[K.k] = c; cols.appendChild(c);
  });
  shuffle(words).forEach(W => {
    const b = el("button", "chip", W.w);
    b.onclick = () => { sfx("tap"); if (sel) sel.classList.remove("on"); sel = b; b.classList.add("on"); };
    bank.appendChild(b);
  });
  parent.appendChild(el("div", "sub-text", "1️⃣ I-tap ang isang <b>salita</b> &nbsp;➜&nbsp; 2️⃣ I-tap ang tamang <b>hanay</b>"));
  parent.appendChild(bank);
  parent.appendChild(cols);
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng mga Ngalan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Uriin ang Ngalan?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang mga <b>ngalan</b> at kung paano sila uriin — hakbang-hakbang! 🏷️",
  steps: [
    { h: "Ano ang Ngalan?",
      html: "Ang <b>ngalan</b> (pangngalan) ay salitang tumutukoy sa <b>tao, lugar, hayop, bagay,</b> o <b>pangyayari</b>. Lahat ng nakikita natin, napupuntahan, at nangyayari ay may <b>pangalan</b>!" },
    { h: "Limang Uri at ang Tanong na Gabay",
      cols: [
        { t: "👤 Tao — Sino?", items: ["Aling Ising", "kapitbahay", "guro"] },
        { t: "📍 Lugar — Saan?", items: ["bukirin", "ilog", "nayon"] },
        { t: "🐟 Hayop", items: ["isda", "kalabaw", "ibon"] },
        { t: "📦 Bagay — Ano?", items: ["kanal", "lupa", "palay"] },
        { t: "🌪️ Pangyayari", items: ["bagyo", "pagbaha", "pista"] },
      ] },
    { h: "Paano Uriin?",
      list: [
        "Hanapin ang <b>ngalan</b> sa pangungusap.",
        "<b>Tao</b> ba? (sino) — o <b>lugar</b> na napupuntahan? (saan)",
        "May buhay at gumagalaw pero hindi tao? → <b>hayop</b>.",
        "Nahahawakan o nakikita at walang buhay? → <b>bagay</b>.",
        "Nangyayari sa isang panahon? → <b>pangyayari</b>.",
      ] },
    { h: "Mga Halimbawa mula sa Kuwento",
      ex: [
        { s: "Nagtutulungan <mark>ang mga kapitbahay</mark> sa paglilinis.", n: "<b>tao</b> — sino ang nagtutulungan?" },
        { s: "Halos tuyo na <mark>ang ilog</mark>.", n: "<b>lugar</b> — saan ito?" },
        { s: "<mark>Ang bagyo</mark> ay sumisira sa mga pananim.", n: "<b>pangyayari</b> — nangyayari sa isang panahon" },
      ] },
    { h: "Subukan Natin", q: "Anong uri ng ngalan ang <b>pista</b>?",
      opts: ["Pangyayari", "Lugar", "Bagay"], a: 0, ex: "Ang <b>pista</b> ay nangyayari sa isang araw — <b>pangyayari</b>.", hint: "Nahahawakan ba ito, o nangyayari?" },
    { h: "Isa Pa!", q: "Alin ang ngalan ng <b>bagay</b>?",
      opts: ["kanal", "Aling Ising", "palayan"], a: 0, ex: "Ang <b>kanal</b> ay bagay. Si Aling Ising ay tao; ang palayan ay lugar.", hint: "Alin ang walang buhay at hindi lugar?" },
  ],
  tandaan: "Ang <b>ngalan</b> ay tumutukoy sa <b>tao</b> (sino), <b>lugar</b> (saan), <b>hayop</b>, <b>bagay</b>, o <b>pangyayari</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🌾", t: "Si Aling Ising", d: "Natuyo ang kaniyang <b>bukirin</b> at ilog, pero <b>hindi siya sumuko</b>. Nagtulungan sila ng mga kapitbahay para maibalik ang kasaganaan ng nayon." },
    { icon: "🏷️", t: "Ngalan", d: "Salitang tumutukoy sa <b>tao, lugar, hayop, bagay,</b> o <b>pangyayari</b>." },
    { icon: "❓", t: "Tanong na Gabay", d: "<b>Sino?</b> → tao · <b>Saan?</b> → lugar · <b>Ano?</b> → bagay o hayop · <b>Ano ang nangyari?</b> → pangyayari" },
    { icon: "🤝", t: "Pag-asa at Pagkakaisa", d: "Kahit mahirap ang sitwasyon, nananatili ang <b>pag-asa</b> kapag <b>nagtutulungan</b>." },
  ],
  qs: [
    { q: "Ano ang ginawa nina Aling Ising at ng mga kapitbahay?", oneCol: true,
      opts: ["Nilinis ang daluyan ng tubig at nagtanim ng puno", "Iniwan nila ang bukid", "Ibinenta nila ang lupa"], a: 0,
      ex: "Nagtulungan sila: <b>nilinis ang daluyan ng tubig</b>, inayos ang kanal, at <b>nagtanim ng puno</b>." },
    { q: "Anong uri ng ngalan ang <b>palayan</b>?", opts: ["Lugar", "Tao", "Hayop"], a: 0, ex: "Napupuntahan ito — <b>lugar</b>." },
    { q: "Anong uri ng ngalan ang <b>pagbaha</b>?", opts: ["Pangyayari", "Bagay", "Lugar"], a: 0, ex: "Nangyayari ito — <b>pangyayari</b>." },
    { q: "Anong uri ng ngalan ang <b>kalabaw</b>?", opts: ["Hayop", "Tao", "Pangyayari"], a: 0, ex: "Ang kalabaw ay <b>hayop</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Suliranin at Solusyon · Bunot-Salita", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan natin ang <b>suliranin at solusyon</b>. Basahin ang bawat <b>sitwasyon</b> at piliin ang <b>posibleng solusyon</b>.");
          why(b, "Inaalala natin ang aralin kahapon — dahil ang kuwentong babasahin natin ngayon ay may <b>suliranin</b> at <b>solusyon</b> din!");
          mcqSeries(b, [
            { pre: "⏰ <b>Suliranin:</b> Laging nahuhuli sa klase si Ben.", q: "Ano ang posibleng <b>solusyon</b>?", oneCol: true, opts: ["Matulog nang maaga at gumising nang maaga", "Maglaro pa hanggang hatinggabi", "Huwag nang pumasok"], a: 0, ex: "<b>Maagang pagtulog</b> at <b>paggising</b> ang solusyon." },
            { pre: "🔊 <b>Suliranin:</b> Maingay sa bahay kaya hindi makapag-aral si Ana.", q: "Ano ang posibleng <b>solusyon</b>?", oneCol: true, opts: ["Humanap ng tahimik na sulok o makiusap nang magalang", "Sumigaw rin nang malakas", "Huwag nang mag-aral"], a: 0, ex: "Humanap ng <b>tahimik na lugar</b> o <b>makiusap</b>." },
            { pre: "🗑️ <b>Suliranin:</b> Marumi ang paligid ng paaralan.", q: "Ano ang posibleng <b>solusyon</b>?", oneCol: true, opts: ["Magtulungan sa paglilinis at itapon nang wasto ang basura", "Magdagdag ng kalat", "Hayaan na lang"], a: 0, ex: "<b>Pagtutulungan sa paglilinis</b>!" },
            { pre: "🚱 <b>Suliranin:</b> Walang tubig sa gripo ng bahay.", q: "Ano ang posibleng <b>solusyon</b>?", oneCol: true, opts: ["Mag-ipon ng tubig at magtipid", "Sayangin ang natitirang tubig", "Maligo sa baha"], a: 0, ex: "<b>Mag-ipon</b> at <b>magtipid</b> ng tubig." },
            { pre: "📖 <b>Suliranin:</b> Nahihirapan si Carlo sa pagbabasa.", q: "Ano ang posibleng <b>solusyon</b>?", oneCol: true, opts: ["Magsanay magbasa araw-araw at humingi ng tulong", "Itago ang mga aklat", "Sumuko na"], a: 0, ex: "<b>Araw-araw na pagsasanay</b> at <b>paghingi ng tulong</b>." },
          ], "Sitwasyon", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Laro tayo ng <b>“Bunot-Salita”!</b> 🎵📦 Pindutin ang <b>Bunutin</b>, saka sabihin kung ang salita ay ngalan ng <b>tao, lugar, hayop, bagay,</b> o <b>pangyayari</b>!");
          why(b, "Sinasanay natin ang pagkilala sa <b>iba't ibang uri ng ngalan</b> — ito ang aralin natin ngayon!");
          bunotSalita(b, [
            { w: "guro", c: "tao" }, { w: "Lola", c: "tao" }, { w: "paaralan", c: "lugar" }, { w: "palengke", c: "lugar" },
            { w: "aso", c: "hayop" }, { w: "kalabaw", c: "hayop" }, { w: "lapis", c: "bagay" }, { w: "payong", c: "bagay" },
            { w: "kaarawan", c: "pangyayari" }, { w: "pista", c: "pangyayari" },
          ], () => {
            panuto(b, "📋 SA KLASE: BUNOT-SALITA", [
              "Maglagay ng <b>word cards</b> sa isang kahon.",
              "Ipasa ang kahon habang may <b>musika</b>.",
              "Paghinto ng musika, <b>bubunot</b> ng salita ang may hawak ng kahon.",
              "Sasabihin niya kung ito ay ngalan ng <b>tao, lugar, hayop, bagay,</b> o <b>pangyayari</b>.",
            ]);
            doneButton(b, "✅ Tapos na ang laro", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Paglalahad · Susing Salita", title: "Paghawan ng Balakid",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin ang mga <b>susing salita</b> sa kuwento. Basahin ang pangungusap at piliin ang <b>kahulugan</b> ayon sa <b>konteksto</b>.");
          why(b, "Ang mga salitang ito ay makikita sa kuwento. Kapag alam na natin ang kahulugan nila, <b>mas maiintindihan</b> natin ang kuwento tungkol sa <b>kapaligiran</b>.");
          mcqSeries(b, [
            { pre: "Sa anihan, bumalik ang <u>kasaganaan</u> — maraming palay at pagkain para sa lahat.", q: "Ano ang <b>kasaganaan</b>?", oneCol: true, opts: ["pagkakaroon ng marami o sapat na biyaya", "kakulangan sa pagkain", "malakas na ulan"], a: 0, ex: "<b>kasaganaan = kasapatan, maraming biyaya</b>" },
            { pre: "Kahit nalanta ang tanim, hindi nawalan ng <u>pag-asa</u> si Aling Ising na gaganda muli ang bukid.", q: "Ano ang <b>pag-asa</b>?", oneCol: true, opts: ["paniniwalang may mabuting mangyayari", "pagkatakot", "pagkagalit"], a: 0, ex: "<b>pag-asa</b> — paniniwalang <b>gaganda</b> ang kalagayan." },
            { pre: "Dahil sa <u>pagkakaisa</u> ng buong nayon, nalinis ang mga kanal.", q: "Ano ang <b>pagkakaisa</b>?", oneCol: true, opts: ["pagtutulungan ng lahat para sa iisang layunin", "pag-aaway", "pag-iisa"], a: 0, ex: "<b>pagkakaisa = pagtutulungan</b>" },
            { pre: "Nagtatanim sila ng mga puno upang mapanatili ang <u>sustansiya</u> ng lupa.", q: "Ano ang <b>sustansiya</b>?", oneCol: true, opts: ["bagay na nagpapalusog at nagpapalakas", "basura", "bato"], a: 0, ex: "<b>sustansiya</b> — nagpapalusog sa lupa, halaman, at katawan." },
            { pre: "Ang tiyuhin ko ay isang <u>migrante</u> — lumipat siya sa malayong lungsod upang magtrabaho.", q: "Sino ang <b>migrante</b>?", oneCol: true, opts: ["taong lumipat sa ibang lugar upang magtrabaho", "taong hindi umaalis sa bahay", "isang uri ng halaman"], a: 0, ex: "<b>migrante</b> — lumilipat sa <b>ibang lugar</b> para magtrabaho." },
          ], "Balakid", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "🇵🇭 Magagamit ang <b>high frequency words</b> tungkol sa kapaligiran.",
            "🔍 Matutukoy sa konteksto ang mga salitang tumutukoy sa <b>ngalan ng tao, lugar, hayop, bagay, at pangyayari</b>.",
            "✏️ Mababasa at maisusulat nang <b>wasto</b> ang mga natutuhang salita.",
            "🗂️ Makapag-<b>uuri</b> ng mga salita mula sa kuwento.",
            "📝 Makabubuo ng <b>maikling talata</b> gamit ang mga ngalan ng tao, lugar, hayop, bagay, at pangyayari.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.1}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pagbasa sa Mahahalagang Pag-unawa", title: STORY_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Basahin natin ang kuwento tungkol kay <b>Aling Ising</b>. Pansinin ang mga <span style='background:#ffe27a;padding:0 4px;border-radius:5px'>susing salita</span>! 📖");
      why(body, "Sa kuwentong ito, makikita natin kung paano nakaaapekto ang <b>pagbabago ng panahon</b> sa ating kapaligiran — at kung paano <b>nagkakaisa</b> ang komunidad para maayos ito.");
      const holder = el("div"); body.appendChild(holder);
      let i = 0;
      const hl = (t) => t.replace(/\b(kasaganaan|pag-asa|pagkakaisa|sustansiya|migrante)\b/g, '<span class="hfw">$1</span>');
      const part = () => {
        holder.innerHTML = "";
        const P = STORY_PARTS[i], M = READ_MODES[P.mode];
        const st = el("div", "story");
        if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">${STORY_AUTHOR}</div>`;
        st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
          <div class="read-mode ${P.mode}">${M.b}</div>
          <div class="story-art">${P.art}</div><p>${hl(P.text)}</p>`;
        holder.appendChild(st);
        owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
        if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
        else {
          setDone("lecture_done");
          say(body, "owl", "nag-iisip", "Tapos na ang kuwento! 🎉 Sagutin natin ang mahahalagang tanong:");
          mcqSeries(body, [
            { q: "🌾 Ano ang <b>kalagayan ng palayan</b> ngayon?", oneCol: true, opts: ["Tuyo na at naging mapusyaw na kayumanggi", "Luntian at hitik sa palay", "Puno ng isda"], a: 0,
              ex: "Ang dating <b>luntiang karpet</b> ay naging <b>mapusyaw na kayumanggi</b> — isang <b>tuyong bukirin</b>." },
            { q: "🏞️ <b>Bakit</b> kaya nawalan ng tubig ang ilog?", oneCol: true, opts: ["Dahil sa pabago-bagong panahon — minsan ay mainit na mainit", "Dahil ininom ng mga isda", "Dahil maraming nagtanim ng puno"], a: 0,
              ex: "Dahil sa <b>pabago-bagong panahon</b> at <b>matinding init</b>, halos natuyo ang ilog." },
            { q: "🌀 Ano ang <b>epekto ng pagbabago ng klima</b> sa nayon?", oneCol: true, opts: ["Pagbaha, pagsira ng bagyo sa pananim, at pagguho ng lupa", "Walang nagbago", "Laging maganda ang panahon"], a: 0,
              ex: "Nagdudulot ito ng <b>pagbaha</b>, <b>pagsira ng mga pananim</b> dahil sa bagyo, at <b>pagguho ng lupa</b>." },
            { q: "🤝 Ano ang <b>posibleng solusyon</b> na ginawa ng nayon?", oneCol: true, opts: ["Nagtulungan sila: nilinis ang daluyan ng tubig, inayos ang kanal, at nagtanim ng puno", "Iniwan nila ang nayon", "Nagputol pa sila ng puno"], a: 0,
              ex: "Dahil sa <b>pagkakaisa</b>, bumalik ang sigla ng kapaligiran!" },
          ], "Tanong", () => complete());
        }
        setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      part();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "💡", kicker: "Pagpapaunlad at Pagpapalalim", title: "Mga Ngalan ng Tao, Lugar, Hayop, Bagay, at Pangyayari",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! 💡");
          b.appendChild(el("div", "def-card", "🏷️ Ang mga salitang tumutukoy sa <b>ngalan</b> ay maaaring<br><b>TAO, LUGAR, HAYOP, BAGAY,</b> o <b>PANGYAYARI</b>."));
          why(b, "Ang bawat pangungusap ay may <b>ngalan</b>. Kapag kilala natin ang uri nito, <b>mas malinaw</b> nating naiintindihan at naisusulat ang ating mga ideya.");
          say(b, "owl", "masaya", "May <b>tanong na gabay</b> ang bawat uri. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "👤", t: "TAO", back: "Itanong: <b>Sino?</b><br><i>Aling Ising, mga kapitbahay, guro</i>" },
            { big: "📍", t: "LUGAR", back: "Itanong: <b>Saan?</b><br><i>bukirin, palayan, ilog, nayon, bayan</i>" },
            { big: "🐟", t: "HAYOP", back: "Itanong: <b>Anong hayop?</b><br><i>isda, kalabaw, ibon</i>" },
            { big: "📦", t: "BAGAY", back: "Itanong: <b>Anong bagay?</b><br><i>palay, lupa, puno, tubig, kanal</i>" },
            { big: "🎬", t: "PANGYAYARI", back: "Itanong: <b>Ano ang nangyari?</b><br><i>pagbaha, bagyo, pagtatanim, pagkakaisa</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tukuyin natin ang ngalan <b>ayon sa konteksto</b> — tingnan ang buong pangungusap!");
          const LIST = [
            { chunks: ["Halos tuyo na", "ang ilog."], ans: 1, target: "LUGAR" },
            { chunks: ["Nagtutulungan", "ang mga kapitbahay", "sa paglilinis."], ans: 1, target: "TAO" },
            { chunks: ["Wala nang", "mga isda", "sa ilog."], ans: 1, target: "HAYOP" },
            { chunks: ["Ang bagyo", "ay sumisira", "sa mga pananim."], ans: 0, target: "PANGYAYARI" },
            { chunks: ["Inaayos nila", "ang mga sirang kanal."], ans: 1, target: "BAGAY" },
          ];
          let k = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            area.appendChild(el("div", "counter", `Pangungusap ${k + 1} / ${LIST.length}`));
            ngalanTask(area, LIST[k], () => { k++; if (k < LIST.length) continueBtn(area, "Susunod ▶", next); else done(); });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "masaya", "Balikan ang kuwento at <b>uriin</b> ang mga salita! I-tap ang tamang hanay para sa bawat salita.");
          sortBins(b, [
            { t: "Aling Ising", bin: 0 }, { t: "mga kapitbahay", bin: 0 },
            { t: "bukirin", bin: 1 }, { t: "ilog", bin: 1 }, { t: "nayon", bin: 1 },
            { t: "isda", bin: 2 },
            { t: "palay", bin: 3 }, { t: "lupa", bin: 3 }, { t: "kanal", bin: 3 },
            { t: "pagbaha", bin: 4 }, { t: "bagyo", bin: 4 }, { t: "pagguho ng lupa", bin: 4 },
          ], KATEGORYA.map(K => K.lbl), () => {
            b.appendChild(el("div", "note", "✏️ <b>Gamitin sa pangungusap!</b> Hal. “Masipag na magsasaka si <b>Aling Ising</b>.” (tao) · “Maraming <b>isda</b> sa ilog.” (hayop)"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Karanasang Hindi Malilimutan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Gawain!</b> 👥 Isulat ang <b>maikling talata</b> tungkol sa isang <b>karanasang hindi malilimutan</b>. Sagutin muna ang mga <b>gabay na tanong</b> — bubuuin ko ang inyong talata!");
          why(b, "Ginagamit natin ang <b>limang uri ng ngalan</b> sa sariling kuwento. Kapag may sagot ka sa bawat tanong, may <b>buong talata</b> ka na!");
          const Q = [
            { k: "tao", q: "👤 Sino ang kasama?", ph: "hal. si Lolo at ang aking pinsan" },
            { k: "lugar", q: "📍 Saan nangyari?", ph: "hal. sa dalampasigan ng aming bayan" },
            { k: "pangyayari", q: "🎬 Ano ang ginawa / nangyari?", ph: "hal. nagkaroon ng pista at naglaro kami" },
            { k: "hayop", q: "🐟 May hayop ba?", ph: "hal. may nakita kaming mga isda" },
            { k: "bagay", q: "📦 Anong bagay ang ginamit?", ph: "hal. gumamit kami ng lambat" },
          ];
          const ins = Q.map(x => {
            const box = el("div", "go-box", `<div class="go-k">${x.q}</div>`);
            const t = el("input", "hw-in"); t.placeholder = x.ph;
            box.appendChild(t); b.appendChild(box); return t;
          });
          const out = el("div", "buod-card", "<span class='bc-tag'>📝 ANG AMING TALATA</span><p></p>");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-check", "📝 Buuin ang Talata");
          btn.onclick = () => {
            const v = ins.map(t => t.value.trim().replace(/[.]$/, ""));
            if (v.some(x => !x)) { showToast("Sagutin ang lahat ng gabay na tanong."); return; }
            sfx("correct");
            out.querySelector("p").innerHTML = `Hindi ko malilimutan ang araw na kasama ko <b>${v[0]}</b> <b>${v[1]}</b>. Doon, ${v[2]}. Bukod dito, ${v[3]}. ${v[4].charAt(0).toUpperCase() + v[4].slice(1)}. Napakasaya ng araw na iyon!`;
            b.appendChild(out);
            panuto(b, "📋 PARA SA PANGKAT", ["Isulat ang talata sa <b>manila paper</b> — maaaring ayusin ang mga salita.", "<b>Salungguhitan</b> ang mga ngalan ng tao, lugar, hayop, bagay, at pangyayari.", "Basahin ito sa klase nang may <b>tatas</b>."]);
            btn.disabled = true; ins.forEach(t => t.disabled = true);
            doneButton(b, "✅ Naiulat na ng lahat ng pangkat", () => { owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏"); done(); });
            scrollDown(body);
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✏️", kicker: "Gawain", title: "Uriin Mo ang Ngalan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain: “Uriin Mo ang Ngalan.”</b> Ilagay ang bawat salita mula sa kuwento sa <b>tamang hanay</b>.");
          why(b, "Ngayon, <b>ikaw na mag-isa</b> ang mag-uuri. Makikita ng guro kung <b>kaya mo nang kilalanin</b> ang limang uri ng ngalan.");
          uriinMo(b, [
            { w: "Aling Ising", c: "tao" }, { w: "mga kapitbahay", c: "tao" }, { w: "palayan", c: "lugar" }, { w: "bayan", c: "lugar" },
            { w: "isda", c: "hayop" }, { w: "puno", c: "bagay" }, { w: "tubig", c: "bagay" }, { w: "tanim", c: "bagay" },
            { w: "pagguho ng lupa", c: "pangyayari" }, { w: "pagkakaisa", c: "pangyayari" },
          ], () => { owlSay("natatawa", "Mahusay! 🎉 Naiuri mo ang lahat ng salita!"); done(); });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Bumuo ng <b>dalawang pangungusap</b> gamit ang <b>tig-isang salita</b> mula sa <b>dalawang magkaibang hanay</b>.");
          b.appendChild(el("div", "task-help", "<div><b>📝 Halimbawa:</b><br>(Tao) “Masipag na magsasaka si <b>Aling Ising</b>.”<br>(Lugar) “Malawak ang <b>palayan</b> sa aming bayan.”</div>"));
          const ALL = STORY_WORDS.concat([{ w: "pananim", c: "bagay" }, { w: "ani", c: "bagay" }]);
          const find = (s) => ALL.filter(W => new RegExp(`(^|[^a-zñ])${W.w.toLowerCase()}([^a-zñ]|$)`).test(s.toLowerCase()));
          const ins = [0, 1].map(k => { const t = el("input", "hw-in wide"); t.placeholder = `Pangungusap ${k + 1}`; b.appendChild(t); return t; });
          const fb = el("div", "feedback");
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
          b.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Suriin at Tapusin");
          btn.onclick = () => {
            const v = ins.map(t => t.value.trim());
            if (!v.every(x => x.split(/\s+/).length >= 3)) {
              if (cb.checked) { finish(); return; }
              showToast("Sumulat ng dalawang buong pangungusap, o lagyan ng tsek kung nasa papel na."); return;
            }
            const f0 = find(v[0]), f1 = find(v[1]);
            if (!f0.length || !f1.length) { sfx("wrong"); fb.className = "feedback bad"; fb.innerHTML = "❌ Gumamit ng <b>salita mula sa kuwento</b> sa bawat pangungusap (hal. Aling Ising, ilog, isda, puno, pagbaha)."; return; }
            if (!f0.some(a => f1.some(c => c.c !== a.c))) { sfx("wrong"); fb.className = "feedback bad"; fb.innerHTML = "❌ Ang dalawang salita ay dapat mula sa <b>magkaibang hanay</b> (hal. isang TAO at isang LUGAR)."; return; }
            fb.className = "feedback good"; fb.innerHTML = `✅ Wasto! Ginamit mo ang <b>${f0[0].w}</b> (${f0[0].c}) at <b>${(f1.find(c => c.c !== f0[0].c) || f1[0]).w}</b> (${(f1.find(c => c.c !== f0[0].c) || f1[0]).c}).`;
            finish();
          };
          const finish = () => {
            sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
            localStorage.setItem(K("gawain"), JSON.stringify({ s: ins.map(t => t.value.trim()), paper: cb.checked }));
            setDone("gawain_done");
            owlSay("natatawa", "Napakahusay! 🎉");
            done();
          };
          row.appendChild(btn); b.appendChild(row); b.appendChild(fb);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-B, 3-A, 4-B, 5-A
      const QUIZ = [
        { q: "Alin ang tumutukoy sa tao?", opts: ["Aling Ising", "bukirin", "palay"], ans: 0 },
        { q: "Alin ang tumutukoy sa lugar?", opts: ["puno", "ilog", "pagtatanim"], ans: 1 },
        { q: "Alin ang tumutukoy sa hayop?", opts: ["isda", "kanal", "pag-asa"], ans: 0 },
        { q: "Alin ang tumutukoy sa bagay?", opts: ["bagyo", "lupa", "pagtutulungan"], ans: 1 },
        { q: "Alin ang tumutukoy sa pangyayari?", opts: ["pagbaha", "kapitbahay", "nayon"], ans: 0 },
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
        item.appendChild(opts); item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      body.appendChild(sheet); body.appendChild(progress);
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
        if (score === QUIZ.length) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / ${QUIZ.length} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-B, 3-A, 4-B, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan ang mga tanong: <b>Sino? Saan? Anong hayop? Anong bagay? Ano ang nangyari?</b>`);
        if (score >= 3) launchConfetti();
        if (score < QUIZ.length) {
          const extra = el("div", "extra-box");
          extra.appendChild(el("div", "task-head", "🔁 DAGDAG NA PAGSASANAY"));
          extra.appendChild(el("div", "sub-text", "Isa pang <b>Bunot-Salita</b> para sa pagsasanay. (Opsiyonal)"));
          body.appendChild(extra);
          continueBtn(extra, "▶ Simulan", () => {
            bunotSalita(extra, [
              { w: "magsasaka", c: "tao" }, { w: "bundok", c: "lugar" }, { w: "kalabaw", c: "hayop" }, { w: "lambat", c: "bagay" }, { w: "anihan", c: "pangyayari" },
            ], () => owlSay("natatawa", "🎉 Mahusay! Mas kilala mo na ang limang uri ng ngalan."));
          });
        }
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Balita Tungkol sa Lipunan o Kapaligiran",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Hahanapin mo ang <b>mahahalagang salita</b> sa <b>tunay na balita</b> — at gagamitin mo ang natutuhan mo tungkol sa <b>konteksto</b> para maunawaan ang mga ito.");
      panuto(body, "📋 PANUTO", [
        "Magdala o magbahagi ng isang <b>maikling balita</b> tungkol sa isyu sa <b>lipunan o kapaligiran</b> (kasama ang magulang).",
        "Hanapin ang <b>limang mahahalagang salita</b> at ipaliwanag ang <b>kahulugan</b> ayon sa konteksto.",
        "<b>(Opsiyonal)</b> Sumulat ng maikling talata gamit ang ngalan ng <b>tao, lugar, bagay, hayop,</b> at <b>pangyayari</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const title = el("input", "hw-in wide"); title.placeholder = "Pamagat ng balita (opsiyonal)"; title.value = saved.title || "";
      body.appendChild(title);
      const rows = [];
      for (let i = 0; i < 5; i++) {
        const sv = (saved.rows || [])[i] || {};
        const r = el("div", "hw-row");
        r.appendChild(el("span", "hw-n", `${i + 1}.`));
        const w = el("input", "hw-in sim"); w.placeholder = "Salita"; w.value = sv.w || "";
        const m = el("input", "hw-in"); m.placeholder = "Kahulugan ayon sa konteksto"; m.value = sv.m || "";
        r.appendChild(w); r.appendChild(m);
        body.appendChild(r); rows.push([w, m]);
      }
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = rows.map(([w, m]) => ({ w: w.value.trim(), m: m.value.trim() }));
        if (!data.every(x => x.w && x.m) && !cb.checked) { showToast("Isulat ang limang salita at kahulugan, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ title: title.value.trim(), rows: data, written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        rows.flat().forEach(x => x.disabled = true); title.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! <b>Tapos na ang Linggo 6</b> — ang galing mo! Pindutin ang <b>Tapusin</b>.");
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
    "title": "Bunot-Salita at Susing Salita",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Si Aling Ising at ang Tuyong Bukirin",
    "parts": [
      2
    ]
  },
  {
    "icon": "💡",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Mga Uri ng Ngalan",
    "parts": [
      3,
      4
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Uriin Mo ang Ngalan",
    "parts": [
      5
    ]
  },
  {
    "icon": "🧠",
    "kicker": "Himpilan 5 · Pagtataya",
    "title": "Pagsusulit at Takdang-Aralin",
    "parts": [
      6,
      7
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
    showPopup("🎉 Tapos na ang Araw 4 — at ang buong Linggo 6!\nNakikilala mo na ang mga ngalan ng TAO, LUGAR, HAYOP, BAGAY, at PANGYAYARI. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 6 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w6_d4" });
});
