// =====================================================================
// LINGGO 3 · ARAW 2 — "Salitang Kilos"
// Guro: Guro Kuwago (owl) · Background: term3-bg
// Ginawang muli sa bagong "Daan ng mga Himpilan" na disenyo (tulad ng Linggo 4-8),
// ngunit nanatili ang tema ng LIMANG MISYON at mga tiket, ang kuwento,
// mga laro, pagsusulit, at takdang-aralin.
// =====================================================================

const WEEK_NUM = 3;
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
// NILALAMAN — LINGGO 3 · ARAW 2
// Tema: "Limang Misyon para sa Laro ng Lahi"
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

function ticket(parent, n, line) {
  parent.appendChild(el("div", "ticket-card", `<div class="tk-top">🎟️ TIKET ${n} NAKUHA!</div><div class="tk-line">${line}</div>`));
  sfx("correct");
}

// ---------------------------------------------------------------------
// Mga datos mula sa dating bersiyon ng aralin
// ---------------------------------------------------------------------
const M1_DATA = [
  { emoji: "🏃", w: "Patintero", opts: ["Laro kung saan hinaharang ang kalaban sa guhit", "Laro ng pagtatago sa likod ng puno", "Laro gamit ang goma at bato"], a: 0 },
  { emoji: "🪢", w: "Luksong lubid", opts: ["Laro ng pagtalon sa umiikot na lubid", "Laro ng paghabol sa kalaban", "Laro ng pagbato ng tsinelas"], a: 0 },
  { emoji: "🙈", w: "Taguan", opts: ["Laro ng pagtatago at paghahanap", "Laro ng pagtakbo sa guhit", "Laro ng pagsayaw"], a: 0 },
];
const M2_DATA = [
  { emoji: "🦘", hint: "Ipinapakita: pagtaas ng katawan mula sa lupa", opts: ["tumalon", "umupo", "natulog"], a: 0 },
  { emoji: "💃", hint: "Ipinapakita: paggalaw ng katawan sa saliw ng musika", opts: ["sumayaw", "kumain", "nagbasa"], a: 0 },
  { emoji: "👋", hint: "Ipinapakita: paggalaw ng kamay pataas-pababa", opts: ["iwagayway ang kamay", "ipikit ang mata", "itulak ang pinto"], a: 0 },
  { emoji: "🦶", hint: "Ipinapakita: malakas na pagtapak ng paa sa sahig", opts: ["ipadyak ang paa", "iunat ang braso", "iyuko ang ulo"], a: 0 },
  { emoji: "😂", hint: "Ipinapakita: tunog ng saya mula sa bibig", opts: ["tumawa", "umiyak", "sumigaw"], a: 0 },
  { emoji: "📖", hint: "Ipinapakita: pagtingin at pag-unawa sa aklat", opts: ["nagbabasa", "naglalaba", "nagluluto"], a: 0 },
];
const M3_KILOS = ["nililigpit", "inaayos", "maglaro", "hinanap", "sinaluduhan"];
const M3_HINDI = ["pitaka", "bakuran", "pinggan", "tsubibo", "barangay"];
const M4_DATA = [
  { q: "Si Del ay nagwawalis sa bakuran.", opts: ["Del", "nagwawalis", "bakuran"], a: 1 },
  { q: "Naghuhugas si Del ng mga baso at plato.", opts: ["naghuhugas", "baso", "plato"], a: 0 },
  { q: "Nakakita siya ng pitaka sa kalsada.", opts: ["pitaka", "kalsada", "nakakita"], a: 2 },
  { q: "Hinanap niya si Kapitan Ambo.", opts: ["hinanap", "Kapitan", "Ambo"], a: 0 },
  { q: "Sinaluduhan siya ni Kapitan Ambo.", opts: ["Kapitan", "sinaluduhan", "siya"], a: 1 },
  { q: "Sumakay si Del sa tsubibo.", opts: ["tsubibo", "Del", "sumakay"], a: 2 },
];
const M5_DATA = [
  { emoji: "🧹", img: "nagwawalis.jpg", opts: ["nagwawalis", "walis", "sahig"], a: 0 },
  { emoji: "🍽️", img: "naghuhugas.jpg", opts: ["pinggan", "naghuhugas", "lababo"], a: 1 },
  { emoji: "🧺", img: "naglalaba.jpg", opts: ["naglalaba", "damit", "sabon"], a: 0 },
  { emoji: "🛏️", img: "nag-aayos.jpg", opts: ["kama", "unan", "nag-aayos"], a: 2 },
  { emoji: "🌱", img: "nagdidilig.jpg", opts: ["nagdidilig", "halaman", "tubig"], a: 0 },
  { emoji: "🍳", img: "nagluluto.jpg", opts: ["kawali", "nagluluto", "itlog"], a: 1 },
];
const DOOR_WORDS = ["tumalon", "sumayaw", "iwagayway ang kamay", "ipadyak ang paa", "tumawa"];

// Laro: hanapin ang lahat ng salitang kilos
function huntWords(parent, right, wrong, cfg, onDone) {
  const found = new Set();
  const prog = el("div", "counter", `0 / ${right.length} nahanap`);
  parent.appendChild(prog);
  const box = el("div", "chips wordhunt");
  shuffle([...right, ...wrong]).forEach(w => {
    const c = el("button", "chip", w);
    c.onclick = () => {
      if (right.includes(w)) {
        if (found.has(w)) return;
        found.add(w); sfx("correct"); c.classList.add("on"); c.disabled = true;
        prog.textContent = `${found.size} / ${right.length} nahanap`;
        if (found.size === right.length) { owlSay("natatawa", cfg.done); onDone(); }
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

// Larawan ng gawaing-bahay (may emoji fallback kung walang larawan)
function choreGame(parent, items, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const step = () => {
    holder.innerHTML = "";
    const It = items[i];
    holder.appendChild(el("div", "counter", `Larawan ${i + 1} / ${items.length}`));
    const pic = el("div", "chore-pic");
    pic.innerHTML = `<img src="${ASSETS}actions/${It.img}" alt="gawaing-bahay" onerror="this.outerHTML='<div class=&quot;story-art&quot;>${It.emoji}</div>'">`;
    holder.appendChild(pic);
    mcq(holder, { q: "🏠 Ano ang tawag sa <b>ginagawa</b> niya?", opts: It.opts, answer: It.a, quiet: true,
      explain: `Ang <b>${It.opts[It.a]}</b> ang salitang kilos — ito ang <b>ginagawa</b> niya.`,
      onDone: () => {
        if (i < items.length - 1) continueBtn(holder, "Susunod na Larawan ▶", () => { i++; step(); });
        else { owlSay("natatawa", "🎉 Tapos na! Kilala mo na ang mga salitang kilos sa gawaing-bahay."); onDone(); }
      } });
  };
  step();
}

// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Paano Makikilala ang Salitang Kilos?",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>salitang kilos</b> — hakbang-hakbang! 🏃",
  steps: [
    { h: "Ano ang Salitang Kilos?",
      html: "Ang <b>salitang kilos</b> ay nagsasabi kung <b>ano ang ginagawa</b> ng tao, hayop, o bagay. Kaya natin itong <b>isakilos</b> o gawin — tulad ng <b>tumakbo</b>, <b>kumain</b>, at <b>nagwawalis</b>." },
    { h: "Ang Pagsubok na “Kaya Ko Bang Gawin?”",
      list: [
        "Basahin ang salita.",
        "Itanong: <b>Kaya ko ba itong gawin o isakilos?</b>",
        "Kung <b>oo</b> (tumalon, nagbabasa) → <b>salitang kilos</b> ito.",
        "Kung <b>hindi</b> (mesa, pula, bahay) → hindi ito salitang kilos.",
      ] },
    { h: "Kilos o Hindi?",
      cols: [
        { t: "🏃 Salitang Kilos", items: ["tumakbo", "naglalaro", "nagluluto", "sumasayaw"] },
        { t: "🚫 Hindi Kilos", items: ["mesa (bagay)", "pula (kulay)", "paaralan (lugar)", "masaya (naglalarawan)"] },
      ] },
    { h: "Saan Makikita sa Pangungusap?",
      ex: [
        { s: "Si Del ay <mark>nagwawalis</mark> sa bakuran.", n: "Ano ang ginagawa ni Del? → <b>nagwawalis</b>" },
        { s: "<mark>Naglalaro</mark> ng piko ang mga bata.", n: "Ano ang ginagawa ng mga bata? → <b>naglalaro</b>" },
        { s: "Ang aso ay <mark>tumatahol</mark> sa gabi.", n: "Kahit hayop ay may kilos: <b>tumatahol</b>" },
      ] },
    { h: "Subukan Natin", q: "“Si Nanay ay <b>nagluluto</b> ng hapunan.” Ano ang salitang kilos?",
      opts: ["nagluluto", "Nanay", "hapunan"], a: 0, ex: "Ano ang ginagawa ni Nanay? → <b>nagluluto</b>.", hint: "Itanong: Ano ang ginagawa ni Nanay?" },
    { h: "Isa Pa!", q: "Alin ang <b>HINDI</b> salitang kilos?",
      opts: ["upuan", "tumalon", "kumanta"], a: 0, ex: "Ang <b>upuan</b> ay bagay — hindi ito kayang isakilos.", hint: "Alin ang hindi mo kayang gawin?" },
  ],
  tandaan: "Ang <b>salitang kilos</b> ay nagsasabi ng <b>ginagawa</b>. Itanong: <i>“Kaya ko bang gawin ito?”</i> Kung oo — salitang kilos ito!",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🏃", t: "Salitang Kilos", d: "Nagsasabi kung <b>ano ang ginagawa</b> ng tao, hayop, o bagay.", ex: "tumakbo, kumain, nagwawalis" },
    { icon: "❓", t: "Paano Malalaman", d: "Itanong: <b>Ano ang ginagawa?</b> o <b>Kaya ko bang isakilos ito?</b>" },
    { icon: "🎯", t: "Laro ng Lahi", d: "Piko, patintero, luksong-baka — <b>gumagalaw</b> ang katawan at <b>nagtutulungan</b> ang magkakaibigan." },
    { icon: "🏠", t: "Gawaing-Bahay", d: "Puno ng kilos: <b>nagwawalis</b>, <b>naghuhugas</b>, <b>naglalaba</b>, <b>nagdidilig</b>, <b>nagluluto</b>." },
  ],
  qs: [
    { q: "“Ang mga bata ay tumatalon sa luksong-baka.” Ano ang salitang kilos?", opts: ["tumatalon", "bata", "luksong-baka"], a: 0,
      ex: "Ano ang ginagawa ng mga bata? → <b>tumatalon</b>." },
    { q: "Alin ang salitang kilos?", opts: ["nagdidilig", "halaman", "berde"], a: 0, ex: "<b>Nagdidilig</b> — kaya itong gawin." },
    { q: "Punan: “Ako ay ____ ng aking kama tuwing umaga.”", opts: ["nag-aayos", "malambot", "silid"], a: 0,
      ex: "<b>Nag-aayos</b> — ito ang ginagawa." },
    { q: "Bakit mainam ang laro ng lahi?", oneCol: true,
      opts: ["Gumagalaw ang katawan at nagtutulungan", "Nakaupo lamang buong araw", "Kailangan ng internet at gadget"], a: 0,
      ex: "Ang laro ng lahi ay <b>pisikal</b> at <b>sama-sama</b>." },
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
          say(b, "owl", "masaya", "Balik ka na! 🦉 Naaalala mo pa ba si <b>Del</b>?");
          mcq(b, { q: "🤔 Sino si Del sa ating kuwento?", oneCol: true,
            opts: ["Ang batang responsable na nagsauli ng pitaka", "Ang kapitan ng barangay", "Ang may-ari ng tsubibo"], answer: 0,
            explain: "Tama! Babalikan natin ang kaniyang kuwento — pero may <b>bago tayong hahanapin</b> dito.",
            onDone: () => done() });
        },
        (b, done) => {
          say(b, "owl", "natatawa", "Ang gantimpala ngayon? Makapaglalaro tayo ng <b>LARO NG LAHI</b> — kung matatapos mo ang <b>limang misyon</b>! 🪢");
          b.appendChild(el("div", "def-card", "🏃 Ngayong araw, aaralin natin ang <b>SALITANG KILOS</b> — ang salitang nagsasabi kung <b>ANO ANG GINAGAWA</b> ng tao, hayop, o bagay."));
          const ul = el("ul", "obj-list");
          [
            "1️⃣ <b>Misyon 1:</b> Mga <b>laro ng lahi</b> sa ating kuwento.",
            "2️⃣ <b>Misyon 2:</b> <b>Charade</b> — hulaan ang kilos.",
            "3️⃣ <b>Misyon 3:</b> Hanapin ang <b>salitang kilos</b> sa kuwento ni Del.",
            "4️⃣ <b>Misyon 4:</b> Salitang kilos <b>sa loob ng pangungusap</b>.",
            "5️⃣ <b>Misyon 5:</b> Mga <b>gawaing-bahay</b> at ang kilos nito.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "1️⃣", kicker: "Misyon 1", title: "Mga Laro ng Lahi",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Misyon 1!</b> 🪢 Kilalanin natin ang mga <b>larong Pilipino</b>.");
      mcqSeries(body, M1_DATA.map(M => ({ pre: `${M.emoji} <b>${M.w}</b>`, q: "Ano ang larong ito?", oneCol: true, opts: M.opts, a: M.a })),
        "Laro", () => {
          setDone("misyon1_done");
          ticket(body, 1, "<b>Laro ng lahi:</b> gumagalaw ang katawan, kasama ang magkakaibigan, libre at malikhain.<br><b>Online games:</b> nakaupo lamang, mag-isa kadalasan, at kailangan ng gadget at internet.<br>Mahalaga ang <b>pisikal na paglalaro</b> — nagpapalakas ng katawan at nagtuturo ng pagtutulungan!");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 2
  { icon: "2️⃣", kicker: "Misyon 2", title: "Charade!", game: true,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "natatawa", "<b>Misyon 2 — Charade!</b> 🎭 Tingnan ang pahiwatig at hulaan ang <b>ginagawa</b>.");
      why(body, "Sa laro na ito, makikita mong ang mga salitang hinuhulaan natin ay pawang <b>salitang kilos</b> — kayang isakilos!");
      mcqSeries(body, M2_DATA.map(M => ({ pre: `${M.emoji} <i>${M.hint}</i>`, q: "Ano ang ginagawa?", oneCol: true, opts: M.opts, a: M.a })),
        "Kilos", () => {
          setDone("misyon2_done");
          ticket(body, 2, "Lahat ng iyon ay <b>SALITANG KILOS</b> — ang salitang nagsasabi kung <b>ano ang ginagawa</b>.");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "3️⃣", kicker: "Misyon 3", title: "Hanapin ang Salitang Kilos",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Bago ang misyon, tandaan ang <b>madaling paraan</b> para makilala ang salitang kilos:");
          b.appendChild(el("div", "remember-card", `
            <div>❓ Tanungin ang sarili: <b>“Ano ang ginagawa?”</b> — kung may isinasagot ang salita, iyon ay <b>salitang kilos</b>.</div>
            <div>🤸 <b>Kayang isakilos</b> o i-akto — gaya ng <i>tumalon, sumayaw,</i> o <i>tumawa</i>.</div>
            <div>🔤 Madalas nagsisimula sa <b>nag-, nagsa-, um-, in-,</b> o <b>mag-</b>.</div>`));
          doneButton(b, "✅ Naunawaan ko", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Misyon 3!</b> 🔎 I-tap ang lahat ng <b>salitang kilos</b> mula sa kuwento ni Del.");
          huntWords(b, M3_KILOS, M3_HINDI,
            { done: "🎉 Nahanap mo ang lahat ng salitang kilos!", wrong: "Bagay ito, hindi kilos. <b>Ano ang ginagawa?</b> Iyon ang hanapin." },
            () => {
              setDone("misyon3_done"); setDone("lecture_done");
              ticket(b, 3, "Marami palang <b>salitang kilos</b> sa kuwento ni Del — hindi mo lang napansin kanina!");
              done();
            });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "4️⃣", kicker: "Misyon 4", title: "Kilos sa Pangungusap",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "<b>Misyon 4!</b> 📝 Piliin ang <b>salitang kilos</b> sa loob ng bawat pangungusap.");
      mcqSeries(body, M4_DATA.map(M => ({ pre: `💬 ${M.q}`, q: "Alin ang salitang kilos?", opts: M.opts, a: M.a,
        ex: `Ang <b>${M.opts[M.a]}</b> ang sumasagot sa “Ano ang ginagawa?”` })),
        "Pangungusap", () => {
          setDone("misyon4_done");
          ticket(body, 4, "Mahusay! Nakikita mo na ang salitang kilos kahit nasa <b>gitna ng pangungusap</b> ito.");
          complete();
        });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "5️⃣", kicker: "Misyon 5", title: "Gawaing-Bahay",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Misyon 5!</b> 🏠 Tingnan ang larawan at piliin ang tamang <b>salitang kilos</b>.");
      choreGame(body, M5_DATA, () => {
        setDone("misyon5_done");
        ticket(body, 5, "Ang mga <b>gawaing-bahay</b> ay puno ng salitang kilos: nagwawalis, naghuhugas, naglalaba, nag-aayos, nagdidilig, at nagluluto!");
        complete();
      });
    } },

  // ---------------------------------------------------------------- 6
  { icon: "✏️", kicker: "Gawain", title: "Sariling Pangungusap",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Gawain:</b> Pumili ng isang <b>salitang kilos</b> at gumawa ng pangungusap. ✏️");
      body.appendChild(el("div", "hfw-row", ["nagwawalis", "naghuhugas", "naglalaba", "nagdidilig", "nagluluto", "tumalon", "sumayaw", "nagbabasa"].map(w => `<span>${w}</span>`).join("")));
      const t1 = el("textarea", "write"); t1.rows = 2; t1.placeholder = "✍️ Gumawa ng pangungusap gamit ang isang salitang kilos.";
      const t2 = el("textarea", "write"); t2.rows = 2; t2.placeholder = "🤔 Bakit mahalaga ang laro ng lahi kaysa sa online games?";
      body.appendChild(t1); body.appendChild(t2);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nasagutan ko na ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking sagot");
      btn.onclick = () => {
        if (!(t1.value.trim() && t2.value.trim()) && !cb.checked) { showToast("Sagutin ang dalawa, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ pang: t1.value.trim(), bakit: t2.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; t1.disabled = true; t2.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Magaling! 🎉 Malapit na ang gantimpala!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🎁", kicker: "Gantimpala", title: "Laro ng Lahi!", game: true,
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "natatawa", "Nakuha mo na ang <b>limang tiket</b> — panahon na ng <b>LARO NG LAHI</b>! 🪢 Piliin ang kilos at <b>isagawa</b> ito!");
      why(body, "Ang bawat salitang pipiliin mo ay <b>salitang kilos</b> — at kayang-kaya itong isakilos!");
      const picked = new Set();
      const prog = el("div", "counter", `0 / 3 naisagawa`);
      body.appendChild(prog);
      const box = el("div", "chips");
      shuffle(DOOR_WORDS.slice()).forEach(w => {
        const c = el("button", "chip big", `🎭 ${w}`);
        c.onclick = () => {
          if (picked.has(w)) return;
          picked.add(w); sfx("pop"); c.classList.add("on"); c.disabled = true;
          prog.textContent = `${picked.size} / 3 naisagawa`;
          owlSay("natatawa", `Ipakita mo nga: <b>${w}</b>! 🎉`);
          if (picked.size === 3) {
            launchConfetti();
            body.appendChild(el("div", "def-card", "🎉 <b>Nakapaglaro tayo!</b> Tandaan: ang salitang kilos ay <b>kayang isakilos</b> — kaya nga natin ito nagagawa!"));
            setDone("paglalapat_done");
            complete();
          }
        };
        box.appendChild(c);
      });
      body.appendChild(box);
    } },

  // ---------------------------------------------------------------- 8
  quizStation([
    { q: "“Si Del ay nagwawalis sa bakuran.” Alin ang salitang kilos?", opts: ["Del", "nagwawalis", "bakuran", "si"], ans: 1 },
    { q: "“Ang bata ay naghuhugas ng pinggan.” Ano ang salitang kilos?", opts: ["bata", "pinggan", "naghuhugas", "ang"], ans: 2 },
    { q: "Alin sa mga salita ang salitang kilos?", opts: ["tumakbo", "mesa", "pula", "bahay"], ans: 0 },
    { q: "Kumpletuhin ang pangungusap: Ako ay ______ ng aklat.", opts: ["nagbabasa", "asul", "paaralan", "lapis"], ans: 0 },
    { q: "Ang salitang “maglaro” ay nagpapakita ng ______.", opts: ["kulay", "kilos", "bilang", "lugar"], ans: 1 },
  ], "Tandaan: tanungin ang sarili — <b>“Ano ang ginagawa?”</b>"),

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Kilos sa Tahanan, Paaralan, at Komunidad",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Makikita mong ang <b>salitang kilos</b> ay nasa lahat ng ginagawa natin — sa bahay, sa paaralan, at sa komunidad.");
      panuto(body, "📋 PANUTO", [
        "Pumili ng <b>tatlong salitang kilos</b>.",
        "Gumawa ng <b>isang pangungusap</b> para sa bawat isa tungkol sa ginagawa mo.",
        "Isa sa <b>tahanan</b>, isa sa <b>paaralan</b>, at isa sa <b>komunidad</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ins = ["1. Sa tahanan:", "2. Sa paaralan:", "3. Sa komunidad:"].map((lbl, i) => {
        const r = el("div", "hud-row"); r.appendChild(el("span", "hud-tag", lbl));
        const t = el("input", "hw-in"); t.placeholder = "Isulat ang pangungusap…"; t.value = (saved.d || [])[i] || "";
        r.appendChild(t); body.appendChild(r); return t;
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (ins.filter(t => t.value.trim()).length < 3 && !cb.checked) { showToast("Sumulat ng tatlong pangungusap, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Magaling ka na sa <b>salitang kilos</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🎯", kicker: "Himpilan 1 · Panimula", title: "Ang Layunin at Laro ng Lahi", parts: [0, 1] },
  { icon: "🎭", kicker: "Himpilan 2 · Salitang Kilos", title: "Charade at Hanapin ang Kilos", parts: [2, 3] },
  { icon: "🏠", kicker: "Himpilan 3 · Pagsasanay", title: "Kilos sa Pangungusap at Gawaing-Bahay", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Sariling Pangungusap at Gantimpala", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang SALITANG KILOS — ang salitang nagsasabi kung ANO ANG GINAGAWA ng tao, hayop, o bagay! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 3 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w3_d2" });
});
