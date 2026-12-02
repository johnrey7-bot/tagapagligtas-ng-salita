// =====================================================================
// LINGGO 9 · ARAW 4 — Samantala, Sapagkat, Subalit (Tambalang Pangungusap at Maikling Talata)
// DLL Filipino 3 (MATATAG) — Ikaapat na Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN:
//   1 Panimula    — mabilisang balik-aral sa suliranin at solusyon; “Ako ay pupunta sa plaza
//                   ngunit…”; mga bagong salita (samantala, sapagkat, subalit); layunin
//   2 Aralin      — balikan ang at/ngunit/o; ipakilala ang samantala/sapagkat/subalit (kilos o
//                   simbolo); suriin ang mga halimbawang pangungusap (Ima at Imoy, atbp.)
//   3 Pagsasanay  — “Masaya sa Nayon” at “Ang Bagyo”; pangkatang paglikha (rap, drama, comedy)
//   4 Gawain      — peer feedback (checklist); “Talatang May Ugnayan”
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-A,3-C,4-B,5-bukas) + takdang-aralin
// =====================================================================

const WEEK_NUM = 9;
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
function goBack() { window.location.href = "../../week9.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO KUWAGO (owl).
  owl:  { name: "Guro Kuwago", emoji: "🦉",
          img: (e) => `${ASSETS}expressions/owl-${({ masaya: "masaya", kalmado: "kalmado", "nag-iisip": "nag-iisip",
                                                       natatawa: "natatawa", nagulat: "nagulat", natutuwa: "masaya", mahiyain: "kalmado" })[e] || "masaya"}.png` },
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
// NILALAMAN — LINGGO 9 · ARAW 4
// =====================================================================

// Kahulugan ng bawat pangatnig (luma at bago)
const PANGATNIG = {
  at:        { e: "➕", gamit: "nagdaragdag", cls: "pg-at" },
  ngunit:    { e: "↔️", gamit: "nagsasalungat", cls: "pg-ngunit" },
  o:         { e: "🔀", gamit: "nagbibigay ng pagpipilian", cls: "pg-o" },
  samantala: { e: "👯", gamit: "nag-uugnay ng magkasabay na kilos o pangyayari", cls: "pg-samantala" },
  sapagkat:  { e: "💭", gamit: "nagbibigay ng dahilan", cls: "pg-sapagkat" },
  subalit:   { e: "⚖️", gamit: "nagsasalungat ng dalawang ideya", cls: "pg-subalit" },
};
const BAGONG_PG = ["samantala", "sapagkat", "subalit"];
// "samantalang" ay anyo rin ng "samantala"
const isPg = (word, pg) => { const w = word.replace(/[.,!?;:“”"]/g, "").toLowerCase(); return w === pg || w === pg + "ng"; };

// Mga teksto para sa pagsasanay (PALITAN ng opisyal na teksto ng guro kapag mayroon na)
const NAYON_TITLE = "Masaya sa Nayon";
const NAYON_TEXT = "Maaga pa lamang ay gising na ang mga tao sa nayon. Nagdidilig ng halaman si Lolo Ben [[samantalang]] nagwawalis ng bakuran si Lola Nena. Masaya ang mga bata [[sapagkat]] walang pasok ngayong araw. Maliit lamang ang nayon, [[subalit]] nagtutulungan ang lahat ng tao rito.";
const BAGYO_TITLE = "Ang Bagyo";
const BAGYO_TEXT = "Walang pasok sa paaralan ngayong araw [[sapagkat]] may paparating na bagyo. Malakas ang hangin, [[subalit]] ligtas ang mga pamilya sa evacuation center. Namimigay ng pagkain ang mga opisyal ng barangay [[samantalang]] tumutulong sa paglilinis ang mga boluntaryo.";

// I-tap ang mga PANGATNIG sa teksto. Sa text: [[salita]] = pangatnig (tama).
function findPangatnig(parent, cfg, onDone) {
  const box = el("div", "story tapwords");
  if (cfg.title) box.innerHTML = `<div class="story-title">${cfg.title}</div>`;
  let need = 0, found = 0;
  cfg.paras.forEach(p => {
    const para = el("p");
    p.split(/(\[\[.+?\]\])/g).forEach(seg => {
      const m = seg.match(/^\[\[(.+)\]\]$/);
      if (m) { need++; para.insertAdjacentHTML("beforeend", `<button class="tw ok">${m[1]}</button>`); return; }
      seg.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { para.appendChild(document.createTextNode(w)); return; }
        if (!w.replace(/[.,!?;:“”"]/g, "")) { para.insertAdjacentHTML("beforeend", w); return; }
        para.insertAdjacentHTML("beforeend", `<button class="tw no">${w}</button>`);
      });
    });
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
        if (found === need) { owlSay("natatawa", cfg.done || "🎉 Nahanap mo ang lahat ng pangatnig!"); onDone && onDone(); }
      } else {
        sfx("wrong"); b.classList.add("miss"); setTimeout(() => b.classList.remove("miss"), 500);
        showToast("Hanapin ang salitang nag-uugnay: samantala, sapagkat, o subalit.");
      }
    };
  });
}

// Tambalang pangungusap: i-tap ang PANGATNIG; lalabas ang dalawang sugnay.
function markTambalan(parent, s, pg, onDone) {
  const wrap = el("div", "tb-wrap");
  const line = el("div", "tb-line");
  const words = s.split(" ");
  const pgIdx = words.findIndex(w => isPg(w, pg));
  words.forEach((w, i) => {
    const b = el("button", "tb-w", w);
    b.onclick = () => {
      if (wrap.classList.contains("done")) return;
      if (i === pgIdx) {
        sfx("correct"); wrap.classList.add("done");
        line.querySelectorAll(".tb-w").forEach((x, k) => { x.disabled = true; x.classList.add(k < pgIdx ? "s1" : k > pgIdx ? "s2" : "pg"); });
        wrap.appendChild(el("div", "tb-legend", `<span class="s1">Unang sugnay</span> <span class="pg">pangatnig</span> <span class="s2">Ikalawang sugnay</span>`));
        onDone && onDone();
      } else {
        sfx("wrong"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "shake 0.4s";
        showToast("Hanapin ang PANGATNIG — ang salitang nag-uugnay sa dalawang ideya.");
      }
    };
    line.appendChild(b);
  });
  wrap.appendChild(el("div", "sub-text", "👆 I-tap at <b>bilugan</b> ang <b>pangatnig</b>."));
  wrap.appendChild(line);
  parent.appendChild(wrap);
}

// Pagdugtungin gamit ang tamang pangatnig. items: [{ a, pg, b, ex }]
function joinSeries(parent, items, label, choices, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const I = items[i];
    area.appendChild(el("div", "counter", `${label} ${i + 1} / ${items.length}`));
    const sent = el("div", "join-line", `<span class="jn s1">${I.a}</span> <span class="jn blank">____</span> <span class="jn s2">${I.b}</span>`);
    area.appendChild(sent);
    const row = el("div", "chips");
    choices.forEach(p => {
      const c = el("button", "chip pg-chip " + PANGATNIG[p].cls, `${PANGATNIG[p].e} ${p}`);
      c.onclick = () => {
        if (row.dataset.done) return;
        if (p === I.pg) {
          row.dataset.done = "1"; sfx("correct");
          const bl = sent.querySelector(".blank"); bl.textContent = I.word || p; bl.className = "jn pg";
          c.classList.add("right");
          area.appendChild(el("div", "feedback good", `✅ Tama! Ang <b>${p}</b> ay <b>${PANGATNIG[p].gamit}</b>. ${I.ex || ""}`));
          i++;
          if (i < items.length) continueBtn(area, "Susunod ▶", next); else onDone();
        } else {
          sfx("wrong"); c.classList.add("wrong"); setTimeout(() => c.classList.remove("wrong"), 450);
          owlSay("nag-iisip", `Hmm, ang <b>${p}</b> ay <b>${PANGATNIG[p].gamit}</b>. Ano ang ugnayan ng dalawang ideya?`);
        }
      };
      row.appendChild(c);
    });
    area.appendChild(row);
  };
  next();
}

// Pagsusuri ng isang pangungusap
function tambalanCheck(text, list) {
  const t = text.trim();
  const words = t.split(/\s+/).filter(Boolean);
  const want = list || BAGONG_PG;
  const hasPg = words.some(w => want.some(p => isPg(w, p)));
  return { ideya: words.length >= 6 && hasPg, pangatnig: hasPg, titik: /^[A-ZÑ“"]/.test(t), bantas: /[.?!]["”]?$/.test(t) };
}

// Pagsusuri ng talata: 4–5 pangungusap, tig-isang samantala/sapagkat/subalit
function talataCheck(text) {
  const t = text.trim();
  const sents = t.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  const words = t.split(/\s+/);
  const has = (p) => words.some(w => isPg(w, p));
  return {
    bilang: sents.length >= 4,
    samantala: has("samantala"), sapagkat: has("sapagkat"), subalit: has("subalit"),
    titik: sents.length > 0 && sents.every(s => /^[A-ZÑ“"]/.test(s)),
    bantas: /[.?!]["”]?$/.test(t),
  };
}
// Ipakita ang talata na may bilog sa pangatnig at salungguhit sa sugnay
function talataPreview(text) {
  const esc2 = (s) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  return text.trim().split(/(?<=[.?!])\s+/).map(sent => {
    const ws = sent.split(" ");
    const k = ws.findIndex(w => BAGONG_PG.some(p => isPg(w, p)) || ["at", "ngunit", "o"].some(p => isPg(w, p)));
    if (k < 0) return esc2(sent);
    return `<u class="s1">${esc2(ws.slice(0, k).join(" "))}</u> <b class="pg-circle">${esc2(ws[k])}</b> <u class="s2">${esc2(ws.slice(k + 1).join(" "))}</u>`;
  }).join(" ");
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Ugnayan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 1, icon: "🧑‍🏫", title: "Samantala, Sapagkat, Subalit",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang tatlong pangatnig na <b>samantala, sapagkat,</b> at <b>subalit</b> — hakbang-hakbang! 🔗",
  steps: [
    { h: "Tatlong Pangatnig, Tatlong Gamit",
      cols: [
        { t: "⏱️ samantala", items: ["dalawang pangyayaring <b>sabay</b>", "Nagluluto si Ana, <b>samantala</b> si Ben ay naglilinis."] },
        { t: "❓ sapagkat", items: ["nagsasabi ng <b>dahilan</b>", "Nagpahinga si Liza <b>sapagkat</b> masama ang pakiramdam niya."] },
        { t: "⚖️ subalit", items: ["<b>pagsalungat</b> o hindi inaasahan", "Maliit ang bahay, <b>subalit</b> masaya ang pamilya."] },
      ] },
    { h: "Paano Pumili?",
      list: [
        "Sabay ba ang dalawang pangyayari? → <b>samantala</b>",
        "Ang ikalawang bahagi ba ay <b>dahilan</b>? → <b>sapagkat</b>",
        "Salungat ba o hindi inaasahan? → <b>subalit</b>",
      ] },
    { h: "Talatang May Ugnayan",
      html: "Ginagamit ang mga pangatnig na ito para <b>magkakaugnay</b> ang mga pangungusap sa isang talata:<br><i>“Masaya sa nayon. Maagang gumigising ang mga magsasaka, <b>samantala</b> naglalaro ang mga bata sa bukid. Simple ang buhay, <b>subalit</b> masaya ang lahat <b>sapagkat</b> nagtutulungan sila.”</i>" },
    { h: "Subukan Natin", q: "“Malakas ang ulan, ____ natuloy pa rin ang laro.”",
      opts: ["subalit", "sapagkat", "samantala"], a: 0, ex: "Hindi inaasahan → <b>subalit</b>.", hint: "Salungat ba ito sa inaasahan?" },
    { h: "Isa Pa!", q: "“Hindi pumasok si Mia ____ may lagnat siya.”",
      opts: ["sapagkat", "subalit", "samantala"], a: 0, ex: "Dahilan → <b>sapagkat</b>.", hint: "Ang ikalawang bahagi ba ay dahilan?" },
  ],
  tandaan: "<b>samantala</b> = sabay · <b>sapagkat</b> = dahilan · <b>subalit</b> = salungat. Ginagawa nilang <b>magkakaugnay</b> ang mga pangungusap.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "⏱️", t: "samantala", d: "Dalawang pangyayaring <b>sabay</b>." },
    { icon: "❓", t: "sapagkat", d: "Nagsasabi ng <b>dahilan</b>." },
    { icon: "⚖️", t: "subalit", d: "Nagpapakita ng <b>pagsalungat</b>." },
    { icon: "📝", t: "Talatang May Ugnayan", d: "Magkakaugnay ang mga pangungusap dahil sa <b>pangatnig</b>." },
    { icon: "🧩", t: "Suliranin at Solusyon", d: "Ginagamit din ang mga ito sa pagsasabi ng problema at ng <b>paraan</b> para malutas ito." },
  ],
  qs: [
    { q: "“Nagbabasa si Lolo, ____ nagdidilig si Lola.”", opts: ["samantala", "sapagkat", "subalit"], a: 0, ex: "Sabay → <b>samantala</b>." },
    { q: "“Masaya ako ____ kasama ko ang aking pamilya.”", opts: ["sapagkat", "subalit", "samantala"], a: 0, ex: "Dahilan → <b>sapagkat</b>." },
    { q: "“Mahirap ang pagsusulit, ____ nakapasa si Jun.”", opts: ["subalit", "sapagkat", "samantala"], a: 0, ex: "Salungat → <b>subalit</b>." },
    { q: "Aling pangatnig ang nagsasabi ng <b>dahilan</b>?", opts: ["sapagkat", "samantala", "subalit"], a: 0, ex: "<b>sapagkat</b>" },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Mabilisang Balik-Aral sa Suliranin at Solusyon",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 <b>Mabilisang balik-aral</b>: naaalala mo pa ba ang suliranin at solusyon sa kuwento nina <b>Matsing at Pagong</b>?");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          b.appendChild(el("div", "pic-pair", `<div><div class="pp-art">🐢🍌❓</div><div class="pp-cap">1️⃣ <b>SULIRANIN</b></div></div><div class="pp-arrow">➜</div><div><div class="pp-art">🤝🍌😊</div><div class="pp-cap">2️⃣ <b>SOLUSYON</b></div></div>`));
          mcqSeries(b, [
            { q: "⚠️ Ano ang <b>suliranin</b> ni Pagong?", opts: ["Hindi niya maabot ang mga saging", "Namatay ang kaniyang tanim", "Natakot siya sa ilog"], a: 0, oneCol: true, ex: "Hindi marunong umakyat si Pagong." },
            { q: "🛠️ Alin ang <b>mabuting solusyon</b>?", opts: ["Humingi ng tulong nang maayos at hatiin nang patas ang saging", "Sirain ang puno", "Magtago ng saging"], a: 0, oneCol: true, ex: "Ligtas, makatarungan, at makabuluhan." },
          ], "Balik-aral", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Basahin ang pangungusap. Hanapin ang <b>pangatnig</b> at ang <b>dalawang ideyang</b> pinag-uugnay nito!");
          markTambalan(b, "Ako ay pupunta sa plaza ngunit sasaglit muna ako sa simbahan.", "ngunit", () => {
            owlSay("natatawa", "Tama! 🎉 Ang <b>ngunit</b> ang pangatnig. Ngayong araw, <b>tatlong bagong pangatnig</b> naman ang ating matututuhan!");
            b.appendChild(el("div", "hfw-row", BAGONG_PG.map(w => `<span>${w}</span>`).join("")));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Gagamitin natin ang samantala, sapagkat, at subalit para bumuo ng tambalang pangungusap at maikling talata.</b>” ✍️"));
          const ul = el("ul", "obj-list");
          [
            "🔍 Matutukoy at magagamit ang mga pangatnig na <b>samantala</b>, <b>sapagkat</b>, at <b>subalit</b>.",
            "✂️ Matutukoy ang <b>dalawang sugnay na nakapag-iisa</b> at ang <b>ugnayan ng mga ideya</b>.",
            "✏️ Makabubuo ng mga tambalang pangungusap na may <b>wastong baybay, malaking titik, at bantas</b>.",
            "📝 Makabubuo ng <b>maikling talata</b> tungkol sa sarili o bansa na gumagamit ng <b>hindi bababa sa tatlong pangatnig</b>.",
            "🗣️ Mababasa ang sariling sulatin nang may tamang <b>bilis, diin, at damdamin</b>.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔗", kicker: "Balikan at Palawakin", title: "Samantala, Sapagkat, Subalit",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Balikan muna natin ang <b>at</b>, <b>ngunit</b>, at <b>o</b>. Pagkatapos, kilalanin ang <b>tatlong bagong pangatnig</b>!");
          b.appendChild(el("div", "pg-cards", ["at", "ngunit", "o"].map(k => { const P = PANGATNIG[k];
            return `<div class="pg-card ${P.cls}"><div class="pg-e">${P.e}</div><div class="pg-w">${k}</div><div class="pg-g">${P.gamit}</div></div>`; }).join("")));
          flipCards(b, [
            { big: "👧📖⬆️ 👦⬇️", t: "SAMANTALA", back: "<b>Magkasabay na kilos o pangyayari</b><br><i>Nag-aaral si Ima samantalang naglalaro si Imoy.</i><br>🙌 Kilos: <b>dalawang kamay na sabay na gumagalaw</b>" },
            { big: "🤒🛏️", t: "SAPAGKAT", back: "<b>Nagbibigay ng dahilan</b> (bakit?)<br><i>Nagpahinga siya sapagkat may sakit siya.</i><br>🤔 Kilos: <b>ituro ang ulo — “bakit?”</b>" },
            { big: "🏠💛", t: "SUBALIT", back: "<b>Nagsasalungat ng dalawang ideya</b><br><i>Maliit ang bahay subalit masaya ang pamilya.</i><br>⚖️ Kilos: <b>ibaligtad ang kamay</b>" },
          ], () => {
            b.appendChild(el("div", "pg-cards", BAGONG_PG.map(k => { const P = PANGATNIG[k];
              return `<div class="pg-card ${P.cls}"><div class="pg-e">${P.e}</div><div class="pg-w">${k}</div><div class="pg-g">${P.gamit}</div></div>`; }).join("")));
            b.appendChild(el("div", "note", "🗣️ <b>Sa klase:</b> Ipaulit ang kahulugan ng bawat pangatnig gamit ang <b>kilos o simbolo</b>."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Suriin</b> ang mga halimbawang pangungusap. <b>Bilugan</b> ang pangatnig para makita ang <b>dalawang sugnay</b>!");
          const EX = [
            ["Si Ima ay nag-aaral sa itaas samantalang si Imoy ay nasa ibaba.", "samantala", "magkasabay na kilos"],
            ["Nagpahinga siya sapagkat siya ay may sakit.", "sapagkat", "dahilan"],
            ["Maliit ang bahay subalit masaya ang pamilya.", "subalit", "pagsalungat"],
          ];
          let k = 0;
          const nextOne = () => {
            if (k >= EX.length) {
              mcqSeries(b, [
                { q: "Ano ang <b>ugnayan</b> ng mga ideya sa: “Si Ima ay nag-aaral sa itaas <u>samantalang</u> si Imoy ay nasa ibaba”?", opts: ["magkasabay na kilos", "dahilan", "pagsalungat"], a: 0, oneCol: true, ex: "Sabay na nangyayari ang dalawang kilos." },
                { q: "Ano ang <b>ugnayan</b> sa: “Nagpahinga siya <u>sapagkat</u> siya ay may sakit”?", opts: ["dahilan", "magkasabay na kilos", "pagsalungat"], a: 0, oneCol: true, ex: "Ang ikalawang sugnay ang <b>dahilan</b> ng pagpapahinga." },
                { q: "Ano ang <b>ugnayan</b> sa: “Maliit ang bahay <u>subalit</u> masaya ang pamilya”?", opts: ["pagsalungat", "dahilan", "magkasabay na kilos"], a: 0, oneCol: true, ex: "Magkasalungat ang “maliit” at ang “masaya” na inaasahan." },
              ], "Ugnayan", () => done());
              return;
            }
            const [s, p] = EX[k++];
            markTambalan(b, s, p, nextOne);
          };
          nextOne();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📰", kicker: "Magsanay sa Teksto", title: "Masaya sa Nayon at Ang Bagyo",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", `Basahin ang <b>“${NAYON_TITLE}.”</b> 🏡 I-tap ang mga <b>pangatnig</b>!`);
          findPangatnig(b, { title: `🏡 ${NAYON_TITLE}`, paras: [NAYON_TEXT], done: "🎉 Nahanap mo ang tatlong pangatnig sa teksto!" }, () => {
            say(b, "owl", "masaya", `Ngayon, basahin ang maikling balitang <b>“${BAGYO_TITLE}.”</b> 🌀`);
            findPangatnig(b, { title: `🌀 ${BAGYO_TITLE} <small>(maikling balita)</small>`, paras: [BAGYO_TEXT], done: "🎉 Mahusay! Nahanap mo ang lahat ng pangatnig sa balita!" }, () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Ipaliwanag</b>: nag-uugnay ba ito ng <b>magkasabay na pangyayari</b>, <b>dahilan</b>, o <b>magkasalungat na ideya</b>?");
          mcqSeries(b, [
            { pre: "🌀 Walang pasok sa paaralan ngayong araw <u>sapagkat</u> may paparating na bagyo.", q: "Ano ang ugnayan ng mga ideya?", opts: ["dahilan", "magkasabay na pangyayari", "magkasalungat na ideya"], a: 0, ex: "Ang bagyo ang <b>dahilan</b> kung bakit walang pasok." },
            { pre: "💨 Malakas ang hangin, <u>subalit</u> ligtas ang mga pamilya sa evacuation center.", q: "Ano ang ugnayan ng mga ideya?", opts: ["magkasalungat na ideya", "dahilan", "magkasabay na pangyayari"], a: 0, ex: "Kahit malakas ang hangin — <b>ligtas</b> pa rin. Magkasalungat." },
            { pre: "🍱 Namimigay ng pagkain ang mga opisyal <u>samantalang</u> tumutulong sa paglilinis ang mga boluntaryo.", q: "Ano ang ugnayan ng mga ideya?", opts: ["magkasabay na pangyayari", "dahilan", "magkasalungat na ideya"], a: 0, ex: "Sabay na nangyayari ang dalawang gawain." },
          ], "Ugnayan", () => {
            b.appendChild(el("div", "note", "💛 <b>Pagtutulungan at pag-asa:</b> Sa panahon ng bagyo, nagtutulungan ang pamayanan para sa mga nasalanta."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🎤", kicker: "Pangkatang Paglikha", title: "Rap, Drama, at Masayang Pagbasa",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Paglikha!</b> 🎤 Pagdugtungin muna ang mga pangungusap ng bawat pangkat gamit ang tamang pangatnig.");
          b.appendChild(el("div", "task-help", `<div><b>🎤 Pangkat 1:</b> <b>samantala</b> — sa paraang <b>rap</b> · <b>🎭 Pangkat 2:</b> <b>sapagkat</b> — sa maikling <b>drama</b> · <b>😂 Pangkat 3:</b> <b>subalit</b> — sa <b>masayang pagbasa</b> o comedy</div>`));
          joinSeries(b, [
            { a: "🎤 Si Nanay ay nagluluto sa kusina,", pg: "samantala", word: "samantalang", b: "si Tatay ay nag-aayos ng bubong.", ex: "Sabay ang dalawang gawain." },
            { a: "🎭 Nagdala ng payong si Leo", pg: "sapagkat", b: "makulimlim ang langit.", ex: "Ang makulimlim na langit ang dahilan." },
            { a: "😂 Mabagal tumakbo si Pagong,", pg: "subalit", b: "nakarating pa rin siya sa dulo!", ex: "Magkasalungat ang mabagal at ang pagdating." },
          ], "Pangkat", BAGONG_PG, () => done());
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, <b>itanghal</b> ng bawat pangkat ang kanilang likha! 🎤🎭😂");
          panuto(b, "📋 PANUTO SA PANGKAT", [
            "Bumuo ng <b>2–3 tambalang pangungusap</b> gamit ang pangatnig ng inyong pangkat.",
            "Itanghal ito: <b>rap</b> (Pangkat 1), <b>drama</b> (Pangkat 2), o <b>masayang pagbasa</b> (Pangkat 3).",
            "Ipatukoy sa kaklase ang <b>pangatnig</b> at ang <b>dalawang sugnay</b>.",
          ]);
          b.appendChild(el("div", "rubric", `
            <div class="rb-h">📏 Pamantayan</div><div class="rb-h">⭐⭐⭐</div><div class="rb-h">⭐⭐</div><div class="rb-h">⭐</div>
            <div><b>Kawastuhan</b></div><div>Wasto ang pangatnig at ang dalawang sugnay</div><div>May isang mali</div><div>Maraming mali</div>
            <div><b>Pakikilahok</b></div><div>Lahat ay tumulong</div><div>Karamihan ay tumulong</div><div>Iilan lamang</div>
            <div><b>Pagsunod sa Panuto</b></div><div>Sinunod ang lahat ng panuto</div><div>May isang hindi nasunod</div><div>Maraming hindi nasunod</div>`));
          doneButton(b, "✅ Tapos na ang pagtatanghal ng mga pangkat", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔎", kicker: "Peer Feedback", title: "Suriin at Ayusin",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Peer Feedback!</b> 🔎 Suriin ang talata ng isang kaklase gamit ang <b>checklist</b>.");
          b.appendChild(el("div", "story", `<div class="story-title">📝 Talata ni Mika</div><p>Masipag ang aking tatay sapagkat maaga siyang gumigising araw-araw. Nagtitinda si nanay sa palengke samantalang nag-aaral kami ng kuya ko. maliit ang aming bayan subalit malinis ito</p>`));
          b.appendChild(el("div", "lmm-check", `<div class="lmm-h">✅ Checklist</div>
            <label class="lmm-row"><input type="checkbox"><span class="lmm-e">💡</span><span><b>Malinaw ba ang dalawang ideya?</b></span></label>
            <label class="lmm-row"><input type="checkbox"><span class="lmm-e">🔗</span><span><b>Angkop ba ang pangatnig?</b></span></label>
            <label class="lmm-row"><input type="checkbox"><span class="lmm-e">🔠</span><span><b>Wasto ba ang baybay at bantas?</b></span></label>`));
          mcq(b, { q: "🛠️ Aling pangungusap ang <b>kailangang ayusin</b>, at ano ang <b>wastong anyo</b> nito?", oneCol: true,
            opts: ["Maliit ang aming bayan subalit malinis ito.", "maliit ang aming bayan subalit malinis ito", "Maliit ang aming bayan sapagkat malinis ito."], answer: 0,
            explain: "Kailangan ng <b>malaking titik</b> sa simula at <b>tuldok</b> sa dulo. Tama na ang pangatnig na <b>subalit</b>.",
            onDone: () => {
              b.appendChild(el("div", "note", "🗣️ Ngayon, <b>basahin ang talata</b> nang may tamang <b>bilis at damdamin</b>."));
              done();
            } });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "📝", kicker: "Gawain", title: "Talatang May Ugnayan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Talatang May Ugnayan!</b> 📝 Sumulat ng <b>apat hanggang limang pangungusap</b> tungkol sa <b>pamilya</b>, <b>pamayanan</b>, o <b>bansang Pilipinas</b>.");
      why(body, "Pinagsasama mo ang lahat ng natutuhan: <b>tambalang pangungusap</b>, <b>pangatnig</b>, at <b>wastong bantas</b> — sa isang buong talata!");
      body.appendChild(el("div", "task-help", `<div><b>📌 Gamitin nang hindi bababa sa tig-isang beses:</b> <b>samantala</b> · <b>sapagkat</b> · <b>subalit</b></div>
        <div><b>🗂️ Talaan ng salita:</b> pamilya · nanay · tatay · bayan · paaralan · Pilipinas · nagtutulungan · masaya · masipag · malinis</div>
        <div><b>🤝 Maaari ring:</b> gumamit ng larawan, talaan ng salita, o <b>magdikta</b> sa guro o kapareha.</div>`));
      const ta = el("textarea", "write"); ta.rows = 5; ta.placeholder = "Masaya ang aming pamilya sapagkat …";
      body.appendChild(ta);
      const chk = el("div", "tb-checklist"); body.appendChild(chk);
      body.appendChild(el("div", "sub-text", "👀 Ganito ang iyong talata — <b>bilog</b> ang pangatnig at <b>may salungguhit</b> ang mga sugnay:"));
      const prev = el("div", "talata-preview"); body.appendChild(prev);
      const upd = () => {
        const c = talataCheck(ta.value);
        chk.innerHTML = [["bilang", "4–5 pangungusap"], ["samantala", "samantala"], ["sapagkat", "sapagkat"], ["subalit", "subalit"], ["titik", "Malaking titik"], ["bantas", "Bantas sa dulo"]]
          .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
        prev.innerHTML = ta.value.trim() ? talataPreview(ta.value) : "<i>(lalabas dito ang iyong talata)</i>";
        return Object.values(c).every(Boolean);
      };
      ta.oninput = upd; upd();
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 📝 Isinulat ko ito sa papel / nagdikta ako sa guro o kapareha`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      body.appendChild(el("div", "note", "🗣️ Pagkatapos, <b>basahin ang iyong talata</b> nang may tamang <b>bilis, diin, at damdamin</b>."));
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking talata");
      btn.onclick = () => {
        if (!upd() && !cb.checked) { showToast("Tapusin ang checklist ng talata, o lagyan ng tsek kung nasa papel."); return; }
        localStorage.setItem(K("talata"), JSON.stringify({ text: ta.value.trim(), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang talata! 🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B (subalit), 2-A (samantala), 3-C (sapagkat), 4-B,
      // 5-tanggapin ang wastong pangungusap na nagpapakita ng tamang ugnayan ng ideya.
      const QUIZ = [
        { q: "“Maliit ang bahay, ____ masaya ang pamilya.”", opts: ["sapagkat", "subalit", "samantala"], ans: 1 },
        { q: "“Si Ana ay nagluluto, ____ si Ben ay naglilinis.”", opts: ["samantala", "subalit", "sapagkat"], ans: 0 },
        { q: "“Nagpahinga si Liza ____ masama ang kaniyang pakiramdam.”", opts: ["subalit", "samantala", "sapagkat"], ans: 2 },
        { q: "Alin ang wastong tambalang pangungusap?", opts: ["Umuulan sapagkat.", "Umuulan, subalit nagpatuloy ang programa.", "Sa paaralan samantala."], ans: 1 },
      ];
      const OPEN_Q = "Bumuo ng isang pangungusap gamit ang samantala, sapagkat, o subalit.";
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin ang <b>tamang sagot</b>. Sa bilang 5, <b>bumuo</b> ng sariling pangungusap. Saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin ang tamang sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / 5`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const upd = () => {
        const n = picks.filter(p => p !== null).length + (openTa.value.trim().split(/\s+/).filter(Boolean).length >= 4 ? 1 : 0);
        progress.textContent = `Nasagutan: ${n} / 5`;
        submit.disabled = n < 5;
      };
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
            upd();
          };
          opts.appendChild(bt);
        });
        item.appendChild(opts);
        item.appendChild(el("div", "feedback"));
        sheet.appendChild(item);
      });
      const openItem = el("div", "quiz-item fill");
      openItem.appendChild(el("div", "quiz-q", `<span class="qn">5.</span> ${OPEN_Q}`));
      const openTa = el("textarea", "write"); openTa.rows = 2; openTa.placeholder = "… samantala / sapagkat / subalit …";
      openItem.appendChild(openTa);
      openTa.oninput = upd;
      openItem.appendChild(el("div", "feedback"));
      sheet.appendChild(openItem);
      body.appendChild(sheet);
      body.appendChild(progress);
      const r = el("div", "btn-row");
      submit.onclick = () => showConfirm("Sigurado ka na ba sa iyong mga sagot? Hindi na ito mapapalitan pagkatapos ipasa.", grade);
      r.appendChild(submit); body.appendChild(r);

      function grade() {
        sheet.dataset.locked = "1"; submit.remove(); progress.remove();
        let score = 0;
        [...sheet.children].slice(0, QUIZ.length).forEach((item, i) => {
          const Q = QUIZ[i], os = item.querySelectorAll(".opt"), fb = item.querySelector(".feedback");
          os.forEach(o => { o.disabled = true; o.classList.remove("selected"); });
          if (picks[i] === Q.ans) { score++; os[Q.ans].classList.add("right"); fb.className = "feedback good"; fb.textContent = "✅ Tama!"; }
          else { os[picks[i]].classList.add("wrong"); os[Q.ans].classList.add("right"); fb.className = "feedback bad"; fb.innerHTML = `❌ Ang tamang sagot ay <b>${letters[Q.ans]}. ${Q.opts[Q.ans]}</b>`; }
        });
        const c = tambalanCheck(openTa.value);
        const fb5 = openItem.querySelector(".feedback");
        openTa.disabled = true;
        if (Object.values(c).every(Boolean)) { score++; fb5.className = "feedback good"; fb5.innerHTML = "✅ Tama! May dalawang ideya, angkop na pangatnig, malaking titik, at bantas."; }
        else {
          const kulang = [!c.ideya && "dalawang buong ideya", !c.pangatnig && "pangatnig (samantala, sapagkat, subalit)", !c.titik && "malaking titik sa simula", !c.bantas && "bantas sa dulo"].filter(Boolean).join(", ");
          fb5.className = "feedback bad"; fb5.innerHTML = `💡 Kulang pa: <b>${kulang}</b>. Halimbawa: <b>Nag-aral ako nang mabuti sapagkat may pagsusulit bukas.</b>`;
        }
        let stars = 1;
        if (score === 5) stars = 3; else if (score >= 3) stars = 2;
        const prev = parseInt(localStorage.getItem(K("stars")) || "0", 10);
        localStorage.setItem(K("stars"), String(Math.max(prev, stars)));
        localStorage.setItem(K("score"), String(score));
        setDone("test_done");
        if (window.WG) WG.lessonFinish(`w${WEEK_NUM}_d${DAY_NUM}`, stars);
        body.insertBefore(el("div", "result", `<div class="score">${score} / 5 ang tama!</div>
          <div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="sub-text">Susi sa Pagwawasto: 1 subalit · 2 samantala · 3 sapagkat · 4 Umuulan, subalit nagpatuloy ang programa. · 5 wastong pangungusap na nagpapakita ng tamang ugnayan ng ideya</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>samantala</b> = magkasabay, <b>sapagkat</b> = dahilan, <b>subalit</b> = pagsalungat.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Liham o Talata",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Gagamitin mo ang mga bagong pangatnig para magbahagi tungkol sa iyong <b>pamilya</b>, <b>pamayanan</b>, o <b>bansa</b>.");
      panuto(body, "📋 PANUTO", [
        "Gumawa ng <b>maikling liham</b> o <b>apat na pangungusap</b> tungkol sa pamilya, pamayanan, o bansa.",
        "Gamitin ang <b>samantala</b>, <b>sapagkat</b>, at <b>subalit</b>.",
      ]);
      body.appendChild(el("div", "task-help", `<div><b>🌱 Kung kailangan ng tulong</b> — gamitin ang simula: “Masaya ang aming pamilya sapagkat ______.” · “Nagluluto si Nanay samantalang ______.” · “Maliit ang aming bayan subalit ______.”</div>
        <div><b>🚀 Para sa hamon:</b> magdagdag ng <b>reaksiyon</b> sa isang kasalukuyang suliraning pampamayanan.</div>`));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const ta = el("textarea", "write"); ta.rows = 5; ta.placeholder = "(opsiyonal) Isulat dito ang liham o talata…"; ta.value = saved.text || "";
      body.appendChild(ta);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ta.value.trim() && !cb.checked) { showToast("Sumulat dito, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Natapos mo ang <b>Linggo 9</b>! Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Balik-Aral sa Suliranin at Solusyon", parts: [0] },
  { icon: "🔗", kicker: "Himpilan 2 · Aralin", title: "Samantala, Sapagkat, Subalit", parts: [1] },
  { icon: "📰", kicker: "Himpilan 3 · Pagsasanay", title: "Masaya sa Nayon at Pangkatang Paglikha", parts: [2, 3] },
  { icon: "📝", kicker: "Himpilan 4 · Gawain", title: "Talatang May Ugnayan", parts: [4, 5] },
  { icon: "🧠", kicker: "Himpilan 5 · Pagtataya", title: "Pagsusulit at Takdang-Aralin", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 4 — at ang buong Linggo 9!\nNatutuhan mo ang mga pangatnig na SAMANTALA, SAPAGKAT, at SUBALIT, at nakabuo ka ng TALATANG MAY UGNAYAN tungkol sa pamilya, pamayanan, o bansa. Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 9 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w9_d4" });
});
