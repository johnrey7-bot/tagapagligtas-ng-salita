// =====================================================================
// LINGGO 9 · ARAW 2 — "Si Tyra Gitara" (Pangatnig na at, ngunit, o at Tambalang Pangungusap)
// DLL Filipino 3 (MATATAG) — Ikalawang Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN:
//   1 Panimula     — balik-kuwento ("Bakit Maraming Mata ang Pinya"); salitang pangkayarian
//                    (at, ngunit, o sa mga kard); payak na pangungusap; layunin
//   2 Aralin       — tuklasin ang pangatnig sa sipi ng kuwento; gamit ng at/ngunit/o;
//                    imodelo ang tambalang pangungusap ("Si Niko ay nagbasa at si Miko ay gumuhit.")
//   3 Pagsasanay   — "Si Tyra Gitara" (teksto mula sa guro); pagdudugtong ng sugnay;
//                    pangkatang aplikasyon (Pangkat 1: o, Pangkat 2: at, Pangkat 3: ngunit)
//   4 Gawain       — malayang pagsulat na may checklist; "Tagapagbuo ng Tambalang Pangungusap"
//   5 Pagtataya    — pagsusulit (eksakto sa DLL: 1-A,2-C,3-B,4-A,5-bukas) + takdang-aralin
// =====================================================================

const WEEK_NUM = 9;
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
// NILALAMAN — LINGGO 9 · ARAW 2
// =====================================================================

// Balik-kuwento: mahahalagang pangyayari sa "Bakit Maraming Mata ang Pinya" (Araw 1)
const PINYA_EVENTS = [
  { t: "🎮 Ayaw tumulong ni Pinang sa gawaing-bahay." },
  { t: "🤒 Nagkasakit nang malubha si Aling Rosa." },
  { t: "❓ Tanong nang tanong si Pinang kung nasaan ang mga gamit." },
  { t: "💨 Naglaho si Pinang matapos ang hiling ng nanay." },
  { t: "🍍 Sumibol ang halamang may bungang maraming mata." },
];

// "Si Tyra Gitara" — teksto mula sa guro (eksakto)
const TYRA_TITLE = "Si Tyra Gitara";
const TYRA_TEXT = "Si Tyra ay mahilig magtugtog ng gitara. Umaga, hapon [[at]] gabi hindi siya nagsasawa. Kapag siya ay pagod siya ay naggigitara. Kapag siya ay masaya [[o]] malungkot, siya ay naggigitara. Kaya siya ay binansagang, Tyra Gitara.";

// Kahulugan ng bawat pangatnig
const PANGATNIG = {
  at:     { e: "➕", gamit: "nagdaragdag", cls: "pg-at" },
  ngunit: { e: "↔️", gamit: "nagsasalungat", cls: "pg-ngunit" },
  o:      { e: "🔀", gamit: "nagbibigay ng pagpipilian", cls: "pg-o" },
};

// I-tap ang mga PANGATNIG sa teksto. Sa text: [[salita]] = pangatnig (tama).
// Ang ibang salita ay maaari ring i-tap (mali) para masanay ang mata.
function findPangatnig(parent, cfg, onDone) {
  const box = el("div", "story tapwords");
  if (cfg.title) box.innerHTML = `<div class="story-title">${cfg.title}</div>`;
  let need = 0, found = 0;
  cfg.paras.forEach(p => {
    const para = el("p");
    // bawat salita ay nagiging button; [[ ]] ang tamang sagot
    const parts = p.split(/(\[\[.+?\]\])/g);
    parts.forEach(seg => {
      const m = seg.match(/^\[\[(.+)\]\]$/);
      if (m) { need++; para.insertAdjacentHTML("beforeend", `<button class="tw ok">${m[1]}</button>`); return; }
      seg.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { para.appendChild(document.createTextNode(w)); return; }
        const clean = w.replace(/[.,!?;:“”"]/g, "");
        if (!clean || (cfg.skip || []).includes(clean.toLowerCase())) { para.insertAdjacentHTML("beforeend", w); return; }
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
        showToast("Hindi iyan ang hinahanap. Hanapin ang salitang nag-uugnay: at, ngunit, o");
      }
    };
  });
}

// Tambalang pangungusap: i-tap ang PANGATNIG para bilugan; lalabas ang
// dalawang sugnay (asul = unang sugnay, berde = ikalawang sugnay).
// s: "Si Niko ay nagbasa at si Miko ay gumuhit." · pg: "at"
function markTambalan(parent, s, pg, onDone) {
  const wrap = el("div", "tb-wrap");
  const line = el("div", "tb-line");
  const words = s.split(" ");
  const pgIdx = words.findIndex(w => w.replace(/[.,?!]/g, "").toLowerCase() === pg);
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
        showToast("Hanapin ang PANGATNIG — ang salitang nag-uugnay sa dalawang ideya (at, ngunit, o).");
      }
    };
    line.appendChild(b);
  });
  wrap.appendChild(el("div", "sub-text", "👆 I-tap at <b>bilugan</b> ang <b>pangatnig</b>."));
  wrap.appendChild(line);
  parent.appendChild(wrap);
}

// Pagdugtungin ang mga piraso ng pangungusap gamit ang tamang pangatnig.
// items: [{ a: "unang sugnay", pg: "at", b: "ikalawang sugnay" }]
function joinSeries(parent, items, label, onDone) {
  let i = 0;
  const area = el("div"); parent.appendChild(area);
  const next = () => {
    area.innerHTML = "";
    const I = items[i];
    area.appendChild(el("div", "counter", `${label} ${i + 1} / ${items.length}`));
    const sent = el("div", "join-line", `<span class="jn s1">${I.a}</span> <span class="jn blank">____</span> <span class="jn s2">${I.b}</span>`);
    area.appendChild(sent);
    area.appendChild(el("div", "sub-text", "Aling pangatnig ang <b>angkop</b>? ➕ nagdaragdag · ↔️ nagsasalungat · 🔀 pagpipilian"));
    const row = el("div", "chips");
    ["at", "ngunit", "o"].forEach(p => {
      const c = el("button", "chip pg-chip " + PANGATNIG[p].cls, `${PANGATNIG[p].e} ${p}`);
      c.onclick = () => {
        if (row.dataset.done) return;
        if (p === I.pg) {
          row.dataset.done = "1"; sfx("correct");
          const bl = sent.querySelector(".blank"); bl.textContent = p; bl.className = "jn pg";
          c.classList.add("right");
          area.appendChild(el("div", "feedback good", `✅ Tama! Ang <b>${p}</b> ay <b>${PANGATNIG[p].gamit}</b>. ${I.ex || ""}`));
          i++;
          if (i < items.length) continueBtn(area, "Susunod ▶", next); else onDone();
        } else {
          sfx("wrong"); c.classList.add("wrong"); setTimeout(() => c.classList.remove("wrong"), 450);
          owlSay("nag-iisip", `Hmm, ang <b>${p}</b> ay <b>${PANGATNIG[p].gamit}</b>. Nagdaragdag ba, nagsasalungat, o nagbibigay ng pagpipilian ang ikalawang ideya?`);
        }
      };
      row.appendChild(c);
    });
    area.appendChild(row);
  };
  next();
}

// Checklist ng isang tambalang pangungusap (para sa pagsulat)
function tambalanCheck(text, want) {
  const t = text.trim();
  const words = t.split(/\s+/).filter(Boolean);
  const hasPg = want ? new RegExp(`(^|[\\s,])${want}(\\s)`, "i").test(t) : /(^|[\s,])(at|ngunit|o)\s/i.test(t);
  return {
    ideya: words.length >= 6 && hasPg,
    pangatnig: hasPg,
    titik: /^[A-ZÑ“"]/.test(t),
    bantas: /[.?!]["”]?$/.test(t),
  };
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pangatnig"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 2, icon: "🧑‍🏫", title: "Pangatnig at Tambalang Pangungusap",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano bumuo ng <b>tambalang pangungusap</b> — hakbang-hakbang! 🔗",
  steps: [
    { h: "Ano ang Tambalang Pangungusap?",
      html: "Ang <b>tambalang pangungusap</b> ay may <b>dalawang sugnay na nakapag-iisa</b> — bawat isa ay may <b>simuno</b> at <b>panaguri</b>. Pinag-uugnay sila ng <b>pangatnig</b>: <i>Si Niko ay nagbasa, <b>at</b> si Miko ay gumuhit.</i>" },
    { h: "Tatlong Pangatnig",
      cols: [
        { t: "➕ at", items: ["<b>nagdaragdag</b> ng ideya", "Si Ana ay nagbasa, <b>at</b> si Ben ay nagsulat."] },
        { t: "⚖️ ngunit", items: ["<b>nagsasalungat</b>", "Pagod si Lino, <b>ngunit</b> tinapos niya ang gawain."] },
        { t: "🔀 o", items: ["<b>pagpipilian</b>", "Maglalaro ba tayo, <b>o</b> magbabasa muna?"] },
      ] },
    { h: "Mga Hakbang sa Pagbuo",
      list: [
        "Isulat ang <b>unang sugnay</b> (may simuno at panaguri).",
        "Piliin ang <b>pangatnig</b> ayon sa ugnayan: dagdag, salungat, o pagpipilian.",
        "Isulat ang <b>ikalawang sugnay</b>.",
        "<b>Malaking titik</b> sa simula, <b>kuwit</b> bago ang pangatnig, at <b>bantas</b> sa dulo.",
      ] },
    { h: "Mga Halimbawa",
      ex: [
        { s: "Si Tyra ay tumugtog ng gitara, <mark>at</mark> si Lea ay umawit.", n: "<b>dagdag</b> na ideya" },
        { s: "Umuulan nang malakas, <mark>ngunit</mark> pumasok pa rin si Tyra.", n: "<b>salungat</b> sa inaasahan" },
      ] },
    { h: "Subukan Natin", q: "“Pagod na si Tyra, ____ nagpatuloy pa rin siya sa pagtugtog.”",
      opts: ["ngunit", "at", "o"], a: 0, ex: "Salungat sa inaasahan → <b>ngunit</b>.", hint: "Dagdag ba, salungat, o pagpipilian?" },
    { h: "Isa Pa!", q: "Alin ang <b>tambalang pangungusap</b>?",
      opts: ["Si Tyra ay tumugtog, at si Lea ay umawit.", "Ang gitara ni Tyra.", "Sa umaga at sa hapon."], a: 0, oneCol: true,
      ex: "May <b>dalawang sugnay</b> na may simuno at panaguri, pinag-ugnay ng <b>at</b>.", hint: "Alin ang may dalawang buong ideya?" },
  ],
  tandaan: "<b>Tambalang pangungusap</b> = dalawang sugnay na nakapag-iisa + pangatnig. <b>at</b> = dagdag · <b>ngunit</b> = salungat · <b>o</b> = pagpipilian.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🎸", t: "Si Tyra Gitara", d: "Mahilig maggitara si Tyra — <b>umaga, hapon, at gabi</b>. Masaya man o malungkot, siya ay naggigitara." },
    { icon: "🔗", t: "Pangatnig", d: "<b>at</b> (dagdag) · <b>ngunit</b> (salungat) · <b>o</b> (pagpipilian)" },
    { icon: "🧩", t: "Sugnay na Nakapag-iisa", d: "May <b>simuno</b> at <b>panaguri</b> — buong ideya." },
    { icon: "📝", t: "Tambalang Pangungusap", d: "Dalawang sugnay na nakapag-iisa na pinag-ugnay ng pangatnig." },
  ],
  qs: [
    { q: "Ano ang hilig ni Tyra?", opts: ["Tumugtog ng gitara", "Magluto", "Magbasa ng aklat"], a: 0, ex: "Kaya siya tinawag na <b>Tyra Gitara</b>." },
    { q: "“Gusto mo ba ng gatas ____ juice?”", opts: ["o", "at", "ngunit"], a: 0, ex: "Pagpipilian → <b>o</b>." },
    { q: "“Masipag si Ana, ____ matulungin pa siya.”", opts: ["at", "ngunit", "o"], a: 0, ex: "Dagdag na ideya → <b>at</b>." },
    { q: "Ano ang dapat taglay ng bawat sugnay na nakapag-iisa?", oneCol: true, opts: ["Simuno at panaguri", "Pangatnig lamang", "Tandang pananong"], a: 0,
      ex: "May <b>simuno</b> at <b>panaguri</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Balik-Kuwento at Salitang Pangkayarian",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 <b>Balik-kuwento</b> muna tayo. Naaalala mo pa ba ang <b>“Bakit Maraming Mata ang Pinya”</b>? Ayusin ang mahahalagang pangyayari! 🍍");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: PINYA_EVENTS, hint: "Ano ang ugali ni Pinang sa simula ng kuwento?",
            done: "🎉 Tama! Naaalala mo pa ang kuwento!" }, () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tingnan ang mga <b>salitang ito</b> sa mga kard. Madalas natin itong makita sa mga pangungusap! I-tap ang bawat kard. 🃏");
          flipCards(b, [
            { big: "➕", t: "AT", back: "<b>Si Pinang at si Aling Rosa</b><br><i>Nag-uugnay ng dalawang salita o ideya.</i>" },
            { big: "↔️", t: "NGUNIT", back: "<b>Narinig ni Pinang, ngunit nagkunwari siya.</b><br><i>Nag-uugnay ng magkasalungat na ideya.</i>" },
            { big: "🔀", t: "O", back: "<b>Mangga o pinya?</b><br><i>Nag-uugnay ng mga pagpipilian.</i>" },
          ], () => {
            say(b, "owl", "masaya", "Ngayon, <b>bumuo ng payak na pangungusap</b> tungkol sa larawan! I-tap ang mga salita ayon sa tamang ayos.");
            b.appendChild(el("div", "note", "🎨 Sa klase, maaaring <b>pumili</b>, <b>magturo</b>, <b>magsalita</b>, o <b>magsulat</b> ang mag-aaral — ayon sa kaniyang kakayahan."));
            sentenceBuilder(b, [
              { emoji: "🍍😋", word: "pinya", tiles: ["Masarap", "ang", "pinya."] },
              { emoji: "👩‍👧💛", word: "nanay", tiles: ["Mahal", "ko", "ang", "aking", "nanay."] },
            ], () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Gagamitin natin ang at, ngunit, at o para bumuo ng tambalang pangungusap tungkol sa sarili at bansa.</b>” 🔗"));
          const ul = el("ul", "obj-list");
          [
            "🔍 Matutukoy ang mga pangatnig na <b>at</b>, <b>ngunit</b>, at <b>o</b> sa mga pangungusap.",
            "✂️ Matutukoy ang <b>dalawang sugnay na nakapag-iisa</b> sa isang <b>tambalang pangungusap</b>.",
            "💡 Maipaliliwanag ang gamit ng <b>at</b> bilang pagdaragdag, <b>ngunit</b> bilang pagsalungat, at <b>o</b> bilang pagpili.",
            "✍️ Makabubuo ng <b>tatlong wastong tambalang pangungusap</b> tungkol sa <b>sarili at bansa</b>.",
            "🗣️ Mababasa at maisusulat nang <b>malinaw</b> ang mga nabuong pangungusap.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔍", kicker: "Pagtuklas", title: "Tuklasin ang Pangatnig",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Balikan natin ang <b>teksto</b>. Hanapin at i-tap ang mga <b>salitang nag-uugnay</b> ng dalawang salita o ideya! 🔗");
          why(b, "Ang mga salitang ito ay tinatawag na <b>pangatnig</b>. Sila ang “<b>pandikit</b>” ng mga salita at ideya sa pangungusap.");
          findPangatnig(b, {
            title: "📜 Sipi mula sa “Bakit Maraming Mata ang Pinya”",
            paras: [
              "Siya ang nagluluto, naglalaba, [[at]] naglilinis ng kanilang bahay.",
              "Narinig ito ni Pinang, [[ngunit]] nagkunwari siyang hindi naririnig ang utos.",
              "Maglalaro ba si Pinang, [[o]] tutulong siya kay Nanay?",
            ],
            done: "🎉 Nahanap mo ang tatlong pangatnig: <b>at</b>, <b>ngunit</b>, at <b>o</b>!",
          }, () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "Ano ang <b>gamit</b> ng bawat pangatnig? Tandaan ito!");
          b.appendChild(el("div", "pg-cards", Object.entries(PANGATNIG).map(([k, P]) =>
            `<div class="pg-card ${P.cls}"><div class="pg-e">${P.e}</div><div class="pg-w">${k}</div><div class="pg-g">${P.gamit}</div></div>`).join("")));
          mcqSeries(b, [
            { pre: "🍍 Masarap ang pinya <u>at</u> matamis ang mangga.", q: "Ano ang gamit ng <b>at</b> sa pangungusap?", opts: ["nagdaragdag", "nagsasalungat", "nagbibigay ng pagpipilian"], a: 0, ex: "Ang <b>at</b> ay <b>nagdaragdag</b> ng isa pang ideya." },
            { pre: "🌧️ Umulan nang malakas, <u>ngunit</u> pumasok pa rin kami.", q: "Ano ang gamit ng <b>ngunit</b>?", opts: ["nagsasalungat", "nagdaragdag", "nagbibigay ng pagpipilian"], a: 0, ex: "Ang <b>ngunit</b> ay <b>nagsasalungat</b> — magkaiba ang dalawang ideya." },
            { pre: "🧃 Gusto mo ba ng gatas <u>o</u> juice?", q: "Ano ang gamit ng <b>o</b>?", opts: ["nagbibigay ng pagpipilian", "nagdaragdag", "nagsasalungat"], a: 0, ex: "Ang <b>o</b> ay <b>nagbibigay ng pagpipilian</b>." },
          ], "Pangatnig", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "✂️", kicker: "Pagmomodelo", title: "Ang Tambalang Pangungusap",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ito ang isang <b>tambalang pangungusap</b>: may <b>dalawang sugnay na nakapag-iisa</b> na pinag-uugnay ng <b>pangatnig</b>. 🧩");
          b.appendChild(el("div", "def-card", "🧩 <b>TAMBALANG PANGUNGUSAP</b> = <span class='s1'>sugnay na nakapag-iisa</span> + <b>pangatnig</b> + <span class='s2'>sugnay na nakapag-iisa</span>"));
          b.appendChild(el("div", "note", "💡 Ang <b>sugnay na nakapag-iisa</b> ay may <b>buong diwa</b> — may <b>simuno</b> at <b>panaguri</b>, kaya maaari itong tumayong mag-isa."));
          markTambalan(b, "Si Niko ay nagbasa at si Miko ay gumuhit.", "at", () => {
            owlSay("natatawa", "Tama! 🎉 Ang <b>at</b> ang pangatnig. Hinati nito ang pangungusap sa <b>dalawang sugnay</b>.");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, tukuyin ang <b>simuno</b> at <b>panaguri</b> sa <b>bawat sugnay</b>!");
          b.appendChild(el("span", "group-badge", "🔵 Unang sugnay"));
          simunoTask(b, { chunks: ["Si Niko", "ay nagbasa"], ans: 0, ex: "Ang <b>ay nagbasa</b> ang <b>panaguri</b>." }, () => {
            b.appendChild(el("span", "group-badge", "🟢 Ikalawang sugnay"));
            simunoTask(b, { chunks: ["si Miko", "ay gumuhit."], ans: 0, ex: "Ang <b>ay gumuhit</b> ang <b>panaguri</b>." }, () => {
              b.appendChild(el("div", "remember-card", `
                <div>✅ Bawat sugnay ay may <b>simuno</b> at <b>panaguri</b> — kaya ito ay <b>nakapag-iisa</b>.</div>
                <div>🔠 Nagsisimula ang pangungusap sa <b>malaking titik</b> (<b>S</b>i Niko…) at nagtatapos sa <b>bantas</b> (<b>.</b> ? !).</div>`));
              done();
            });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "🎸", kicker: "Gabay na Pagsasanay", title: TYRA_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang <b>“Si Tyra Gitara.”</b> 🎸 Pagkatapos, i-tap ang mga <b>pangatnig</b> sa teksto!");
          // "Kapag" at "Kaya" ay pangatnig din, ngunit hindi pokus ngayon — hindi ito maaaring i-tap.
          findPangatnig(b, { title: `🎸 ${TYRA_TITLE}`, paras: [TYRA_TEXT], skip: ["kapag", "kaya"], done: "🎉 Nahanap mo ang mga pangatnig sa kuwento: <b>at</b> at <b>o</b>!" }, () => {
            b.appendChild(el("div", "note", "🗣️ Basahin muli nang <b>sabay-sabay</b>, may tamang <b>bilis</b> at <b>damdamin</b>."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Pagdugtungin</b> ang mga piraso ng pangungusap gamit ang <b>at</b>, <b>ngunit</b>, o <b>o</b>! Tingnan ang mga kulay: <b>asul</b> = unang sugnay, <b>berde</b> = ikalawang sugnay.");
          joinSeries(b, [
            { a: "Mahilig maggitara si Tyra,", pg: "at", b: "mahilig din siyang kumanta.", ex: "Dinagdagan ang ideya." },
            { a: "Pagod na si Tyra,", pg: "ngunit", b: "naggigitara pa rin siya.", ex: "Magkasalungat ang pagod at ang patuloy na paggigitara." },
            { a: "Maggigitara ba si Tyra,", pg: "o", b: "matutulog na siya?", ex: "Dalawang pagpipilian." },
            { a: "Masaya si Tyra,", pg: "at", b: "masaya rin ang kaniyang pamilya.", ex: "Dinagdagan ang ideya." },
          ], "Pangungusap", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "👥", kicker: "Pangkatang Aplikasyon", title: "Bumuo sa Pangkat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Aplikasyon!</b> 👥 Bawat pangkat ay bubuo ng tambalang pangungusap gamit ang kanilang <b>pangatnig</b>. Ayusin ang mga kard!");
          b.appendChild(el("div", "task-help", `<div><b>👥 Pangkat 1:</b> gamit ang <b>o</b> · <b>Pangkat 2:</b> gamit ang <b>at</b> · <b>Pangkat 3:</b> gamit ang <b>ngunit</b></div>`));
          sentenceBuilder(b, [
            { emoji: "👥1 💃🪑", word: "o", tiles: ["Sasali", "ka", "ba", "sa", "sayaw,", "o", "manonood", "ka", "na", "lang?"] },
            { emoji: "👥2 🧹🌱", word: "at", tiles: ["Si", "Lara", "ay", "nagwalis,", "at", "si", "Leo", "ay", "nagdilig."] },
            { emoji: "👥3 🌧️🎒", word: "ngunit", tiles: ["Umulan", "nang", "malakas,", "ngunit", "pumasok", "pa", "rin", "kami."] },
          ], () => {
            say(b, "owl", "nag-iisip", "Basahin nang <b>sabay-sabay</b>! Ngayon, <b>bilugan</b> ang pangatnig para makita ang <b>dalawang sugnay</b>.");
            markTambalan(b, "Umulan nang malakas, ngunit pumasok pa rin kami.", "ngunit", () => {
              b.appendChild(el("div", "note", "🗣️ Ipatukoy sa kaklase ang <b>dalawang sugnay</b> ng bawat pangungusap na nabuo ng pangkat."));
              done();
            });
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "✍️", kicker: "Malayang Pagsulat", title: "Tatlong Tambalang Pangungusap",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Malayang Pagsulat!</b> ✍️ Bumuo ng <b>tatlong tambalang pangungusap</b> tungkol sa <b>sariling karanasan</b> at isang <b>lugar o bagay na ipinagmamalaki sa Pilipinas</b>. 🇵🇭");
      why(body, "Ginagamit mo ang pangatnig para <b>ipahayag ang sariling ideya</b> — at naipagmamalaki mo pa ang ating bansa!");
      body.appendChild(el("div", "task-help", `<div><b>💡 Halimbawa:</b> “Pumunta kami sa Boracay, <u>at</u> naligo kami sa dagat.” · “Maliit ang Pilipinas, <u>ngunit</u> maganda ito.” · “Kakain ka ba ng adobo, <u>o</u> sinigang ang gusto mo?”</div>
        <div><b>🤝 Kung nahihirapang sumulat:</b> maaaring <b>magdikta</b> sa guro o kapareha.</div>`));
      const WANT = ["at", "ngunit", "o"];
      const tas = WANT.map(p => {
        const box = el("div", "tb-write");
        box.innerHTML = `<div class="tb-label ${PANGATNIG[p].cls}">${PANGATNIG[p].e} Gamit ang <b>${p}</b></div>`;
        const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = `… , ${p} …`;
        const chk = el("div", "tb-checklist");
        box.appendChild(ta); box.appendChild(chk);
        const upd = () => {
          const c = tambalanCheck(ta.value, p);
          chk.innerHTML = [["ideya", "Dalawang buong ideya"], ["pangatnig", `May “${p}”`], ["titik", "Malaking titik"], ["bantas", "May bantas sa dulo"]]
            .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
          return Object.values(c).every(Boolean);
        };
        ta.oninput = upd; upd();
        body.appendChild(box);
        return { ta, upd };
      });
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Isinulat namin ito sa papel / nagdikta sa guro o kapareha`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      body.appendChild(el("div", "note", "📣 <b>Pagbabahagi at pagwawasto:</b> Babasahin ng ilang mag-aaral ang kanilang sagot nang may <b>tamang bilis at damdamin</b>. Gamitin ang <b>checklist</b> sa bawat pangungusap."));
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking mga pangungusap");
      btn.onclick = () => {
        const allOk = tas.every(t => t.upd());
        if (!allOk && !cb.checked) { showToast("Tapusin ang checklist ng tatlong pangungusap, o lagyan ng tsek kung nasa papel."); return; }
        localStorage.setItem(K("pagsulat"), JSON.stringify({ d: tas.map(t => t.ta.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; tas.forEach(t => t.ta.disabled = true); cb.disabled = true;
        owlSay("natatawa", "Napakahusay! 🎉 Nakabuo ka ng <b>tambalang pangungusap</b> tungkol sa sarili at bansa!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🧱", kicker: "Gawain", title: "Tagapagbuo ng Tambalang Pangungusap",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Gawain: Tagapagbuo ng Tambalang Pangungusap!</b> 🧱 Tingnan ang larawan at <b>ayusin muna ang mga kard</b>: isa na may <b>at</b>, isa na may <b>ngunit</b>, at isa na may <b>o</b>.");
          b.appendChild(el("div", "note", "🤝 Maaaring <b>ayusin muna ang mga kard</b>, <b>magdikta</b>, o <b>makipagtulungan sa kapareha</b> bago magsulat."));
          sentenceBuilder(b, [
            { emoji: "🏖️🐠", word: "at", tiles: ["Maganda", "ang", "dagat,", "at", "malinis", "ang", "buhangin."] },
            { emoji: "🌋☁️", word: "ngunit", tiles: ["Mataas", "ang", "bulkan,", "ngunit", "inakyat", "namin", "ito."] },
            { emoji: "🥭🍍", word: "o", tiles: ["Mangga", "ba", "ang", "gusto", "mo,", "o", "pinya?"] },
          ], () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, <b>bilugan ang pangatnig</b> para <b>masalungguhitan</b> ang dalawang sugnay!");
          const S = [
            ["Maganda ang dagat, at malinis ang buhangin.", "at"],
            ["Mataas ang bulkan, ngunit inakyat namin ito.", "ngunit"],
            ["Mangga ba ang gusto mo, o pinya?", "o"],
          ];
          let k = 0;
          const nextOne = () => {
            if (k >= S.length) {
              const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Isinulat din namin ang tatlong pangungusap sa papel`);
              b.appendChild(chk);
              doneButton(b, "✅ Tapos na ang Gawain", () => { setDone("gawain_done"); owlSay("natatawa", "Mahusay na tagapagbuo! 🧱🎉"); done(); });
              return;
            }
            const [s, p] = S[k++];
            markTambalan(b, s, p, nextOne);
          };
          nextOne();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-A (at), 2-C (o), 3-B (ngunit),
      // 4-A, 5-tanggapin ang pangungusap na may dalawang buong ideya at wastong pangatnig at bantas.
      const QUIZ = [
        { q: "Ano ang pangatnig sa “Si Nena at Ina ay pumunta sa palaruan”?", opts: ["at", "ay", "sa"], ans: 0 },
        { q: "Piliin ang angkop: “Nais mo bang mangga ____ pinya?”", opts: ["ngunit", "at", "o"], ans: 2 },
        { q: "Piliin ang angkop: “Pagod si Lino, ____ tinapos niya ang gawain.”", opts: ["o", "ngunit", "at"], ans: 1 },
        { q: "Alin ang may dalawang sugnay na nakapag-iisa?", opts: ["Si Ana ay nagbasa, at si Ben ay nagsulat.", "Ang masayang bata.", "Sa silid-aralan."], ans: 0 },
      ];
      const OPEN_Q = "Bumuo ng isang tambalang pangungusap gamit ang alinman sa at, ngunit, o.";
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
      const openTa = el("textarea", "write"); openTa.rows = 2; openTa.placeholder = "… , at / ngunit / o …";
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
        // Bilang 5: dalawang buong ideya + wastong pangatnig + malaking titik at bantas
        const c = tambalanCheck(openTa.value);
        const fb5 = openItem.querySelector(".feedback");
        openTa.disabled = true;
        if (Object.values(c).every(Boolean)) { score++; fb5.className = "feedback good"; fb5.innerHTML = "✅ Tama! May dalawang buong ideya, pangatnig, malaking titik, at bantas."; }
        else {
          const kulang = [!c.ideya && "dalawang buong ideya", !c.pangatnig && "pangatnig (at, ngunit, o)", !c.titik && "malaking titik sa simula", !c.bantas && "bantas sa dulo"].filter(Boolean).join(", ");
          fb5.className = "feedback bad"; fb5.innerHTML = `💡 Kulang pa: <b>${kulang}</b>. Halimbawa: <b>Pagod si Lino, ngunit tinapos niya ang gawain.</b>`;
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
          <div class="sub-text">Susi sa Pagwawasto: 1 at · 2 o · 3 ngunit · 4 Si Ana ay nagbasa, at si Ben ay nagsulat. · 5 pangungusap na may dalawang buong ideya at wastong pangatnig at bantas</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>at</b> = nagdaragdag, <b>ngunit</b> = nagsasalungat, <b>o</b> = pagpipilian.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Pangatnig sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Makikita mo na ang <b>at</b>, <b>ngunit</b>, at <b>o</b> ay nasa paligid lang — sa aklat, poster, at maging sa usapan sa bahay!");
      panuto(body, "📋 PANUTO", [
        "Maghanap ng <b>tatlong pangungusap</b> sa <b>aklat</b>, <b>poster</b>, o <b>usapan sa bahay</b> na may <b>at</b>, <b>ngunit</b>, o <b>o</b>.",
        "<b>Kopyahin</b> o <b>sabihin</b> ang mga ito.",
        "<b>Bilugan</b> ang pangatnig at tukuyin ang <b>dalawang ideya</b>.",
      ]);
      body.appendChild(el("div", "task-help", `<div><b>🌱 Kung kailangan ng tulong:</b> pagparesin muna ang mga <b>kalahating pangungusap</b>.</div>
        <div><b>🚀 Kung handa na sa hamon:</b> bumuo ng <b>sariling halimbawa</b>!</div>`));
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = [1, 2, 3].map(n => {
        const box = el("div", "go-box wide", `<div class="go-k">📝 Pangungusap ${n}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal) Kopyahin dito ang pangungusap"; t.value = (saved.d || [])[n - 1] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!ins.some(t => t.value.trim()) && !cb.checked) { showToast("Isulat kahit isang pangungusap, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>at</b> ➕, <b>ngunit</b> ↔️, <b>o</b> 🔀. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Balik-Kuwento at Salitang Pangkayarian", parts: [0] },
  { icon: "🔗", kicker: "Himpilan 2 · Aralin", title: "Ang Pangatnig at Tambalang Pangungusap", parts: [1, 2] },
  { icon: "🎸", kicker: "Himpilan 3 · Pagsasanay", title: "Si Tyra Gitara at Pangkatang Aplikasyon", parts: [3, 4] },
  { icon: "🧱", kicker: "Himpilan 4 · Gawain", title: "Tagapagbuo ng Tambalang Pangungusap", parts: [5, 6] },
  { icon: "🧠", kicker: "Himpilan 5 · Pagtataya", title: "Pagsusulit at Takdang-Aralin", parts: [7, 8] },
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
    showPopup("🎉 Tapos na ang Araw 2!\nNatutuhan mo ang mga PANGATNIG na at, ngunit, at o — at nakabuo ka ng TAMBALANG PANGUNGUSAP tungkol sa sarili at bansa! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 9 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w9_d2" });
});
