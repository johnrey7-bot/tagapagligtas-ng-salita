// =====================================================================
// LINGGO 8 · ARAW 2 — "Dinaglat at Magalang na Pananalita"
// DLL Filipino 3 (MATATAG) — Ikalawang Sesyon
// Guro: Guro Zorro (fox) · Background: term2-bg
// 5 HIMPILAN:
//   1 Panimula    — jigsaw ng elemento ng kuwento; Pinoy Henyo (doktor, attorney,
//                   engineer, ginang, ginoo); magkaparis na word cards; layunin
//   2 Aralin      — "Gawad Parangal" (PANSAMANTALA) — i-tap ang dinaglat, mga tanong;
//                   pagtuklas: buong anyo ↔ dinaglat + tsart
//   3 Pagpapalalim — pagmomodelo (malaking titik, tuldok, kuwit, po/opo);
//                   gabay na pagsasanay (salungguhit + isulat ang dinaglat); aplikasyon
//   4 Gawain      — Wastong Katawagan, Wastong Paggalang + pagwawasto at pagninilay
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-A,2-C,3-B,4-D,5-A) + takdang-aralin
// =====================================================================

const WEEK_NUM = 8;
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
// NILALAMAN — LINGGO 8 · ARAW 2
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

const ABBR = [
  { full: "Ginang", ab: "Gng.", e: "👩" }, { full: "Doktor", ab: "Dr.", e: "🩺" }, { full: "Binibini", ab: "Bb.", e: "👧" },
  { full: "Engineer / Inhinyero", ab: "Engr.", e: "👷" }, { full: "Attorney", ab: "Atty.", e: "⚖️" },
  { full: "Gobernador", ab: "Gob.", e: "🏛️" }, { full: "Congressman / Kongresista", ab: "Cong.", e: "🇵🇭" }, { full: "Ginoo", ab: "G.", e: "👨" },
];

// ---------------------------------------------------------------------
// "Gawad Parangal ng mga Natatanging Kawani ng Gobyerno" — PANSAMANTALA
// Palitan ng opisyal na teksto kapag mayroon na.
// ---------------------------------------------------------------------
const GAWAD_TITLE = "Gawad Parangal ng mga Natatanging Kawani ng Gobyerno";
const GAWAD_PARAS = [
  "Noong Lunes, idinaos sa bulwagan ng munisipyo ang Gawad Parangal para sa mga natatanging kawani ng gobyerno. Si [[Gng.]] Liza Ramos ang naging tagapagsalita ng programa.",
  "Pinarangalan si [[Dr.]] Jose Reyes dahil sa libreng pagpapagamot sa mga maysakit sa barangay. Ginawaran din si [[Engr.]] Mara Cruz na nanguna sa pagpapagawa ng bagong {{tulay}}. Kinilala rin si [[Atty.]] Ben Gomez sa pagtulong sa mga mamamayang nangangailangan ng payo.",
  "Ang mga gantimpala ay inihandog ni [[Gob.]] Ana Garcia at ni [[Cong.]] Luis Santos. “Salamat po sa inyong tapat na paglilingkod,” wika ni [[Bb.]] Joy Lim, isang {{guro}} na dumalo sa programa.",
];

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Paggalang"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Dinaglat at Magalang na Pananalita",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano gamitin nang <b>magalang</b> ang mga salitang dinaglat — hakbang-hakbang! 🏷️",
  steps: [
    { h: "Bakit May Dinaglat na Katawagan?",
      html: "Ang mga katawagang <b>Dr., Atty., Engr., Bb., Gng., G.,</b> at <b>Kap.</b> ay ginagamit para <b>igalang</b> ang tao ayon sa kaniyang <b>propesyon o katungkulan</b>. Pinaikli ang mga ito para mas mabilis isulat." },
    { h: "Tatlong Tuntunin",
      list: [
        "Nagsisimula sa <b>malaking titik</b>: ✅ Dr. ❌ dr.",
        "May <b>tuldok</b> sa dulo: ✅ Gng. ❌ Gng",
        "Ginagamit <b>kasama ang pangalan</b>: ✅ Dr. Cruz ❌ “Tumawag ng Dr.”",
      ] },
    { h: "Magalang o Hindi?",
      cols: [
        { t: "🙏 Magalang", items: ["“Magandang umaga po, Dr. Cruz.”", "“Maaari po ba akong magtanong?”", "“Salamat po, Gng. Reyes.”"] },
        { t: "🚫 Hindi Magalang", items: ["“Hoy, doktor!”", "“Sagutin mo ako!”", "“Sige na, alis na.”"] },
      ] },
    { h: "Paano Maging Magalang?",
      list: ["<b>Bumati</b> muna: “Magandang umaga po.”", "Gumamit ng <b>po</b> at <b>opo</b>.", "Gamitin ang <b>titulo + apelyido</b>: Engr. Santos.", "<b>Magpasalamat</b> pagkatapos."] },
    { h: "Subukan Natin", q: "Alin ang <b>wastong</b> at <b>magalang</b> na gamit?",
      opts: ["“Magandang araw po, Atty. Santos.”", "“Hoy, Atty., halika!”", "“atty santos, sandali”"], a: 0, oneCol: true,
      ex: "May <b>pagbati</b>, <b>po</b>, at <b>wastong daglat</b> kasama ang pangalan.", hint: "Alin ang may pagbati at po?" },
    { h: "Isa Pa!", q: "Ano ang buong anyo ng <b>G.</b>?",
      opts: ["Ginoo", "Ginang", "Guro"], a: 0, ex: "<b>G. = Ginoo</b> · <b>Gng. = Ginang</b>", hint: "Para sa lalaki ang G." },
  ],
  tandaan: "Ang <b>dinaglat na katawagan</b> ay may malaking titik, tuldok, at kasama ng pangalan. Gamitin ito nang <b>magalang</b>: bumati, mag-<b>po</b> at <b>opo</b>, at magpasalamat.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🏷️", t: "Pagdadaglat", d: "Pagpapaikli ng salita gamit ang piling letra, <b>may tuldok</b> sa dulo." },
    { icon: "👩‍⚕️", t: "Mga Katawagan", d: "<b>Dr.</b> doktor · <b>Atty.</b> abogado · <b>Engr.</b> inhinyero · <b>Bb.</b> binibini · <b>Gng.</b> ginang · <b>G.</b> ginoo" },
    { icon: "📏", t: "Tuntunin", d: "Malaking titik · tuldok · kasama ng pangalan." },
    { icon: "🙏", t: "Magalang na Pananalita", d: "Bumati, gumamit ng <b>po</b> at <b>opo</b>, at magpasalamat." },
  ],
  qs: [
    { q: "Ano ang wastong daglat ng <b>Binibini</b>?", opts: ["Bb.", "Bn.", "bb"], a: 0, ex: "<b>Binibini → Bb.</b>" },
    { q: "Alin ang magalang?", oneCol: true, opts: ["“Salamat po, Gng. Reyes.”", "“Sige na.”", "“Ano ba?”"], a: 0, ex: "May <b>salamat</b> at <b>po</b>." },
    { q: "Kailan ginagamit ang daglat na <b>Dr.</b>?", oneCol: true, opts: ["Kasama ng pangalan ng doktor", "Mag-isa sa gitna ng pangungusap", "Sa simula ng bawat salita"], a: 0,
      ex: "Hal. <b>Dr. Cruz</b>." },
    { q: "Ano ang wastong daglat ng <b>Kapitan</b>?", opts: ["Kap.", "Kpt", "kap."], a: 0, ex: "<b>Kapitan → Kap.</b>" },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🧩", kicker: "Balik-aral", title: "Jigsaw ng Kuwento", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🦊 Balikan natin ang mga <b>elemento ng kuwento</b> sa isang <b>jigsaw puzzle</b>! Natatandaan mo ba ang <b>“Si Langgam at si Tipaklong”</b>?");
          why(b, "Kahapon, natutuhan natin ang <b>tauhan</b>, <b>tagpuan</b>, at <b>pangyayari</b>. Binabalikan natin ito para <b>hindi makalimutan</b>.");
          tapPair(b, [
            { a: "🧑‍🤝‍🧑 TAUHAN", b: "Si Langgam at si Tipaklong" },
            { a: "📍 TAGPUAN", b: "Sa bukid, noong tag-araw hanggang tag-ulan" },
            { a: "📈 PANGYAYARI", b: "Nag-ipon si Langgam habang naglalaro si Tipaklong" },
          ], () => {
            owlSay("natatawa", "🧩 Buo na ang jigsaw! Mahusay!");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Sa kuwento, ang mga tauhan ay may <b>magalang na pagtawag</b> sa isa't isa. Paano mo tatawagin nang magalang ang isang <b>babaeng guro na may asawa</b> na si Santos?");
          mcq(b, { q: "🙏 Alin ang <b>magalang na pagtawag</b>?", oneCol: true, opts: ["Gng. Santos", "Hoy, Santos!", "Santos lang"], answer: 0,
            explain: "Ang <b>Gng.</b> (Ginang) ay magalang na tawag sa babaeng may asawa. Ngayong araw, pag-aaralan natin ang mga ganitong <b>dinaglat</b>!",
            onDone: () => done() });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🧠", kicker: "Paglinang ng Salita", title: "Pinoy Henyo!", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Maglaro tayo ng <b>Pinoy Henyo!</b> 🧠 Basahin ang mga <b>clue</b> at hulaan ang salita. Kapag kailangan pa, pindutin ang <b>Susunod na clue</b>.");
          pinoyHenyo(b, [
            { clues: ["Tao ito.", "Nagtatrabaho sa ospital o klinika.", "Ginagamot niya ang mga maysakit."], opts: ["doktor", "engineer", "attorney"], a: 0, say: "Siya ang gumagamot sa maysakit." },
            { clues: ["Tao ito.", "Tumutulong siya sa mga usapin ng batas.", "Nagtatanggol siya sa korte."], opts: ["attorney", "doktor", "ginoo"], a: 0, say: "Siya ay abogado." },
            { clues: ["Tao ito.", "Nagdidisenyo siya ng gusali, tulay, at kalsada.", "Tinatawag din siyang inhinyero."], opts: ["engineer", "ginang", "doktor"], a: 0, say: "Siya ang nagpaplano ng mga gusali." },
            { clues: ["Magalang na tawag ito.", "Ginagamit para sa babae.", "Para sa babaeng may asawa na."], opts: ["ginang", "binibini", "ginoo"], a: 0, say: "Magalang na tawag sa babaeng may asawa." },
            { clues: ["Magalang na tawag ito.", "Ginagamit para sa lalaki."], opts: ["ginoo", "ginang", "attorney"], a: 0, say: "Magalang na tawag sa lalaki." },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gamitin natin ang mga salitang nahulaan sa <b>maikling pangungusap</b>!");
          fillBlanks(b, ["🩺 Tinitingnan ng ", { a: "doktor" }, " ang aking lagnat. ⚖️ Ang ", { a: "attorney" }, " ay nagtatanggol sa korte. 👷 Ang ", { a: "engineer" }, " ang nagplano ng bagong tulay. 👩 Si ", { a: "Ginang" }, " Reyes ay aming guro. 👨 Si ", { a: "Ginoong" }, " Cruz ang aming punong-guro."],
            ["doktor", "attorney", "engineer", "Ginang", "Ginoong"], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tingnan ang mga <b>magkaparis na word card</b>. I-tap ang bawat isa! Ano ang <b>napansin</b> mo sa anyo ng mga salita?");
          flipCards(b, ABBR.slice(0, 6).map(A => ({ big: A.e, t: A.full.toUpperCase(), back: `<span class="abbr-big">${A.ab}</span>` })), () => {
            mcq(b, { q: "🔍 Ano ang <b>napansin</b> mo sa anyo ng mga salita sa likod ng kard?", oneCol: true,
              opts: ["Pinaikli ang salita, nagsisimula sa malaking titik, at may tuldok sa dulo", "Mas humaba ang salita", "Walang pagbabago"], answer: 0,
              explain: "Iyan ang <b>salitang dinaglat</b>! 🏷️", onDone: () => {
                b.appendChild(el("div", "def-card", "🎯 “<b>Matututuhan nating basahin, isulat, at gamitin nang magalang ang mga salitang dinaglat.</b>” 🏷️"));
                const ul = el("ul", "obj-list");
                [
                  "🔤 Matutukoy ang mga <b>sight word</b> at kahulugan ng salita ayon sa <b>konteksto</b>.",
                  "🏷️ Matutukoy ang <b>buong anyo</b> at <b>dinaglat na anyo</b> ng mga katawagang ngalan.",
                  "✍️ Mababasa at maisusulat nang <b>wasto</b> ang mga salitang dinaglat.",
                  "🙏 Makagagamit ng <b>magagalang na pagbati at ekspresyon</b> sa pormal na sitwasyon.",
                  "💬 Makabubuo ng <b>malinaw na pangungusap</b> gamit ang angkop na katawagan.",
                ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
                b.appendChild(ul);
                done();
              } });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🏅", kicker: "Pagbasa ng Maikling Teksto", title: "Gawad Parangal",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang talata tungkol sa <b>Gawad Parangal</b>. 🏅 Habang nagbabasa, <b>i-tap ang lahat ng salitang dinaglat</b>!");
          why(b, "Sa mga <b>pormal na programa</b>, ginagamit ang mga <b>dinaglat na katawagan</b> bilang <b>paggalang</b> sa propesyon at tungkulin ng tao.");
          tapWords(b, { title: `🏅 ${GAWAD_TITLE}`, paras: GAWAD_PARAS, done: "🎉 Nahanap mo ang <b>pitong dinaglat</b>: Gng., Dr., Engr., Atty., Gob., Cong., at Bb.!" }, () => {
            setDone("lecture_done");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Sagutin natin ang mga tanong tungkol sa talata.");
          mcqSeries(b, [
            { q: "🎤 Sino ang <b>tagapagsalita</b> ng programa?", opts: ["Gng. Liza Ramos", "Dr. Jose Reyes", "Gob. Ana Garcia"], a: 0, ex: "Si <b>Gng. Liza Ramos</b> ang tagapagsalita." },
            { q: "🏅 Sino-sino ang mga <b>pinarangalan</b>?", oneCol: true, opts: ["Dr. Jose Reyes, Engr. Mara Cruz, at Atty. Ben Gomez", "Gob. Ana Garcia at Cong. Luis Santos", "Bb. Joy Lim lamang"], a: 0, ex: "Pinarangalan sina <b>Dr. Reyes</b>, <b>Engr. Cruz</b>, at <b>Atty. Gomez</b>." },
            { q: "🎁 Sino ang <b>naghandog</b> ng gantimpala?", oneCol: true, opts: ["Gob. Ana Garcia at Cong. Luis Santos", "Gng. Liza Ramos", "Dr. Jose Reyes"], a: 0, ex: "Inihandog ang gantimpala ni <b>Gob. Garcia</b> at ni <b>Cong. Santos</b>." },
          ], "Tanong", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🏷️", kicker: "Pagtuklas sa Konsepto", title: "Buong Anyo at Dinaglat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Suriin natin ang mga <b>katawagan</b>. Itapat ang bawat <b>dinaglat</b> sa <b>buong anyo</b> nito!");
          tapPair(b, ABBR.slice(0, 7).map(A => ({ a: `${A.e} ${A.ab}`, b: A.full })), () => {
            b.appendChild(el("div", "def-card", "🏷️ Ang <b>PAGDADAGLAT</b> ay <b>pagpapaikli ng salita</b> gamit ang <b>piling letra</b> nito, at <b>karaniwang may tuldok (.)</b> sa dulo."));
            const tbl = el("div", "abbr-chart", `<div class="ac-h">Buong Anyo</div><div class="ac-h">Dinaglat</div>` +
              ABBR.map(A => `<div>${A.e} ${A.full}</div><div><b>${A.ab}</b></div>`).join(""));
            b.appendChild(tbl);
            b.appendChild(el("div", "remember-card", `
              <div>🔠 Nagsisimula sa <b>malaking titik</b>: <b>Dr.</b> hindi <s>dr.</s></div>
              <div>⚫ May <b>tuldok</b> sa dulo: <b>Gng.</b> hindi <s>Gng</s></div>
              <div>👤 Ginagamit lamang kasama ang <b>pangalan</b>: <b>Dr. Cruz</b> ✅ · “Tumawag ng <s>Dr.</s>” ❌</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🗣️", kicker: "Pagmomodelo at Gabay na Pagsasanay", title: "Magalang na Pangungusap",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Pakinggan kung paano ginagamit ang dinaglat sa <b>magalang na pangungusap</b>. Pansinin ang mga <b>may kulay</b>!");
          b.appendChild(el("div", "model-sent", `“<span class="m-cap">M</span>agandang umaga <span class="m-po">po</span><span class="m-comma">,</span> <span class="m-abbr">G.</span> Larry Beltran<span class="m-dot">.</span>”`));
          b.appendChild(el("div", "model-sent", `“<span class="m-cap">M</span>aaari <span class="m-po">po</span> ba kaming makiraan<span class="m-comma">,</span> <span class="m-abbr">Bb.</span> Joan Valdez?”`));
          b.appendChild(el("div", "legend-row", `<span class="m-cap">Malaking titik</span> <span class="m-abbr">Dinaglat na may tuldok</span> <span class="m-comma">Kuwit</span> <span class="m-po">po / opo</span>`));
          mcq(b, { q: "🤔 Bakit may <b>kuwit (,)</b> bago ang pangalan?", oneCol: true, opts: ["Dahil tinatawag natin ang taong kinakausap", "Dahil mahaba ang pangungusap", "Dahil walang dahilan"], answer: 0,
            explain: "Ginagamitan ng <b>kuwit</b> ang pangalan ng taong <b>tinatawag</b> o kinakausap.", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Gabay na Pagsasanay:</b> I-tap (salungguhitan) ang <b>katawagang ngalan</b> sa bawat pangungusap!");
          tapWords(b, { title: "✏️ Salungguhitan ang Katawagan", paras: [
            "1. Si [[Ginang]] Santos ay nagtuturo ng {{Filipino}}.",
            "2. Ginamot ni [[Doktor]] Ramirez ang aking {{ubo}}.",
            "3. Si [[Ginoong]] Sampilo ang aming {{kapitbahay}}.",
            "4. Si [[Engineer]] Mara ang nagplano ng {{paaralan}}.",
            "5. Bumisita si [[Gobernador]] Garcia sa aming {{bayan}}.",
            "6. Tumulong si [[Attorney]] Gomez sa aking {{lolo}}.",
          ], done: "🎉 Nahanap mo ang anim na katawagan!" }, () => {
            say(b, "owl", "kalmado", "Ngayon, <b>isulat ang dinaglat na anyo</b>! Tandaan: <b>malaking titik</b> at <b>tuldok</b>.");
            typeAbbrev(b, [
              { q: "Ginang Santos", ans: "Gng. Santos" }, { q: "Doktor Ramirez", ans: "Dr. Ramirez" }, { q: "Ginoong Sampilo", ans: "G. Sampilo" },
              { q: "Engineer Mara", ans: "Engr. Mara" }, { q: "Gobernador Garcia", ans: "Gob. Garcia" }, { q: "Attorney Gomez", ans: "Atty. Gomez" },
            ], () => {
              owlSay("natatawa", "🎉 Napakahusay! Tama ang lahat ng iyong dinaglat!");
              done();
            });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "💬", kicker: "Aplikasyon", title: "Magalang sa Bawat Sitwasyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Aplikasyon:</b> Piliin ang <b>pinakamagalang</b> na pangungusap para sa bawat sitwasyon. 🙏");
          mcqSeries(b, [
            { pre: "👩‍🏫 Magtatanong ka sa iyong guro na si Ginang Reyes.", q: "Ano ang sasabihin mo?", oneCol: true,
              opts: ["Magandang umaga po, Gng. Reyes. Maaari po ba akong magtanong?", "Hoy, Reyes, may tanong ako!", "Teacher, sagutin mo ito."], a: 0, ex: "May <b>pagbati</b>, <b>po</b>, at wastong <b>Gng.</b>" },
            { pre: "🩺 Kakausapin mo si Doktor Lim sa klinika.", q: "Ano ang sasabihin mo?", oneCol: true,
              opts: ["Dr. Lim, masakit po ang aking tiyan.", "Doc, bilisan mo!", "Ikaw, tingnan mo ako."], a: 0, ex: "Wastong <b>Dr.</b> at may <b>po</b>." },
            { pre: "🏛️ Babatiin mo si Gobernador Garcia sa programa.", q: "Ano ang sasabihin mo?", oneCol: true,
              opts: ["Magandang hapon po, Gob. Garcia!", "Uy, Gob!", "Garcia, halika!"], a: 0, ex: "Magalang na <b>pagbati</b> gamit ang <b>Gob.</b>" },
            { pre: "📚 Hihingi ka ng tulong sa librarian na si Binibining Cruz.", q: "Ano ang sasabihin mo?", oneCol: true,
              opts: ["Bb. Cruz, maaari po ba ninyo akong tulungang humanap ng aklat?", "Hanapin mo nga ang aklat ko.", "Cruz, nasaan ang aklat?"], a: 0, ex: "May <b>Bb.</b>, <b>po</b>, at <b>magalang na pakiusap</b>." },
          ], "Sitwasyon", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ikaw naman! Sumulat ng <b>sariling magalang na pangungusap</b> para sa isang sitwasyon. Maaari rin itong gawin bilang <b>role-play</b> sa klase. 🎭");
          b.appendChild(el("div", "task-help", `<div><b>💬 Sentence frame:</b> “Magandang ______ po, ______. Maaari po ba ______?”</div>`));
          const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "Magandang umaga po, Dr. …";
          b.appendChild(ta);
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎭 Naisagawa na namin ito bilang role-play`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na");
          btn.onclick = () => {
            const v = ta.value.trim();
            if (!v && !cb.checked) { showToast("Sumulat ng pangungusap, o lagyan ng tsek kung naisagawa na."); return; }
            if (v && !/\bpo\b|\bopo\b/i.test(v)) owlSay("nag-iisip", "💡 Mungkahi: Idagdag ang <b>po</b> para mas magalang!");
            localStorage.setItem(K("aplikasyon"), JSON.stringify({ text: v, roleplay: cb.checked }));
            sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Wastong Katawagan, Wastong Paggalang",
    render(body, complete) {
      const PEOPLE = [
        { e: "👩‍🏫", who: "Ginang Reyes (guro)", ab: "Gng. Reyes" },
        { e: "🩺", who: "Doktor Santos (manggagamot)", ab: "Dr. Santos" },
        { e: "👷", who: "Engineer Lopez (inhinyero)", ab: "Engr. Lopez" },
        { e: "⚖️", who: "Attorney Cruz (abogado)", ab: "Atty. Cruz" },
        { e: "📚", who: "Binibining Dela Cruz (librarian)", ab: "Bb. Dela Cruz" },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Gawain: “Wastong Katawagan, Wastong Paggalang.”</b> ✏️ Narito ang <b>limang larawan</b> ng tao at propesyon. Una, ipares ang <b>buong katawagan</b> sa <b>dinaglat na anyo</b>!");
          why(b, "Ipinapakita natin ang <b>paggalang sa propesyon at tungkulin</b> ng bawat tao sa pamamagitan ng <b>wastong pagtawag</b>.");
          tapPair(b, PEOPLE.map(P => ({ a: `${P.e} ${P.who}`, b: P.ab })), () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, bumuo ng <b>magalang na pangungusap</b> para sa bawat isa!");
          const ins = PEOPLE.map(P => {
            const r = el("div", "hud-row"); r.appendChild(el("span", "hud-tag", `${P.e} ${P.ab}`));
            const t = el("input", "hw-in"); t.placeholder = `Magandang araw po, ${P.ab}…`; r.appendChild(t); b.appendChild(r); return t;
          });
          b.appendChild(el("div", "task-help", `<div><b>📋 Checklist ng guro:</b> 🏷️ wastong katawagan · ⚫ tuldok · 🔠 malaking titik · 🙏 po/opo</div>
            <div><b>🗂️ Maaari ring:</b> word cards · sentence frame · oral response · role-play</div>`));
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nagawa ko na ito sa papel / nang pasalita`);
          b.appendChild(chk); const cb = chk.querySelector("input");
          const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking Gawain");
          btn.onclick = () => {
            const n = ins.filter(t => t.value.trim()).length;
            if (n < 5 && !cb.checked) { showToast("Sumulat ng pangungusap para sa lahat ng lima, o lagyan ng tsek kung nasa papel na."); return; }
            localStorage.setItem(K("gawain"), JSON.stringify({ d: ins.map(t => t.value.trim()), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
            setDone("gawain_done");
            owlSay("natatawa", "Napakagaling! 🎉 Susuriin ng guro ang <b>katawagan, tuldok, malaking titik,</b> at <b>po/opo</b>.");
            done();
          };
          row.appendChild(btn); b.appendChild(row);
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🔍", kicker: "Pagwawasto at Pagninilay", title: "Hanapin ang Mali!",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pagwawasto:</b> Bago ang pagsusulit, ayusin natin ang mga <b>karaniwang pagkakamali</b>! Ano ang <b>mali</b> sa bawat pangungusap?");
          mcqSeries(b, [
            { pre: "❌ “magandang umaga po, Dr. Cruz.”", q: "Ano ang mali?", opts: ["Walang malaking titik sa simula", "Walang po", "Mali ang dinaglat"], a: 0, ex: "Nagsisimula sa <b>malaking titik</b> ang pangungusap: <b>M</b>agandang…" },
            { pre: "❌ “Magandang hapon po, Gng Reyes.”", q: "Ano ang mali?", opts: ["Walang tuldok ang Gng", "Walang kuwit", "Walang po"], a: 0, ex: "Dapat: <b>Gng.</b> — may <b>tuldok</b>!" },
            { pre: "❌ “Engr. Lopez, tingnan mo ito.”", q: "Paano ito gagawing mas magalang?", oneCol: true, opts: ["Engr. Lopez, maaari po ba ninyong tingnan ito?", "Engr Lopez tingnan mo ito", "Lopez, tingnan mo!"], a: 0, ex: "Gumamit ng <b>po</b> at <b>magalang na pakiusap</b>." },
            { pre: "❌ “Salamat, atty. Gomez.”", q: "Ano ang mali?", opts: ["Dapat malaking titik: Atty.", "Walang tuldok", "Walang mali"], a: 0, ex: "Laging <b>malaking titik</b> ang dinaglat: <b>Atty.</b>" },
          ], "Pangungusap", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Pagninilay:</b> Makipagpalitan ng sagot sa <b>kapareha</b> at gamitin ang <b>checklist</b>. Lagyan ng tsek ang totoo sa iyong isinulat.");
          const list = el("div", "self-check");
          ["🏷️ Wastong katawagan", "⚫ Wastong bantas (tuldok, kuwit)", "🙏 Paggamit ng po/opo", "💬 Malinaw na mensahe"].forEach(t => list.appendChild(el("label", "hw-drawn", `<input type="checkbox"> ${t}`)));
          b.appendChild(list);
          doneButton(b, "✅ Tapos na ang pagwawasto", () => {
            setDone("paglalapat_done");
            owlSay("natatawa", "Magaling! 🌟 Handa ka na sa <b>maikling pagsusulit</b>!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A, 2-C, 3-B, 4-D, 5-A
      const QUIZ = [
        { q: "Ano ang wastong daglat ng Doktor?", opts: ["Dr.", "Dkt.", "Dok.", "Dt."], ans: 0 },
        { q: "Ano ang buong anyo ng Gng.?", opts: ["Ginoo", "Gobernador", "Ginang", "Guro"], ans: 2 },
        { q: "Alin ang wastong daglat ng Engineer?", opts: ["En.", "Engr.", "Egr.", "Inh."], ans: 1 },
        { q: "Alin ang pinakamagalang na pangungusap?", opts: ["Hoy, doktor!", "Doktor, halika rito.", "Ikaw ba si Dr. Cruz?", "Magandang araw po, Dr. Cruz. Maaari po ba akong magtanong?"], ans: 3 },
        { q: "Alin ang wastong gamit?", opts: ["Bb. Maria Santos", "Dr Maria Santos", "gng. Maria Santos", "Engr Maria Santos"], ans: 0 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-A, 2-C, 3-B, 4-D, 5-A</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang dinaglat ay may <b>malaking titik</b> at <b>tuldok</b>, at laging gumamit ng <b>po/opo</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Dinaglat sa Paligid",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Makikita mo na ang mga <b>dinaglat</b> ay nasa <b>paligid natin</b> — sa aklat, pahayagan, at karatula!");
      panuto(body, "📋 PANUTO", [
        "Maghanap ng <b>limang salitang dinaglat</b> sa aklat, pahayagan, karatula, o ligtas na materyal sa bahay.",
        "Isulat ang <b>buong anyo</b> ng bawat isa.",
        "Bumuo ng isang <b>magalang na pangungusap</b> para sa bawat isa.",
        "Maaaring <b>tumulong ang kapamilya</b> sa pagbasa o pagsulat.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const grid = el("div", "hw-table", `<div class="ac-h">Dinaglat</div><div class="ac-h">Buong Anyo</div><div class="ac-h">Magalang na Pangungusap</div>`);
      const ins = [];
      for (let i = 0; i < 5; i++) {
        ["hal. Dr.", "hal. Doktor", "hal. Magandang araw po, Dr. Cruz."].forEach((ph, j) => {
          const t = el("input", "hw-in"); t.placeholder = ph; t.value = (saved.d || [])[i * 3 + j] || "";
          grid.appendChild(t); ins.push(t);
        });
      }
      body.appendChild(grid);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ins.slice(0, 3).every(t => t.value.trim()) && !cb.checked) { showToast("Punan kahit ang unang hanay, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>wastong katawagan</b> ay <b>wastong paggalang</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Jigsaw at Pinoy Henyo", parts: [0, 1] },
  { icon: "🏅", kicker: "Himpilan 2 · Aralin", title: "Gawad Parangal at Dinaglat", parts: [2, 3] },
  { icon: "🗣️", kicker: "Himpilan 3 · Pagpapalalim", title: "Magalang na Pananalita", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Wastong Katawagan, Wastong Paggalang", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang mga SALITANG DINAGLAT (Dr., Gng., Bb., Engr., Atty., Gob., Cong.) at ang MAGALANG NA PANANALITA. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 8 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w8_d2" });
});
