// =====================================================================
// LINGGO 6 · ARAW 2 — "Ang Pagdadaglat" (Katuwang sa Pamayanan)
// DLL Filipino 3 (MATATAG), Unang Termino — Ikalawang Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula  — balik-aral: patalastas "Malinis Laundry Services" (opisyal);
//                 mga katuwang sa pamayanan; paghawan ng balakid; layunin
//   2 Pagbasa   — "Katuwang sa Pamayanan" ni Melanie E. Simeon (opisyal; itala ang daglat)
//   3 Aralin    — ano ang pagdadaglat + tuntunin + tsart; pangkatang gawain:
//                 "Buoin Mo", "Daglatin Mo Ako", "Igrupo Mo Ako", sariling pangungusap
//   4 Gawain    — "Daglat at Buong Anyo" (pagtatambal + 2 pangungusap)
//   5 Pagtataya — pagsusulit (eksakto sa DLL) + mini-drill + takdang-aralin
// =====================================================================

const WEEK_NUM = 6;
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
// LINGGO 6 · ARAW 2 — mga bagong nilalaman at helper
// ---------------------------------------------------------------------

function adPoster(parent, ad) {
  const rows = ad.text ? `<p>${ad.text}</p>` : ad.rows.map(r => `<div class="ad-row"><span class="ad-k">${r[0]}</span><span class="ad-v">${r[1]}</span></div>`).join("");
  parent.appendChild(el("div", `ad-poster ${ad.color}`, `
    <div class="ad-head">${ad.head}</div>
    <div class="ad-sub">${ad.sub}</div>
    <div class="ad-body">${rows}</div>
    ${ad.foot ? `<div class="ad-foot">${ad.foot}</div>` : ""}`));
}

// Patalastas para sa balik-aral (halimbawang teksto — palitan kung may opisyal)
const AD_LAUNDRY = {
  color: "blue",
  head: "🧺 MALINIS LAUNDRY SERVICES",
  sub: "Opisyal na patalastas",
  rows: [],
  text: "Pagod ka na ba sa paglalaba? Hayaan mo na kami ang gumawa nito para sa’yo! Mula Lunes hanggang Linggo, bukas kami mula 7:00 AM hanggang 8:00 PM. Matatagpuan kami sa #25 Mabini Street, Barangay Malinis, Quezon City. May pick-up at delivery service din kami! Tawagan kami sa 0917-123-4567 para sa mabilis na serbisyo.",
  foot: "<b>Malinis Laundry Services – Linis na, Tipid pa!</b>",
};

// Mga salitang dinaglat na aaralin
const DAGLAT = [
  { d: "Bb.", f: "Binibini", e: "👩", g: "titulo", note: "babaeng wala pang asawa" },
  { d: "Gng.", f: "Ginang", e: "👩‍🦱", g: "titulo", note: "babaeng may asawa" },
  { d: "Dr.", f: "Doktor", e: "🩺", g: "titulo", note: "manggagamot" },
  { d: "Kgg.", f: "Kagalang-galang", e: "🎖️", g: "titulo", note: "magalang na tawag sa mataas na opisyal" },
  { d: "Kap.", f: "Kapitan", e: "🏘️", g: "katungkulan", note: "namumuno sa barangay" },
  { d: "Sec.", f: "Kalihim (Secretary)", e: "📋", g: "katungkulan", note: "tagatala at katuwang ng pinuno" },
  { d: "Engr.", f: "Inhinyero", e: "👷", g: "titulo", note: "nagdidisenyo ng gusali, tulay, at daan" },
  { d: "Atty.", f: "Abogado (Attorney)", e: "⚖️", g: "titulo", note: "tagapayo tungkol sa batas" },
  { d: "Prof.", f: "Propesor", e: "🎓", g: "titulo", note: "guro sa kolehiyo o unibersidad" },
  { d: "Brgy.", f: "Barangay", e: "🏡", g: "lugar", note: "pinakamaliit na yunit ng pamahalaan" },
  { d: "Mla.", f: "Maynila", e: "🌆", g: "lugar", note: "kabisera ng Pilipinas" },
];

// "Katuwang sa Pamayanan" ni Melanie E. Simeon — OPISYAL NA TEKSTO mula sa guro.
// (Idinagdag lamang ang panipi sa diyalogo; itinama ang "atuwang" → "katuwang" at "Pro ." → "Prof.")
const TEXT_TITLE = "Katuwang sa Pamayanan";
const TEXT_AUTHOR = "ni Melanie E. Simeon";
const TEXT_PARTS = [
  { art: "👩‍🏫🏫📝", mode: "guro",
    text: "May sampung magkakaibigan sa ika-apat na baitang sa klase ni [[Bb.]] Gomez, ang buong klase ay binigyan ng takdang-aralin ng kanilang guro sa Araling Panlipunan. Kailangan nilang magplano kung anong gusto nilang maging paglaki nila, ang pangunahing pamantayan ay dapat sila na maging katuwang sa pamayanan." },
  { art: "📜🇵🇭🤝", mode: "isahan",
    text: "Ayon kay [[Dr.]] Jose P. Rizal ang “Kabataan ang Pag-asa ng Bayan”. Bilang kabataan kailangan nilang patunayan na tama ang tinuran ng ating pambansang bayani. Bilang katuwang ng pamayanan kailangang mangibabaw ang pagtulong sa kapwa at pamayanan." },
  { art: "🏘️📋⚖️", mode: "pangkatan",
    text: "Si Lisa ay anak ng isang [[Kgg.]] na punong barangay [[Kap.]] Leo, kung saan katuwang niya sa [[Brgy.]] Ligaya ang ina ni Annie na kanyang [[Sec.]] sa opisina. Pagkatapos ng klase sila at tumawid ng kalsada at tumungo sa bahay nila [[Atty.]] Gabby siya ang ama ni Lemuel doon sila gumawa ng kanilang takdang-aralin." },
  { art: "🍪📄✏️", mode: "lahatan",
    text: "Matapos kumain ng meryenda sila ay nagsimula ng pag-usapan ang ibat-ibang katuwang ng pamayanan. Isinulat ni David sa [[Mla.]] paper ang mga propesyon na pamilyar sila at nakikita nila sa kanilang komunidad." },
  { art: "⛪🎓👷🌉", mode: "tahimik",
    text: "Sinimulan ni Paul, sabi niya, “Gusto kung maging Pari kaya papasok ako sa seminaryo paglaki ko.” “Ako naman ay magiging [[Prof.]],” wika ni Lance, “para magturo sa kolehiyo gaya ng kuya ko.” “Ako naman ay magiging mahusay na [[Engr.]],” sambit ni Kyle, “magpapatayo ako ng matibay na tulay at maayos na kalsada para tuluyan nang maging maayos ang daloy ng trapiko sa ating barangay.”" },
  { art: "🌧️🌊🏃‍♂️🏠", mode: "lahatan",
    text: "Biglang bumuhos ang malakas na ulan sila ay nangamba dahil alam nila na kapag ito ay hindi humupa, maaring magdulot ito ng pagbaha sa daraanan nila pauwi sa kani-kanilang bahay. Paglipas ng limang minuto, tumila ang ulan at sila ay nagpaalam na kay Lemuel at dali-dali silang umuwi upang hindi abutan ng pagbaha ang kalsadang kanilang dadaanan." },
];
const READ_MODES = {
  guro:      { b: "🦉 Babasahin ng Guro — makinig muna (modelo)", tip: "Makinig kung paano binabasa ang mga <b>salitang dinaglat</b> — binabasa natin ang <b>buong anyo</b>! Hal. ang “Dr.” ay binabasang “<b>Doktor</b>.”" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Tandaan: basahin ang <b>buong anyo</b> ng daglat!" },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Bawat pangkat</b> ay sabay-sabay na babasa ng bahaging ito." },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay sabay-sabay na babasa nang malakas at may <b>tatas</b>." },
  tahimik:   { b: "🤫 Tahimik na Pagbasa", tip: "Basahin ito <b>sa isip lamang</b>. Hanapin ang mga <b>daglat</b>!" },
};

// Suriin kung wasto ang pagsulat ng daglat sa pangungusap: malaking titik + tuldok.
function checkDaglatSentence(sentence, d) {
  const s = sentence.trim();
  if (s.split(/\s+/).length < 3) return "Sumulat ng buong pangungusap (kahit 3 salita).";
  const esc = d.replace(".", "\\.");
  if (!new RegExp(`(^|\\s)${esc}(\\s|$)`).test(s)) {
    if (new RegExp(`(^|\\s)${d.replace(".", "")}(\\s|$)`, "i").test(s)) return `Tandaan: <b>${d}</b> — may <b>malaking titik</b> sa simula at <b>tuldok</b> sa hulihan.`;
    return `Gamitin ang daglat na <b>${d}</b> sa iyong pangungusap.`;
  }
  if (d !== "Mla." && !new RegExp(`${esc}\\s+[A-ZÑ]`).test(s)) return `Pagkatapos ng <b>${d}</b>, isulat ang <b>pangalan</b> na nagsisimula sa malaking titik. Hal. <b>${d} Santos</b>`;
  return "";
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pagdadaglat"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Paano Magdaglat nang Tama?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>pagdadaglat</b> — hakbang-hakbang! ✂️",
  steps: [
    { h: "Ano ang Daglat?",
      html: "Ang <b>daglat</b> ay <b>pinaikling anyo</b> ng salita gamit ang <b>piling titik</b> nito: <b>Doktor → Dr.</b> Ginagamit ito para <b>makatipid sa espasyo at oras</b>. Pero kapag binabasa nang malakas, binibigkas natin ang <b>buong anyo</b>: “Dr. Santos” → “<b>Doktor</b> Santos.”" },
    { h: "Tatlong Tuntunin",
      list: [
        "Nagsisimula sa <b>malaking titik</b>: ✅ Dr. ❌ dr.",
        "May <b>tuldok (.)</b> sa hulihan: ✅ Kap. ❌ Kap",
        "Ang titulo ay ginagamit <b>kasama ng pangalan</b>: ✅ Dr. Santos",
      ] },
    { h: "Mga Grupo ng Daglat",
      cols: [
        { t: "🏛️ Katungkulan", items: ["<b>Kap.</b> — Kapitan", "<b>Sec.</b> — Kalihim", "<b>Kgg.</b> — Kagalang-galang"] },
        { t: "🎓 Titulo", items: ["<b>Dr.</b> — Doktor", "<b>Atty.</b> — Abogado", "<b>Engr.</b> — Inhinyero", "<b>Bb.</b> — Binibini · <b>Gng.</b> — Ginang"] },
        { t: "📅 Araw at Buwan", items: ["<b>Lun.</b> — Lunes · <b>Biy.</b> — Biyernes", "<b>Ene.</b> — Enero · <b>Ago.</b> — Agosto", "<b>Dis.</b> — Disyembre"] },
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>Dr.</mark> Jose P. Rizal", n: "basahin: <b>Doktor</b> Jose P. Rizal" },
        { s: "<mark>Kap.</mark> Leo ng <mark>Brgy.</mark> Ligaya", n: "basahin: <b>Kapitan</b> Leo ng <b>Barangay</b> Ligaya" },
        { s: "Tuwing <mark>Lun.</mark> at <mark>Biy.</mark>", n: "basahin: tuwing <b>Lunes</b> at <b>Biyernes</b>" },
      ] },
    { h: "Subukan Natin", q: "Alin ang <b>wastong</b> daglat ng <b>Ginang</b>?",
      opts: ["Gng.", "gng.", "Gng"], a: 0, ex: "<b>Malaking titik</b> at <b>may tuldok</b> → <b>Gng.</b>", hint: "Tandaan ang dalawang tuntunin: malaking titik at tuldok." },
    { h: "Isa Pa!", q: "Ano ang buong anyo ng <b>Engr.</b>?",
      opts: ["Inhinyero", "Ingles", "Enero"], a: 0, ex: "<b>Engr. = Inhinyero</b>", hint: "Siya ang gumagawa ng tulay at kalsada." },
  ],
  tandaan: "Ang <b>daglat</b> ay pinaikling salita: <b>malaking titik</b> sa simula at <b>tuldok</b> sa hulihan. Kapag binabasa, bigkasin ang <b>buong anyo</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "✂️", t: "Pagdadaglat", d: "<b>Pagpapaikli</b> ng salita gamit ang piling titik nito.", ex: "Doktor → Dr." },
    { icon: "📏", t: "Mga Tuntunin", d: "<b>Malaking titik</b> sa simula, <b>tuldok</b> sa hulihan, at <b>kasama ng pangalan</b> ang titulo." },
    { icon: "🏛️", t: "Katungkulan at Titulo", d: "Kap., Sec., Kgg. · Dr., Atty., Engr., Prof., Bb., Gng." },
    { icon: "📅", t: "Araw at Buwan", d: "Lun., Biy., Sab. · Ene., Ago., Dis." },
    { icon: "🏘️", t: "Katuwang sa Pamayanan", d: "Nagplano ang magkakaibigan sa klase ni <b>Bb. Gomez</b> kung paano sila magiging <b>katuwang ng pamayanan</b> paglaki — pari, propesor, inhinyero." },
  ],
  qs: [
    { q: "Ano ang buong anyo ng <b>Atty.</b>?", opts: ["Abogado", "Alkalde", "Artista"], a: 0, ex: "<b>Atty. = Abogado (Attorney)</b>" },
    { q: "Ano ang wastong daglat ng <b>Disyembre</b>?", opts: ["Dis.", "dis", "Dsy"], a: 0, ex: "<b>Disyembre → Dis.</b>" },
    { q: "Ano ang nais maging ni Kyle paglaki?", oneCol: true,
      opts: ["Inhinyerong magpapatayo ng tulay at kalsada", "Paring maglilingkod sa simbahan", "Propesor sa kolehiyo"], a: 0,
      ex: "Gusto ni Kyle na maging mahusay na <b>Engr.</b> (inhinyero)." },
    { q: "Sa anong grupo kabilang ang <b>Kap.</b>?", opts: ["Katungkulan", "Titulo", "Buwan"], a: 0, ex: "Ang <b>Kapitan</b> ay posisyon — <b>katungkulan</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Isagawa · Balik-aral", title: "Patalastas at mga Katuwang sa Pamayanan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan natin ang <b>patalastas</b>. Basahin ang patalastas na ito:");
          why(b, "Inaalala natin ang aralin kahapon — ang <b>paghahanap ng mahahalagang detalye</b>. Pansinin din ang mga <b>pinaikling salita</b> dito — iyan ang aralin natin ngayon!");
          adPoster(b, AD_LAUNDRY);
          mcqSeries(b, [
            { q: "🧺 <b>Sino</b> ang nagbibigay ng serbisyo?", oneCol: true, opts: ["Ang Malinis Laundry Services", "Ang Barangay Malinis", "Ang paaralan"], a: 0, ex: "Ang <b>Malinis Laundry Services</b> ang nagbibigay ng serbisyo." },
            { q: "👕 Ano ang <b>iniaalok</b>?", oneCol: true, opts: ["Paglalaba, kasama ang pick-up at delivery service", "Pagluluto ng pagkain", "Paggupit ng buhok"], a: 0, ex: "Nag-aalok sila ng <b>paglalaba</b> at <b>pick-up at delivery</b>." },
            { q: "📍 Saan ang <b>lokasyon</b>?", oneCol: true, opts: ["#25 Mabini Street, Barangay Malinis, Quezon City", "Sa palengke ng Maynila", "Sa loob ng ospital"], a: 0, ex: "<b>#25 Mabini Street, Barangay Malinis, Quezon City</b>." },
            { q: "🕖 Kailan ang <b>oras ng bukas</b>?", oneCol: true, opts: ["Lunes hanggang Linggo, 7:00 AM hanggang 8:00 PM", "Tuwing Sabado lamang", "Buong gabi"], a: 0, ex: "<b>Lunes hanggang Linggo</b>, 7:00 AM hanggang 8:00 PM." },
            { q: "📞 <b>Paano</b> makikipag-ugnayan?", oneCol: true, opts: ["Tumawag sa 0917-123-4567", "Sumulat ng liham sa Maynila", "Pumunta sa munisipyo"], a: 0, ex: "<b>Tawagan</b> sila sa <b>0917-123-4567</b>." },
          ], "Tanong", () => {
            b.appendChild(el("div", "note", "👀 Napansin mo ba ang <b>AM</b> at <b>PM</b> sa patalastas? Ang mga ito ay <b>pinaikling salita</b> rin — ang <b>AM</b> ay para sa umaga at ang <b>PM</b> ay para sa hapon o gabi. Ngayong araw, pag-aaralan natin ang mga <b>salitang dinaglat</b>!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Kilalanin natin ang mga <b>KATUWANG SA PAMAYANAN</b> — mga taong tumutulong sa ating komunidad. May kilala ka ba sa kanila?");
          multiPick(b, { q: "🙋 Sino sa kanila ang <b>kilala mo</b>? (Pumili ng kahit ilan)", personal: true, opts: [
              { t: "👩‍⚕️ Nars" }, { t: "🩺 Doktor" }, { t: "👷 Inhinyero" }, { t: "👩‍🏫 Guro" }, { t: "🏘️ Kapitan" }, { t: "⚖️ Abogado" },
            ], reply: () => "Ang galing! Marami kang kilalang katuwang sa pamayanan. 👏",
            onDone: () => {
              say(b, "owl", "masaya", "<b>Ano ang ginagawa nila</b> sa pamayanan? Itugma ang bawat katuwang sa kaniyang gawain!");
              tapPair(b, [
                { a: "👩‍⚕️ Nars", b: "Nag-aalaga sa maysakit" },
                { a: "🩺 Doktor", b: "Nanggagamot ng may sakit" },
                { a: "👷 Inhinyero", b: "Nagdidisenyo ng tulay at gusali" },
                { a: "👩‍🏫 Guro", b: "Nagtuturo sa mga bata" },
                { a: "🏘️ Kapitan", b: "Namumuno sa barangay" },
                { a: "⚖️ Abogado", b: "Nagbibigay ng payo tungkol sa batas" },
              ], () => {
                mcq(b, { q: "⭐ <b>Sino ang nais mong tularan</b> paglaki mo?", opts: ["👩‍⚕️ Nars", "🩺 Doktor", "👷 Inhinyero", "👩‍🏫 Guro", "🏘️ Kapitan", "⚖️ Abogado"],
                  answer: null, reply: () => "Napakagandang pangarap! 💛 Maglilingkod ka rin sa ating pamayanan balang araw.", onDone: () => done() });
              });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🎯", kicker: "Paglalahad", title: "Mga Katuwang at Magagalang na Katawagan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Bawat katuwang ay may <b>tungkulin</b> at <b>katangian</b>. I-tap ang bawat kard!");
          why(b, "Kapag alam natin ang ginagawa ng bawat katuwang, <b>mas iginagalang</b> natin sila — at mas mauunawaan natin kung bakit may <b>espesyal na katawagan</b> sila.");
          flipCards(b, [
            { big: "🩺", t: "DOKTOR", back: "<b>Tungkulin:</b> nanggagamot<br><b>Katangian:</b> matalino, maalaga" },
            { big: "👷", t: "INHINYERO", back: "<b>Tungkulin:</b> nagdidisenyo ng gusali at tulay<br><b>Katangian:</b> maingat, masipag" },
            { big: "⚖️", t: "ABOGADO", back: "<b>Tungkulin:</b> nagtatanggol at nagpapayo sa batas<br><b>Katangian:</b> matapat, makatarungan" },
            { big: "🏘️", t: "KAPITAN", back: "<b>Tungkulin:</b> namumuno sa barangay<br><b>Katangian:</b> responsable, matulungin" },
            { big: "👩‍🏫", t: "GURO", back: "<b>Tungkulin:</b> nagtuturo<br><b>Katangian:</b> matiyaga, mapagmahal" },
            { big: "🎓", t: "PROPESOR", back: "<b>Tungkulin:</b> nagtuturo sa kolehiyo<br><b>Katangian:</b> maalam, masipag" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Paghawan ng balakid:</b> Alamin ang kahulugan ng mga <b>magagalang na katawagan</b>.");
          mcqSeries(b, [
            { pre: "Si <u>Binibini</u> Joy Tan ang aming guro.", q: "Sino ang tinatawag na <b>binibini</b>?", oneCol: true, opts: ["Babaeng wala pang asawa", "Babaeng may asawa", "Lalaking guro"], a: 0, ex: "<b>Binibini</b> — magalang na tawag sa <b>babaeng wala pang asawa</b>." },
            { pre: "Si <u>Ginang</u> Rosa ang may-ari ng laundry.", q: "Sino ang tinatawag na <b>ginang</b>?", oneCol: true, opts: ["Babaeng may asawa", "Batang babae", "Lalaking may asawa"], a: 0, ex: "<b>Ginang</b> — magalang na tawag sa <b>babaeng may asawa</b>." },
            { pre: "Si <u>Kapitan</u> Reyes ang namumuno sa barangay.", q: "Ano ang ginagawa ng <b>kapitan</b>?", oneCol: true, opts: ["Namumuno sa barangay", "Nanggagamot", "Nagluluto"], a: 0, ex: "Ang <b>kapitan</b> ang <b>pinuno ng barangay</b>." },
            { pre: "Nagpatingin ako sa <u>doktor</u>.", q: "Ano ang ginagawa ng <b>doktor</b>?", oneCol: true, opts: ["Nanggagamot ng maysakit", "Nagtatayo ng bahay", "Nagtitinda sa palengke"], a: 0, ex: "Ang <b>doktor</b> ay <b>manggagamot</b>." },
            { pre: "Humingi ng payo si Tatay sa isang <u>attorney</u>.", q: "Sino ang <b>attorney</b>?", oneCol: true, opts: ["Abogado — tagapayo sa batas", "Inhinyero", "Nars"], a: 0, ex: "Ang <b>attorney</b> ay <b>abogado</b> — eksperto sa batas." },
          ], "Balakid", () => {
            b.appendChild(el("div", "note", "🙏 <b>Paggalang:</b> Ginagamit natin ang mga katawagang ito bilang <b>paggalang</b> sa kanilang <b>propesyon at tungkulin</b>."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating mga <b>layunin</b> ngayong araw:");
          const ul = el("ul", "obj-list");
          [
            "💬 Magagamit ang <b>high frequency words</b> sa pag-uusap tungkol sa <b>katuwang sa pamayanan</b>.",
            "✂️ Matutukoy ang <b>buong anyo at kahulugan</b> ng mga <b>salitang dinaglat</b>.",
            "🗣️ Mababasa nang <b>wasto</b> ang mga natutuhang salita.",
            "✏️ Maisusulat nang <b>maayos at wasto</b> ang daglat at buong anyo nito.",
            "📝 Makabubuo ng <b>maiikling pangungusap</b> gamit ang salitang dinaglat.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pagbasa sa Mahahalagang Pag-unawa", title: TEXT_TITLE,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Basahin natin nang may <b>tatas</b> ang tekstong <b>“Katuwang sa Pamayanan.”</b> Habang nagbabasa, <b>i-tap ang bawat daglat</b> para maitala ito sa ating <b>Talaan</b>! 📝");
      why(body, "Sa pagtatala, <b>napapansin natin</b> kung gaano kadalas ginagamit ang mga daglat sa tunay na teksto — at <b>nasasanay tayong basahin</b> ang buong anyo nila.");
      const talaan = el("div", "tl-box", `<div class="tl-head">📝 TALAAN NG MGA DAGLAT <span class="tl-count">0 / 10</span></div><div class="tl-list"></div>`);
      const holder = el("div");
      body.appendChild(holder);
      body.appendChild(talaan);
      const found = new Set();
      const TOTAL = 10;
      let i = 0;
      let partDone = false;
      const part = () => {
        holder.innerHTML = "";
        const P = TEXT_PARTS[i], M = READ_MODES[P.mode];
        const st = el("div", "story");
        if (i === 0) st.innerHTML = `<div class="story-title">${TEXT_TITLE}</div><div class="story-author">${TEXT_AUTHOR}</div>`;
        const html = P.text.replace(/\[\[(.+?)\]\]/g, (m, d) => `<button class="dg-chip${found.has(d) ? " got" : ""}" data-d="${d}">${d}</button>`);
        st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${TEXT_PARTS.length}</span>
          <div class="read-mode ${P.mode}">${M.b}</div>
          <div class="story-art">${P.art}</div><p>${html}</p>`;
        holder.appendChild(st);
        owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
        const need = [...st.querySelectorAll(".dg-chip")];
        const checkPart = () => {
          if (partDone) return;
          if (need.every(c => c.classList.contains("got"))) {
            partDone = true;
            if (i < TEXT_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; partDone = false; part(); });
            else finish();
          }
        };
        need.forEach(c => c.onclick = () => {
          if (c.classList.contains("got")) return;
          const d = c.dataset.d, D = DAGLAT.find(x => x.d === d);
          sfx("correct"); c.classList.add("got");
          if (!found.has(d)) {
            found.add(d);
            talaan.querySelector(".tl-list").appendChild(el("div", "tl-item", `<b>${d}</b> = ${D.f}`));
            talaan.querySelector(".tl-count").textContent = `${found.size} / ${TOTAL}`;
          }
          checkPart();
        });
        if (!need.length) checkPart();
        setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      const finish = () => {
        setDone("lecture_done");
        say(body, "owl", "natatawa", "🎉 Naitala mo ang <b>lahat ng daglat</b>! Sagutin natin ang ilang tanong.");
        mcqSeries(body, [
          { q: "👥 <b>Sino-sino</b> ang katuwang sa pamayanan na nabanggit?", oneCol: true,
            opts: ["Kapitan, kalihim, abogado, guro, pari, propesor, at inhinyero", "Mga manlalaro at mang-aawit", "Mga tindero sa palengke lamang"], a: 0,
            ex: "Nabanggit sina <b>Kgg. Kap. Leo</b>, ang kaniyang <b>Sec.</b>, <b>Atty. Gabby</b>, at <b>Bb. Gomez</b> — at ang mga pangarap ng magkakaibigan: <b>Pari, Prof.,</b> at <b>Engr.</b>" },
          { q: "✂️ Ano ang tawag sa <b>pinaikling salita</b> tulad ng <b>Dr.</b> at <b>Kap.</b>?", opts: ["Salitang dinaglat (daglat)", "Salitang-ugat", "Pang-angkop"], a: 0,
            ex: "Tinatawag itong <b>salitang dinaglat</b> o <b>daglat</b>." },
          { q: "💛 <b>Bakit mahalaga</b> ang mga katuwang sa pamayanan?", oneCol: true,
            opts: ["Dahil sila ang tumutulong para maging ligtas, malusog, at maayos ang pamayanan", "Dahil sila ang pinakamayaman", "Dahil wala silang ginagawa"], a: 0,
            ex: "Sila ang <b>naglilingkod</b> para sa kapakanan ng lahat." },
        ], "Tanong", () => complete());
      };
      part();
    } },

  // ---------------------------------------------------------------- 3
  { icon: "✂️", kicker: "Pagpapaunlad at Pagpapalalim", title: "Ano ang Pagdadaglat?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Makinig mabuti — ito ang <b>pinakamahalagang bahagi</b> ng aralin ngayon! ✂️");
          b.appendChild(el("div", "def-card", "✂️ Ang <b>PAGDADAGLAT</b> ay <b>pagpapaikli</b> ng salita o parirala<br>sa pamamagitan ng <b>piling titik o bahagi</b> nito."));
          b.appendChild(el("div", "dg-demo", `<span class="full">D<i>o</i>KT<i>o</i>R</span><span class="arrow">➜</span><span class="short">Dr.</span>`));
          why(b, "Ginagamit ang daglat para <b>makatipid sa espasyo at oras</b> sa pagsulat — sa mga karatula, resibo, liham, at balita. Kapag alam natin ang buong anyo, <b>maiintindihan natin</b> ang binabasa.");
          say(b, "owl", "masaya", "May <b>tatlong tuntunin</b> sa pagsulat ng daglat. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "🔠", t: "MALAKING TITIK", back: "Nagsisimula sa <b>malaking titik</b>.<br>✅ <b>Dr.</b> &nbsp; ❌ dr." },
            { big: "⚫", t: "MAY TULDOK", back: "Laging may <b>tuldok (.)</b> sa hulihan.<br>✅ <b>Kap.</b> &nbsp; ❌ Kap" },
            { big: "👤", t: "KASAMA ANG PANGALAN", back: "Ang titulo ay ginagamit <b>kasama ng pangalan</b>.<br>✅ <b>Dr. Santos</b>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Narito ang ating <b>tsart ng daglat at buong anyo</b>. Basahin natin nang sabay-sabay — <b>daglat</b>, saka <b>buong anyo</b>!");
          b.appendChild(el("div", "dg-chart", DAGLAT.map(D => `<div class="dg-row"><span class="dg-e">${D.e}</span><b>${D.d}</b><span>${D.f}</span><small>${D.note}</small></div>`).join("")));
          say(b, "owl", "masaya", "Subukan natin! <b>Isulat ang buong anyo</b> — piliin ang tamang sagot:");
          mcqSeries(b, [
            { pre: "<b>Dr.</b>", q: "Buong anyo:", opts: ["Doktor", "Direktor", "Drayber"], a: 0, ex: "<b>Dr. = Doktor</b>" },
            { pre: "<b>Engr.</b>", q: "Buong anyo:", opts: ["Inhinyero", "Ingles", "Enero"], a: 0, ex: "<b>Engr. = Inhinyero</b>" },
            { pre: "<b>Atty.</b>", q: "Buong anyo:", opts: ["Abogado", "Alkalde", "Artista"], a: 0, ex: "<b>Atty. = Abogado (Attorney)</b>" },
            { pre: "<b>Prof.</b>", q: "Buong anyo:", opts: ["Propesor", "Prinsipal", "Pulis"], a: 0, ex: "<b>Prof. = Propesor</b>" },
            { pre: "<b>Gng.</b>", q: "Buong anyo:", opts: ["Ginang", "Ginoo", "Guro"], a: 0, ex: "<b>Gng. = Ginang</b>" },
            { pre: "<b>Bb.</b>", q: "Buong anyo:", opts: ["Binibini", "Barangay", "Bata"], a: 0, ex: "<b>Bb. = Binibini</b>" },
          ], "Buong Anyo", () => {
            b.appendChild(el("div", "note", "📅 May daglat din ang mga <b>araw</b> at <b>buwan</b>!<br><b>Lun.</b> = Lunes · <b>Biy.</b> = Biyernes · <b>Sab.</b> = Sabado · <b>Ene.</b> = Enero · <b>Ago.</b> = Agosto · <b>Dis.</b> = Disyembre"));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Gawain", title: "Buoin Mo · Daglatin Mo Ako · Igrupo Mo Ako", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkat 1 — “Buoin Mo!”</b> 🧩 Itugma ang bawat <b>daglat</b> sa <b>buong salita</b> nito.");
          why(b, "Tatlong paraan ng pagsasanay: <b>buuin</b> ang daglat, <b>daglatin</b> ang buong salita, at <b>igrupo</b> ang mga daglat — para <b>makilala natin sila mula sa lahat ng direksiyon</b>!");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 1 · Buoin Mo"));
          tapPair(b, [
            { a: "Kgg.", b: "Kagalang-galang" }, { a: "Kap.", b: "Kapitan" }, { a: "Sec.", b: "Kalihim" },
            { a: "Brgy.", b: "Barangay" }, { a: "Mla.", b: "Maynila" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pangkat 2 — “Daglatin Mo Ako!”</b> ✂️ Basahin ang talata. Piliin ang <b>tamang daglat</b> ng bawat <b>naka-highlight</b> na salita.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 2 · Daglatin Mo Ako"));
          b.appendChild(el("div", "story", `<p>Si <mark>Doktor</mark> Lopez ay nakatira sa <mark>Barangay</mark> Maligaya. Tuwing <mark>Lunes</mark>, tinutulungan niya si <mark>Kapitan</mark> Ramos sa health center. Noong <mark>Agosto</mark>, bumisita sila sa <mark>Maynila</mark>.</p>`));
          mcqSeries(b, [
            { pre: "<mark>Doktor</mark> Lopez", q: "Daglat:", opts: ["Dr.", "Dok.", "dr"], a: 0, ex: "<b>Doktor ➜ Dr.</b>" },
            { pre: "<mark>Barangay</mark> Maligaya", q: "Daglat:", opts: ["Brgy.", "Bgy", "brgy."], a: 0, ex: "<b>Barangay ➜ Brgy.</b>" },
            { pre: "Tuwing <mark>Lunes</mark>", q: "Daglat:", opts: ["Lun.", "Lu.", "lun"], a: 0, ex: "<b>Lunes ➜ Lun.</b>" },
            { pre: "<mark>Kapitan</mark> Ramos", q: "Daglat:", opts: ["Kap.", "Kpt", "kap."], a: 0, ex: "<b>Kapitan ➜ Kap.</b>" },
            { pre: "Noong <mark>Agosto</mark>", q: "Daglat:", opts: ["Ago.", "Agt", "ago"], a: 0, ex: "<b>Agosto ➜ Ago.</b>" },
            { pre: "sa <mark>Maynila</mark>", q: "Daglat:", opts: ["Mla.", "Myn.", "mla"], a: 0, ex: "<b>Maynila ➜ Mla.</b>" },
          ], "Daglatin", () => {
            b.appendChild(el("div", "note", "💡 Pansinin: ang maling sagot ay <b>walang tuldok</b> o <b>maliit ang unang titik</b>. Tandaan ang dalawang tuntunin!"));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pangkat 3 — “Igrupo Mo Ako!”</b> 🗂️ Ilagay ang bawat daglat sa tamang grupo: <b>katungkulan, titulo, araw,</b> o <b>buwan</b>.");
          b.appendChild(el("span", "group-badge", "👥 Pangkat 3 · Igrupo Mo Ako"));
          sortBins(b, [
            { t: "Kap.", bin: 0 }, { t: "Sec.", bin: 0 },
            { t: "Dr.", bin: 1 }, { t: "Atty.", bin: 1 }, { t: "Engr.", bin: 1 }, { t: "Bb.", bin: 1 },
            { t: "Lun.", bin: 2 }, { t: "Biy.", bin: 2 },
            { t: "Ene.", bin: 3 }, { t: "Dis.", bin: 3 },
          ], ["🏛️ Katungkulan", "🎓 Titulo", "📅 Araw", "🗓️ Buwan"], () => {
            b.appendChild(el("div", "remember-card", `
              <div>🏛️ <b>Katungkulan</b> — posisyon sa pamahalaan o samahan (Kap., Sec.)</div>
              <div>🎓 <b>Titulo</b> — propesyon o magalang na tawag (Dr., Atty., Engr., Bb., Gng.)</div>
              <div>📅 <b>Araw</b> (Lun., Biy.) · 🗓️ <b>Buwan</b> (Ene., Dis.)</div>`));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Lahat ng pangkat:</b> Gamitin ang isang daglat sa <b>sariling pangungusap</b>! Susuriin ko kung <b>wasto</b> ang pagkakasulat. ✏️");
          b.appendChild(el("div", "task-help", `<div><b>📝 Halimbawa:</b> “Si <b>Dr.</b> Santos ay nanggagamot sa health center.”</div>`));
          const ta = el("input", "hw-in wide"); ta.placeholder = "Si Kap. … / Si Engr. …";
          b.appendChild(ta);
          const fb = el("div", "feedback");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-check", "✔ Suriin ang Pangungusap");
          btn.onclick = () => {
            const s = ta.value.trim();
            const D = DAGLAT.find(x => new RegExp(`(^|\\s)${x.d.replace(".", "\\.")}(\\s|$)`).test(s)) || DAGLAT.find(x => new RegExp(`(^|\\s)${x.d.replace(".", "")}(\\s|$)`, "i").test(s));
            const err = D ? checkDaglatSentence(s, D.d) : "Gumamit ng isang daglat mula sa tsart (hal. Dr., Kap., Engr.).";
            if (err) { sfx("wrong"); fb.className = "feedback bad"; fb.innerHTML = "❌ " + err; return; }
            sfx("correct"); btn.remove(); ta.disabled = true;
            fb.className = "feedback good"; fb.innerHTML = `✅ Wasto! Ginamit mo ang <b>${D.d}</b> (<b>${D.f}</b>) nang may malaking titik at tuldok.`;
            done();
          };
          row.appendChild(btn); b.appendChild(row); b.appendChild(fb);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✏️", kicker: "Gawain", title: "Daglat at Buong Anyo",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gawain: “Daglat at Buong Anyo.”</b> Sa <b>pares</b>, pagtambalin ang <b>word cards</b> ng daglat at buong anyo.");
          why(b, "Sa pagtatambal, <b>nasasanay ang ating mata</b> na makita agad ang buong anyo ng daglat — kaya hindi na tayo malilito kapag nakita ito sa tunay na buhay.");
          tapPair(b, [
            { a: "Bb.", b: "Binibini" }, { a: "Gng.", b: "Ginang" }, { a: "Dr.", b: "Doktor" },
            { a: "Engr.", b: "Inhinyero" }, { a: "Atty.", b: "Abogado" }, { a: "Prof.", b: "Propesor" },
          ], () => { owlSay("natatawa", "🎉 Mahusay na pagtatambal!"); done(); });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ngayon, <b>pumili ng dalawang daglat</b> at gamitin ang bawat isa sa <b>sariling pangungusap</b>.");
          b.appendChild(el("div", "note", "✏️ <b>Gabay:</b> <b>Malaking titik</b> sa simula ng daglat, <b>tuldok</b> sa hulihan, at <b>pangalan</b> pagkatapos. Hal. “Si <b>Engr.</b> Lim ay gumawa ng tulay.”"));
          const opts = ["Bb.", "Gng.", "Dr.", "Kap.", "Engr.", "Atty.", "Prof.", "Brgy.", "Mla."];
          const chips = el("div", "chips"); b.appendChild(chips);
          const area = el("div"); b.appendChild(area);
          const picked = [];
          opts.forEach(d => {
            const c = el("button", "chip", d);
            c.onclick = () => {
              if (picked.length >= 2 || c.classList.contains("on")) return;
              sfx("pop"); c.classList.add("on"); picked.push(d);
              if (picked.length === 2) build();
            };
            chips.appendChild(c);
          });
          const build = () => {
            const rows = picked.map(d => {
              const D = DAGLAT.find(x => x.d === d);
              const box = el("div", "go-box");
              box.innerHTML = `<div class="go-k">${d} = ${D.f}</div>`;
              const t = el("input", "hw-in"); t.placeholder = d === "Mla." ? "Nakatira kami sa Mla." : `Si ${d} …`;
              const fb = el("div", "feedback");
              box.appendChild(t); box.appendChild(fb); area.appendChild(box);
              return { d, t, fb };
            });
            const row = el("div", "btn-row");
            const btn = el("button", "btn btn-next", "✅ Suriin at Tapusin");
            btn.onclick = () => {
              let ok = true;
              rows.forEach(R => {
                const err = checkDaglatSentence(R.t.value, R.d);
                if (err) { ok = false; R.fb.className = "feedback bad"; R.fb.innerHTML = "❌ " + err; }
                else { R.fb.className = "feedback good"; R.fb.innerHTML = "✅ Wasto!"; }
              });
              if (!ok) { sfx("wrong"); return; }
              sfx("correct"); btn.disabled = true; rows.forEach(R => R.t.disabled = true);
              localStorage.setItem(K("gawain"), JSON.stringify(rows.map(R => ({ d: R.d, s: R.t.value.trim() }))));
              setDone("gawain_done");
              owlSay("natatawa", "Napakahusay! 🎉 Wasto ang iyong <b>tuldok</b> at <b>malaking titik</b>!");
              done();
            };
            row.appendChild(btn); area.appendChild(row);
            scrollDown(body);
          };
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "Isulat ang Buong Anyo",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL.
      // Susi: 1-Doktor Santos, 2-Binibini Cruz, 3-Kapitan Leo, 4-Inhinyero Lopez, 5-Barangay Ligaya
      const QUIZ = [
        { q: "Dr. Santos", key: "Doktor Santos", w: ["doktor"] },
        { q: "Bb. Cruz", key: "Binibini Cruz", w: ["binibini"] },
        { q: "Kap. Leo", key: "Kapitan Leo", w: ["kapitan"] },
        { q: "Engr. Lopez", key: "Inhinyero Lopez", w: ["inhinyero", "enhinyero", "engineer"] },
        { q: "Brgy. Ligaya", key: "Barangay Ligaya", w: ["barangay"] },
      ];
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Isulat ang <b>buong anyo</b> ng salitang dinaglat. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Isulat ang buong anyo ng salitang dinaglat.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / ${QUIZ.length}`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const ins = QUIZ.map((Q, i) => {
        const item = el("div", "quiz-item");
        item.appendChild(el("div", "quiz-q", `<span class="qn">${i + 1}.</span> <b>${Q.q}</b>`));
        const t = el("input", "hw-in wide"); t.placeholder = "Isulat ang buong anyo…";
        t.oninput = () => {
          item.classList.toggle("answered", !!t.value.trim());
          const n = ins.filter(x => x.value.trim()).length;
          progress.textContent = `Nasagutan: ${n} / ${QUIZ.length}`;
          submit.disabled = n < QUIZ.length;
        };
        item.appendChild(t); item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
        return t;
      });
      body.appendChild(sheet); body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        QUIZ.forEach((Q, i) => {
          const t = ins[i], fb = t.parentElement.querySelector(".feedback");
          t.disabled = true;
          const v = t.value.toLowerCase().replace(/[^a-zñ\s-]/g, " ");
          const ok = Q.w.some(w => v.includes(w)) && !/\b(dr|bb|kap|engr|brgy)\b/.test(v);
          if (ok) { score++; fb.className = "feedback good"; fb.innerHTML = `✅ Tama! <b>${Q.key}</b>`; }
          else { fb.className = "feedback bad"; fb.innerHTML = `❌ Ang buong anyo ay <b>${Q.key}</b>`; }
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
          <div class="sub-text">Susi sa Pagwawasto: 1-Doktor Santos, 2-Binibini Cruz, 3-Kapitan Leo, 4-Inhinyero Lopez, 5-Barangay Ligaya</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Balikan ang <b>tsart ng daglat</b> at subukan ang dagdag na pagsasanay.`);
        if (score >= 3) launchConfetti();
        // Mini-drill (DLL: dagdag na word cards at mini-drill para sa madalas ipagkamali)
        if (score < QUIZ.length) {
          const extra = el("div", "extra-box");
          extra.appendChild(el("div", "task-head", "🔁 MINI-DRILL: WORD CARDS"));
          extra.appendChild(el("div", "sub-text", "Sanayin pa ang mga daglat na madalas mapagkamalan. (Opsiyonal)"));
          body.appendChild(extra);
          continueBtn(extra, "▶ Simulan ang Mini-drill", () => {
            tapPair(extra, [
              { a: "Dr.", b: "Doktor" }, { a: "Bb.", b: "Binibini" }, { a: "Kap.", b: "Kapitan" },
              { a: "Engr.", b: "Inhinyero" }, { a: "Brgy.", b: "Barangay" },
            ], () => owlSay("natatawa", "🎉 Mahusay! Ngayon ay kilala mo na ang mga daglat na ito."));
          });
        }
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Maghanap ng Daglat",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Hahanapin mo ang daglat sa <b>tunay na buhay</b> — sa aklat, dyaryo, resibo, o karatula — para makita mong <b>ginagamit talaga</b> ang natutuhan natin.");
      panuto(body, "📋 PANUTO", [
        "Humanap sa <b>aklat, dyaryo, resibo, karatula,</b> o <b>balita</b> ng <b>tatlong salitang dinaglat</b>.",
        "Isulat ang <b>daglat</b> at subukang isulat ang <b>buong anyo</b> nito.",
        "<b>Humingi ng gabay</b> sa nakatatanda kung kailangan.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const rows = [];
      for (let i = 0; i < 3; i++) {
        const sv = (saved.rows || [])[i] || {};
        const r = el("div", "hw-row");
        r.appendChild(el("span", "hw-n", `${i + 1}.`));
        const d = el("input", "hw-in sim"); d.placeholder = "Daglat (hal. St.)"; d.value = sv.d || "";
        const f = el("input", "hw-in"); f.placeholder = "Buong anyo (hal. Santo/Street)"; f.value = sv.f || "";
        r.appendChild(d); r.appendChild(f);
        body.appendChild(r); rows.push([d, f]);
      }
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const data = rows.map(([d, f]) => ({ d: d.value.trim(), f: f.value.trim() }));
        const typed = data.filter(x => x.d && x.f).length === 3;
        if (!typed && !cb.checked) { showToast("Isulat ang tatlong daglat at buong anyo, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        if (typed && data.some(x => !/\.$/.test(x.d))) { showToast("✏️ Tandaan: ang daglat ay may tuldok (.) sa hulihan!"); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ rows: data, written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        rows.flat().forEach(x => x.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>malaking titik</b> at <b>tuldok</b> sa bawat daglat. Pindutin ang <b>Tapusin</b>.");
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
    "title": "Mga Katuwang sa Pamayanan",
    "parts": [
      0,
      1
    ]
  },
  {
    "icon": "📖",
    "kicker": "Himpilan 2 · Pagbasa",
    "title": "Katuwang sa Pamayanan",
    "parts": [
      2
    ]
  },
  {
    "icon": "✂️",
    "kicker": "Himpilan 3 · Aralin",
    "title": "Ang Pagdadaglat",
    "parts": [
      3,
      4
    ]
  },
  {
    "icon": "✏️",
    "kicker": "Himpilan 4 · Gawain",
    "title": "Daglat at Buong Anyo",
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang PAGDADAGLAT: malaking titik + tuldok! Dr. = Doktor, Kap. = Kapitan, Brgy. = Barangay. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 6 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w6_d2" });
});
