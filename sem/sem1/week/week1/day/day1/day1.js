// =====================================================================
// LINGGO 1 · ARAW 1 — "Ang Magkaibigang Baka" (Pabula)
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// Ginawang muli sa bagong "Daan ng mga Himpilan" na disenyo (tulad ng Linggo 4–8),
// ngunit nanatili ang lahat ng dating nilalaman: awit, bidyo, kuwento,
// laro ("Tapatin Mo Ko", "Sino ang Nagsabi?", "Itugma"), pagsusunod-sunod,
// pagsusulit, at takdang-aralin.
// 5 HIMPILAN:
//   1 Panimula    — kumustahan; awit na "Mga Alagang Hayop"; ano ang pabula; layunin
//   2 Pagbasa     — bidyo ng pabula + pagbasa nang pabahagi (may paghinto);
//                   gabay na pag-unawa; tauhan at tagpuan
//   3 Mga Laro    — "Tapatin Mo Ko" (larawan ↔ pangungusap); "Sino ang Nagsabi?"; "Itugma"
//   4 Gawain      — pagsusunod-sunod ng limang pangyayari; aral ng pabula
//   5 Pagtataya   — 5-item na pagsusulit + takdang-aralin (sariling kasanayan)
// =====================================================================

const WEEK_NUM = 1;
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
function goBack() { window.location.href = "../../week1.html"; }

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




// =====================================================================
// NILALAMAN — LINGGO 1 · ARAW 1
// =====================================================================

const AWIT_VIDEO = "mgaalaganghayop.mp4";  // nasa loob ng folder ng araw
const STORY_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1787503188/magkaibigangbaka.mp4";

// ---------------------------------------------------------------------
// "Ang Magkaibigang Baka" — pabula (teksto mula sa dating bersiyon ng aralin)
// ---------------------------------------------------------------------
const STORY_TITLE = "Ang Magkaibigang Baka";
const READ_MODES = {
  guro:      { b: "🐰 Babasahin ng Guro — makinig muna", tip: "Makinig nang mabuti. Sino-sino ang <b>tauhan</b> sa bahaging ito?" },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Basahin nang <b>malinaw</b> at sa <b>tamang bilis</b>." },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Sabay-sabay</b> ang bawat pangkat. Pansinin ang <b>nararamdaman</b> ng mga tauhan." },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay babasa nang malakas, may <b>tatas</b> at <b>damdamin</b>." },
};
const STORY_PARTS = [
  { art: "🌄🐄💬", mode: "guro", tag: "SIMULA",
    text: "“Hayy! Napakaaliwalas ng umagang ito, tiyak magkikita na naman kami ng aking kaibigang baka,” wika ni <b>Puting Baka</b>.<br><br>Maaga pa lang ay nagkita na ang magkaibigang baka sa <b>sapa</b> upang <b>mag-igib ng tubig</b>. Ito ay ginagawa nila <b>araw-araw</b> para sa pamilya.",
    stop: { q: "🛑 Saan nagkikita ang magkaibigang baka?", opts: ["Sa sapa", "Sa palengke", "Sa paaralan"], a: 0,
            ex: "Sa <b>sapa</b> sila nag-iigib ng tubig araw-araw — iyan ang <b>tagpuan</b>." } },

  { art: "🎵🪣🐄", mode: "isahan", tag: "SIMULA",
    text: "Habang si <b>Abuhing Baka</b> ay nagsasalok ng tubig sa kaniyang timba, sinasabayan niya ito ng <b>pag-awit</b>. Siya ay may kaaya-ayang tinig kaya naman si Puting Baka ay nakikinig nang mabuti sa pag-awit ng kaniyang kaibigan.<br><br>“Kaibigang Abuhing Baka, napakahusay mo naman kumanta,” sabi ni Puting Baka.<br>“Salamat, kaibigang Puting Baka. Bukas ikaw naman ang gusto kong mapakinggan umawit,” sagot ni Abuhing Baka." },

  { art: "😳🙈🐄", mode: "pangkatan", tag: "GITNA",
    text: "Nagulat si Puting Baka sa binanggit ng kaibigan, dahil alam niyang <b>hindi magkasing-ganda ang boses nila</b>. Hindi ito maamin ni Puting Baka dahil <b>nahihiya</b> siya.<br><br>Kinabukasan, nagkita muli sa sapa ang magkaibigang baka. “Kaibigang Puting Baka, kumanta ka na,” sabi ni Abuhing Baka. <b>Napayuko</b> na lang si Puting Baka dahil <b>natatakot siyang mapahiya</b>.",
    stop: { q: "🛑 Bakit ayaw kumanta ni Puting Baka?", oneCol: true, opts: ["Nahihiya siya at natatakot mapahiya sa kaibigan", "Wala siyang oras", "Hindi niya gusto ang kaibigan niya"], a: 0,
            ex: "<b>Pahiwatig:</b> “napayuko” at “natatakot siyang mapahiya” — siya ay <b>nahihiya</b>." } },

  { art: "🤝🎤💛", mode: "lahatan", tag: "GITNA",
    text: "“Sige na, kumanta ka na,” dugtong pa ni Abuhing Baka. “Kakanta ako, pero <b>huwag mo akong pagtatawanan</b>,” sabi niya sa kaibigan. “Oo naman, ano pa’t naging magkaibigan tayo,” sagot ni Abuhing Baka.<br><br>Nagsimulang kumanta si Puting Baka. “Iyan ang kaibigan ko!” wika ni Abuhing Baka. “<b>Maganda naman ang boses mo, kulang lamang sa pag-eensayo.</b> Alam ko na — <b>araw-araw ay mag-eensayo tayo</b> rito sa sapa.”" },

  { art: "📅💪🎶", mode: "isahan", tag: "GITNA",
    text: "Sumang-ayon naman si Puting Baka sa naisip ng kaniyang kaibigan. <b>Matiyagang nag-eensayo</b> si Puting Baka kasama ang kaniyang kaibigan, kaya naman makalipas ang ilang araw ay <b>humusay</b> siya sa pag-awit.<br><br>Laking pasasalamat niya sa kaniyang kaibigang <b>tumulong</b> at nagbigay ng <b>lakas ng loob</b> sa kaniya. “Kaibigan, <b>laging mong pagkakatiwalaan ang sarili mong kakayahan</b>,” wika ni Abuhing Baka.",
    stop: { q: "🛑 Paano humusay sa pag-awit si Puting Baka?", oneCol: true, opts: ["Araw-araw siyang nag-ensayo kasama ang kaibigan", "Bumili siya ng bagong timba", "Tumigil siya sa pag-awit"], a: 0,
            ex: "Dahil sa <b>matiyagang pag-eensayo</b> at tulong ng kaibigan." } },

  { art: "🏡🤗🌟", mode: "guro", tag: "WAKAS",
    text: "Tuwang-tuwang umuwi si Puting Baka sa kanilang tahanan upang ipagmalaki kina <b>Inang Baka</b> at <b>Amang Baka</b> ang husay niya sa pag-awit. Galak na galak siyang niyakap ng kaniyang mga magulang.<br><br>“Lubos kaming natutuwa, anak, sa kahusayan mo sa pagkanta,” wika ng kaniyang ina. “Ngunit paano ka naging mahusay sa pag-awit?”<br><br>Masayang tinugon ni Puting Baka, “Mula noong magkita kami ng aking kaibigang Abuhing Baka, <b>tinulungan niya ako sa pag-eensayo</b> upang mapabuti ang aking kakayahan sa pag-awit.” <i>Wakas.</i>" },
];

// Larawan ↔ pangungusap (laro: "Tapatin Mo Ko")
const MATCHING_DATA = [
  { img: "1.png", s: "Nagkita ang magkaibigang baka sa sapa upang mag-igib ng tubig.", d: ["Umuwi si Puting Baka nang tuwang-tuwa.", "Nag-eensayo silang dalawa sa pag-awit."] },
  { img: "2.png", s: "Umaawit si Abuhing Baka habang nagsasalok ng tubig.", d: ["Niyakap ng magulang si Puting Baka.", "Nahihiya si Puting Baka na kumanta."] },
  { img: "3.png", s: "Nahihiya si Puting Baka na kumanta sa harap ng kaibigan.", d: ["Nag-igib sila ng tubig sa sapa.", "Ipinagmalaki niya ang husay niya."] },
  { img: "4.png", s: "Araw-araw nag-eensayo ang magkaibigan sa pag-awit.", d: ["Napayuko si Puting Baka sa hiya.", "Umaawit si Abuhing Baka sa sapa."] },
  { img: "5.png", s: "Ipinagmalaki ni Puting Baka ang husay niya sa kaniyang mga magulang.", d: ["Nagkita sila sa sapa kinaumagahan.", "Natakot siyang pagtawanan."] },
];

// Sino ang nagsabi?
const WHO_SAID = [
  { q: "“Napakahusay mo naman kumanta.”", a: "Puting Baka" },
  { q: "“Bukas ikaw naman ang gusto kong mapakinggan umawit.”", a: "Abuhing Baka" },
  { q: "“Kakanta ako, pero huwag mo akong pagtatawanan.”", a: "Puting Baka" },
  { q: "“Maganda naman ang boses mo, kulang lamang sa pag-eensayo.”", a: "Abuhing Baka" },
  { q: "“Laging mong pagkakatiwalaan ang sarili mong kakayahan.”", a: "Abuhing Baka" },
];

// Pagsusunod-sunod ng pangyayari
const SEQUENCE_DATA = [
  { t: "🪣 Nagkita ang magkaibigang baka sa sapa upang mag-igib ng tubig." },
  { t: "🎵 Humanga si Puting Baka sa magandang tinig ni Abuhing Baka." },
  { t: "🙈 Nahiya si Puting Baka nang hilingin sa kaniyang kumanta rin." },
  { t: "💪 Araw-araw silang nag-eensayo sa sapa hanggang humusay si Puting Baka." },
  { t: "🏡 Ipinagmalaki ni Puting Baka ang natutuhan niya sa kaniyang mga magulang." },
];

// Pagbasa ng kuwento nang pabahagi
function readParts(parent, onEnd) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const part = () => {
    holder.innerHTML = "";
    const P = STORY_PARTS[i], M = READ_MODES[P.mode];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">Pabula</div>`;
    st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
      <div class="read-mode ${P.mode}">${M.b}</div>
      <div class="part-tag t-${P.tag.toLowerCase()}">${P.tag}</div>
      <div class="story-art">${P.art}</div><p>${P.text}</p>`;
    holder.appendChild(st);
    const next = () => {
      if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
      else onEnd();
    };
    if (P.stop) {
      owlSay("nag-iisip", "🛑 Huminto muna tayo at sagutin ang tanong!");
      mcq(holder, { q: P.stop.q, oneCol: P.stop.oneCol, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Laro: itapat ang larawan sa tamang pangungusap
function pictureMatch(parent, items, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0, score = 0;
  const step = () => {
    holder.innerHTML = "";
    const It = items[i];
    holder.appendChild(el("div", "counter", `Larawan ${i + 1} / ${items.length}`));
    const pic = el("div", "match-pic");
    pic.innerHTML = `<img src="${It.img}" alt="Larawan ${i + 1}" onerror="this.outerHTML='<div class=&quot;story-art&quot;>🐄</div>'">`;
    holder.appendChild(pic);
    mcq(holder, { q: "🖼️ Aling pangungusap ang <b>bagay</b> sa larawan?", oneCol: true,
      opts: [It.s, ...It.d], answer: 0, explain: "Tama! Basahin natin ito nang <b>may tatas</b>. 🗣️",
      onDone: () => {
        score++;
        if (i < items.length - 1) continueBtn(holder, "Susunod na Larawan ▶", () => { i++; step(); });
        else { owlSay("natatawa", "🎉 Tapos na ang <b>“Tapatin Mo Ko”</b>! Natapat mo ang lahat ng larawan!"); onDone(); }
      } });
  };
  step();
}

// Laro: sino ang nagsabi?
function whoSaid(parent, items, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const step = () => {
    holder.innerHTML = "";
    holder.appendChild(el("div", "counter", `Pahayag ${i + 1} / ${items.length}`));
    const It = items[i];
    holder.appendChild(el("div", "quote-card", `💬 ${It.q}`));
    mcq(holder, { q: "🗣️ <b>Sino</b> ang nagsabi nito?", opts: ["Puting Baka", "Abuhing Baka"],
      answer: It.a === "Puting Baka" ? 0 : 1, quiet: true,
      explain: `Sinabi ito ni <b>${It.a}</b>.`,
      onDone: () => {
        if (i < items.length - 1) continueBtn(holder, "Susunod ▶", () => { i++; step(); });
        else { owlSay("natatawa", "🎉 Magaling! Kilala mo na ang boses ng bawat tauhan!"); onDone(); }
      } });
  };
  step();
}

// =====================================================================
// TALAKAYAN at BALIK-ARAL (lesson-plus.js) — masusing paliwanag
// pagkatapos ng himpilang "Ano ang Pabula?", at balik-aral bago ang pagsusulit.
// =====================================================================
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Paano Unawain ang Pabula?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang pabula — <b>hakbang-hakbang</b>! Babasahin ng guro ang paliwanag, saka sasagot ang klase. 📖",
  steps: [
    { h: "Ano ang Pabula?",
      html: "Ang <b>pabula</b> ay maikling kuwentong <b>kathang-isip</b> — ibig sabihin, <b>hindi totoong nangyari</b>. Ang mga tauhan ay karaniwang <b>hayop</b> na <b>nagsasalita at kumikilos na parang tao</b>. Sa dulo ng pabula, may <b>aral</b> tayong matututuhan." },
    { h: "Tatlong Bahagi na Hahanapin Natin",
      cols: [
        { t: "🧑‍🤝‍🧑 Tauhan", items: ["Sino ang nasa kuwento?", "Hal. Puting Baka, Abuhing Baka"] },
        { t: "📍 Tagpuan", items: ["Saan at kailan nangyari?", "Hal. sa sapa, tuwing umaga"] },
        { t: "💡 Aral", items: ["Ano ang natutuhan natin?", "Hal. Magtiwala sa sariling kakayahan"] },
      ] },
    { h: "Paano Hanapin ang Tauhan at Tagpuan?",
      list: [
        "Itanong: <b>Sino</b> ang nagsasalita o kumikilos? → Iyan ang <b>tauhan</b>.",
        "Itanong: <b>Saan</b> sila naroon? <b>Kailan</b> ito nangyari? → Iyan ang <b>tagpuan</b>.",
        "Hanapin ang mga salitang tumutukoy sa <b>lugar</b> (sapa, bahay) at <b>oras</b> (umaga, gabi).",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "“Maagang nagkita ang <mark>magkaibigang baka</mark> sa <mark>sapa</mark>.”", n: "<b>Tauhan:</b> magkaibigang baka · <b>Tagpuan:</b> sa sapa, maaga" },
        { s: "“Tuwing <mark>gabi</mark>, nag-uusap sina <mark>Pusa at Aso</mark> sa <mark>bakuran</mark>.”", n: "<b>Tauhan:</b> Pusa at Aso · <b>Tagpuan:</b> sa bakuran, tuwing gabi" },
      ] },
    { h: "Paano Magbasa nang May Tatas?",
      list: [
        "Basahin nang <b>malinaw</b> ang bawat salita.",
        "Sa <b>tamang bilis</b> — hindi masyadong mabilis, hindi rin masyadong mabagal.",
        "<b>Huminto</b> sandali sa kuwit ( , ) at sa tuldok ( . ).",
        "Basahin nang may <b>damdamin</b> ang sinasabi ng tauhan.",
      ] },
    { h: "Subukan Natin", q: "“Tuwing hapon, naglalaro si Kuneho sa parang.” Ano ang <b>tagpuan</b>?",
      opts: ["sa parang, tuwing hapon", "si Kuneho", "naglalaro"], a: 0, oneCol: true,
      ex: "Ang <b>tagpuan</b> ay ang <b>lugar at oras</b>: sa parang, tuwing hapon.", hint: "Itanong: <b>Saan</b> at <b>kailan</b>?" },
  ],
  tandaan: "<b>Tauhan</b> = sino · <b>Tagpuan</b> = saan at kailan · <b>Aral</b> = ano ang natutuhan. Ang <b>pabula</b> ay kuwentong may <b>hayop</b> na tauhan at may <b>aral</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "📖", t: "Pabula", d: "Maikling kuwentong kathang-isip na <b>hayop</b> ang mga tauhan at may <b>aral</b>.", ex: "Ang Magkaibigang Baka" },
    { icon: "🧑‍🤝‍🧑", t: "Tauhan", d: "Ang mga <b>gumaganap</b> sa kuwento — sagot sa tanong na <b>Sino?</b>", ex: "Puting Baka, Abuhing Baka, Inang Baka, Amang Baka" },
    { icon: "📍", t: "Tagpuan", d: "Ang <b>lugar</b> at <b>oras</b> ng kuwento — sagot sa <b>Saan?</b> at <b>Kailan?</b>", ex: "sa sapa, tuwing umaga; sa kanilang tahanan" },
    { icon: "🔢", t: "Pagkakasunod-sunod", d: "Ang ayos ng mga pangyayari: <b>simula → gitna → wakas</b>.", ex: "nagkita sa sapa → nahiya → nag-ensayo → humusay" },
    { icon: "💡", t: "Aral", d: "Ang <b>natutuhan</b> natin sa kuwento.", ex: "Magtiwala sa sariling kakayahan at tumulong sa kaibigan." },
  ],
  qs: [
    { q: "Ano ang ginawa ni Abuhing Baka para tulungan ang kaibigan?", oneCol: true,
      opts: ["Niyaya niyang mag-ensayo araw-araw sa sapa", "Pinagtawanan niya ang boses nito", "Iniwan niya ito sa sapa"], a: 0,
      ex: "Tinulungan niya si Puting Baka na <b>mag-ensayo</b> — iyan ang tunay na kaibigan." },
    { q: "Alin ang <b>unang</b> nangyari sa kuwento?", oneCol: true,
      opts: ["Nagkita ang magkaibigan sa sapa", "Humusay sa pag-awit si Puting Baka", "Niyakap siya ng kaniyang mga magulang"], a: 0,
      ex: "Sa <b>simula</b>, nagkita sila sa sapa upang mag-igib ng tubig." },
    { q: "Sino ang <b>tauhan</b> sa pangungusap na “Masayang umawit si Abuhing Baka”?",
      opts: ["Abuhing Baka", "umawit", "masaya"], a: 0, ex: "Ang <b>tauhan</b> ang gumagawa — si <b>Abuhing Baka</b>." },
    { q: "Kung nahihiya kang gawin ang isang bagay, ano ang matututuhan mo kay Puting Baka?", oneCol: true,
      opts: ["Mag-ensayo at magtiwala sa sarili", "Huwag na itong subukan", "Magtago sa ibang tao"], a: 0,
      ex: "Sa <b>pag-eensayo</b> at <b>pagtitiwala sa sarili</b>, humuhusay tayo!" },
  ],
};

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pabula"
// =====================================================================
const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🎵", kicker: "Panimula", title: "Awit: Mga Alagang Hayop",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Kumusta! 🌞 Ako si <b>Guro Kuneho</b>. Handa ka na bang matuto ngayong araw?");
          mcq(b, { q: "✋ Handa ka na ba?", oneCol: true, opts: ["👍 Handang-handa na ako!", "👉 Medyo handa na", "👎 Hindi pa masyado"], answer: null,
            reply: (i) => ["Ayos! 🎉 Tara na!", "Okay lang iyan! Sabay-sabay tayong matututo. 😊", "Salamat sa pagiging tapat. 💛 Tutulungan kita!"][i],
            onDone: () => {
              b.appendChild(el("div", "def-card small", `📋 <b>Sa araw na ito:</b> 🎵 Awit · 📖 Kuwento (“Ang Magkaibigang Baka”) · 🎮 Laro (“Tapatin Mo Ko”) · 🧠 Pagsusulit`));
              done();
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Bago tayo magsimula, awitin muna natin ang <b>“Mga Alagang Hayop”</b>! 🎶");
          const vwrap = el("div", "story-video"), v = el("video");
          v.src = AWIT_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          doneButton(b, "✅ Naawit na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-usapan natin ang awit! 🐄");
          multiPick(b, { q: "🐾 Anu-ano ang mga hayop na narinig mo sa awit?", personal: true, opts: [
              { t: "🐄 Baka" }, { t: "🐃 Kalabaw" }, { t: "🐕 Aso" }, { t: "🐈 Pusa" }, { t: "🐓 Manok" }, { t: "🐖 Baboy" },
            ], reply: () => "Magaling! Iyan ang mga <b>alagang hayop</b>. 🐾", onDone: () => {
              mcq(b, { q: "🏠 May alaga ka bang hayop sa inyong bahay?", opts: ["🐾 Opo, mayroon", "🙂 Wala po"], answer: null,
                reply: (i) => [i === 0 ? "Mahusay! Alagaan mo siya nang mabuti. 💛" : "Ayos lang! Maaari mo pa ring alagaan ang mga hayop sa paligid. 💛"][0],
                onDone: () => {
                  b.appendChild(el("div", "note", "🗣️ <b>Para sa klase:</b> Ibahagi kung <b>anong kilos</b> ang ginagawa ng mga hayop sa awit (tumatakbo, kumakain, umiinom…)."));
                  done();
                } });
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "📚", kicker: "Panimula", title: "Ano ang Pabula?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "Alam mo ba kung ano ang <b>PABULA</b>? 🤔 I-tap ang mga kard!");
          flipCards(b, [
            { big: "📖", t: "PABULA", back: "Maikling kuwentong <b>kathang-isip</b>." },
            { big: "🐾", t: "TAUHAN", back: "Karaniwang <b>hayop</b> ang mga tauhan sa pabula." },
            { big: "💡", t: "ARAL", back: "May <b>aral</b> itong matututuhan natin sa dulo." },
          ], () => {
            b.appendChild(el("div", "def-card", "📖 Ang <b>PABULA</b> ay maikling <b>kuwentong kathang-isip</b> na karaniwang <b>hayop</b> ang mga tauhan, at may <b>aral</b> na matututuhan."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Mababasa ko nang may tatas ang pabula at matutukoy ko ang tauhan, tagpuan, at aral nito.</b>” 📖"));
          const ul = el("ul", "obj-list");
          [
            "🎧 Makikinig nang mabuti sa <b>awit</b> at sa <b>kuwento</b>.",
            "📖 Mababasa nang <b>malinaw</b> at sa <b>tamang bilis</b> ang mga pangungusap.",
            "🧑‍🤝‍🧑 Matutukoy ang <b>tauhan</b> at <b>tagpuan</b> ng pabula.",
            "🔢 Maisasaayos ang mga <b>pangyayari</b> sa kuwento.",
            "💡 Matutukoy ang <b>aral</b>: magtiwala sa sariling kakayahan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Panoorin muna natin ang ating pabula ngayong araw — <b>“Ang Magkaibigang Baka”</b>! 🐄");
          const vwrap = el("div", "story-video"), v = el("video");
          v.src = STORY_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          doneButton(b, "✅ Napanood na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon naman, <b>basahin</b> natin ang kuwento. Tandaan: magbasa nang <b>malinaw</b> at sa <b>tamang bilis</b>! 📖");
          readParts(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang kuwento", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🔍", kicker: "Gabay na Pag-unawa", title: "Tauhan at Tagpuan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "Pag-usapan natin ang kuwento. 🤔");
          mcqSeries(b, [
            { q: "🧑‍🤝‍🧑 Sino ang mga <b>tauhan</b> sa kuwento?", oneCol: true, opts: ["Puting Baka, Abuhing Baka, Inang Baka, at Amang Baka", "Langgam at Tipaklong", "Aso at Pusa"], a: 0,
              ex: "Ang mga <b>tauhan</b> ay ang mga <b>gumaganap</b> sa kuwento." },
            { q: "📍 Saan naganap ang kuwento? Ano ang <b>tagpuan</b>?", opts: ["Sa sapa at sa kanilang tahanan", "Sa paaralan", "Sa palengke"], a: 0,
              ex: "Ang <b>tagpuan</b> ay ang <b>lugar</b> o <b>oras</b> na kinaganapan ng kuwento." },
            { q: "🪣 Ano ang ginagawa nila <b>araw-araw</b> sa sapa?", opts: ["Nag-iigib ng tubig", "Naglalaro ng bola", "Natutulog"], a: 0,
              ex: "Nag-iigib sila ng tubig <b>para sa kanilang pamilya</b>." },
            { q: "🙈 Bakit nahihiya si Puting Baka na kumanta sa una?", oneCol: true, opts: ["Natatakot siyang pagtawanan at hindi magkasing-ganda ang boses nila", "Masakit ang lalamunan niya", "Wala siyang oras"], a: 0,
              ex: "Sinabi niya: “<i>huwag mo akong pagtatawanan</i>.”" },
            { q: "💪 Paano niya pinaunlad ang kaniyang kakayahan sa pag-awit?", oneCol: true, opts: ["Matiyaga siyang nag-ensayo araw-araw kasama ang kaibigan", "Bumili siya ng bagong timba", "Tumigil siya sa pagkanta"], a: 0,
              ex: "Sa <b>pag-eensayo</b> at tulong ng kaibigan siya humusay." },
          ], "Tanong", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Alamin natin ang <b>tauhan</b> at <b>tagpuan</b>. I-tap ang kard!");
          flipCards(b, [
            { big: "🧑‍🤝‍🧑", t: "TAUHAN", back: "Ang mga <b>tao o hayop na gumaganap</b> sa kuwento.<br><i>Hal. Puting Baka, Abuhing Baka</i>" },
            { big: "📍", t: "TAGPUAN", back: "Ang <b>lugar</b> o <b>oras</b> na kinaganapan ng kuwento.<br><i>Hal. sa sapa, tuwing umaga</i>" },
          ], () => {
            say(b, "owl", "masaya", "Ilagay sa tamang kahon!");
            sortBins(b, [
              { t: "🐄 Puting Baka", bin: 0 }, { t: "🐄 Abuhing Baka", bin: 0 }, { t: "👩 Inang Baka", bin: 0 },
              { t: "🏞️ Sa sapa", bin: 1 }, { t: "🏡 Sa kanilang tahanan", bin: 1 }, { t: "🌄 Tuwing umaga", bin: 1 },
            ], ["🧑‍🤝‍🧑 Tauhan", "📍 Tagpuan"], () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🖼️", kicker: "Laro", title: "Tapatin Mo Ko",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Laro: “Tapatin Mo Ko”!</b> 🎮 Basahin ang mga pangungusap at itapat sa tamang <b>larawan</b>.");
      why(body, "Sinasanay natin ang <b>pagbasa nang may tatas</b> at ang <b>pag-unawa</b> sa mga pangyayari sa kuwento.");
      pictureMatch(body, MATCHING_DATA, () => {
        setDone("minigame1_done");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🗣️", kicker: "Mga Laro", title: "Sino ang Nagsabi at Itugma",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Sino ang Nagsabi?</b> 💬 Basahin ang pahayag at piliin kung sino ang nagsabi nito.");
          whoSaid(b, WHO_SAID, () => { setDone("minigame2_done"); done(); });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Itugma!</b> 🔗 Itapat ang bawat tauhan o lugar sa tamang paglalarawan.");
          tapPair(b, [
            { a: "🐄 Puting Baka", b: "Natutong kumanta nang may tulong" },
            { a: "🐄 Abuhing Baka", b: "Magaling kumanta at matulungin" },
            { a: "👩 Inang Baka", b: "Ina ni Puting Baka" },
            { a: "👨 Amang Baka", b: "Ama ni Puting Baka" },
            { a: "🏞️ Sapa", b: "Tagpuan ng kuwento" },
          ], () => { setDone("minigame3_done"); done(); });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🔢", kicker: "Gawain", title: "Pagsusunod-sunod ng Pangyayari",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Gawain:</b> Ayusin ang mga <b>pangyayari</b> sa kuwento mula sa <b>una</b> hanggang <b>huli</b>. 🔢");
      why(body, "Kapag alam natin ang <b>tamang pagkakasunod-sunod</b>, mas naiintindihan natin ang buong kuwento.");
      orderTask(body, { q: "📖 Ayusin ang mga pangyayari:", items: SEQUENCE_DATA, hint: "Ano ang ginagawa nila tuwing umaga sa sapa?",
        done: "🎉 Tama ang pagkakasunod-sunod ng limang pangyayari!" }, () => {
        setDone("gawain_done");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 7
  { icon: "💡", kicker: "Paglalahat", title: "Ang Aral ng Pabula",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ano kaya ang <b>aral</b> ng ating pabula? 💡");
          mcq(b, { q: "💡 Ano ang <b>aral</b> ng “Ang Magkaibigang Baka”?", oneCol: true,
            opts: ["Magtiwala sa sariling kakayahan at tumulong sa kaibigan", "Huwag nang kumanta kailanman", "Iwasan ang mga kaibigan"], answer: 0,
            explain: "Sabi ni Abuhing Baka: “<i>Laging mong pagkakatiwalaan ang sarili mong kakayahan.</i>”",
            onDone: () => {
              b.appendChild(el("div", "remember-card", `
                <div>🧑‍🤝‍🧑 <b>Tauhan:</b> Puting Baka, Abuhing Baka, Inang Baka, Amang Baka</div>
                <div>📍 <b>Tagpuan:</b> sa sapa at sa kanilang tahanan</div>
                <div>💡 <b>Aral:</b> magtiwala sa sariling kakayahan — at tumulong sa kaibigan!</div>`));
              done();
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Iugnay natin sa <b>sarili mong karanasan</b>. 💛");
          multiPick(b, { q: "🌟 Anong kakayahan ang gusto mong paunlarin, tulad ni Puting Baka?", personal: true, opts: [
              { t: "🎤 Pag-awit" }, { t: "🎨 Pagguhit" }, { t: "📖 Pagbasa" }, { t: "⚽ Palakasan" }, { t: "✍️ Pagsulat" },
            ], reply: () => "Mahusay! Tulad ni Puting Baka, <b>mag-ensayo</b> at <b>magtiwala sa sarili</b>! 🌟",
            onDone: () => { setDone("paglalapat_done"); done(); } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      const QUIZ = [
        { q: "Ano ang tawag sa maikling kuwentong kathang-isip na karaniwang hayop ang tauhan at may aral?", opts: ["Pabula", "Balita", "Patalastas"], ans: 0 },
        { q: "Sino ang mga pangunahing tauhan sa kuwento?", opts: ["Puting Baka at Abuhing Baka", "Langgam at Tipaklong", "Aso at Pusa"], ans: 0 },
        { q: "Ano ang tagpuan ng kuwento?", opts: ["Sa paaralan", "Sa sapa", "Sa palengke"], ans: 1 },
        { q: "Bakit nahiya si Puting Baka na kumanta sa una?", opts: ["Natakot siyang pagtawanan", "Wala siyang oras", "Ayaw niya ng kaibigan niya"], ans: 0 },
        { q: "Ano ang aral ng pabula?", opts: ["Huwag nang mag-ensayo", "Magtiwala sa sariling kakayahan", "Huwag tumulong sa iba"], ans: 1 },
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
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>tauhan</b> = gumaganap, <b>tagpuan</b> = lugar, <b>aral</b> = matututuhan sa dulo.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Sariling Kasanayan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Tulad ni Puting Baka na nagpaunlad ng kaniyang pag-awit, mag-iisip ka ng <b>kasanayang gusto mong paunlarin</b> at kung <b>sino ang makatutulong</b> sa iyo.");
      panuto(body, "📋 PANUTO", [
        "Isipin ang isang <b>kasanayan</b> na gusto mong paunlarin (hal. pagguhit, pag-awit, palakasan).",
        "Isulat kung <b>sino ang maaari mong hingan ng tulong</b>, at <b>paano</b>.",
        "Ihanda ito para sa susunod na pagkikita.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const t1 = el("textarea", "write"); t1.rows = 2; t1.placeholder = "🌟 Anong kasanayan ang gusto mong paunlarin?"; t1.value = saved.skill || "";
      const t2 = el("textarea", "write"); t2.rows = 3; t2.placeholder = "🤝 Sino ang maaari mong hingan ng tulong, at paano?"; t2.value = saved.helper || "";
      body.appendChild(t1); body.appendChild(t2);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(t1.value.trim() && t2.value.trim()) && !cb.checked) { showToast("Sagutin ang dalawang tanong, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ skill: t1.value.trim(), helper: t2.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        t1.disabled = true; t2.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan ang aral: <b>magtiwala sa sariling kakayahan</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Awit at Ang Pabula", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Ang Magkaibigang Baka", parts: [2, 3] },
  { icon: "🎮", kicker: "Himpilan 3 · Mga Laro", title: "Tapatin Mo Ko at Itugma", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Pagsusunod-sunod at Aral", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mo ang tungkol sa PABULA — ang tauhan, tagpuan, at ang aral nito: magtiwala sa sariling kakayahan! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 1 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w1_d1" });
});
