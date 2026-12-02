// =====================================================================
// LINGGO 3 · ARAW 1 — "Ang Batang si Del"
// Guro: Guro Kuwago (owl) · Background: term3-bg
// Ginawang muli sa bagong "Daan ng mga Himpilan" na disenyo (tulad ng Linggo 4-8),
// ngunit nanatili ang tema ng LIMANG MISYON at mga tiket, ang kuwento,
// mga laro, pagsusulit, at takdang-aralin.
// =====================================================================

const WEEK_NUM = 3;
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
function goBack() { window.location.href = "../../week3.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO KUWAGO (owl).
  owl:  { name: "Guro Kuwago", emoji: "\uD83E\uDD89",
          img: (e) => `${ASSETS}expressions/owl-${({ masaya: "masaya", kalmado: "kalmado", "nag-iisip": "nag-iisip",
                                                       natatawa: "natatawa", nagulat: "nagulat", natutuwa: "masaya", mahiyain: "kalmado" })[e] || "masaya"}.png` },
  rosa: { name: "Rosa (kaklase)", img: (e) => `${ASSETS}expressions/rabbit-${e || "natutuwa"}.png`, emoji: "\uD83D\uDC30" },
  oli:  { name: "Oli (kaklase)", img: (e) => `${ASSETS}expressions/fox-${e || "masaya"}.png`, emoji: "\uD83E\uDD8A" },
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
// NILALAMAN — LINGGO 3 · ARAW 1
// Tema: "Limang Misyon para sa Tiket sa Tsubibo"
// =====================================================================

// Himpilan ng pagsusulit (ginagamit ng Araw 1 at 2 ng Linggo 3)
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

// Tiket na nakukuha sa bawat misyon
function ticket(parent, n, line) {
  parent.appendChild(el("div", "ticket-card", `<div class="tk-top">🎟️ TIKET ${n} NAKUHA!</div><div class="tk-line">${line}</div>`));
  sfx("correct");
}

// ---------------------------------------------------------------------
// Mga kuwento (mula sa dating bersiyon ng aralin)
// ---------------------------------------------------------------------
const STORY_DEL = `
  <h3>Ang Batang si Del</h3>
  <p style="text-align:center; font-size:14px;">Isinulat ni: Virgie T. Taccad</p>
  <p>Si Del ay isang batang <span class="vocab">responsable</span>. Paggising sa umaga, kasama <span class="clue">ko</span> siyang naglilinis at nag-aayos ng pinaghigaan <span class="clue">namin</span>. Tumutulong din siya sa pagwawalis ng bakuran at paghuhugas ng mga pinggan bago <span class="clue">kami</span> maglaro.</p>
  <p>Isang araw, nakakita siya ng pitaka at hindi niya alam kung sino ang nagmamay-ari nito. Kaya napagpasiyahan niyang pumunta sa <span class="vocab">barangay hall</span>.</p>
  <p>Pagdating doon, hinanap niya si <span class="vocab">Kapitan</span> Ambo upang iabot ang pitaka.</p>
  <p>&ldquo;Kanino ito Del?&rdquo; tanong ni <span class="vocab">Kapitan</span> Ambo.</p>
  <p>&ldquo;Napulot <span class="clue">ko</span> po ang pitakang ito sa kalsada habang <span class="clue">kami</span> ay naglalaro,&rdquo; magalang na tugon ni Del.</p>
  <p>&ldquo;Mabuti ang iyong ginawa Del. Maaaring hinahanap na ito ng may-ari. Ipapatunton <span class="clue">ko</span> sa mga barangay tanod ang nagmamay-ari ng pitakang ito upang maisauli,&rdquo; wika ni <span class="vocab">Kapitan</span> Ambo.</p>
  <p>&ldquo;Ipaabot mo sa iyong magulang ang <span class="clue">aking</span> pasasalamat at pagkatuwa <span class="clue">ko</span> sa iyong ginawa,&rdquo; dagdag pa niya.</p>
  <p>&ldquo;Bilin po ng <span class="clue">aking</span> tatay at nanay na ibalik sa may-ari o ibigay sa kinauukulan ang mga bagay na <span class="clue">aking</span> napulot,&rdquo; tugon ni Del.</p>
  <p>Sinaluduhan ni <span class="vocab">Kapitan</span> Ambo si Del sa kaniyang ginawa at binigyan siya ng tiket sa pagsakay sa <span class="vocab">tsubibo</span> bilang gantimpala.</p>
  <p>Umuwi si Del na may <span class="vocab">galak</span> sa kaniyang puso. Niyakap siya nina Nanay at Tatay at <span class="vocab">hinagkan</span> sa kaniyang pisngi.</p>
`;

const STORY_ANA = `
  <h3>Si Ana at Ako</h3>
  <p>Si Ana at <span class="clue">ako</span> ay laging magkasama. Tuwing hapon ay naglalaro <span class="clue">kami</span> ng maiba-taya, manika at bahay-bahayan sa may bakanteng lote.</p>
  <p>Pagkatapos <span class="clue">naming</span> maglaro nagmemeryenda <span class="clue">kami</span> sa bahay nila. Masaya <span class="clue">ako</span> kapag kasama <span class="clue">ko</span> si Ana.</p>
`;

const M1_DATA = [
  { emoji: "🧸", t: "Nakapulot ka ng laruan sa daan. Ano ang gagawin mo?", opts: ["Isauli sa may-ari", "Itago sa bag", "Ibenta sa kaklase"], a: 0 },
  { emoji: "🗑️", t: "May nakita kang basura sa daan. Ano ang gagawin mo?", opts: ["Pulutin at itapon sa basurahan", "Sipain palayo", "Hayaan lamang"], a: 0 },
  { emoji: "🍽️", t: "May nakita kang maruming pinggan sa lababo. Ano ang gagawin mo?", opts: ["Hugasan ito", "Takpan ng tuwalya", "Umalis na lang"], a: 0 },
];
const M2_DATA = [
  { w: "tsubibo", opts: ["Pasakayang umiikot sa perya", "Uri ng pagkain", "Damit na pang-eskuwela"], a: 0 },
  { w: "responsable", opts: ["Maaasahan sa tungkulin", "Palaging natutulog", "Mahiyain sa tao"], a: 0 },
  { w: "Kapitan", opts: ["Pinuno ng barangay", "Tindera sa palengke", "Drayber ng dyip"], a: 0 },
  { w: "barangay hall", opts: ["Gusali ng mga opisyal ng barangay", "Palaruan ng mga bata", "Palengke ng bayan"], a: 0 },
  { w: "galak", opts: ["Matinding saya", "Matinding galit", "Matinding gutom"], a: 0 },
  { w: "hinagkan", opts: ["Niyakap", "Tinulak", "Tinawag"], a: 0 },
];
const M4_DATA = [
  { q: "Sino ang batang responsable sa kuwento?", opts: ["Si Del", "Si Kapitan Ambo", "Ang barangay tanod"], a: 0 },
  { q: "Ano ang mga gawaing-bahay ni Del?", opts: ["Naglilinis, nagwawalis, at naghuhugas ng pinggan", "Nagluluto ng almusal", "Nagdidilig ng halaman"], a: 0 },
  { q: "Ano ang nakita ni Del sa kalsada?", opts: ["Isang pitaka", "Isang tiket", "Isang laruan"], a: 0 },
  { q: "Ano ang ginawa ni Del sa napulot na pitaka?", opts: ["Iniabot kay Kapitan Ambo sa barangay hall", "Itinago sa bahay", "Ibinigay sa kalaro"], a: 0 },
  { q: "Ano ang gantimpalang natanggap ni Del?", opts: ["Tiket sa pagsakay sa tsubibo", "Pera mula sa pitaka", "Bagong laruan"], a: 0 },
  { q: "Bakit isinauli ni Del ang pitaka?", opts: ["Bilin ng kaniyang tatay at nanay", "Utos ni Kapitan Ambo", "Wala siyang magamit dito"], a: 0 },
  { q: "Sino kaya ang nagsasalaysay sa kuwento?", opts: ["Ang kasama ni Del sa bahay", "Si Del mismo", "Si Kapitan Ambo"], a: 0 },
  { q: "Anong salita ang nakatulong sa pagtukoy sa nagsasalaysay?", opts: ["ko at namin", "pula at bilog", "mesa at upuan"], a: 0 },
];
const M5_CLUES = ["ko", "kami", "namin", "aming"];
const M5_DISTRACTORS = ["pula", "mesa", "malaki", "bahay", "bilog"];

// Laro: hanapin ang lahat ng word clue
function huntWords(parent, clues, distractors, cfg, onDone) {
  const found = new Set();
  const prog = el("div", "counter", `0 / ${clues.length} nahanap`);
  parent.appendChild(prog);
  const box = el("div", "chips wordhunt");
  shuffle([...clues, ...distractors]).forEach(w => {
    const c = el("button", "chip", w);
    c.onclick = () => {
      if (clues.includes(w)) {
        if (found.has(w)) return;
        found.add(w); sfx("correct"); c.classList.add("on"); c.disabled = true;
        prog.textContent = `${found.size} / ${clues.length} nahanap`;
        if (found.size === clues.length) { owlSay("natatawa", cfg.done); onDone(); }
      } else {
        sfx("wrong"); c.classList.add("wrong");
        owlSay("nag-iisip", cfg.wrong);
        setTimeout(() => c.classList.remove("wrong"), 700);
      }
    };
    box.appendChild(c);
  });
  parent.appendChild(box);
}

// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 5, icon: "🧑‍🏫", title: "Sino ang Nagsasalaysay?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano malalaman kung <b>sino ang nagkukuwento</b> — hakbang-hakbang! 🗣️",
  steps: [
    { h: "Ano ang Nagsasalaysay?",
      html: "Ang <b>nagsasalaysay</b> ay ang <b>nagkukuwento</b>. Siya ang nagsasabi sa atin ng mga nangyari. Minsan, ang nagkukuwento ay <b>kasali mismo</b> sa kuwento — isa siya sa mga tauhan!" },
    { h: "Hanapin ang Word Clues!",
      cols: [
        { t: "🙋 Kasali ang nagkukuwento", items: ["Gumagamit ng <b>ako, ko, akin, aking</b>", "Gumagamit ng <b>kami, namin, aming</b>"] },
        { t: "👀 Hindi kasali (nanonood lamang)", items: ["Gumagamit ng <b>siya, niya, sila, nila</b>", "o ng <b>pangalan</b> ng tauhan"] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Basahin ang kuwento.",
        "Hanapin ang mga salitang <b>ako, ko, kami, namin, aming</b>.",
        "Itanong: <b>Sino ang tinutukoy ng “ako”?</b>",
        "Kung may “ako” o “kami”, ang nagsasalaysay ay <b>isa sa mga tauhan</b> — hindi ang taong pinag-uusapan.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "“Kasama <mark>ko</mark> si Del sa paglilinis ng pinaghigaan <mark>namin</mark>.”", n: "May <b>ko</b> at <b>namin</b> → ang nagkukuwento ay <b>kasama ni Del</b> sa bahay." },
        { s: "“Si Ana at <mark>ako</mark> ay laging magkasama.”", n: "Ang nagkukuwento ay ang <b>kaibigan ni Ana</b>, hindi si Ana." },
        { s: "“Naglaro <mark>sila</mark> sa parke.”", n: "Walang ako o kami → ang nagkukuwento ay <b>hindi kasali</b>; nanonood lamang." },
      ] },
    { h: "Subukan Natin", q: "“Tuwing Sabado, naglilinis <b>kami</b> ng bakuran ni Lolo.” Sino ang nagsasalaysay?",
      opts: ["Ang kasama ni Lolo sa paglilinis", "Si Lolo", "Ang kapitbahay na nanonood"], a: 0, oneCol: true,
      ex: "May <b>kami</b> at kasama si Lolo → ang nagsasalaysay ay <b>kasama ni Lolo</b> sa paglilinis.", hint: "Sino ang kasama ni Lolo sa paglilinis?" },
    { h: "Ano ang Responsable?",
      html: "Si Del ay <b>responsable</b> — <b>maaasahan</b> siya. Ginagawa niya ang tama kahit <b>walang nag-uutos</b> at kahit <b>walang nakatingin</b>: tumutulong siya sa gawaing-bahay at isinauli niya ang napulot na pitaka." },
  ],
  tandaan: "Ang <b>nagsasalaysay</b> ang nagkukuwento. Kapag may <b>ako, ko, kami, namin,</b> o <b>aming</b>, ang nagsasalaysay ay <b>kasali</b> sa kuwento.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🧹", t: "Responsable", d: "<b>Maaasahan</b> — ginagawa ang tama kahit walang nag-uutos.", ex: "Si Del: tumutulong sa bahay at isinauli ang pitaka." },
    { icon: "🗣️", t: "Nagsasalaysay", d: "Ang <b>nagkukuwento</b> ng mga pangyayari." },
    { icon: "🔎", t: "Word Clues", d: "<b>ako, ko, kami, namin, aming</b> — palatandaan na kasali ang nagsasalaysay sa kuwento." },
    { icon: "📖", t: "Ang Batang si Del", d: "Napulot ni Del ang pitaka at iniabot kay <b>Kapitan Ambo</b>. Binigyan siya ng <b>tiket sa tsubibo</b>." },
  ],
  qs: [
    { q: "“Masaya ako kapag kasama ko si Lola.” Alin ang word clue?", opts: ["ako", "Lola", "masaya"], a: 0,
      ex: "Ang <b>ako</b> ay tumutukoy sa nagsasalaysay." },
    { q: "Bakit isinauli ni Del ang pitaka?", oneCol: true,
      opts: ["Iyon ang bilin ng kaniyang magulang", "Gusto niya ng gantimpala", "Wala siyang magawa sa bahay"], a: 0,
      ex: "Bilin ng kaniyang <b>tatay at nanay</b> na ibalik ang napulot." },
    { q: "Sino ang <b>responsable</b>?", oneCol: true,
      opts: ["Batang naghuhugas ng pinggan kahit walang utos", "Batang nagtatago ng napulot na laruan", "Batang nag-iiwan ng kalat sa mesa"], a: 0,
      ex: "Ang <b>responsable</b> ay gumagawa ng tama kahit walang nag-uutos." },
    { q: "“Naglalaro sila sa labas.” Kasali ba ang nagsasalaysay?", opts: ["Hindi, nanonood lamang siya", "Oo, kasali siya"], a: 0,
      ex: "Walang <b>ako</b> o <b>kami</b> — kaya <b>hindi</b> kasali ang nagsasalaysay." },
  ],
};

// =====================================================================
// MGA HIMPILAN
// =====================================================================
const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🎯", kicker: "Panimula", title: "Ang Iyong Layunin",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Kumusta! 🦉 Ako si <b>Guro Kuwago</b>. May <b>espesyal akong alok</b> sa iyo ngayong araw!");
          say(b, "owl", "natatawa", "May <b>perya</b> sa ating bayan — at gusto kitang maisakay sa <b>TSUBIBO</b>! 🎡");
          b.appendChild(el("div", "def-card", "🎟️ Upang makasakay, kailangan mong tapusin ang <b>LIMANG MISYON</b>. Ang bawat misyon ay isang <b>tiket</b>!"));
          const ul = el("ul", "obj-list");
          [
            "1️⃣ <b>Misyon 1:</b> Ano ang ibig sabihin ng <b>responsable</b>?",
            "2️⃣ <b>Misyon 2:</b> Bokabularyo mula sa kuwento.",
            "3️⃣ <b>Misyon 3:</b> Basahin ang <b>“Ang Batang si Del.”</b>",
            "4️⃣ <b>Misyon 4:</b> Mga tanong tungkol sa kuwento.",
            "5️⃣ <b>Misyon 5:</b> Hanapin ang mga <b>word clue</b> ng nagsasalaysay.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          b.appendChild(el("div", "def-card small", "🎯 <b>Layunin:</b> Matutukoy ko kung <b>sino ang nagsasalaysay</b> sa kuwento gamit ang mga <b>salitang palatandaan</b>."));
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "1️⃣", kicker: "Misyon 1", title: "Ano ang Responsable?",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Misyon 1!</b> 🧭 Sa bawat sitwasyon, piliin ang gagawin ng <b>batang responsable</b>.");
      mcqSeries(body, M1_DATA.map(M => ({ pre: `${M.emoji} ${M.t}`, q: "Ano ang gagawin mo?", oneCol: true, opts: M.opts, a: M.a,
        ex: "Iyan ang gagawin ng batang <b>responsable</b> — kahit walang nakatingin." })),
        "Sitwasyon", () => {
          setDone("misyon1_done");
          ticket(body, 1, "Ang <b>RESPONSABLE</b> ay ang taong <b>maaasahan</b>. Ginagawa niya ang tama kahit <b>walang nag-uutos</b> at kahit <b>walang nakatingin</b>.");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 2
  { icon: "2️⃣", kicker: "Misyon 2", title: "Bokabularyo",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "<b>Misyon 2!</b> 📚 Alamin natin ang mga salitang makikita sa kuwento.");
      why(body, "Kapag alam na natin ang mga <b>bagong salita</b>, mas madali nating mauunawaan ang kuwento.");
      mcqSeries(body, M2_DATA.map(M => ({ pre: `🔤 <b>${M.w}</b>`, q: "Ano ang ibig sabihin nito?", oneCol: true, opts: M.opts, a: M.a,
        ex: `Ang <b>${M.w}</b> ay nangangahulugang <b>${M.opts[M.a].toLowerCase()}</b>.` })),
        "Salita", () => {
          setDone("misyon2_done");
          ticket(body, 2, "Handa ka na sa pagbasa — kilala mo na ang mga <b>susing salita</b> ng kuwento!");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "3️⃣", kicker: "Misyon 3", title: "Ang Batang si Del",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Misyon 3!</b> 📖 Basahin natin ang kuwentong <b>“Ang Batang si Del.”</b> Pansinin ang mga salitang may <b>kulay</b>.");
      b_legend(body);
      const scroll = el("div", "story-scroll");
      scroll.innerHTML = STORY_DEL;
      body.appendChild(scroll);
      body.appendChild(el("div", "note", "🗣️ Maaaring basahin ito ng <b>guro</b>, nang <b>isahan</b>, o <b>sabayan</b> ng buong klase."));
      doneButton(body, "✅ Nabasa na namin ang kuwento", () => {
        setDone("misyon3_done"); setDone("lecture_done");
        ticket(body, 3, "Mahusay! Ngayon, sagutin natin ang mga <b>tanong</b> tungkol sa kuwento.");
        complete();
      });

      function b_legend(p) {
        p.appendChild(el("div", "legend-row", `<span class="lg vocab">Bagong salita</span> <span class="lg clue">Salitang palatandaan</span>`));
      }
    } },

  // ---------------------------------------------------------------- 4
  { icon: "4️⃣", kicker: "Misyon 4", title: "Mga Tanong sa Kuwento",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "<b>Misyon 4!</b> 🔍 Sagutin ang mga tanong tungkol sa kuwento.");
      mcqSeries(body, M4_DATA.map(M => ({ q: M.q, oneCol: true, opts: M.opts, a: M.a })),
        "Tanong", () => {
          setDone("misyon4_done");
          ticket(body, 4, "Napansin mo ba? May nagsasalaysay sa kuwento na <b>kasama mismo ni Del</b> sa bahay — kaya niya nagagamit ang <b>ko</b>, <b>kami</b>, at <b>namin</b>.");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "5️⃣", kicker: "Misyon 5", title: "Hanapin ang Word Clues", game: true,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Misyon 5!</b> 🔎 I-tap ang lahat ng <b>salitang palatandaan</b> (word clues) na tumutukoy sa nagsasalaysay.");
      why(body, "Ang mga salitang <b>ako, ko, kami, namin,</b> at <b>aming</b> ay senyales na ang nagsasalaysay ay <b>kasali mismo</b> sa kuwento.");
      huntWords(body, M5_CLUES, M5_DISTRACTORS,
        { done: "🎉 Nahanap mo ang lahat ng word clue!", wrong: "Hindi iyan palatandaan ng nagsasalaysay. Hanapin ang <b>ako, ko, kami, namin</b>." },
        () => {
          setDone("misyon5_done");
          ticket(body, 5, "Ang mga salitang <b>ako, ko, kami, namin,</b> at <b>aming</b> ay nagsasabing ang nagsasalaysay ay <b>isa sa mga tauhan</b> ng kuwento.");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 6
  { icon: "📘", kicker: "Paglalahat", title: "Si Ana at Ako",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Paglalahat:</b> Basahin ang isa pang maikling teksto. Sino kaya ang <b>nagsasalaysay</b> dito? 📘");
          const scroll = el("div", "story-scroll");
          scroll.innerHTML = STORY_ANA;
          b.appendChild(scroll);
          mcqSeries(b, [
            { q: "🗣️ Sino ang <b>nagsasalaysay</b> sa kuwentong ito?", oneCol: true, opts: ["Ang kasama o kaibigan ni Ana", "Si Ana mismo", "Ang kanilang guro"], a: 0,
              ex: "Ginagamit niya ang <b>ako</b> at <b>kami</b> — kaya siya ay <b>kasali</b> sa kuwento, at hindi si Ana." },
            { q: "🔎 Anong mga <b>salitang palatandaan</b> ang nakatulong sa iyo?", oneCol: true, opts: ["ako, kami, naming, ko", "manika, lote, hapon", "Ana, bahay, meryenda"], a: 0,
              ex: "Ito ang mga salitang tumutukoy sa <b>nagsasalaysay</b>." },
          ], "Tanong", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "✏️", kicker: "Gawain", title: "Sino ang Nagsasalaysay?",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain:</b> Isulat ang iyong sagot tungkol sa teksto. ✏️");
      const Q = ["Sino ang nagsasalaysay sa kuwentong “Si Ana at Ako”?", "Anong mga salitang palatandaan ang nakatulong sa iyo?"];
      const ins = Q.map(q => {
        const box = el("div", "go-box wide", `<div class="go-k">${q}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "Isulat ang sagot…";
        box.appendChild(t); body.appendChild(box); return t;
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nasagutan ko na ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking sagot");
      btn.onclick = () => {
        if (ins.filter(t => t.value.trim()).length < 2 && !cb.checked) { showToast("Sagutin ang dalawang tanong, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ d: ins.map(t => t.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
        setDone("gawain_done"); setDone("paglalapat_done");
        owlSay("natatawa", "Magaling! 🎉 Handa ka na sa <b>pagsusulit</b>.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  quizStation([
    { q: "Kapag ang teksto ay nagsasabing “ako” at “kami”, sino ang karaniwang nagsasalaysay?", opts: ["ibang tao", "tauhang kasali sa kuwento", "hayop lamang", "guro"], ans: 1 },
    { q: "Alin ang maaaring word clue sa pagtukoy sa nagsasalaysay?", opts: ["ako", "pula", "mesa", "malaki"], ans: 0 },
    { q: "Sa kuwentong “Si Ana at Ako”, sino ang maaaring nagsasalaysay?", opts: ["Ana", "ang kasama ni Ana", "guro", "tindera"], ans: 1 },
    { q: "Bakit mahalagang hanapin ang word clues?", opts: ["upang malaman ang kulay ng papel", "upang matukoy ang nagsasalaysay", "upang mabilang ang pahina", "upang mabura ang salita"], ans: 1 },
    { q: "Ang salitang “responsable” ay nangangahulugang ___.", opts: ["maaasahan", "malungkot", "makulit", "matakaw"], ans: 0 },
  ], "Tandaan: ang <b>ako, ko, kami,</b> at <b>namin</b> ay palatandaan ng nagsasalaysay."),

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Aking Gawaing-Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠 Nakuha mo na ang lahat ng tiket — <b>sumakay na tayo sa tsubibo!</b> 🎡");
      why(body, "Sa pagsulat ng sariling kuwento, ikaw naman ang magiging <b>nagsasalaysay</b> — kaya gamitin mo ang mga salitang palatandaan.");
      panuto(body, "📋 PANUTO", [
        "Sumulat ng maikling kuwento (<b>3–5 pangungusap</b>) tungkol sa isang <b>gawaing-bahay</b> na ginawa mo.",
        "Gamitin ang mga <b>salitang palatandaan</b>: ako, ko, kami, namin, aming.",
        "Isulat din kung <b>bakit mahalaga</b> ang gawaing ito.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Ang aking maikling kuwento…"; ta.value = saved.text || "";
      body.appendChild(ta);
      const box = el("div", "self-check live"); body.appendChild(box);
      const CLUES = ["ako", "ko", "kami", "namin", "aming"];
      const used = () => { const v = ta.value.toLowerCase(); return CLUES.filter(w => new RegExp(`\\b${w}\\b`).test(v)); };
      const upd = () => {
        const u = used();
        box.innerHTML = `<div class="lc ${u.length >= 2 ? "ok" : ""}">${u.length >= 2 ? "✅" : "⬜"} Hindi bababa sa <b>dalawang salitang palatandaan</b> (${u.length}/2)</div>` +
          (u.length ? `<div class="sub-text">Nagamit: ${u.join(", ")}</div>` : "");
      };
      ta.oninput = upd; upd();
      const t2 = el("input", "hw-in wide"); t2.placeholder = "💛 Anong gawaing-bahay ang madalas mong ginagawa? Bakit ito mahalaga?"; t2.value = saved.bakit || "";
      body.appendChild(t2);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(used().length >= 2 && t2.value.trim()) && !cb.checked) { showToast("Sumulat ng kuwentong may dalawang salitang palatandaan, o lagyan ng tsek."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), bakit: t2.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; t2.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tulad ni Del, maging <b>responsable</b> ka rin sa tahanan. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🎯", kicker: "Himpilan 1 · Panimula", title: "Ang Layunin at Misyon 1", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Bokabularyo at Ang Batang si Del", parts: [2, 3] },
  { icon: "🔍", kicker: "Himpilan 3 · Pag-unawa", title: "Mga Tanong at Word Clues", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Paglalahat", title: "Si Ana at Ako", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNatutuhan mong tukuyin ang NAGSASALAYSAY sa kuwento gamit ang mga salitang palatandaan tulad ng ako, ko, kami, at namin! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 3 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w3_d1" });
});
