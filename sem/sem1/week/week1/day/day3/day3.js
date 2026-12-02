// =====================================================================
// LINGGO 1 · ARAW 3 — "Ang Hilig ni Miming Kambing" (Damdamin ng Tauhan)
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// Ginawang muli sa bagong "Daan ng mga Himpilan" na disenyo. Nanatili ang
// dating nilalaman: awit, bidyo, kuwento, tatlong laro ("Hanapin Mo Ako",
// "Anong Damdamin?", "Sino ang Tauhan?"), gabay na tanong, pagsusulit,
// at takdang-aralin.
// =====================================================================

const WEEK_NUM = 1;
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
// NILALAMAN — LINGGO 1 · ARAW 3
// =====================================================================

const AWIT_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1787424313/KUNG_IKAW_AY_MASAYA_2026_WITH_LYRICS_Animated_Filipino_Folk_Song_Kiddie_Tunes_PH_-_Kiddie_Tunes_PH_1080p.mp4";
const STORY_VIDEO = "https://res.cloudinary.com/kldteiba/video/upload/v1787658974/mimingkambing.mp4";

// ---------------------------------------------------------------------
// "Ang Hilig ni Miming Kambing" — teksto mula sa dating bersiyon ng aralin
// ---------------------------------------------------------------------
const STORY_TITLE = "Ang Hilig ni Miming Kambing";
const READ_MODES = {
  guro:      { b: "🐰 Babasahin ng Guro — makinig muna", tip: "Makinig nang mabuti sa <b>sinasabi</b> at <b>ginagawa</b> ng mga tauhan." },
  isahan:    { b: "🙋 Isahang Pagbasa", tip: "<b>Isa-isang</b> babasa ang mga tinawag ng guro. Pansinin ang <b>damdamin</b> ni Miming." },
  pangkatan: { b: "👥 Pangkatang Pagbasa", tip: "<b>Sabay-sabay</b> ang bawat pangkat. Ano ang <b>pahiwatig</b> ng damdamin dito?" },
  lahatan:   { b: "📢 Sabayang Pagbasa (Lahatan)", tip: "<b>Lahat</b> ay babasa nang malakas, may <b>tatas</b> at <b>damdamin</b>." },
};
const STORY_PARTS = [
  { art: "📜🐐🏘️", mode: "guro", tag: "SIMULA",
    text: "Pauwi na ng bahay si <b>Inang Kambing</b> galing sa palengke nang siya ay napatingin sa karatulang nakapaskil sa plasa: “<b>Patimpalak sa Pagluluto sa Barangay Santol 2024</b>.” Dali-daling umuwi si Inang Kambing upang ibalita ito sa anak na mahilig magluto.<br><br><b>Tuwang-tuwa</b> si <b>Miming Kambing</b> sa magandang balita. Inihanda niya ang mga kagamitan sa pagluluto, ganoon din ang kaniyang sarili para sa nalalapit na paligsahan.",
    stop: { q: "🛑 Ano ang naramdaman ni Miming sa balita?", opts: ["Tuwa", "Lungkot", "Galit"], a: 0,
            ex: "<b>Pahiwatig:</b> “<i>Tuwang-tuwa si Miming Kambing</i>” — tuwirang sinabi ang damdamin." } },

  { art: "🍲🏆😮", mode: "isahan", tag: "GITNA",
    text: "Dumating ang takdang oras ng paligsahan sa plasa. “<b>Paghusayan mo, anak</b>,” wika ni Inang Kambing. “Opo, Ina,” ang masayang tugon ng anak.<br><br>Makalipas ang itinakdang oras ng pagluluto, inanunsiyo na ang mga nagwagi. <b>Laking gulat</b> ng mag-inang kambing na <b>wala</b> sa mga nabanggit si Miming Kambing." },

  { art: "😢🤗💬", mode: "pangkatan", tag: "GITNA",
    text: "<b>Biglang nalungkot</b> si Miming Kambing sa naganap na anunsiyo kaya <b>niyakap siya nang mahigpit</b> ni Inang Kambing. “Ganyan talaga sa paligsahan, may nanalo at may natatalo. Alam kong ipinakita mo ang iyong husay sa pagluluto,” sambit ni Inang Kambing.<br><br><b>Walang imik</b> si Miming Kambing. Napansin ng ina na <b>hindi na siya nagluluto</b> mula nang sumali sa paligsahan.",
    stop: { q: "🛑 Ano ang ipinapakita ng <b>mahigpit na yakap</b> ni Inang Kambing?", oneCol: true, opts: ["Pagmamahal at suporta", "Galit", "Pagkainip"], a: 0,
            ex: "Ang <b>kilos</b> ng tauhan ay isa ring pahiwatig ng damdamin." } },

  { art: "👩‍🍳📋💡", mode: "lahatan", tag: "GITNA",
    text: "Hinikayat ni Inang Kambing ang anak na <b>huwag mawalan ng pag-asa</b>. “Halika at <b>tuturuan kita ng tamang proseso sa pagluluto</b>,” banggit ng ina. “May <b>tamang paghihintay ng oras</b> para sa lasang gusto mong makuha.”<br><br>Maraming natutuhang teknik si Miming Kambing. <b>Muling nanumbalik ang interes</b> niya sa pagluluto." },

  { art: "🤔🥄🏅", mode: "isahan", tag: "GITNA",
    text: "Muli siyang isinali ng kaniyang ina sa paligsahan sa kabilang bayan. Ngunit <b>nag-alinlangan</b> siyang sumali. “<i>Hindi ako nanalo sa paligsahan sa ating bayan, sa iba pa kaya?</i>” bulong niya sa sarili.<br><br>Patuloy na hinikayat ng ina ang anak. Sa araw ng paligsahan, <b>sinunod ni Miming ang proseso</b> na tinuro ng kaniyang ina. “Mabuti po, sinunod ko ang mga tinuro ninyo sa akin,” buong <b>kumpiyansang</b> tugon niya.",
    stop: { q: "🛑 Ano ang naramdaman ni Miming bago ang ikalawang paligsahan?", opts: ["Pag-aalinlangan", "Tuwa", "Galit"], a: 0,
            ex: "<b>Pahiwatig:</b> “<i>nag-alinlangan siyang sumali</i>” at ang kaniyang bulong sa sarili." } },

  { art: "🎉🥇🤗", mode: "guro", tag: "WAKAS",
    text: "Matapos ang ilang oras, inanunsiyo na ang mga nagwagi. <b>Napatalon sa tuwa</b> si Miming Kambing nang marinig ang kaniyang pangalan! Dali-dali niyang niyakap ang kaniyang ina at nagpasalamat sa pagtitiyaga at paggabay nito.<br><br>“Ang pagkatalo sa paligsahan ay hindi nangangahulugang wala nang galing sa kakayahan — nagsisimula ito sa <b>pagtitiwala sa sarili, pagtitiyaga, at pagpapatuloy</b>,” sambit ng ina. “Opo, Inang Kambing, salamat at nariyan kayo upang palakasin ang loob ko.” <i>Wakas.</i>" },
];

const PAIR_DATA = [
  { a: "🐐 Kambing", b: "Uri ng hayop" },
  { a: "🏛️ Plasa", b: "Pasyalan" },
  { a: "🏆 Paligsahan", b: "Patimpalak" },
  { a: "👩 Ina", b: "Nagsilang ng sanggol" },
  { a: "🍲 Miming", b: "Anak na kambing" },
  { a: "🥄 Pagluluto", b: "Hilig" },
];

const FEEL_DATA = [
  { quote: "Tuwang-tuwa si Miming Kambing sa magandang balita.", a: "Tuwa" },
  { quote: "Biglang nalungkot si Miming Kambing sa naganap na anunsiyo.", a: "Lungkot" },
  { quote: "Muling nanumbalik ang interes niya sa pagluluto.", a: "Pag-asa" },
  { quote: "Napatalon sa tuwa si Miming nang marinig ang kaniyang pangalan.", a: "Tuwa" },
  { quote: "Nag-alinlangan siyang sumali sa muling paligsahan.", a: "Pag-aalinlangan" },
  { quote: "Niyakap siya nang mahigpit ni Inang Kambing.", a: "Pagmamahal/Suporta" },
];
const FEEL_CHOICES = ["Tuwa", "Lungkot", "Pag-asa", "Pag-aalinlangan", "Pagmamahal/Suporta"];

const TAUHAN_DATA = [
  { desc: "Mahilig magluto", a: "Miming Kambing" },
  { desc: "Nagturo ng tamang proseso sa pagluluto", a: "Inang Kambing" },
  { desc: "Tuwang-tuwa nang malaman ang balita tungkol sa patimpalak", a: "Miming Kambing" },
  { desc: "Naghikayat na huwag mawalan ng pag-asa", a: "Inang Kambing" },
  { desc: "Sumali sa patimpalak sa pagluluto", a: "Miming Kambing" },
  { desc: "Nag-alala nang tumigil ito sa pagluluto", a: "Inang Kambing" },
];

// Pagbasa nang pabahagi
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
      owlSay("nag-iisip", "🛑 Huminto muna tayo — ano kaya ang <b>damdamin</b> dito?");
      mcq(holder, { q: P.stop.q, oneCol: P.stop.oneCol, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay(P.mode === "guro" ? "kalmado" : "masaya", M.tip);
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Laro: piliin ang damdamin sa bawat pahayag
function feelingGame(parent, items, choices, onDone) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const step = () => {
    holder.innerHTML = "";
    holder.appendChild(el("div", "counter", `Pahayag ${i + 1} / ${items.length}`));
    const It = items[i];
    holder.appendChild(el("div", "quote-card", `💬 ${It.quote}`));
    mcq(holder, { q: "💭 Anong <b>damdamin</b> ang ipinahahayag?", oneCol: true, opts: choices.slice(), answer: choices.indexOf(It.a), quiet: true,
      explain: `Ang damdamin dito ay <b>${It.a}</b>.`,
      onDone: () => {
        if (i < items.length - 1) continueBtn(holder, "Susunod ▶", () => { i++; step(); });
        else { owlSay("natatawa", "🎉 Magaling! Natukoy mo ang lahat ng damdamin!"); onDone(); }
      } });
  };
  step();
}

// =====================================================================
// TALAKAYAN at BALIK-ARAL (lesson-plus.js)
// =====================================================================
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Paano Natin Nalalaman ang Damdamin?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano malalaman ang <b>damdamin</b> ng tauhan — hakbang-hakbang! 💭",
  steps: [
    { h: "Ano ang Damdamin?",
      html: "Ang <b>damdamin</b> ay ang <b>nararamdaman</b> ng tao o tauhan — tulad ng <b>saya</b> 😄, <b>lungkot</b> 😢, <b>galit</b> 😠, <b>takot</b> 😨, at <b>pagkabigo</b> 😞. Sa kuwento, hindi laging sinasabi ito nang tuwiran. Kaya <b>hinahanap</b> natin ang mga <b>pahiwatig</b> (clue)." },
    { h: "Apat na Pahiwatig",
      cols: [
        { t: "💬 Sinasabi", items: ["“Ang saya-saya ko!”"] },
        { t: "🏃 Kilos", items: ["napatalon, napayuko, niyakap"] },
        { t: "😊 Ekspresyon", items: ["ngumiti, umiyak, nanlaki ang mata"] },
        { t: "🌦️ Pangyayari", items: ["nanalo, natalo, may nawala"] },
      ] },
    { h: "Paano Gamitin ang mga Pahiwatig?",
      list: [
        "Basahin nang mabuti ang pangungusap.",
        "Hanapin ang salitang nagsasabi ng <b>sinabi</b>, <b>kilos</b>, <b>mukha</b>, o <b>pangyayari</b>.",
        "Itanong sa sarili: <b>“Kung ako iyon, ano ang mararamdaman ko?”</b>",
        "Pangalanan ang damdamin: masaya, malungkot, galit, takot…",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "<mark>Napatalon</mark> si Miming nang marinig ang kaniyang pangalan.", n: "Kilos: napatalon → <b>tuwa</b>" },
        { s: "<mark>Napayuko</mark> si Puting Baka at hindi makatingin.", n: "Kilos: napayuko → <b>hiya</b>" },
        { s: "<mark>Tumulo ang luha</mark> ni Ana nang <mark>mawala ang aso</mark> niya.", n: "Ekspresyon + pangyayari → <b>lungkot</b>" },
      ] },
    { h: "Subukan Natin", q: "“<b>Nanginginig</b> si Pido habang malakas ang kulog.” Anong damdamin?",
      opts: ["Takot", "Tuwa", "Galit"], a: 0,
      ex: "Ang <b>panginginig</b> habang malakas ang kulog ay pahiwatig ng <b>takot</b>.", hint: "Ano ang ginagawa ng katawan ni Pido?" },
  ],
  tandaan: "Hanapin ang <b>pahiwatig</b>: <b>sinasabi</b>, <b>kilos</b>, <b>ekspresyon</b>, at <b>pangyayari</b>. Saka itanong: <i>“Ano kaya ang nararamdaman niya?”</i>",
};
const BALIK_ARAL = {
  cards: [
    { icon: "💭", t: "Damdamin", d: "Ang <b>nararamdaman</b> ng tauhan: saya, lungkot, galit, takot, pagkabigo, pag-aalinlangan." },
    { icon: "🔎", t: "Mga Pahiwatig", d: "Makikita ang damdamin sa <b>sinasabi</b>, <b>kilos</b>, <b>ekspresyon</b>, at <b>pangyayari</b>." },
    { icon: "🐐", t: "Si Miming Kambing", d: "Mahilig siyang magluto. Nalungkot siya nang matalo, pero sa tulong ni <b>Inang Kambing</b>, nagtiyaga siya at sumubok muli." },
    { icon: "💡", t: "Aral", d: "<b>Magtiwala sa sarili</b>, <b>magtiyaga</b>, at <b>huwag sumuko</b> kahit minsang natalo." },
  ],
  qs: [
    { q: "“<b>Ngumiti nang malaki</b> si Lito nang makita ang regalo.” Anong damdamin?", opts: ["Tuwa", "Lungkot", "Takot"], a: 0,
      ex: "Ang malaking ngiti ay pahiwatig ng <b>tuwa</b>." },
    { q: "“<b>Padabog</b> na isinara ni Ben ang pinto.” Anong damdamin?", opts: ["Galit", "Tuwa", "Hiya"], a: 0,
      ex: "Ang padabog na kilos ay pahiwatig ng <b>galit</b>." },
    { q: "Bakit tumigil sa pagluluto si Miming Kambing?", oneCol: true,
      opts: ["Nalungkot siya nang hindi manalo", "Napagod ang kaniyang ina", "Nawala ang kaniyang kaldero"], a: 0,
      ex: "Nabigo siya sa <b>unang paligsahan</b>, kaya siya nalungkot." },
    { q: "Ano ang ipinakita ni Inang Kambing kay Miming?", opts: ["Pagmamahal at suporta", "Galit at inis", "Pagkainip"], a: 0,
      ex: "Tinuruan at hinikayat niya si Miming — iyan ay <b>pagmamahal at suporta</b>." },
  ],
};

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Damdamin"
// =====================================================================
const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🎵", kicker: "Panimula", title: "Awit: Kung Ikaw ay Masaya",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Kumusta! 🌞 Handa ka na ba para sa <b>Araw 3</b>? Awitin muna natin ang <b>“Kung Ikaw ay Masaya”</b>! 🎶");
          const vwrap = el("div", "story-video"), v = el("video");
          v.src = AWIT_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          doneButton(b, "✅ Naawit na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ano ang <b>nararamdaman</b> mo kapag kumakanta ka ng masayang awit? 💭");
          mcq(b, { q: "💛 Ano ang nararamdaman mo?", opts: ["😄 Masaya", "😌 Kalmado", "🤩 Excited"], answer: null,
            reply: () => "Iyan ang <b>damdamin</b>! Ngayon, alamin natin kung paano makikita ang damdamin ng <b>tauhan sa kuwento</b>. 📖",
            onDone: () => done() });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "💭", kicker: "Aralin", title: "Paano Malalaman ang Damdamin?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "May <b>apat na paraan</b> para malaman ang nararamdaman ng isang tauhan. I-tap ang bawat kard!");
          flipCards(b, [
            { big: "💬", t: "SINASABI", back: "Ang <b>tuwirang salita</b> ng tauhan.<br><i>“Tuwang-tuwa ako!”</i>" },
            { big: "🏃", t: "KILOS", back: "Ang kaniyang <b>ginagawa</b>.<br><i>napatalon, niyakap, napayuko</i>" },
            { big: "😊", t: "EKSPRESYON", back: "Ang <b>mukha</b> o anyo niya.<br><i>ngumiti, nanlaki ang mata</i>" },
            { big: "🌦️", t: "PANGYAYARI", back: "Ang <b>sitwasyon</b> sa kuwento.<br><i>natalo, pinuri, nanalo</i>" },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Matutukoy ko ang damdamin ng tauhan batay sa kaniyang sinabi, kilos, at mga pangyayari.</b>” 💭"));
          const ul = el("ul", "obj-list");
          [
            "🎧 Makikinig at makababasa nang may <b>tatas at damdamin</b>.",
            "🧑‍🤝‍🧑 Matutukoy ang <b>tauhan</b> at ang kaniyang ginawa sa kuwento.",
            "💭 Matutukoy ang <b>damdamin</b> at ang <b>pahiwatig</b> nito.",
            "💡 Matutuklasan ang <b>aral</b>: pagtitiwala sa sarili at pagtitiyaga.",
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
          say(b, "owl", "masaya", "Panoorin natin ang ating pabula ngayong araw — <b>“Ang Hilig ni Miming Kambing”</b>! 🐐");
          const vwrap = el("div", "story-video"), v = el("video");
          v.src = STORY_VIDEO; v.controls = true; v.playsInline = true; v.preload = "metadata";
          vwrap.appendChild(v); b.appendChild(vwrap);
          body._cleanup = () => { try { v.pause(); } catch (e) {} };
          doneButton(b, "✅ Napanood na namin", () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon naman, <b>basahin</b> natin ang kuwento nang may <b>damdamin</b>! 📖");
          readParts(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang kuwento", () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🔍", kicker: "Gabay na Pag-unawa", title: "Pag-usapan ang Kuwento",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "Talakayin natin ang kuwento. 🤔");
      mcqSeries(body, [
        { q: "🧑 Sino ang <b>pangunahing tauhan</b>?", opts: ["Miming Kambing", "Inang Kambing", "Puting Baka"], a: 0, ex: "Umiikot ang kuwento kay <b>Miming Kambing</b>." },
        { q: "🍲 Ano ang <b>hilig</b> ni Miming Kambing?", opts: ["Pagluluto", "Pag-awit", "Pagguhit"], a: 0, ex: "Mahilig siyang <b>magluto</b>." },
        { q: "😢 Ano ang nangyari nang <b>hindi siya nanalo</b> sa unang paligsahan?", oneCol: true, opts: ["Nalungkot siya at tumigil sa pagluluto", "Sumali agad siya ulit", "Natuwa siya"], a: 0,
          ex: "<b>Walang imik</b> siya at hindi na nagluto." },
        { q: "👩 Paano siya <b>tinulungan</b> ng kaniyang ina?", oneCol: true, opts: ["Tinuruan siya ng tamang proseso at hinikayat na huwag mawalan ng pag-asa", "Pinagalitan siya", "Pinabayaan siya"], a: 0,
          ex: "Ang <b>paggabay</b> ng ina ang nagpalakas ng loob niya." },
        { q: "💡 Ano ang <b>aral</b> ng kuwento?", oneCol: true, opts: ["Magtiwala sa sarili, magtiyaga, at magpatuloy", "Huwag nang sumali sa paligsahan", "Sumuko kapag natalo"], a: 0,
          ex: "Sabi ni Inang Kambing: nagsisimula ito sa <b>pagtitiwala sa sarili, pagtitiyaga, at pagpapatuloy</b>." },
      ], "Tanong", () => complete());
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔗", kicker: "Laro", title: "Hanapin Mo Ako",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Laro: “Hanapin Mo Ako”!</b> 🔗 Itapat ang bawat salita sa tamang <b>kahulugan</b> o paglalarawan.");
      tapPair(body, PAIR_DATA, () => { setDone("minigame1_done"); complete(); });
    } },

  // ---------------------------------------------------------------- 5
  { icon: "💭", kicker: "Mga Laro", title: "Anong Damdamin at Sino ang Tauhan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Laro: “Anong Damdamin?”</b> 💭 Basahin ang pahayag at piliin ang damdaming ipinahahayag nito.");
          feelingGame(b, FEEL_DATA, FEEL_CHOICES, () => { setDone("minigame2_done"); done(); });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Laro: “Sino ang Tauhan?”</b> 🧑 Piliin kung sino ang tinutukoy sa bawat paglalarawan.");
          mcqSeries(b, TAUHAN_DATA.map(T => ({
            pre: `🔎 ${T.desc}`, q: "Sino ang tinutukoy?", opts: ["Miming Kambing", "Inang Kambing"],
            a: T.a === "Miming Kambing" ? 0 : 1, ex: `Si <b>${T.a}</b> ang tinutukoy.`,
          })), "Paglalarawan", () => { setDone("minigame3_done"); done(); });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🗂️", kicker: "Gawain", title: "Mga Gabay na Tanong",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Gawain:</b> Sagutin ang mga <b>gabay na tanong</b> tungkol sa kuwento. 🗂️");
      why(body, "Sa pagsulat ng sagot, mas naaalala natin ang <b>tauhan</b>, <b>damdamin</b>, at <b>aral</b> ng kuwento.");
      const Q = [
        "Sino ang pangunahing tauhan sa kuwento?",
        "Ano ang nararamdaman ni Miming tuwing nagluluto?",
        "Bakit nawala ang kaniyang hilig sa pagluluto?",
        "Ano ang ginawa ng ina upang matulungan siya?",
      ];
      const ins = Q.map(q => {
        const box = el("div", "go-box wide", `<div class="go-k">${q}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "Isulat ang sagot…";
        box.appendChild(t); body.appendChild(box); return t;
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Nasagutan ko na ito sa papel`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking sagot");
      btn.onclick = () => {
        if (ins.filter(t => t.value.trim()).length < 4 && !cb.checked) { showToast("Sagutin ang apat na tanong, o lagyan ng tsek kung nasa papel na."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ d: ins.map(t => t.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Magagaling na sagot! 🎉");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧩", kicker: "Paglalahat", title: "Ang Damdamin ni Miming",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Balikan natin ang <b>damdamin ni Miming</b> sa buong kuwento. Ayusin mula <b>simula</b> hanggang <b>wakas</b>! 🧩");
          orderTask(b, { q: "💭 Ayusin ang mga damdamin ayon sa nangyari:",
            items: [
              { t: "😄 Tuwa — nang malaman ang patimpalak" },
              { t: "😢 Lungkot — nang hindi siya nanalo" },
              { t: "🌱 Pag-asa — nang turuan siya ng ina" },
              { t: "🤔 Pag-aalinlangan — bago ang ikalawang paligsahan" },
              { t: "🏅 Tuwa muli — nang manalo siya" },
            ], hint: "Ano ang unang naramdaman niya nang marinig ang balita?" }, () => done());
        },
        (b, done) => {
          mcq(b, { q: "💡 Ano ang <b>aral</b> ng kuwento?", oneCol: true,
            opts: ["Nagsisimula ang tagumpay sa pagtitiwala sa sarili, pagtitiyaga, at pagpapatuloy", "Huwag nang sumali kung natalo", "Ang mahalaga ay manalo lamang"], answer: 0,
            explain: "Iyan ang sinabi ni <b>Inang Kambing</b> sa kaniyang anak.",
            onDone: () => { setDone("paglalapat_done"); done(); } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      const QUIZ = [
        { q: "“Tuwang-tuwa si Miming Kambing sa magandang balita.” Anong damdamin?", opts: ["Kasiyahan", "Lungkot", "Galit"], ans: 0 },
        { q: "“Biglang nalungkot si Miming Kambing sa naganap na anunsiyo.” Anong damdamin?", opts: ["Kasiyahan", "Lungkot", "Takot"], ans: 1 },
        { q: "“Walang imik si Miming sa sinabi ng ina” at tumigil siya sa pagluluto. Anong damdamin?", opts: ["Pagkabigo", "Galit", "Pagmamalaki"], ans: 0 },
        { q: "“Napatalon sa tuwa si Miming nang marinig ang kaniyang pangalan.” Anong damdamin?", opts: ["Kasiyahan", "Kalungkutan", "Pagkainis"], ans: 0 },
        { q: "Saan natin nakikita ang damdamin ng tauhan?", opts: ["Sa sinasabi, kilos, ekspresyon, at pangyayari", "Sa bilang ng pahina", "Sa pamagat lamang"], ans: 0 },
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
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: tingnan ang <b>sinasabi, kilos, ekspresyon,</b> at <b>pangyayari</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Sariling Karanasan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Tulad ni Miming, may mga araw na nalulungkot tayo — ngunit may tumutulong sa atin para muling magkaroon ng <b>pag-asa</b>.");
      panuto(body, "📋 PANUTO", [
        "Isulat ang isang <b>karanasan</b> kung saan ka unang <b>nalungkot</b> pero muling naging <b>masaya</b>.",
        "Isulat kung <b>ano o sino ang tumulong</b> sa iyo.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ta = el("textarea", "write"); ta.rows = 4; ta.placeholder = "Isulat ang iyong karanasan dito…"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (ta.value.trim().split(/\s+/).length < 6 && !cb.checked) { showToast("Isulat ang iyong karanasan, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>magtiwala sa sarili at magpatuloy</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Awit at Damdamin", parts: [0, 1] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Ang Hilig ni Miming Kambing", parts: [2, 3] },
  { icon: "🎮", kicker: "Himpilan 3 · Mga Laro", title: "Hanapin, Damdamin, at Tauhan", parts: [4, 5] },
  { icon: "✏️", kicker: "Himpilan 4 · Gawain", title: "Mga Gabay na Tanong at Aral", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatutuhan mong tukuyin ang DAMDAMIN ng tauhan batay sa kaniyang sinabi, kilos, at mga pangyayari! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 1 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w1_d3" });
});
