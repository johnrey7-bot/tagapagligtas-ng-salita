// =====================================================================
// LINGGO 7 · ARAW 3 — "Pag-iisa-isang Paglalarawan"
// DLL Filipino 3 (MATATAG), Unang Termino — Ikatlong Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN (bawat isa ay may mga bahagi):
//   1 Panimula    — "Line Up" (tangkad, buwan); sensory box (mangga, 5 pandama);
//                   simpleng listahan vs paksa na may detalye; layunin
//   2 Aralin      — pagkilala sa huwaran (ulat-panahon na may bilang); mga pananda
//                   (bilang, letra, bullet, ordinal); simpleng pag-iisa-isa: "Mga Epekto ng
//                   Matinding Init" (OPISYAL) + "Mga Paghahanda sa Bagyo" (piliin + ayusin)
//   3 Pagpapalalim — komplikadong pag-iisa-isa: balita tungkol sa Chocolate Hills
//                   + graphic organizer (paksa sa gitna); collaborative task
//                   (Magandang Tanawin, Pagkaing Pinoy, Pista)
//   4 Gawain      — "Organisahin Mo" (live na preview ng listahan) + paglalahat
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-C,3-A,4-B,5-C) + takdang-aralin
// PANSAMANTALA ang mga teksto — palitan kapag may opisyal.
// =====================================================================

const WEEK_NUM = 7;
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
// NILALAMAN — LINGGO 7 · ARAW 3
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

// ---------------------------------------------------------------------
// MGA TEKSTO — PANSAMANTALA (batay sa DLL). Palitan kung may opisyal.
// ---------------------------------------------------------------------
const ULAT_INIT = {
  color: "blue", head: "☀️ ULAT-PANAHON: MATINDING INIT", sub: "PAGASA · Ngayong Linggo",
  lines: [
    "Aabot sa 38°C ang init sa tanghali.",
    "Mataas ang heat index mula 11:00 n.u. hanggang 3:00 n.h.",
    "Walang inaasahang ulan ngayong linggo.",
    "Pinapayuhan ang lahat na uminom ng maraming tubig.",
  ],
};
// "Mga Epekto ng Matinding Init" — OPISYAL na teksto
const INIT_TEXT = {
  title: "Mga Epekto ng Matinding Init",
  intro: "Ang matinding init ng panahon ay nagdudulot ng iba't ibang masamang epekto sa kalusugan, pag-aaral, at araw-araw na pamumuhay.",
  sections: [
    { h: "🩺 Mga Epekto sa Kalusugan", items: [
      "<b>Dehydration:</b> Kakulangan sa tubig sa katawan dahil sa labis na pagpapawis.",
      "<b>Heat Exhaustion:</b> Pagkapagod na may kasamang matinding sakit ng ulo, pagkahilo, at mabilis na tibok ng puso.",
      "<b>Heat Stroke:</b> Isang malubhang emergency kung saan lampas 40.5°C ang temperatura ng katawan at maaaring magdulot ng pagkawala ng malay o kamatayan.",
    ] },
    { h: "📚 Mga Epekto sa Pag-aaral at Trabaho", items: [
      "<b>Kawalan ng Konsentrasyon:</b> Nahihirapang magpokus ang mga mag-aaral at manggagawa dahil sa alinsangan.",
      "<b>Antok at Stress:</b> Madaling mapagod ang isip at katawan, kaya bumababa ang produktibidad sa klase.",
    ] },
    { h: "🛡️ Paraan ng Pag-iingat", items: [
      "<b>Uminom ng tubig:</b> Siguraduhing sapat ang inuming tubig araw-araw at huwag hintaying mauhaw.",
      "<b>Limitahan ang pagbilad sa labas:</b> Iwasan ang pananatili sa araw lalo na sa pagitan ng 10 AM at 4 PM.",
      "<b>Magsuot ng angkop na damit:</b> Gumamit ng magaan, maluwag, at preskong kasuotan.",
    ] },
  ],
};

const CHOCO = {
  title: "Ang Chocolate Hills ng Bohol",
  dateline: "Balita · Carmen, Bohol",
  paksa: "Ang Chocolate Hills",
  details: [
    { d: "Mahigit 1,200 ang burol", p: "Kaya dinarayo ito dahil kakaiba at napakarami ng magkakahawig na burol." },
    { d: "Nagiging kulay-tsokolate tuwing tag-araw", p: "Natutuyo ang damo sa burol kaya nagkukulay-kayumanggi — dito nanggaling ang pangalan nito." },
    { d: "Isang pambansang yaman (National Geological Monument)", p: "Kaya dapat itong protektahan at alagaan ng lahat." },
    { d: "Maraming turista ang bumibisita", p: "Nakatutulong ito sa kabuhayan ng mga taga-Bohol." },
  ],
};

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pag-iisa-isa"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Paano Mag-isa-isa ng Paglalarawan?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>pag-iisa-isang paglalarawan</b> — hakbang-hakbang! 🔢",
  steps: [
    { h: "Ano ang Pag-iisa-isang Paglalarawan?",
      html: "Sa <b>pag-iisa-isang paglalarawan</b>, isa-isa nating <b>inilalahad</b> ang mga detalye tungkol sa isang <b>paksa</b>. Dahil dito, nagiging <b>malinaw at organisado</b> ang impormasyon." },
    { h: "Simple o Komplikado?",
      cols: [
        { t: "🔢 Simple", items: ["<b>paksa + listahan</b> ng detalye", "Mga Epekto ng Matinding Init: • pagkauhaw • pagkahilo • pagkalanta ng halaman"] },
        { t: "🗺️ Komplikado", items: ["<b>paksa → sub-paksa → detalye + paliwanag</b>", "Bohol: Tanawin · Pagkain · Pista — may paliwanag ang bawat isa"] },
      ] },
    { h: "Mga Pananda",
      list: ["<b>Bilang</b>: 1., 2., 3.", "<b>Letra</b>: a., b., c.", "<b>Bullet</b>: •"] },
    { h: "Mga Hakbang",
      list: [
        "Tukuyin ang <b>paksa</b>.",
        "Ilista ang mga <b>detalye</b> tungkol dito.",
        "Kung marami, <b>hatiin</b> sa mga sub-paksa at magdagdag ng <b>paliwanag</b>.",
        "Gumamit ng <b>pananda</b> para malinaw ang bawat detalye.",
      ] },
    { h: "Halimbawa",
      ex: [
        { s: "<b>Paksa:</b> Ang Aking Paaralan<br>1. may malawak na palaruan<br>2. may malinis na silid-aklatan<br>3. may hardin ng gulay", n: "<b>Simpleng</b> pag-iisa-isa — gumamit ng <b>bilang</b>" },
      ] },
    { h: "Subukan Natin", q: "Alin ang <b>komplikadong</b> pag-iisa-isa?",
      opts: ["Paksa na may sub-paksa at paliwanag sa bawat detalye", "Isang pangungusap lamang", "Listahan na walang paksa"], a: 0, oneCol: true,
      ex: "Ang komplikado ay may <b>sub-paksa</b> at <b>paliwanag</b>.", hint: "Alin ang may pinakamaraming bahagi at paliwanag?" },
  ],
  tandaan: "<b>Simple</b> = paksa + listahan. <b>Komplikado</b> = paksa + sub-paksa + paliwanag. Gumamit ng <b>bilang, letra, o bullet</b> para maging malinaw.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🔢", t: "Pag-iisa-isang Paglalarawan", d: "Isa-isang <b>inilalahad</b> ang mga detalye para luminaw ang paksa." },
    { icon: "📋", t: "Simple", d: "<b>Listahan</b> ng mga detalye tungkol sa isang paksa." },
    { icon: "🗺️", t: "Komplikado", d: "May <b>sub-paksa</b> at <b>paliwanag</b> sa bawat detalye." },
    { icon: "🏷️", t: "Mga Pananda", d: "<b>Bilang</b> (1.), <b>letra</b> (a.), o <b>bullet</b> (•)." },
    { icon: "🍫", t: "Ang Chocolate Hills", d: "Mga burol sa <b>Bohol</b> na nagiging <b>kulay-tsokolate</b> tuwing tag-init." },
  ],
  qs: [
    { q: "Alin ang maaaring <b>pananda</b> sa pag-iisa-isa?", oneCol: true, opts: ["bilang, letra, o bullet", "tandang padamdam lamang", "walang anumang pananda"], a: 0,
      ex: "Ginagamit ang <b>bilang, letra, o bullet</b>." },
    { q: "“Mga Prutas sa Bakuran: 1. mangga 2. saging 3. bayabas.” Anong uri ito?", opts: ["Simple", "Komplikado"], a: 0,
      ex: "Paksa + listahan lamang → <b>simple</b>." },
    { q: "Sa komplikadong pag-iisa-isa, ano ang unang tinutukoy?", opts: ["pangunahing paksa", "huling detalye", "pananda"], a: 0,
      ex: "Laging magsimula sa <b>paksa</b>." },
    { q: "Alin ang detalye sa paksang “Mga Epekto ng Matinding Init”?", oneCol: true, opts: ["Pagkahilo at pagkauhaw", "Masayang pista", "Malamig na hangin"], a: 0,
      ex: "Epekto ito ng <b>matinding init</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Line Up!", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuneho</b>. Maglaro muna tayo ng <b>“Line Up”</b> — ayusin natin ang mga bagay ayon sa <b>tamang pagkakasunod-sunod</b>!");
          why(b, "Kapag inaayos natin ang mga bagay <b>isa-isa</b> at nang <b>maayos</b>, mas madali itong maintindihan. Ganito rin ang gagawin natin sa impormasyon ngayong araw!");
          orderTask(b, { q: "📏 Ayusin ang mga bata ayon sa <b>tangkad</b> — mula <b>pinakamaliit</b> hanggang <b>pinakamatangkad</b>:",
            items: [{ t: "👶 Bea (90 cm)" }, { t: "🧒 Leo (110 cm)" }, { t: "👧 Mia (125 cm)" }, { t: "🧑 Jun (140 cm)" }],
            hint: "Hanapin ang pinakamaliit na bilang ng sentimetro." }, () => {
            orderTask(b, { q: "🎂 Ayusin ang mga <b>buwan ng kapanganakan</b> ayon sa kalendaryo:",
              items: [{ t: "Enero" }, { t: "Marso" }, { t: "Hunyo" }, { t: "Setyembre" }, { t: "Disyembre" }],
              hint: "Alin ang mas maagang buwan sa isang taon?" }, () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Buksan natin ang <b>Sensory Box</b>! 📦 May <b>mangga</b> sa loob. Ilarawan natin ito gamit ang <b>limang pandama</b>. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "👀", t: "PANINGIN", back: "Kulay <b>dilaw</b> at hugis-<b>puso</b>." },
            { big: "👃", t: "PANG-AMOY", back: "<b>Mabango</b> at matamis ang amoy." },
            { big: "👅", t: "PANLASA", back: "<b>Matamis</b> at makatas." },
            { big: "👂", t: "PANDINIG", back: "Tunog na <b>“plok!”</b> kapag inilapag sa mesa." },
            { big: "✋", t: "PANDAMA", back: "<b>Makinis</b> at medyo <b>malambot</b>." },
          ], () => {
            mcq(b, { q: "🤔 Ano ang ginawa natin sa impormasyon tungkol sa mangga?", oneCol: true,
              opts: ["Isa-isa nating inilahad ang bawat katangian", "Itinago natin ang impormasyon", "Pinaghalo-halo natin nang walang ayos"], answer: 0,
              explain: "<b>Isa-isa</b> nating inilahad ang mga katangian — iyan ang <b>pag-iisa-isang paglalarawan</b>!",
              onDone: () => done() });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "📋", kicker: "Panimula", title: "Listahan at Paksa",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Tingnan ang dalawang halimbawa. Ano ang <b>kaibahan</b> nila?");
          b.appendChild(el("div", "compare-2", `
            <div class="cmp-box"><div class="cmp-h">📝 Simpleng Listahan</div>
              <div class="lp-title">Mga Dadalhin sa Paaralan</div>${markedList(["lapis", "kuwaderno", "baon", "tubig"], "bullet")}</div>
            <div class="cmp-box"><div class="cmp-h">🗺️ Paksa na may Kaugnay na Detalye</div>
              <div class="lp-title">Ang Aking Paaralan</div>${markedList([
                "Malaki ang palaruan — dito kami naglalaro tuwing rises.",
                "May silid-aklatan — maraming aklat na mababasa.",
                "Mabait ang mga guro — tinutulungan nila kami.",
              ], "bilang")}</div>`));
          mcq(b, { q: "🔍 Ano ang <b>kaibahan</b> ng dalawa?", oneCol: true,
            opts: ["Ang una ay listahan lamang; ang ikalawa ay may paksa at paliwanag sa bawat detalye", "Magkapareho lamang sila", "Walang paksa ang ikalawa"], answer: 0,
            explain: "Ang <b>simple</b> ay listahan lamang. Ang <b>komplikado</b> ay may <b>paksa</b> at <b>paliwanag</b> sa bawat detalye.",
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Kikilalanin at gagamitin ko ang pag-iisa-isang paglalarawan.</b>” 🔢"));
          const ul = el("ul", "obj-list");
          [
            "🔢 Matutukoy ang mga <b>pananda</b> at <b>huwaran</b> ng pag-iisa-isang paglalarawan.",
            "↔️ Maihihiwalay ang <b>simpleng</b> pag-iisa-isa sa <b>komplikadong</b> pag-iisa-isa.",
            "🗂️ Maisasaayos ang <b>paksa</b> at <b>mahahalagang impormasyon</b> mula sa ulat-panahon o balita.",
            "🇵🇭 Makapaglalahad ng ideya tungkol sa isang <b>lugar o sitwasyong pambansa</b> gamit ang angkop na pananda.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🔎", kicker: "Pagkilala sa Huwaran", title: "Ano ang Pag-iisa-isang Paglalarawan?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Basahin ang maikling <b>ulat-panahon</b>. Pansinin kung <b>paano inayos</b> ang impormasyon. ☀️");
          noticeBoard(b, ULAT_INIT);
          mcq(b, { q: "🤔 <b>Paano</b> inayos ang impormasyon sa ulat-panahon?", oneCol: true,
            opts: ["Isa-isang itinala gamit ang bilang", "Pinaghalo-halo sa isang mahabang pangungusap", "Itinago ang mahahalagang detalye"], answer: 0,
            explain: "<b>Isa-isa</b> itong itinala — may <b>bilang</b> ang bawat impormasyon!",
            onDone: () => {
              b.appendChild(el("div", "def-card", "🔢 Sa <b>PAG-IISA-ISANG PAGLALARAWAN</b>, ang mga impormasyon ay <b>isa-isang itinatala at tinatalakay</b><br>upang <b>luminaw ang paksa</b>."));
              done();
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ano-ano ang mga <b>pananda</b> na ginagamit sa pag-iisa-isa? I-tap ang bawat kard!");
          why(b, "Ang <b>pananda</b> ay parang <b>karatula sa daan</b> — sinasabi nito sa mambabasa kung saan <b>nagsisimula</b> ang bawat bagong detalye.");
          flipCards(b, [
            { big: "🔢", t: "BILANG", back: "<b>1. 2. 3. 4.</b><br>Kapag mahalaga ang <b>ayos</b> o dami." },
            { big: "🔤", t: "LETRA", back: "<b>a. b. c. d.</b><br>Isa pang paraan ng pagsunod-sunod." },
            { big: "⚫", t: "BULLET", back: "<b>• • • •</b><br>Kapag pare-parehong mahalaga ang detalye." },
            { big: "🥇", t: "ORDINAL", back: "<b>Una, Ikalawa, Ikatlo, Panghuli</b><br>Mga salitang pananda." },
          ], () => {
            say(b, "owl", "nag-iisip", "Subukan natin! I-tap ang bawat pananda para makita ang <b>parehong listahan</b> sa iba't ibang anyo.");
            markerSwitcher(b, "☀️ Paalala sa Matinding Init", ["Uminom ng maraming tubig.", "Magsuot ng sombrero o payong.", "Iwasang maglaro sa tanghaling-tapat.", "Magpahinga sa lilim."]);
            doneButton(b, "✅ Nakita ko na ang tatlong pananda", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🔢", kicker: "Simpleng Pag-iisa-isa", title: INIT_TEXT.title,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang tekstong <b>“Mga Epekto ng Matinding Init.”</b> ☀️ Pansinin kung paano <b>isa-isang inilahad</b> ang mga impormasyon!");
          const st = el("div", "story");
          st.innerHTML = `<div class="story-title">☀️ ${INIT_TEXT.title}</div><p>${INIT_TEXT.intro}</p>` +
            INIT_TEXT.sections.map(S => `<div class="sec-h">${S.h}</div>${markedList(S.items, "bullet")}`).join("");
          b.appendChild(st);
          doneButton(b, "✅ Nabasa na namin ang teksto", () => done());
        },
        (b, done) => {
          mcq(b, { q: "📌 Ano ang <b>pangunahing paksa</b> ng teksto?", oneCol: true,
            opts: ["Mga epekto ng matinding init", "Mga paghahanda sa bagyo", "Mga uri ng pagkain"], answer: 0,
            explain: "Ang lahat ng detalye ay tungkol sa <b>epekto ng matinding init</b> at kung paano mag-ingat.",
            onDone: () => {
              say(b, "owl", "nag-iisip", "Ilagay ang bawat detalye sa tamang <b>sub-paksa</b>!");
              sortBins(b, [
                { t: "💧 Dehydration", bin: 0 }, { t: "🥵 Heat Exhaustion", bin: 0 }, { t: "🚑 Heat Stroke", bin: 0 },
                { t: "😵 Kawalan ng Konsentrasyon", bin: 1 }, { t: "😴 Antok at Stress", bin: 1 },
                { t: "🥤 Uminom ng tubig", bin: 2 }, { t: "⛱️ Limitahan ang pagbilad sa labas", bin: 2 }, { t: "👕 Magsuot ng angkop na damit", bin: 2 },
              ], ["🩺 Kalusugan", "📚 Pag-aaral at Trabaho", "🛡️ Pag-iingat"], () => {
                b.appendChild(el("div", "remember-card", `
                  <div>📌 May <b>isang paksa</b> ang teksto, hinati sa <b>tatlong sub-paksa</b>.</div>
                  <div>⚫ Sa ilalim ng bawat sub-paksa, <b>isa-isang inilahad</b> ang mga detalye gamit ang <b>bullet</b>.</div>`));
                done();
              });
            } });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Isa pang halimbawa! Ang paksa ay: <b>“Mga Paghahanda sa Bagyo.”</b> 🌀 Ginulo ang impormasyon! Piliin ang mga <b>kaugnay na detalye</b> lamang.");
          multiPick(b, { q: "🌀 Alin ang mga <b>paghahanda sa bagyo</b>?", opts: [
              { t: "🔦 Maghanda ng flashlight at baterya", ok: true },
              { t: "💧 Mag-ipon ng malinis na tubig", ok: true },
              { t: "🍞 Maghanda ng de-lata at tinapay", ok: true },
              { t: "📻 Makinig sa balita sa radyo", ok: true },
              { t: "🏖️ Maligo sa dagat", ok: false },
              { t: "🪁 Magpalipad ng saranggola", ok: false },
            ], explain: "Ang mga ito ay <b>kaugnay</b> ng paksa. Ang hindi kaugnay ay <b>hindi isinasama</b> sa listahan!", onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ngayon, ayusin natin sa isang <b>malinaw na listahan</b>. Ano ang dapat <b>unang</b> gawin? Ayusin mula <b>una</b> hanggang <b>panghuli</b>!");
          orderTask(b, { q: "📋 Ayusin ang listahan:",
            items: [{ t: "📻 Makinig sa balita sa radyo" }, { t: "🔦 Maghanda ng flashlight at baterya" }, { t: "💧 Mag-ipon ng malinis na tubig" }, { t: "🍞 Maghanda ng de-lata at tinapay" }],
            hint: "Una: alamin muna kung may bagyo — saan natin ito malalaman?",
            done: "🎉 Mahusay! Nakagawa ka ng <b>simpleng pag-iisa-isa</b>!" }, () => {
            markerSwitcher(b, "🌀 Mga Paghahanda sa Bagyo", ["Makinig sa balita sa radyo.", "Maghanda ng flashlight at baterya.", "Mag-ipon ng malinis na tubig.", "Maghanda ng de-lata at tinapay."]);
            b.appendChild(el("div", "remember-card", `
              <div>🔢 <b>Simpleng Pag-iisa-isa</b> — <b>listahan</b> ng mga detalye tungkol sa isang paksa.</div>
              <div>🏷️ Gumagamit ng <b>bilang</b>, <b>letra</b>, o <b>bullet</b> para malinaw ang bawat detalye.</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🗺️", kicker: "Komplikadong Pag-iisa-isa", title: CHOCO.title,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang maikling <b>balita</b> tungkol sa isang <b>pambansang pook</b>: ang <b>Chocolate Hills</b> ng Bohol! 🍫⛰️");
          const st = el("div", "story news");
          st.innerHTML = `<div class="story-author">${CHOCO.dateline}</div><div class="story-title">📰 ${CHOCO.title}</div>
            <div class="story-photo"><img src="${ASSETS}week7/chocolatehills.jpg" alt="Chocolate Hills" onerror="this.outerHTML='<div class=&quot;story-art&quot;>⛰️🍫⛰️</div>'"></div>
            <p>Ang <b>Chocolate Hills</b> ay isa sa pinakakilalang tanawin sa Pilipinas. Narito ang ilang mahahalagang impormasyon tungkol dito:</p>
            ${markedList(CHOCO.details.map(D => `<b>${D.d}.</b> ${D.p}`), "bilang")}
            <p>Tunay na maipagmamalaki natin ang Chocolate Hills bilang yaman ng ating bansa!</p>`;
          b.appendChild(st);
          setDone("lecture_done");
          doneButton(b, "✅ Nabasa na namin ang balita", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gumawa tayo ng <b>graphic organizer</b>: ang <b>pangunahing paksa</b> sa gitna, ang <b>detalye at paliwanag</b> sa paligid. Itapat ang bawat <b>detalye</b> sa <b>paliwanag</b> nito!");
          b.appendChild(el("div", "concept-map", `<div class="cm-center">⛰️ ${CHOCO.paksa}</div>`));
          tapPair(b, CHOCO.details.map(D => ({ a: D.d, b: D.p })), () => {
            const cm = b.querySelector(".concept-map");
            cm.innerHTML = `<div class="cm-center">⛰️ ${CHOCO.paksa}</div>` + CHOCO.details.map((D, i) => `<div class="cm-node n${i}"><b>${D.d}</b><small>${D.p}</small></div>`).join("");
            cm.scrollIntoView({ behavior: "smooth", block: "center" });
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ano ang <b>kaibahan</b> ng <b>komplikadong</b> pag-iisa-isa sa <b>simpleng</b> listahan?");
          mcq(b, { q: "🤔 Piliin ang tamang sagot:", oneCol: true,
            opts: ["Sa komplikado, may paliwanag o kaugnay na kaisipan ang bawat detalye", "Sa komplikado, walang paksa", "Pareho lamang sila"], answer: 0,
            explain: "Ang <b>komplikadong pag-iisa-isa</b> ay may <b>paksa</b>, <b>detalye</b>, at <b>paliwanag</b> sa bawat detalye.",
            onDone: () => {
              b.appendChild(el("div", "remember-card", `
                <div>🔢 <b>Simple</b> — paksa + listahan ng detalye</div>
                <div>🗺️ <b>Komplikado</b> — paksa + detalye + <b>paliwanag</b> sa bawat detalye</div>`));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Collaborative Task", title: "Tanawin, Pagkain, at Pista",
    render(body, complete) {
      const GROUPS = [
        { badge: "👥 Pangkat 1 · Magandang Tanawin 🏝️", paksa: "Ang Boracay", pOpts: ["Ang Boracay", "Ang palengke", "Ang paaralan"],
          strips: [
            { t: "🏖️ May puting buhangin", ok: true }, { t: "🌊 Malinaw at asul ang dagat", ok: true },
            { t: "🌅 Maganda ang paglubog ng araw", ok: true }, { t: "♻️ May patakaran para manatiling malinis", ok: true },
            { t: "❄️ May niyebe tuwing Disyembre", ok: false },
          ] },
        { badge: "👥 Pangkat 2 · Pagkaing Pinoy 🍲", paksa: "Ang Adobo", pOpts: ["Ang Adobo", "Ang pizza", "Ang sorbetes"],
          strips: [
            { t: "🍗 Gawa sa manok o baboy", ok: true }, { t: "🧄 May bawang, toyo, at suka", ok: true },
            { t: "🔥 Pinakukuluan hanggang lumambot", ok: true }, { t: "🍚 Masarap kainin kasama ng kanin", ok: true },
            { t: "🍦 Inihahain nang malamig na parang sorbetes", ok: false },
          ] },
        { badge: "👥 Pangkat 3 · Pista 🎉", paksa: "Ang Pista ng Barangay", pOpts: ["Ang Pista ng Barangay", "Ang bagyo", "Ang aklatan"],
          strips: [
            { t: "🥁 May parada at banda", ok: true }, { t: "🏮 May makukulay na banderitas", ok: true },
            { t: "🍢 Maraming handang pagkain", ok: true }, { t: "🤝 Nagtutulungan ang mga kapitbahay", ok: true },
            { t: "😴 Tahimik at walang tao", ok: false },
          ] },
      ];
      runPhases(body, GROUPS.map((G, gi) => (b, done) => {
        if (gi === 0) {
          say(b, "owl", "masaya", "<b>Collaborative Task!</b> 👥 Bawat pangkat ay bubuo ng <b>organisadong paglalarawan</b> gamit ang ibinigay na <b>strips ng impormasyon</b>.");
          why(b, "Sa pagtutulungan, natututo tayong <b>pumili</b> ng kaugnay na impormasyon at <b>ayusin</b> ito nang malinaw.");
        }
        b.appendChild(el("span", "group-badge", G.badge));
        mcq(b, { q: "📌 Ano ang <b>paksa</b> ng inyong pangkat?", opts: G.pOpts, answer: 0, quiet: true, onDone: () => {
          multiPick(b, { q: "🧩 Piliin ang mga <b>strips</b> na kaugnay ng paksa:", opts: G.strips,
            explain: "Tinanggal ang hindi kaugnay!", onDone: () => {
              markerSwitcher(b, `📌 ${G.paksa}`, G.strips.filter(s => s.ok).map(s => s.t));
              b.appendChild(el("div", "task-help", `<div><b>✅ Peer Check (ibang pangkat):</b><br>Malinaw ba ang paksa? · Kaugnay ba ang bawat detalye? · Maayos ba ang pananda?</div>
                <div><b>🎨 Maaari ring:</b> gumuhit · mag-ayos ng strips · mag-oral presentation</div>`));
              doneButton(b, "✅ Naipresenta na ng pangkat", () => {
                if (gi === GROUPS.length - 1) owlSay("natatawa", "Magagaling ang lahat ng pangkat! 👏 Malinaw ang <b>paksa</b> at bawat <b>detalye</b>!");
                done();
              });
            } });
        } });
      }), complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Organisahin Mo!",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: “Organisahin Mo.”</b> ✏️ Pumili ng <b>isang paksa</b> at bumuo ng <b>pag-iisa-isang paglalarawan</b> na may <b>malinaw na pamagat</b> at <b>hindi bababa sa apat na detalye</b>.");
      why(body, "Ngayon, <b>ikaw</b> ang manunulat! Ipinapakita mo na kaya mong <b>ayusin</b> ang impormasyon nang <b>malinaw</b> para sa mambabasa.");
      const pick = el("div", "chips"), area = el("div");
      [["🏞️ Magandang Lugar", "Magandang Lugar"], ["☀️ Paghahanda sa Matinding Init", "Paghahanda sa Matinding Init"], ["🌳 Pangangalaga sa Kalikasan", "Pangangalaga sa Kalikasan"]].forEach(([lbl, topic]) => {
        const c = el("button", "chip", lbl);
        c.onclick = () => {
          if (pick.dataset.done) return;
          pick.dataset.done = "1"; sfx("pop"); c.classList.add("on");
          area.appendChild(el("div", "task-help", `<div><b>💬 Sentence starters:</b><br>“Una, …” · “Ikalawa, …” · “Bukod dito, …” · “Panghuli, …”<br>“Ito ay … dahil …” (para sa komplikado)</div>`));
          const title = el("input", "hw-in wide"); title.placeholder = `📌 Pamagat (hal. ${topic})`; title.value = topic;
          area.appendChild(title);
          const kind = el("div", "chips small"); let mk = "bilang";
          [["bilang", "🔢 Bilang"], ["letra", "🔤 Letra"], ["bullet", "⚫ Bullet"]].forEach(([k, l]) => {
            const kc = el("button", "chip" + (k === mk ? " on" : ""), l);
            kc.onclick = () => { sfx("tap"); mk = k; kind.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); kc.classList.add("on"); upd(); };
            kind.appendChild(kc);
          });
          area.appendChild(el("div", "sub-text", "🏷️ Piliin ang <b>pananda</b>:")); area.appendChild(kind);
          const ins = [1, 2, 3, 4, 5].map(n => { const t = el("input", "hw-in wide"); t.placeholder = `Detalye ${n}${n === 5 ? " (opsiyonal)" : ""}…`; area.appendChild(t); return t; });
          const prev = el("div", "list-preview"); area.appendChild(prev);
          const upd = () => {
            const items = ins.map(t => t.value.trim()).filter(Boolean);
            prev.innerHTML = `<div class="lp-title">${title.value.trim() || "(pamagat)"}</div>` + (items.length ? markedList(items, mk) : `<div class="sub-text">Lalabas dito ang iyong listahan…</div>`);
          };
          [title, ...ins].forEach(t => t.oninput = upd); upd();
          area.appendChild(el("div", "task-help", `<div><b>📋 Checklist ng guro:</b> 📌 Paksa · 🔢 Ayos · 🔎 Detalye (4+) · 💡 Linaw</div>`));
          const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat / naiguhit ko na ito sa papel (o naipresenta nang pasalita)`);
          area.appendChild(chk);
          const cb = chk.querySelector("input");
          const row = el("div", "btn-row");
          const btn = el("button", "btn btn-next", "✅ Tapos na ang aking Gawain");
          btn.onclick = () => {
            const n = ins.filter(t => t.value.trim()).length;
            if ((n < 4 || !title.value.trim()) && !cb.checked) { showToast("Isulat ang pamagat at kahit apat na detalye, o lagyan ng tsek kung nasa papel na."); return; }
            localStorage.setItem(K("gawain"), JSON.stringify({ topic, title: title.value.trim(), mk, d: ins.map(t => t.value.trim()), paper: cb.checked }));
            sfx("correct"); btn.disabled = true; [title, ...ins].forEach(t => t.disabled = true); cb.disabled = true;
            setDone("gawain_done");
            owlSay("natatawa", "Napakaayos! 🎉 Malinaw ang iyong <b>pamagat</b> at bawat <b>detalye</b>.");
            scrollDown(body);
            complete();
          };
          row.appendChild(btn); area.appendChild(row);
          scrollDown(body);
        };
        pick.appendChild(c);
      });
      body.appendChild(pick); body.appendChild(area);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧩", kicker: "Paglalahat", title: "Simple o Komplikado?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Paglalahat:</b> Alin ang <b>simpleng</b> pag-iisa-isa at alin ang <b>komplikado</b>? Ilagay sa tamang kahon!");
          sortBins(b, [
            { t: "• lapis • papel • pambura", bin: 0 },
            { t: "1. Enero 2. Pebrero 3. Marso", bin: 0 },
            { t: "a. mangga b. saging c. pinya", bin: 0 },
            { t: "1. Uminom ng tubig — para hindi ma-dehydrate.", bin: 1 },
            { t: "• May puting buhangin — kaya dinarayo ng turista.", bin: 1 },
            { t: "a. Magtanim ng puno — upang lumamig ang paligid.", bin: 1 },
          ], ["🔢 Simple", "🗺️ Komplikado"], () => done());
        },
        (b, done) => {
          mcqSeries(b, [
            { q: "💡 <b>Bakit</b> ginagamit ang pag-iisa-isang paglalarawan?", oneCol: true,
              opts: ["Upang maging malinaw at organisado ang impormasyon", "Upang malito ang mambabasa", "Upang humaba lamang ang teksto"], a: 0,
              ex: "Ginagawa nitong <b>malinaw</b> at <b>organisado</b> ang impormasyon." },
            { q: "📌 Ano ang <b>unang</b> dapat tukuyin bago ilista ang mga detalye?", oneCol: true,
              opts: ["Ang pangunahing paksa", "Ang huling detalye", "Ang kulay ng papel"], a: 0,
              ex: "Laging <b>paksa muna</b>, saka ang mga <b>kaugnay na detalye</b>." },
          ], "Tanong", () => {
            setDone("paglalapat_done");
            owlSay("natatawa", "Magaling! 🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-C, 3-A, 4-B, 5-C
      const QUIZ = [
        { q: "Sa pag-iisa-isang paglalarawan, ang impormasyon ay ______.", opts: ["itinatago", "isa-isang inilalahad", "pinaghalo-halo"], ans: 1 },
        { q: "Alin ang maaaring pananda sa simpleng pag-iisa-isa?", opts: ["tandang padamdam lamang", "tuldok na walang salita", "bullet"], ans: 2 },
        { q: "Ano ang unang dapat tukuyin sa komplikadong pag-iisa-isa?", opts: ["pangunahing paksa", "huling letra", "pangalan ng mambabasa"], ans: 0 },
        { q: "Alin ang wastong ayos?", opts: ["Detalyeng walang paksa", "Paksa at mga kaugnay na detalye", "Magkakahiwalay na ideyang walang ugnayan"], ans: 1 },
        { q: "Bakit ginagamit ang huwarang ito?", opts: ["Upang lalong malito ang mambabasa", "Upang walang matutuhan", "Upang maging malinaw at organisado ang impormasyon"], ans: 2 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-C, 3-A, 4-B, 5-C</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>paksa muna</b>, saka isa-isang ilahad ang <b>detalye</b> gamit ang <b>pananda</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Ang Aking Paborito",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa bahay, gagamitin mo ang <b>simpleng pag-iisa-isa</b> para ilarawan ang isang bagay na <b>mahalaga sa iyo</b>.");
      panuto(body, "📋 PANUTO", [
        "Ilarawan ang isang <b>paboritong lugar, pagkain, o pagdiriwang</b>.",
        "Gamitin ang <b>simpleng pag-iisa-isa</b> na may <b>bilang, letra, o bullet</b>.",
        "Magbigay ng <b>hindi bababa sa apat na detalye</b>.",
        "Maaaring <b>iguhit</b> at lagyan ng <b>label</b> ang sagot.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const t0 = el("input", "hw-in wide"); t0.placeholder = "📌 Ang aking paborito: …"; t0.value = saved.title || "";
      body.appendChild(t0);
      const ins = [1, 2, 3, 4].map(n => { const t = el("input", "hw-in wide"); t.placeholder = `${n}. Detalye…`; t.value = (saved.d || [])[n - 1] || ""; body.appendChild(t); return t; });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎨 Naiguhit / naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        const n = ins.filter(t => t.value.trim()).length;
        if ((n < 4 || !t0.value.trim()) && !cb.checked) { showToast("Isulat ang paborito mo at apat na detalye, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ title: t0.value.trim(), d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        [t0, ...ins].forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>paksa muna</b>, saka <b>isa-isa</b> ang detalye. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Line Up at Sensory Box", parts: [0, 1] },
  { icon: "🔢", kicker: "Himpilan 2 · Aralin", title: "Simpleng Pag-iisa-isa", parts: [2, 3] },
  { icon: "🗺️", kicker: "Himpilan 3 · Pagpapalalim", title: "Komplikadong Pag-iisa-isa", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Organisahin Mo", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mo ang PAG-IISA-ISANG PAGLALARAWAN — simple at komplikado — gamit ang bilang, letra, at bullet. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 7 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w7_d3" });
});
