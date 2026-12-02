// =====================================================================
// LINGGO 9 · ARAW 1 — "Bakit Maraming Mata ang Pinya" (Katangian ng Tauhan)
// DLL Filipino 3 (MATATAG) — Unang Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN:
//   1 Panimula    — balik-aral sa dinaglat (Bb., Dr., Kap.); Hulaan sa Larawan (pinya); layunin
//   2 Pagbasa     — mahahalagang salita (malubha, naglaho, sumibol, natagpuan, pasalin-salin);
//                   high frequency words (nanay, mata, isang daan); kuwentong-bayan na may
//                   paghinto + gabay na pag-unawa
//   3 Aralin      — tsart na Kilos o Salita → Pahiwatig → Katangian + ebidensiya;
//                   pagsasanay sa tatlong pangkat (may pamantayan)
//   4 Gawain      — maglapat at magmuni + mabilisang tsek; "Detektib ng Katangian"
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-C,3-A,4-B,5-bukas) + takdang-aralin
// =====================================================================
// =====================================================================

const WEEK_NUM = 9;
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
// NILALAMAN — LINGGO 9 · ARAW 1
// =====================================================================

// ---------------------------------------------------------------------
// "Bakit Maraming Mata ang Pinya" — kuwentong-bayan (muling pagsasalaysay
// para sa Baitang 3; PALITAN ng opisyal na teksto ng guro kapag mayroon na).
// Hinati sa mga bahagi para sa gabay na pagbasa (echo / group reading).
// ---------------------------------------------------------------------
const STORY_TITLE = "Bakit Maraming Mata ang Pinya";
const STORY_PARTS = [
  { art: "🏡👩‍👧🌾", tag: "SIMULA",
    text: "Noong unang panahon, sa isang tahimik na nayon, nakatira ang mag-inang si <b>Aling Rosa</b> at ang kaniyang nag-iisang anak na si <b>Pinang</b>. Mahal na mahal ni <b>nanay</b> si Pinang. Siya ang nagluluto, naglalaba, at naglilinis ng kanilang bahay.<br><br>Ngunit ayaw tumulong ni Pinang sa gawaing-bahay. Buong araw lamang siyang naglalaro at nagpapahinga. Kapag inuutusan siya, lagi niyang sinasabi, “Mamaya na po, <b>Nanay</b>.”",
    stop: { q: "🛑 <b>Huminto muna!</b> Sino ang mga <b>pangunahing tauhan</b> ng kuwento?", opts: ["Si Pinang at ang kaniyang nanay na si Aling Rosa", "Si Pinang at ang kaniyang guro", "Si Aling Rosa at ang kapitbahay"], a: 0,
            ex: "Umiikot ang kuwento kay <b>Pinang</b> at sa kaniyang <b>nanay</b> na si <b>Aling Rosa</b>." } },

  { art: "🤒🛏️🍲", tag: "GITNA",
    text: "Isang araw, nagkasakit nang <b>malubha</b> si Aling Rosa. Nanghihina siya at hindi na makabangon sa higaan. Kahit may sakit, inaalala pa rin niya ang anak. “Pinang, anak, kumain ka na ba?” mahinang tanong niya.<br><br>“Pinang, pakiluto mo nga ako ng lugaw,” pakiusap ng nanay. Narinig ito ni Pinang, ngunit <b>nagkunwari siyang hindi naririnig ang utos</b>. Nagpatuloy lamang siya sa paglalaro ng manika.",
    stop: { q: "🛑 “<i>Nagkunwari siyang hindi naririnig ang utos.</i>” Anong <b>katangian</b> ni Pinang ang ipinapakita nito?", opts: ["hindi masunurin", "masunurin", "matulungin"], a: 0,
            ex: "Ang pahiwatig: <b>hindi siya sumunod</b> sa utos ng nanay — kaya siya ay <b>hindi masunurin</b> (tamad o suwail)." } },

  { art: "🥄❓🔍", tag: "GITNA",
    text: "Nang mapilitan, pumunta si Pinang sa kusina. Ngunit hindi siya marunong maghanap. “Nay, nasaan po ang kaldero?” “Nay, nasaan po ang sandok?” “Nay, nasaan po ang bigas?” sunod-sunod niyang tanong.<br><br>Kahit nasa harap lamang niya ang mga bagay, hindi niya ito makita dahil hindi siya tumitingin nang mabuti. Halos <b>isang daan</b> na yata ang tanong ni Pinang! Pagod na pagod na ang may-sakit na nanay sa kasasagot." },

  { art: "😣💬👀", tag: "GITNA",
    text: "Sa sobrang pagod at sama ng loob, napasigaw si Aling Rosa: “Naku, Pinang! Sana’y magkaroon ka ng <b>maraming mata</b> para makita mo ang lahat ng hinahanap mo!”<br><br>Biglang tumahimik ang buong bahay. Nang lumingon si Aling Rosa, wala na si Pinang. Bigla na lamang siyang <b>naglaho</b>!",
    stop: { q: "🛑 Ano ang naging <b>bunga</b> ng kilos ni Pinang?", opts: ["Naglaho si Pinang matapos ang hiling ng nanay", "Nagluto si Pinang ng masarap na lugaw", "Umalis si Pinang para maglaro sa labas"], a: 0,
            ex: "Dahil sa paulit-ulit na pagtatanong at hindi paghahanap nang mabuti, <b>naglaho</b> si Pinang." } },

  { art: "🔎🌱🍍", tag: "GITNA",
    text: "Nang gumaling si Aling Rosa, hinanap niya si Pinang sa buong nayon. Tumulong pa ang mga kapitbahay, ngunit hindi nila <b>natagpuan</b> ang bata. Labis na nalungkot ang nanay.<br><br>Makalipas ang ilang araw, may napansin si Aling Rosa sa kanilang bakuran. May <b>sumibol</b> na kakaibang halaman! Nang lumaki ito, nagkaroon ito ng bungang hugis-ulo na napapalibutan ng napakaraming “<b>mata</b>.”",
    stop: { q: "🛑 Ano ang <b>sumibol</b> sa bakuran ni Aling Rosa?", opts: ["Isang kakaibang halaman na may bungang maraming mata", "Isang malaking puno ng mangga", "Maraming pulang rosas"], a: 0,
            ex: "May <b>sumibol</b> (tumubo) na halaman na ang bunga ay may <b>maraming mata</b>." } },

  { art: "🍍💛📜", tag: "WAKAS",
    text: "Naalala ni Aling Rosa ang kaniyang sinabi. “Pinang, anak, ikaw ba iyan?” umiiyak niyang tanong. Inalagaan niyang mabuti ang halaman na para bang ito ang kaniyang anak.<br><br>Tinawag ng mga tao ang bunga na “<b>pinya</b>,” mula sa pangalang Pinang. Hanggang ngayon, <b>pasalin-salin</b> sa bawat henerasyon ang kuwentong ito — upang ipaalala sa mga bata na <b>sumunod sa magulang</b>, <b>maging masipag</b>, at <b>tumingin nang mabuti</b> bago magtanong.",
    stop: { q: "🛑 Ano ang <b>aral</b> ng kuwento?", opts: ["Sumunod sa magulang at maging masipag", "Maglaro nang buong araw", "Huwag tumulong sa gawaing-bahay"], a: 0,
            ex: "Ang kuwento ay tungkol sa <b>pagsunod</b>, <b>kasipagan</b>, at <b>pagmamahal sa magulang</b>." } },
];
const STORY_EVENTS = [
  { t: "🎮 Ayaw tumulong ni Pinang sa gawaing-bahay." },
  { t: "🤒 Nagkasakit nang malubha si Aling Rosa." },
  { t: "❓ Tanong nang tanong si Pinang kung nasaan ang mga gamit." },
  { t: "💨 Naglaho si Pinang matapos ang hiling ng nanay." },
  { t: "🍍 Sumibol ang halamang may bungang maraming mata." },
];

function storyReader(parent, onEnd) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const part = () => {
    holder.innerHTML = "";
    const P = STORY_PARTS[i];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">Kuwentong-bayan</div>`;
    st.innerHTML += `<span class="group-badge">📖 Bahagi ${i + 1} / ${STORY_PARTS.length}</span>
      <div class="part-tag t-${P.tag.toLowerCase()}">${P.tag}</div>
      <div class="story-art">${P.art}</div><p>${P.text}</p>`;
    holder.appendChild(st);
    const next = () => {
      if (i < STORY_PARTS.length - 1) continueBtn(holder, "Susunod na Bahagi ▶", () => { i++; part(); });
      else onEnd();
    };
    if (P.stop) {
      owlSay("nag-iisip", "🛑 Huminto tayo sandali at sagutin ang tanong!");
      mcq(holder, { q: P.stop.q, oneCol: true, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay("masaya", "Basahin nang malakas, may <b>tatas</b> at <b>damdamin</b>! 📖");
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Isang hanay ng tsart: Kilos o Salita → Pahiwatig → Katangian
function kpkRow(parent, R, onDone) {
  const card = el("div", "kpk-card");
  card.innerHTML = `<div class="kpk-kilos"><span class="kpk-lbl">🎬 KILOS O SALITA</span>${R.kilos}</div>`;
  parent.appendChild(card);
  detailOrganizer(card, [
    { k: "👀 PAHIWATIG", wide: true, opts: R.pahiwatig, a: 0 },
    { k: "⭐ KATANGIAN", wide: true, opts: R.katangian, a: 0 },
  ], () => {
    card.classList.add("done");
    owlSay("natatawa", `✅ Tama! ${R.ex}`);
    onDone();
  });
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Pinya"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 4, icon: "🧑‍🏫", title: "Paano Tukuyin ang Katangian ng Tauhan?",
  intro: "Pag-aralan natin nang <b>mabuti</b> kung paano tukuyin ang <b>katangian</b> ng tauhan — hakbang-hakbang! 🔎",
  steps: [
    { h: "Ano ang Katangian?",
      html: "Ang <b>katangian</b> ay ang <b>ugali</b> ng tauhan — masipag, tamad, mapagmahal, masunurin. Madalas, <b>hindi ito sinasabi</b> nang tuwiran. Hinuhulaan natin ito mula sa kaniyang <b>kilos o salita</b> — ang tinatawag na <b>pahiwatig</b>." },
    { h: "Kilos → Pahiwatig → Katangian",
      cols: [
        { t: "🏃 Kilos o Salita", items: ["Nagkunwaring hindi naririnig ang utos."] },
        { t: "🔎 Pahiwatig", items: ["Ayaw niyang sumunod."] },
        { t: "🏷️ Katangian", items: ["<b>hindi masunurin</b>"] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Basahin ang bahagi ng kuwento.",
        "Hanapin ang <b>ginawa o sinabi</b> ng tauhan.",
        "Itanong: <b>Ano ang ipinakikita nito tungkol sa kaniyang ugali?</b>",
        "<b>Pangalanan</b> ang katangian.",
        "Ibigay ang <b>ebidensiya</b> mula sa teksto.",
      ] },
    { h: "Mga Halimbawa mula sa Kuwento",
      ex: [
        { s: "“Nay, nasaan po ang kaldero? …ang sandok? …ang bigas?” — <mark>kahit nasa harap lamang niya</mark> ang mga ito.", n: "Hindi naghahanap nang mabuti → <b>tamad</b> si Pinang" },
        { s: "Kahit may sakit, <mark>inaalala pa rin niya ang anak</mark>.", n: "<b>mapagmahal</b> si Aling Rosa" },
      ] },
    { h: "Subukan Natin", q: "“Inayos ni Ben ang kalat kahit walang nag-utos.” Anong <b>katangian</b> ang ipinakita niya?",
      opts: ["responsable", "tamad", "makulit"], a: 0,
      ex: "Ginawa niya ang tama kahit walang utos — <b>responsable</b>.", hint: "Mabuti ba o hindi ang ginawa ni Ben?" },
  ],
  tandaan: "<b>Kilos o salita</b> → <b>pahiwatig</b> → <b>katangian</b>. Laging magbigay ng <b>ebidensiya</b> mula sa teksto!",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🍍", t: "Bakit Maraming Mata ang Pinya", d: "Hindi naghahanap nang mabuti si <b>Pinang</b>. Napasigaw si Aling Rosa: “Sana'y magkaroon ka ng <b>maraming mata</b>!” — at may tumubong <b>pinya</b> sa bakuran." },
    { icon: "🏷️", t: "Katangian", d: "Ang <b>ugali</b> ng tauhan.", ex: "tamad, mapagmahal, masunurin" },
    { icon: "🔎", t: "Pahiwatig", d: "Ang <b>kilos o salita</b> na nagpapakita ng katangian." },
    { icon: "📎", t: "Ebidensiya", d: "Ang <b>patunay</b> mula sa teksto." },
    { icon: "💡", t: "Aral", d: "<b>Sumunod</b> at <b>tumulong</b> sa magulang." },
  ],
  qs: [
    { q: "Ano ang nasabi ni Aling Rosa nang siya ay mapagod?", oneCol: true,
      opts: ["“Sana'y magkaroon ka ng maraming mata!”", "“Umalis ka na rito!”", "“Matulog ka na, anak.”"], a: 0, ex: "Iyon ang naging simula ng <b>pinya</b>." },
    { q: "Saan nagmula ang pangalang “pinya”?", opts: ["Sa pangalang Pinang", "Sa bayan ng Pina", "Sa salitang pino"], a: 0, ex: "Mula sa pangalan ni <b>Pinang</b>." },
    { q: "“Agad na sumunod si Lito nang tawagin ng ina.” Anong katangian?", opts: ["masunurin", "suwail", "tamad"], a: 0, ex: "Agad siyang sumunod — <b>masunurin</b>." },
    { q: "Ano ang aral ng kuwento?", oneCol: true, opts: ["Sumunod at tumulong sa magulang", "Huwag nang maghanap ng gamit", "Matulog nang maaga"], a: 0,
      ex: "Ang <b>pagsunod at pagtulong</b> sa magulang." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Balik-aral at Hulaan sa Larawan", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuwago</b>, ang inyong guro ngayong <b>Linggo 9</b>. <b>Balik-aral</b> muna tayo — mabilisang pagsagot!");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          why(b, "Binabalikan natin ang <b>salitang dinaglat</b> na natutuhan natin noong nakaraang linggo, para hindi natin ito makalimutan.");
          mcqSeries(b, [
            { q: "✂️ Ano ang <b>daglat</b> ng salitang <b>binibini</b>?", opts: ["Bb.", "Bin.", "Bn."], a: 0, ex: "<b>Bb.</b> ang daglat ng binibini — malaking titik sa simula at may tuldok." },
            { q: "✂️ Ano ang <b>daglat</b> ng salitang <b>doktor</b>?", opts: ["Dr.", "Dok.", "Dt."], a: 0, ex: "<b>Dr.</b> ang daglat ng doktor." },
            { q: "✂️ Ano ang <b>daglat</b> ng salitang <b>kapitan</b>?", opts: ["Kap.", "Kp.", "Kpt."], a: 0, ex: "<b>Kap.</b> ang daglat ng kapitan." },
          ], "Balik-aral", () => {
            owlSay("natatawa", "Magaling! 🎉 Naaalala mo pa ang mga <b>dinaglat</b>!");
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Hulaan sa Larawan!</b> 🍍 Tingnan mabuti ang larawan. Ano ang napapansin mo?");
          b.appendChild(el("div", "pinya-hero", `<div class="ph-art">🍍</div><div class="ph-cap">Ano ang napapansin mo sa <b>balat</b> nito?</div>`));
          mcq(b, { q: "👀 Ano ang napapansin mo sa <b>balat</b> ng pinya?", oneCol: true,
            opts: ["Magaspang at may maraming maliliit na “mata”", "Makinis at kumikinang", "Malambot na parang tinapay"], answer: 0,
            explain: "Magaspang ang balat ng pinya at napapalibutan ng maraming maliliit na <b>“mata.”</b>",
            onDone: () => {
              mcq(b, { q: "😋 Nakatikim ka na ba ng pinya?", oneCol: true, opts: ["Oo, masarap!", "Oo, pero maasim", "Hindi pa"], answer: null,
                reply: (i) => ["Ang tamis! 🍍", "Minsan maasim nga — lalo na kung hindi pa hinog! 😄", "Subukan mo minsan — masustansiya ito! 💛"][i],
                onDone: () => {
                  multiPick(b, { q: "🤔 <b>Bakit kaya</b> maraming “mata” ang pinya? (Pumili ng kahit ilang <b>hinuha</b>)", personal: true, noShuffle: true, opts: [
                      { t: "👀 Para makakita ito nang mabuti" }, { t: "🌱 Dahil sa paraan ng paglaki nito" }, { t: "🧚 May mahiwagang kuwento tungkol dito" }, { t: "🤷 Hindi ko alam — gusto kong malaman!" },
                    ], reply: () => "Tinatanggap natin ang <b>lahat ng hinuha</b>! 🌟 Alamin natin ang sagot sa <b>kuwentong-bayan</b> ngayong araw.", onDone: () => {
                      b.appendChild(el("div", "note", "🇵🇭 <b>Alam mo ba?</b> Ang pinya ay isa sa mga <b>produktong ipinagmamalaki ng Pilipinas</b> — ginagawa pang tela ang hibla ng dahon nito (piña)!"));
                      done();
                    } });
                } });
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Aalamin natin kung bakit maraming mata ang pinya, at kung paano makikilala ang katangian ng tauhan.</b>” 🍍"));
          const ul = el("ul", "obj-list");
          [
            "📖 Mababasa nang <b>wasto at may tatas</b> ang mga salitang <b>nanay</b>, <b>mata</b>, at <b>isang daan</b>.",
            "🧑‍🤝‍🧑 Matutukoy ang mga <b>pangunahing tauhan</b> at <b>mahahalagang pangyayari</b> sa “Bakit Maraming Mata ang Pinya.”",
            "⭐ Makikilala ang <b>katangian</b> ni Pinang at ng kaniyang ina batay sa <b>salita, kilos, at pangyayari</b> sa kuwento.",
            "🗣️ Makapagbibigay ng <b>pahayag tungkol sa sarili o bansa</b> gamit ang piling <b>high frequency words</b>.",
            "🎨 Makapagpapahayag ng <b>reaksiyon</b> sa kilos ng tauhan sa <b>pasalita, pasulat, o biswal</b> na paraan.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Paghawan ng Balakid", title: "Mga Mahahalagang Salita",
    render(body, complete) {
      const WORDS = [
        { w: "malubha", e: "🤒", m: "napakasama o napakabigat (na sakit o kalagayan)", s: "Malubha ang sakit ni Lola kaya dinala siya sa ospital." },
        { w: "naglaho", e: "💨", m: "biglang nawala; hindi na makita", s: "Naglaho ang bahaghari nang dumilim ang langit." },
        { w: "sumibol", e: "🌱", m: "tumubo o lumabas mula sa lupa", s: "Sumibol ang binhi pagkalipas ng tatlong araw." },
        { w: "natagpuan", e: "🔍", m: "nakita o nahanap", s: "Natagpuan ni Ben ang nawawala niyang lapis." },
        { w: "pasalin-salin", e: "👵➡️👧", m: "ipinapasa mula sa isang tao o henerasyon patungo sa iba", s: "Pasalin-salin sa aming pamilya ang kuwento ni Lolo." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin muna natin ang mga <b>salitang makikita sa kuwento</b>. I-tap ang bawat kard!");
          why(b, "Kapag alam na natin ang <b>kahulugan</b> ng mahihirap na salita, mas <b>madaling maiintindihan</b> ang kuwento.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => {
            panuto(b, "🎭 SA KLASE: IPAKITA SA KILOS", [
              "<b>malubha</b> — magkunwaring may mabigat na sakit 🤒",
              "<b>naglaho</b> — biglang magtago sa likod ng kaibigan 💨",
              "<b>sumibol</b> — dahan-dahang tumayo mula sa pagkakaupo, parang halamang tumutubo 🌱",
              "<b>natagpuan</b> — kunwaring may hinahanap, saka ituro kapag nakita na 🔍",
              "<b>pasalin-salin</b> — ipasa ang isang bagay mula sa isang kaklase papunta sa iba 🤲",
            ]);
            doneButton(b, "✅ Naipakita na namin", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Gamitin natin ang mga salita sa <b>maikling pahayag</b>. Piliin ang tamang kahulugan, saka <b>basahin nang may tatas</b>!");
          mcqSeries(b, [
            { pre: "🤒 <u>Malubha</u> ang sakit ni Aling Rosa kaya hindi siya makabangon.", q: "Ano ang ibig sabihin ng <b>malubha</b>?", opts: ["napakabigat o napakasama", "magaan lamang", "masaya"], a: 0, ex: "Ang <b>malubha</b> ay napakabigat o napakasama." },
            { pre: "💨 Bigla na lamang <u>naglaho</u> ang bata; hindi na siya makita.", q: "Ano ang ibig sabihin ng <b>naglaho</b>?", opts: ["biglang nawala", "dumating", "tumawa"], a: 0, ex: "Ang <b>naglaho</b> ay biglang nawala." },
            { pre: "🌱 May <u>sumibol</u> na halaman sa bakuran pagkatapos ng ulan.", q: "Ano ang ibig sabihin ng <b>sumibol</b>?", opts: ["tumubo", "natuyo", "naputol"], a: 0, ex: "Ang <b>sumibol</b> ay tumubo." },
            { pre: "🔍 <u>Natagpuan</u> ng nanay ang susi sa ilalim ng mesa.", q: "Ano ang ibig sabihin ng <b>natagpuan</b>?", opts: ["nakita o nahanap", "itinapon", "binili"], a: 0, ex: "Ang <b>natagpuan</b> ay nakita o nahanap." },
            { pre: "👵 <u>Pasalin-salin</u> ang kuwento mula kay Lola hanggang sa aking mga pinsan.", q: "Ano ang ibig sabihin ng <b>pasalin-salin</b>?", opts: ["ipinapasa mula sa isa patungo sa iba", "itinatago nang lihim", "kinakalimutan"], a: 0, ex: "Ang <b>pasalin-salin</b> ay ipinapasa mula sa isa patungo sa iba." },
          ], "Salita", () => {
            b.appendChild(el("div", "note", "🗣️ <b>Basahin nang malakas</b> ang bawat pahayag nang may <b>tatas</b> — malinaw, tuloy-tuloy, at may tamang bilis."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "💬", kicker: "High Frequency Words", title: "Nanay, Mata, at Isang Daan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang mga <b>high frequency word</b> ngayong araw — mga salitang <b>madalas nating gamitin</b>! Basahin nang sabay-sabay. 📢");
          b.appendChild(el("div", "hfw-row", ["nanay", "mata", "isang daan"].map(w => `<span>${w}</span>`).join("")));
          b.appendChild(el("div", "note", "📌 Makikita ang mga salitang ito sa kuwentong babasahin natin. Hanapin ang mga ito habang nagbabasa!"));
          say(b, "owl", "nag-iisip", "Bumuo ng <b>pahayag tungkol sa sarili o bansa</b>! I-tap ang mga salita ayon sa tamang ayos. May <b>💡 Tulong</b> kung kailangan.");
          sentenceBuilder(b, [
            { emoji: "👩‍👧🚌", word: "nanay", tiles: ["Masaya", "kaming", "pumunta", "ni", "nanay", "sa", "Bicol."] },
            { emoji: "👀✨", word: "mata", tiles: ["Ginagamit", "ko", "ang", "aking", "mata", "sa", "pagbabasa."] },
            { emoji: "💯🇵🇭", word: "isang daan", tiles: ["May", "isang", "daang", "watawat", "sa", "aming", "parada."] },
          ], () => {
            b.appendChild(el("div", "task-help", `<div><b>💬 Hulwarang pangungusap:</b> “Masaya akong ______ kasama si nanay.” · “Nakita ng aking mata ang ______.” · “May isang daang ______ sa ______.”</div>
              <div><b>🖼️ Pahiwatig na larawan</b> para sa nangangailangan ng tulong: 👩 nanay · 👀 mata · 💯 isang daan</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang kuwentong-bayang <b>“Bakit Maraming Mata ang Pinya.”</b> Gagamitin natin ang <b>echo reading</b> o <b>group reading</b>. Hihinto tayo sa <b>mahahalagang bahagi</b>! 📖");
          b.appendChild(el("div", "task-help", `<div><b>🔁 Echo reading:</b> Babasahin muna ng guro ang pangungusap, saka uulitin ng klase.</div>
            <div><b>👥 Group reading:</b> Sabay-sabay na babasahin ng bawat pangkat ang isang bahagi.</div>`));
          storyReader(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang kuwento", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Gabay na Pag-unawa:</b> Sagutin natin ang mga tanong. 🤔");
          mcqSeries(b, [
            { q: "🧑‍🤝‍🧑 <b>Sino</b> ang mga tauhan sa kuwento?", oneCol: true, opts: ["Si Pinang at ang kaniyang nanay na si Aling Rosa", "Si Pina at ang kaniyang lolo", "Si Juan at si Pedro"], a: 0,
              ex: "Ang mga tauhan ay si <b>Pinang</b> at ang kaniyang nanay na si <b>Aling Rosa</b> (at ang mga kapitbahay)." },
            { q: "📣 Ano ang <b>utos</b> ng ina kay Pinang?", oneCol: true, opts: ["Na lutuin siya ng lugaw", "Na maglaro sa labas", "Na bumili ng pinya"], a: 0,
              ex: "Nakiusap ang may-sakit na nanay: “<i>Pinang, pakiluto mo nga ako ng lugaw.</i>”" },
            { q: "🙉 <b>Paano</b> tumugon si Pinang sa utos?", oneCol: true, opts: ["Nagkunwari siyang hindi naririnig ang utos", "Agad siyang sumunod at nagluto", "Tinulungan niya ang kapitbahay"], a: 0,
              ex: "<b>Nagkunwari</b> si Pinang na hindi naririnig ang utos, at paulit-ulit pang nagtanong kung nasaan ang mga gamit." },
            { q: "🍍 Ano ang naging <b>bunga</b> ng kaniyang kilos?", oneCol: true, opts: ["Naglaho siya at may sumibol na halamang may maraming mata", "Nabigyan siya ng premyo", "Naging masaya ang lahat"], a: 0,
              ex: "<b>Naglaho</b> si Pinang, at may <b>sumibol</b> na halaman — ang <b>pinya</b> na may maraming mata." },
          ], "Tanong", () => {
            say(b, "owl", "nag-iisip", "Ayusin ang <b>mahahalagang pangyayari</b> sa kuwento!");
            orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: STORY_EVENTS, hint: "Ano ang ugali ni Pinang sa simula ng kuwento?",
              done: "🎉 Tama ang pagkakasunod-sunod ng mga pangyayari!" }, () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🔎", kicker: "Pagmomodelo", title: "Kilos → Pahiwatig → Katangian",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Paano natin nakikilala ang <b>katangian</b> ng tauhan? Tingnan ang kaniyang <b>kilos o salita</b>, hanapin ang <b>pahiwatig</b>, saka sabihin ang <b>katangian</b>!");
          why(b, "Hindi natin basta hinuhulaan ang katangian — dapat itong <b>suportado ng ebidensiya mula sa teksto</b>.");
          b.appendChild(el("div", "kpk-table", `
            <div class="kpk-h">🎬 Kilos o Salita</div><div class="kpk-h">👀 Pahiwatig</div><div class="kpk-h">⭐ Katangian</div>
            <div>“Nagkunwari siyang hindi naririnig ang utos.”</div><div>hindi sumunod</div><div><b>tamad o suwail</b></div>`));
          b.appendChild(el("div", "note", "👆 Ito ang <b>halimbawa</b>. Ngayon, ikaw naman! Piliin ang tamang <b>pahiwatig</b> at <b>katangian</b>."));
          kpkRow(b, {
            kilos: "“Nay, nasaan po ang sandok?” Tanong nang tanong si Pinang kahit <b>nasa harap lamang niya</b> ang mga gamit.",
            pahiwatig: ["hindi naghahanap nang mabuti", "napakasipag maghanap", "tahimik na nagluluto"],
            katangian: ["pabaya", "masipag", "matapang"],
            ex: "Hindi siya naghahanap nang mabuti — siya ay <b>pabaya</b>.",
          }, () => {
            kpkRow(b, {
              kilos: "Kahit <b>may malubhang sakit</b>, inalala pa rin ni Aling Rosa kung kumain na si Pinang.",
              pahiwatig: ["iniisip pa rin ang kapakanan ng anak", "ayaw niyang kumain", "galit siya sa anak"],
              katangian: ["mapagmahal", "makulit", "magastos"],
              ex: "Iniisip pa rin niya ang anak kahit may sakit — siya ay <b>mapagmahal</b>.",
            }, () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ngayon, hanapin ang <b>ebidensiya</b>! Tandaan: ang katangian ay dapat <b>suportado ng teksto</b>.");
          tapEvidence(b, {
            q: "🔎 Aling pangungusap ang <b>ebidensiya</b> na <b>mapagmahal</b> si Aling Rosa?",
            lines: [
              "Buong araw lamang naglalaro at nagpapahinga si Pinang.",
              "Kahit may sakit, inaalala pa rin niya ang anak: “Pinang, anak, kumain ka na ba?”",
              "May sumibol na kakaibang halaman sa bakuran.",
            ],
            ok: 1, explain: "Kahit may sakit siya, <b>inaalala pa rin</b> niya ang anak — iyan ang ebidensiya ng <b>pagmamahal</b>.",
            hint: "Hanapin ang ginawa o sinabi ng NANAY para sa anak.",
          }, () => {
            b.appendChild(el("div", "remember-card", `<div>📌 <b>Tandaan:</b> <b>KILOS o SALITA</b> → <b>PAHIWATIG</b> → <b>KATANGIAN</b>. Laging magbigay ng <b>ebidensiya mula sa teksto</b>!</div>`));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "👥", kicker: "Pagsasanay", title: "Magsanay sa Pangkat",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Magsanay nang may gabay!</b> 👥 Bawat pangkat ay may <b>maikling sitwasyon</b>. Tukuyin ang <b>katangian</b> ng tauhan.");
          const SITS = [
            { badge: "👥 Pangkat 1", pre: "🧹 Tuwing umaga, si <b>Lito</b> ang unang gumigising para magwalis ng bakuran.", opts: ["masipag", "tamad", "maramot"], a: 0, ex: "Maaga siyang gumigising para magwalis — <b>masipag</b> siya." },
            { badge: "👥 Pangkat 2", pre: "🍱 Ibinahagi ni <b>Mara</b> ang kaniyang baon sa kaklaseng walang dala.", opts: ["mapagbigay", "maramot", "mayabang"], a: 0, ex: "Ibinahagi niya ang baon — <b>mapagbigay</b> siya." },
            { badge: "👥 Pangkat 3", pre: "🧸 Hindi pinansin ni <b>Joy</b> ang utos ng ate na iligpit ang mga laruan.", opts: ["hindi masunurin", "masunurin", "maalalahanin"], a: 0, ex: "Hindi niya sinunod ang utos — <b>hindi masunurin</b> siya." },
          ];
          let i = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const S = SITS[i];
            area.appendChild(el("span", "group-badge", S.badge));
            area.appendChild(el("div", "vocab-sentence", S.pre));
            mcq(area, { q: "⭐ Anong <b>katangian</b> ang ipinapakita ng tauhan?", opts: S.opts, answer: S.a, explain: S.ex, onDone: () => {
              i++;
              if (i < SITS.length) continueBtn(area, "Susunod na Pangkat ▶", next); else done();
            } });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "kalmado", "<b>Ipakita</b> ang natuklasan ng inyong pangkat sa <b>malikhaing paraan</b>! 🎭");
          panuto(b, "📋 PANUTO SA PANGKAT", [
            "Pumili ng paraan: <b>basahin</b>, <b>bigkasin nang patula</b>, <b>sumayaw</b>, <b>gumuhit</b>, o <b>magsadula</b>.",
            "Ipakita ang <b>kilos</b> ng tauhan at sabihin ang kaniyang <b>katangian</b>.",
            "Sabihin ang <b>pahiwatig</b> o ebidensiya: “Si ___ ay ___ sapagkat ___.”",
          ]);
          b.appendChild(el("div", "rubric", `
            <div class="rb-h">📏 Pamantayan</div><div class="rb-h">⭐⭐⭐</div><div class="rb-h">⭐⭐</div><div class="rb-h">⭐</div>
            <div><b>Pagganap</b></div><div>Malinaw at wasto ang katangian at pahiwatig</div><div>May kaunting kulang</div><div>Kailangan pa ng tulong</div>
            <div><b>Pakikilahok</b></div><div>Lahat ay tumulong</div><div>Karamihan ay tumulong</div><div>Iilan lamang ang tumulong</div>
            <div><b>Pagsunod sa Panuto</b></div><div>Sinunod ang lahat ng panuto</div><div>May isang hindi nasunod</div><div>Maraming hindi nasunod</div>`));
          doneButton(b, "✅ Tapos na ang pagtatanghal ng mga pangkat", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "💭", kicker: "Paglalapat at Pagmumuni", title: "Kung Ako si Pinang…",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Maglapat at magmuni.</b> Iugnay natin ang kuwento sa <b>pagsunod</b>, <b>kasipagan</b>, at <b>pagmamahal sa magulang</b>. 💛");
          mcq(b, { q: "🔄 <b>Aling kilos ni Pinang</b> ang dapat baguhin?", oneCol: true,
            opts: ["Ang pagkukunwaring hindi naririnig ang utos ng nanay", "Ang paglalaro kapag tapos na ang gawain", "Ang pagmamahal sa kaniyang nanay"], answer: 0,
            explain: "Dapat <b>sumunod</b> agad sa magulang, lalo na kapag sila ay may sakit at nangangailangan ng tulong.",
            onDone: () => {
              b.appendChild(el("div", "q-text", "✍️ <b>Ano ang gagawin mo</b> sa katulad na sitwasyon?"));
              b.appendChild(el("div", "task-help", `<div><b>💬 Simulan sa:</b> “Kung may sakit ang aking nanay, ako ay ______.”</div>`));
              const ta = el("textarea", "write"); ta.rows = 3; ta.placeholder = "Kung may sakit ang aking nanay, ako ay …";
              b.appendChild(ta);
              const chk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Sinagot ko ito nang pasalita / iginuhit ko sa papel`);
              b.appendChild(chk); const cb = chk.querySelector("input");
              const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na");
              btn.onclick = () => {
                if (ta.value.trim().split(/\s+/).length < 4 && !cb.checked) { showToast("Sumulat ng isang pangungusap, o lagyan ng tsek kung pasalita/iginuhit."); return; }
                localStorage.setItem(K("pagninilay"), JSON.stringify({ text: ta.value.trim(), oral: cb.checked }));
                sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
                owlSay("natatawa", "Napakagandang sagot! 💛 Ang pagtulong sa magulang ay tanda ng <b>pagmamahal</b>.");
                done();
              };
              row.appendChild(btn); b.appendChild(row);
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Mabilisang tsek</b> bago ang pagtataya! ✔️");
          mcqSeries(b, [
            { q: "Tama o Mali: <b>Masunurin</b> si Pinang sa kaniyang nanay.", opts: ["Tama", "Mali"], a: 1, ex: "<b>Mali.</b> Nagkunwari si Pinang na hindi naririnig ang utos." },
            { q: "Tama o Mali: Ang katangiang ibinibigay natin ay dapat may <b>ebidensiya mula sa teksto</b>.", opts: ["Tama", "Mali"], a: 0, ex: "<b>Tama!</b> Kilos o salita → pahiwatig → katangian." },
            { q: "Tama o Mali: <b>Mapagmahal</b> si Aling Rosa kay Pinang.", opts: ["Tama", "Mali"], a: 0, ex: "<b>Tama!</b> Kahit may sakit, inalala pa rin niya ang anak." },
          ], "Tsek", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🕵️", kicker: "Gawain", title: "Detektib ng Katangian",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Detektib ng Katangian!</b> 🕵️ Pumili ng isang <b>kilos o sinabi</b> ni Pinang o ng kaniyang ina, saka punan ang tsart.");
      why(body, "Sinasanay mo ang pagkilala ng <b>katangian</b> gamit ang <b>pahiwatig sa teksto</b> — at ang pagpapaliwanag nito sa sariling salita.");
      const CLUES = {
        "👧 Pinang": ["Nagkunwari siyang hindi naririnig ang utos.", "Tanong siya nang tanong kung nasaan ang mga gamit.", "Buong araw lamang siyang naglalaro."],
        "👩 Aling Rosa": ["Kahit may sakit, inalala pa rin niya kung kumain na si Pinang.", "Hinanap niya si Pinang sa buong nayon.", "Inalagaan niya ang halaman na parang anak."],
      };
      let who = null, clue = null;
      body.appendChild(el("div", "sub-text", "1️⃣ Pumili ng <b>tauhan</b>:"));
      const whoRow = el("div", "chips"); body.appendChild(whoRow);
      body.appendChild(el("div", "sub-text", "2️⃣ Pumili ng <b>kilos o sinabi</b> (pahiwatig sa teksto):"));
      const clueRow = el("div", "chips"); body.appendChild(clueRow);
      Object.keys(CLUES).forEach(k => {
        const c = el("button", "chip", k);
        c.onclick = () => {
          sfx("tap"); who = k; clue = null;
          whoRow.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c));
          clueRow.innerHTML = "";
          CLUES[k].forEach(t => {
            const cc = el("button", "chip", t);
            cc.onclick = () => { sfx("tap"); clue = t; clueRow.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === cc)); ins[0].value = t; upd(); };
            clueRow.appendChild(cc);
          });
          upd();
        };
        whoRow.appendChild(c);
      });
      const org = el("div", "go-grid write");
      const mkBox = (k, ph, wide) => { const box = el("div", "go-box" + (wide ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = ph; box.appendChild(t); org.appendChild(box); return t; };
      const ins = [mkBox("👀 PAHIWATIG SA TEKSTO", "(piliin sa itaas o isulat)", true), mkBox("⭐ KATANGIAN", "hal. tamad, mapagmahal"), mkBox("💬 PALIWANAG", "Bakit mo nasabi?")];
      body.appendChild(org);
      const frame = el("div", "frame-preview"); body.appendChild(frame);
      const upd = () => {
        const name = who ? who.replace(/^\S+\s/, "") : "____";
        frame.innerHTML = `🗣️ “Si <b>${name}</b> ay <b>${ins[1].value.trim() || "____"}</b> sapagkat <b>${ins[2].value.trim() || "____"}</b>.”`;
      };
      ins.forEach(t => t.oninput = upd);
      upd();
      body.appendChild(el("div", "task-help", `<div><b>🎨 Maaari ring:</b> sumulat · gumuhit at maglabel · sumagot nang pasalita gamit ang hulwarang “Si ___ ay ___ sapagkat ___.”</div>
        <div><b>🤝 Kung kailangan:</b> gumamit ng pahiwatig na larawan o humingi ng gabay sa kapareha.</div>`));
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📝 Ginawa namin ito sa papel / sumagot nang pasalita`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aming tsart");
      btn.onclick = () => {
        if (!(who && ins.every(t => t.value.trim())) && !cb.checked) { showToast("Pumili ng tauhan at punan ang tsart, o lagyan ng tsek kung nasa papel/pasalita."); return; }
        localStorage.setItem(K("gawain"), JSON.stringify({ who, d: ins.map(t => t.value.trim()), paper: cb.checked }));
        sfx("correct"); btn.disabled = true; ins.forEach(t => t.disabled = true); cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay, detektib! 🕵️🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-tamad, 2-mapagmahal, 3-nanay, 4-hindi masunurin,
      // 5-tanggapin ang wastong katangian na may angkop na ebidensiya.
      const QUIZ = [
        { q: "Ayaw gawin ni Pinang ang utos ng kaniyang ina. Anong katangian ang ipinakita niya?", opts: ["masipag", "tamad", "matulungin"], ans: 1 },
        { q: "Inalagaan ng ina si Pinang kahit may sakit siya. Ang ina ay ______.", opts: ["makulit", "magastos", "mapagmahal"], ans: 2 },
        { q: "Alin ang salitang madalas gamitin sa aralin?", opts: ["nanay", "bulkan", "paliparan"], ans: 0 },
        { q: "“Nagkunwari siyang hindi naririnig ang utos.” Aling katangian ang suportado nito?", opts: ["masunurin", "hindi masunurin", "matapang"], ans: 1 },
      ];
      const OPEN_Q = "Sumulat o magsabi ng isang katangian ni Pinang at isang pahiwatig mula sa kuwento.";
      const OK_TRAITS = ["tamad", "suwail", "hindi masunurin", "hindi sumusunod", "pabaya", "makulit", "iresponsable", "hindi matulungin"];
      const letters = "ABC";
      const picks = new Array(QUIZ.length).fill(null);
      body.innerHTML = "";
      say(body, "owl", "kalmado", "<b>Panuto:</b> Piliin o isulat ang <b>pinakamahusay na sagot</b>. Sagutan ang <b>lahat</b>, saka pindutin ang <b>Ipasa</b>.");
      body.appendChild(el("div", "quiz-sheet-head", "Maikling Pagsusuri<br><span>Panuto: Piliin o isulat ang pinakamahusay na sagot.</span>"));
      const sheet = el("div", "quiz-sheet");
      const progress = el("div", "counter", `Nasagutan: 0 / 5`);
      const submit = el("button", "btn btn-check", "📤 Ipasa ang Sagot");
      submit.disabled = true;
      const upd = () => {
        const n = picks.filter(p => p !== null).length + (openTa.value.trim().split(/\s+/).filter(Boolean).length >= 3 || openCb.checked ? 1 : 0);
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
      // Bilang 5 — bukas na tanong (pasulat o pasalita)
      const openItem = el("div", "quiz-item fill");
      openItem.appendChild(el("div", "quiz-q", `<span class="qn">5.</span> ${OPEN_Q}`));
      const openTa = el("textarea", "write"); openTa.rows = 2; openTa.placeholder = "Si Pinang ay … sapagkat …";
      openItem.appendChild(openTa);
      const openChk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Sinagot nang pasalita (susuriin ng guro)`);
      openItem.appendChild(openChk);
      const openCb = openChk.querySelector("input");
      openTa.oninput = upd; openCb.onchange = upd;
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
        // Bilang 5: tinatanggap ang wastong katangian na may pahiwatig
        const ans5 = openTa.value.trim().toLowerCase();
        const fb5 = openItem.querySelector(".feedback");
        openTa.disabled = true; openCb.disabled = true;
        if (OK_TRAITS.some(w => ans5.includes(w)) && ans5.split(/\s+/).length >= 4) {
          score++; fb5.className = "feedback good"; fb5.innerHTML = "✅ Tama! May katangian at pahiwatig.";
        } else if (openCb.checked && !ans5) {
          fb5.className = "feedback"; fb5.innerHTML = "🗣️ Sinagot nang pasalita — <b>susuriin ng guro</b>.";
        } else {
          fb5.className = "feedback bad"; fb5.innerHTML = "💡 Halimbawang sagot: <b>Si Pinang ay tamad sapagkat hindi niya ginawa ang utos ng kaniyang ina.</b>";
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
          <div class="sub-text">Susi sa Pagwawasto: 1 tamad · 2 mapagmahal · 3 nanay · 4 hindi masunurin · 5 wastong katangian na may angkop na ebidensiya (hal. tamad o hindi masunurin dahil hindi niya ginawa ang utos)</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>kilos o salita</b> → <b>pahiwatig</b> → <b>katangian</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Kuwentong-Bayan sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Pasalin-salin ang mga kuwentong-bayan — ngayon, <b>ikaw naman</b> ang makikinig at magbabahagi!");
      panuto(body, "📋 PANUTO", [
        "Sa tahanan, <b>magtanong sa isang nakatatanda</b> tungkol sa kaniyang <b>paboritong kuwentong-bayan</b> o <b>aral</b> na natutuhan sa pamilya.",
        "<b>Gumuhit</b> ng isang tauhan mula sa kuwento.",
        "<b>Sumulat o magsabi</b> ng dalawang pangungusap tungkol sa kaniyang <b>katangian</b>.",
        "Gamitin ang isang <b>high frequency word</b> mula sa sesyon: <b>nanay</b>, <b>mata</b>, o <b>isang daan</b>.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const labels = ["👵 Sino ang tinanong ko", "📖 Pamagat ng kuwento o aral", "🧑 Tauhang iginuhit ko"];
      const ins = labels.map((k, i) => {
        const box = el("div", "go-box" + (i === 1 ? " wide" : ""), `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const ta = el("textarea", "write"); ta.rows = 3; ta.placeholder = "Si … ay … sapagkat … (2 pangungusap)";
      ta.value = saved.text || "";
      body.appendChild(ta);
      const HFW = ["nanay", "mata", "isang daan"];
      const cnt = el("div", "counter"); body.appendChild(cnt);
      const count = () => { const v = ta.value.toLowerCase(); cnt.textContent = `Mga high frequency word na nagamit: ${HFW.filter(w => v.includes(w)).length}`; };
      ta.oninput = count; count();
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naiguhit / naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[1].value.trim() || ta.value.trim()) && !cb.checked) { showToast("Isulat ang pamagat o ang dalawang pangungusap, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), text: ta.value.trim(), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); ta.disabled = true; cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: ang <b>katangian</b> ay nakikilala sa <b>kilos, salita, at pangyayari</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Balik-aral at Hulaan sa Larawan", parts: [0] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Bakit Maraming Mata ang Pinya", parts: [1, 2, 3] },
  { icon: "🔎", kicker: "Himpilan 3 · Aralin", title: "Kilos, Pahiwatig, at Katangian", parts: [4, 5] },
  { icon: "🕵️", kicker: "Himpilan 4 · Gawain", title: "Detektib ng Katangian", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNakilala mo ang KATANGIAN ng tauhan batay sa kaniyang kilos, salita, at pangyayari — at nalaman mo kung bakit maraming mata ang pinya! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 9 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w9_d1" });
});
