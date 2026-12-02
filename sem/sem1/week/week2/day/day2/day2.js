// =====================================================================
// LINGGO 2 · ARAW 2 — "Salitang Naglalarawan"
// Guro: Guro Zorro (fox) · Background: term2-bg
// Ginawang muli sa bagong "Daan ng mga Himpilan" na disenyo (tulad ng Linggo 4-8).
// Nanatili ang dating nilalaman: mga bidyo, kuwento, laro, pagsusulit, at takdang-aralin.
// =====================================================================

const WEEK_NUM = 2;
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
function goBack() { window.location.href = "../../week2.html"; }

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
// NILALAMAN — LINGGO 2 · ARAW 2
// =====================================================================

// Himpilan ng pagsusulit (ginagamit ng lahat ng araw sa Linggo 2)
function quizStation(QUIZ, tip) {
  return { icon: "🧠", kicker: "Maikling Pagsusuri", title: `${QUIZ.length}-Item Formative Quiz`,
    render(body, complete) {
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
        const total = QUIZ.length;
        let stars = 1;
        if (score === total) stars = 3; else if (score >= Math.ceil(total * 0.6)) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / ${total} ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>`), sheet);
        say(body, "owl", stars > 1 ? "natatawa" : "kalmado",
          stars > 1 ? `🎉 Napakahusay! <b>${score}/${total}</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                    : `Magaling pa rin! <b>${score}/${total}</b> ang tama mo. ${tip}`);
        if (stars > 1) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } };
}

// ---------------------------------------------------------------------
// Mga datos mula sa dating bersiyon ng aralin
// ---------------------------------------------------------------------
const WORDPICK_DATA = [
  { words: ["Matamis", "ang", "mangga", "na", "nabili", "namin"], a: "Matamis" },
  { words: ["Ang", "maliit", "na", "kubo", "ay", "nasa", "nayon"], a: "maliit" },
  { words: ["Ang", "pakwan", "ay", "makatas", "at", "mapula"], a: "makatas" },
  { words: ["Mapula", "at", "bilog", "ang", "hinog", "na", "pakwan"], a: "Mapula" },
  { words: ["Ang", "batang", "mabait", "ay", "tumutulong", "sa", "magulang"], a: "mabait" },
  { words: ["Masipag", "at", "matiyaga", "si", "Aling", "Rosa", "sa", "bukid"], a: "Masipag" },
];
const CATEGORY_DATA = [
  { w: "Masipag", hint: "(hal. si Aling Rosa)", bin: 0 },
  { w: "Liblib", hint: "(hal. ang nayon)", bin: 1 },
  { w: "Maliit", hint: "(hal. ang kubo)", bin: 2 },
  { w: "Malaki", hint: "(hal. ang kalabaw)", bin: 3 },
  { w: "Masaya", hint: "(hal. ang pista)", bin: 4 },
  { w: "Mabait", hint: "(hal. ang bata)", bin: 0 },
];
const CATEGORY_BINS = ["🧑 Tao", "📍 Lugar", "📦 Bagay", "🐃 Hayop", "🎉 Pangyayari"];
const MATCH_PAIR_DATA = [
  { a: "🍬 Matamis", b: "Mangga" },
  { a: "🏠 Maliit", b: "Kubo" },
  { a: "💧 Makatas", b: "Pakwan" },
  { a: "💛 Mabait", b: "Bata" },
  { a: "💪 Masipag", b: "Aling Rosa" },
  { a: "🌾 Liblib", b: "Nayon" },
];

// Laro: i-tap ang salitang naglalarawan sa pangungusap
function wordPick(parent, items, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const step = () => {
    holder.innerHTML = "";
    const It = items[i];
    holder.appendChild(el("div", "counter", `Pangungusap ${i + 1} / ${items.length}`));
    holder.appendChild(el("div", "sub-text", "👆 I-tap ang <b>salitang naglalarawan</b> sa pangungusap:"));
    const row = el("div", "chips wordpick");
    let solved = false;
    It.words.forEach(w => {
      const c = el("button", "chip", w);
      c.onclick = () => {
        if (solved) return;
        if (w === It.a) {
          solved = true; sfx("correct"); c.classList.add("on");
          owlSay("natatawa", `✅ Tama! Ang <b>${It.a}</b> ang naglalarawan dito.`);
          if (i < items.length - 1) continueBtn(holder, "Susunod ▶", () => { i++; step(); });
          else { owlSay("natatawa", "🎉 Tapos na ang laro — lahat ay tama!"); onDone(); }
        } else { sfx("wrong"); c.classList.add("wrong"); c.disabled = true; }
      };
      row.appendChild(c);
    });
    holder.appendChild(row);
  };
  step();
}

// =====================================================================
// MGA HIMPILAN
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Saan at Paano Ginagamit ang Naglalarawan?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung <b>saan</b> at <b>paano</b> ginagamit ang salitang naglalarawan — hakbang-hakbang! 🗂️",
  steps: [
    { h: "Limang Bagay na Puwedeng Ilarawan",
      cols: [
        { t: "🧑 Tao at 🐃 Hayop", items: ["<b>Mabait</b> ang guro.", "<b>Malaki</b> ang kalabaw."] },
        { t: "📦 Bagay at 📍 Lugar", items: ["<b>Maliit</b> ang kubo.", "<b>Malinis</b> ang parke."] },
        { t: "🎉 Pangyayari", items: ["<b>Masaya</b> ang pista.", "<b>Malakas</b> ang ulan."] },
      ] },
    { h: "Saan Makikita sa Pangungusap?",
      list: [
        "Maaaring <b>nauuna</b> ito: “<b>Maliit</b> ang kubo.”",
        "Maaaring <b>nasa hulihan</b>: “Ang kubo ay <b>maliit</b>.”",
        "Maaaring may kasamang <b>na</b> o <b>-ng</b>: “ang <b>maliit na</b> kubo”, “ang <b>batang</b> mabait”.",
        "Saanman ito naroroon, ito ang nagsasabi ng <b>itsura o ugali</b>.",
      ] },
    { h: "Paano Malalaman Kung Ano ang Inilalarawan?",
      list: [
        "Hanapin ang salitang naglalarawan.",
        "Itanong: <b>Sino o ano ang ganito?</b>",
        "Ang sagot ang <b>inilalarawan</b>: tao, hayop, bagay, lugar, o pangyayari.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>Liblib</mark> ang kanilang nayon.", n: "Ano ang liblib? → nayon (<b>lugar</b>)" },
        { s: "Ang aso ay <mark>maamo</mark>.", n: "Sino ang maamo? → aso (<b>hayop</b>)" },
        { s: "<mark>Masaya</mark> ang kaarawan ni Lola.", n: "Ano ang masaya? → kaarawan (<b>pangyayari</b>)" },
      ] },
    { h: "Subukan Natin", q: "“Ang <b>mabangong</b> bulaklak ay nasa hardin.” Ano ang inilalarawan ng <b>mabango</b>?",
      opts: ["bulaklak (bagay)", "hardin (lugar)", "bata (tao)"], a: 0, oneCol: true,
      ex: "Ano ang mabango? → ang <b>bulaklak</b>.", hint: "Itanong: Ano ang mabango?" },
  ],
  tandaan: "Ang salitang naglalarawan ay ginagamit sa <b>tao, hayop, bagay, lugar,</b> at <b>pangyayari</b>. Itanong: <i>“Sino o ano ang ganito?”</i> — iyon ang inilalarawan.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🏷️", t: "Salitang Naglalarawan", d: "Nagbibigay ng <b>katangian, kalagayan, o detalye</b>.", ex: "matamis, maliit, masipag, liblib" },
    { icon: "🗂️", t: "Limang Kategorya", d: "Puwedeng ilarawan ang <b>tao, lugar, bagay, hayop,</b> at <b>pangyayari</b>." },
    { icon: "🔎", t: "Paano Hanapin", d: "Itanong: <b>Ano ang itsura o ugali?</b> — ang sagot ang naglalarawan." },
    { icon: "🇵🇭", t: "Sarili at Bansa", d: "Mailalarawan din natin ang <b>sarili</b> (masipag, mabait) at ang <b>bansa</b> (maganda, mayaman sa kalikasan)." },
  ],
  qs: [
    { q: "“Ang malawak na bukid ay nasa nayon.” Alin ang salitang naglalarawan?", opts: ["malawak", "bukid", "nayon"], a: 0,
      ex: "<b>Malawak</b> — sinasabi nito ang laki ng bukid." },
    { q: "“<b>Masaya</b> ang pista sa aming bayan.” Ano ang inilalarawan?", opts: ["pangyayari", "hayop", "tao"], a: 0,
      ex: "Ang <b>pista</b> ay isang <b>pangyayari</b>." },
    { q: "“<b>Maamo</b> ang aming pusa.” Ano ang inilalarawan?", opts: ["hayop", "lugar", "bagay"], a: 0,
      ex: "Ang <b>pusa</b> ay <b>hayop</b>." },
    { q: "Alin ang angkop na salitang naglalarawan sa <b>sapatos</b>?", opts: ["bago", "tumakbo", "kumain"], a: 0,
      ex: "<b>Bago</b> ang sapatos — naglalarawan ito. Ang <b>tumakbo</b> at <b>kumain</b> ay kilos." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Balik-aral sa Alamat ng Pinya",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Kumusta muli! 🦊 Handa ka na ba para sa <b>Araw 2</b>?");
          mcq(b, { q: "✋ Handa ka na ba?", oneCol: true, opts: ["👍 Handang-handa na ako!", "👉 Medyo handa na", "👎 Hindi pa masyado"], answer: null,
            reply: (i) => ["Ayos! 🎉 Tara na!", "Okay lang iyan! Sabay-sabay tayong matututo. 😊", "Salamat sa pagiging tapat. 💛 Tutulungan kita!"][i],
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Balikan muna natin ang natutuhan natin kahapon sa <b>“Alamat ng Pinya”</b>. 🍍");
          mcqSeries(b, [
            { q: "👩‍🌾 Anong katangian ni Aling Rosa?", opts: ["Masipag at matiyaga", "Tamad", "Mapagmataas"], a: 0, ex: "Nagtatrabaho siya sa bukid araw-araw." },
            { q: "🏷️ Ano ang <b>salitang naglalarawan</b>?", oneCol: true, opts: ["Salitang nagbibigay ng katangian o detalye", "Salitang nagsasabi ng bilang", "Salitang pangalan ng tao"], a: 0,
              ex: "Nagbibigay ito ng <b>katangian, kalagayan, o detalye</b>." },
          ], "Balik-aral", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🗂️", kicker: "Aralin", title: "Saan Ginagamit ang Naglalarawan?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang salitang naglalarawan ay magagamit sa <b>limang bagay</b>! I-tap ang bawat kard.");
          flipCards(b, [
            { big: "🧑", t: "TAO", back: "<i>Masipag si Aling Rosa.</i>" },
            { big: "📍", t: "LUGAR", back: "<i>Liblib ang kanilang nayon.</i>" },
            { big: "📦", t: "BAGAY", back: "<i>Maliit ang kanilang kubo.</i>" },
            { big: "🐃", t: "HAYOP", back: "<i>Malaki ang kalabaw.</i>" },
            { big: "🎉", t: "PANGYAYARI", back: "<i>Masaya ang pista.</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Matutukoy ko ang salitang naglalarawan sa pangungusap at magagamit ko ito sa tao, bagay, hayop, lugar, at pangyayari.</b>” 🏷️"));
          const ul = el("ul", "obj-list");
          [
            "🔎 Matutukoy ang <b>salitang naglalarawan</b> sa loob ng pangungusap.",
            "🗂️ Mauuri kung <b>tao, lugar, bagay, hayop,</b> o <b>pangyayari</b> ang inilalarawan.",
            "🔗 Maitatapat ang salita sa <b>bagay na inilalarawan</b> nito.",
            "✍️ Makabubuo ng <b>sariling pangungusap</b> gamit ito.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "👆", kicker: "Laro", title: "Piliin ang Naglalarawan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Laro: “Piliin ang Naglalarawan”!</b> 👆 Hanapin ang salitang naglalarawan sa bawat pangungusap.");
      why(body, "Sa pagsasanay na ito, mabilis mo nang makikilala ang <b>salitang naglalarawan</b> kahit saan ito naroroon sa pangungusap.");
      wordPick(body, WORDPICK_DATA, () => { setDone("minigame1_done"); setDone("lecture_done"); complete(); });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🗃️", kicker: "Laro", title: "Alin ang Kategorya?",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "<b>Laro: “Alin ang Kategorya?”</b> 🗃️ Uriin kung ano ang <b>inilalarawan</b> ng bawat salita.");
      mcqSeries(body, CATEGORY_DATA.map(C => ({
        pre: `🏷️ <b>${C.w}</b> <i>${C.hint}</i>`, q: "Ano ang inilalarawan nito?", oneCol: true,
        opts: CATEGORY_BINS.slice(), a: C.bin, ex: `Ang <b>${C.w}</b> ay naglalarawan sa <b>${CATEGORY_BINS[C.bin].split(" ")[1].toLowerCase()}</b>.`,
      })), "Salita", () => { setDone("minigame2_done"); complete(); });
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔗", kicker: "Laro", title: "Itugma Mo",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Laro: “Itugma Mo”!</b> 🔗 Itapat ang salitang naglalarawan sa <b>bagay na inilalarawan</b> nito.");
      tapPair(body, MATCH_PAIR_DATA, () => { setDone("minigame3_done"); complete(); });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🇵🇭", kicker: "Paglalapat", title: "Ilarawan ang Sarili at Bansa",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "May mga salitang naglalarawan din tayong ginagamit kapag pinag-uusapan ang <b>ating sarili</b> at ang <b>ating bansa</b>. 🇵🇭");
          multiPick(b, { q: "🪞 Aling mga salita ang naglalarawan <b>sa iyo</b>?", personal: true, opts: [
              { t: "💪 Masipag" }, { t: "💛 Mabait" }, { t: "🧠 Matalino" }, { t: "😄 Masayahin" }, { t: "🤝 Matulungin" }, { t: "🎨 Malikhain" },
            ], reply: () => "Magagandang katangian! Ipagpatuloy mo iyan. 🌟", onDone: () => done() });
        },
        (b, done) => {
          multiPick(b, { q: "🇵🇭 Aling mga salita ang naglalarawan sa <b>ating bansa</b>?", personal: true, opts: [
              { t: "🏝️ Maganda" }, { t: "🌾 Masagana" }, { t: "☀️ Mainit" }, { t: "🤗 Magiliw" }, { t: "🌊 Maraming isla" },
            ], reply: () => "Tama! <b>Maganda</b> at <b>masagana</b> ang ating bansa. 💛", onDone: () => { setDone("paglalapat_done"); done(); } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🎒", kicker: "Gawain", title: "Paborito Kong Bagay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: “Paborito Kong Bagay.”</b> 🎒 Ano ang paborito mong bagay, at anong mga salita ang naglalarawan dito?");
      why(body, "Ginagamit mo na ngayon ang salitang naglalarawan sa <b>tunay na bagay</b> na mahalaga sa iyo.");
      const t1 = el("input", "hw-in wide"); t1.placeholder = "🎒 Paborito kong bagay (hal. bag, bola, aklat)";
      const t2 = el("input", "hw-in wide"); t2.placeholder = "🏷️ Mga salitang naglalarawan dito (hal. maliit, asul, matibay)";
      body.appendChild(t1); body.appendChild(t2);
      const t3 = el("textarea", "write"); t3.rows = 2; t3.placeholder = "✍️ Bumuo ng isang pangungusap tungkol dito gamit ang salitang naglalarawan.";
      body.appendChild(t3);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Naisulat ko na ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking gawain");
      btn.onclick = () => {
        if (!(t1.value.trim() && t3.value.trim()) && !cb.checked) { showToast("Punan ang bagay at ang pangungusap, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ bagay: t1.value.trim(), salita: t2.value.trim(), pang: t3.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; [t1, t2, t3, cb].forEach(x => x.disabled = true);
        setDone("gawain_done");
        owlSay("natatawa", "Magandang paglalarawan! 🎉");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧩", kicker: "Paglalahat", title: "Balikan ang Aralin",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Paglalahat:</b> Balikan natin ang natutuhan ngayong araw. 🧩");
      body.appendChild(el("div", "remember-card", `
        <div>🏷️ Ang <b>salitang naglalarawan</b> ay nagbibigay ng <b>katangian, kalagayan, o detalye</b>.</div>
        <div>🗂️ Magagamit ito sa <b>tao, lugar, bagay, hayop,</b> at <b>pangyayari</b>.</div>
        <div>🔎 Hanapin ito sa pangungusap: <i>Matamis ang mangga.</i> → <b>matamis</b></div>`));
      mcq(body, { q: "🔎 “<i>Ang malamig na tubig ay nakakapresko.</i>” Alin ang salitang naglalarawan?", opts: ["tubig", "malamig", "nakakapresko"], answer: 1,
        explain: "Ang <b>malamig</b> ang naglalarawan sa <b>tubig</b>.",
        onDone: () => complete() });
    } },

  // ---------------------------------------------------------------- 8
  quizStation([
    { q: "“Matamis ang mangga na nabili namin.” Alin ang salitang naglalarawan?", opts: ["mangga", "nabili", "matamis", "namin"], ans: 2 },
    { q: "“Ang maliit na kubo ay nasa liblib na nayon.” Alin ang salitang naglalarawan?", opts: ["maliit", "kubo", "nayon", "nasa"], ans: 0 },
    { q: "“Si Aling Rosa ay masipag at matiyaga.” Alin ang salitang naglalarawan?", opts: ["Aling Rosa", "masipag", "ay", "at"], ans: 1 },
    { q: "“Ang pakwan ay makatas at mapula.” Alin ang salitang naglalarawan?", opts: ["pakwan", "ay", "makatas", "at"], ans: 2 },
    { q: "“Ang batang mabait ay tumutulong sa magulang.” Alin ang salitang naglalarawan?", opts: ["batang", "mabait", "tumutulong", "magulang"], ans: 1 },
  ], "Tandaan: hanapin ang salitang nagsasabi ng <b>katangian</b> — hindi ang pangalan o kilos."),

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Maglibot sa Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Sa paglilibot sa bahay, makikita mong <b>nasa paligid lang natin</b> ang mga salitang naglalarawan.");
      panuto(body, "📋 PANUTO", [
        "Maglibot sa inyong bahay at pumili ng <b>tatlong bagay</b>.",
        "Isulat ang <b>pangalan</b> ng bawat isa at ang mga <b>salitang naglalarawan</b> dito.",
        "Pumili ng isa at bumuo ng isang <b>pangungusap</b> tungkol dito.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ins = ["Hal. Plorera — bilog, makinang", "Hal. Kutsara — matulis, maliit", "Hal. Unan — malambot, puti"]
        .map((ph, i) => { const t = el("input", "hw-in wide"); t.placeholder = ph; t.value = (saved.d || [])[i] || ""; body.appendChild(t); return t; });
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "✍️ Isulat ang iyong pangungusap dito…"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins.filter(t => t.value.trim()).length >= 3 && ta.value.trim()) && !cb.checked) { showToast("Punan ang tatlong bagay at ang pangungusap, o lagyan ng tsek."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Magaling ka nang maglarawan! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Balik-aral at Mga Kategorya", parts: [0, 1] },
  { icon: "🔎", kicker: "Himpilan 2 · Pagsasanay", title: "Piliin at Uriin", parts: [2, 3] },
  { icon: "🎮", kicker: "Himpilan 3 · Laro", title: "Itugma Mo at Paglalapat", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Paborito Kong Bagay", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nMarunong ka nang humanap ng SALITANG NAGLALARAWAN sa pangungusap at gamitin ito sa tao, bagay, hayop, lugar, at pangyayari! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 2 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w2_d2" });
});
