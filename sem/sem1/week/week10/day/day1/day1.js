// =====================================================================
// LINGGO 10 · ARAW 1 — "Ang Alamat ng Ulan" (Elemento ng Alamat at Sanhi at Bunga)
// DLL Filipino 3 (MATATAG) — Unang Sesyon
// Guro: Guro Kuneho (rabbit) · Background: term1-bg
// 5 HIMPILAN:
//   1 Panimula    — kumustahan at readiness check; awit (“Kung ang Ulan ay Puro Tsokolate”);
//                   larawan ng tigang na lupa; matiwasay, nagkabitak-bitak, tigang; layunin + success criteria
//   2 Pagbasa     — wika ng kuwento (matiwasay, tigang, nagkabitak-bitak, biyaya, kalbuhin, sinseridad);
//                   alamat na may paghinto; story map + limang pangyayari
//   3 Sanhi-Bunga — modelo (“Tumigil ang pag-ulan kaya naging tigang ang lupa.”); pagtutugma ng sanhi at bunga
//   4 Gawain      — Sanhi-Bunga at Talatang Reaksiyon (3–5 pangungusap)
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-D,3-A,4-C,5-B) + takdang-aralin
// =====================================================================

const WEEK_NUM = 10;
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
function goBack() { window.location.href = "../../week10.html"; }

// ---------------- mga tauhan (guide) ----------------
const FACES = {
  // Guro ngayong linggo: si GURO KUNEHO (rabbit).
  owl:  { name: "Guro Kuneho", emoji: "🐰",
          img: (e) => `${ASSETS}expressions/rabbit-${({ masaya: "natutuwa", kalmado: "natutuwa", "nag-iisip": "nalilito",
                                                          natatawa: "natatawa", nagulat: "nalilito", natutuwa: "natutuwa", mahiyain: "mahiyain" })[e] || "natutuwa"}.png` },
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
// NILALAMAN — LINGGO 10 · ARAW 1
// =====================================================================

// ---------------------------------------------------------------------
// "Ang Alamat ng Ulan" — muling pagsasalaysay para sa Baitang 3 batay sa DLL
// (PALITAN ng opisyal na teksto ng guro kapag mayroon na).
// ---------------------------------------------------------------------
const STORY_TITLE = "Ang Alamat ng Ulan";
const STORY_PARTS = [
  { art: "🏞️🌳🏡", tag: "SIMULA",
    text: "Noong unang panahon, may isang nayon sa paanan ng bundok. <b>Matiwasay</b> ang buhay ng mga tao roon. Luntian ang mga puno, malinaw ang mga ilog, at masagana ang kanilang ani.<br><br>Ngunit unti-unting nakalimot ang mga tao. Pinutol nila ang mga puno hanggang <b>kalbuhin</b> ang bundok. Itinatapon nila ang basura sa ilog, at sinasayang nila ang tubig.",
    stop: { q: "🛑 Saan ang <b>tagpuan</b> ng alamat?", opts: ["Sa isang nayon sa paanan ng bundok", "Sa isang malaking lungsod", "Sa gitna ng dagat"], a: 0,
            ex: "Ang <b>tagpuan</b> ay ang nayon sa <b>paanan ng bundok</b>." } },

  { art: "☀️🥀🏜️", tag: "GITNA",
    text: "Isang araw, <b>tumigil ang pag-ulan</b>. Lumipas ang maraming linggo at buwan, ngunit wala pa ring ulan. Naging <b>tigang</b> ang lupa at <b>nagkabitak-bitak</b> ito. Nalanta ang mga halaman, natuyo ang mga ilog, at nagutom ang mga hayop at tao.<br><br>Malungkot na nagtipon ang mga tao. “Ano ang gagawin natin?” tanong nila.",
    stop: { q: "🛑 Ano ang <b>suliranin</b> sa alamat?", opts: ["Tumigil ang pag-ulan", "Nawala ang mga hayop", "Umalis ang mga tao"], a: 0,
            ex: "Ang pangunahing <b>suliranin</b> ay ang <b>pagtigil ng pag-ulan</b>." } },

  { art: "✨🪲🌙", tag: "GITNA",
    text: "Isang gabi, may lumitaw na maliit na liwanag sa dilim. Siya si <b>Alitaptap</b>, ang mabait na tagapagbantay ng kalikasan. “Babalik ang ulan,” sabi niya, “ngunit may <b>kondisyon</b>. Dapat ninyong <b>igalang at alagaan ang kalikasan</b>. Magtanim kayo ng puno, linisin ang ilog, at huwag sayangin ang tubig. Gawin ninyo ito nang may <b>sinseridad</b> — mula sa puso.”",
    stop: { q: "🛑 Ano ang <b>kondisyon</b> ni Alitaptap?", opts: ["Igalang at alagaan ang kalikasan", "Lumipat sa bundok", "Huwag nang magtanim"], a: 0,
            ex: "Hiniling ni Alitaptap na <b>igalang at alagaan</b> ng mga tao ang <b>kalikasan</b>." } },

  { art: "🌱🧹🤝", tag: "GITNA",
    text: "Nangako ang mga tao. Kinabukasan, nagtulong-tulong silang magtanim ng mga puno sa kinalbong bundok. Nilinis nila ang ilog at nag-ipon sila ng tubig nang may pag-iingat. Ginawa nila ito araw-araw, nang may sinseridad.",
    stop: { q: "🛑 Paano <b>tinupad</b> ng mga tao ang kanilang pangako?", opts: ["Nagtanim sila ng puno at nilinis ang ilog", "Nagtayo sila ng palasyo", "Lumipat sila sa ibang nayon"], a: 0,
            ex: "<b>Nagtanim</b> sila, <b>naglinis</b>, at <b>nagtipid</b> ng tubig." } },

  { art: "🌧️🌿😊", tag: "WAKAS",
    text: "Isang umaga, dumilim ang langit at <b>bumuhos ang ulan</b>! Tuwang-tuwa ang mga tao. Muling nabuhay ang mga halaman, napuno ang mga ilog, at sumigla ang mga hayop.<br><br>Mula noon, itinuring ng mga tao ang ulan na isang <b>biyaya</b>. Hindi na nila kinalimutan ang aral ni Alitaptap: <b>ang kalikasan ay biyaya kaya dapat itong igalang at alagaan.</b>",
    stop: { q: "🛑 Ano ang nangyari pagkatapos <b>tuparin</b> ng mga tao ang pangako?", opts: ["Bumuhos ang ulan at nabuhay muli ang mga halaman", "Lalong tumagal ang tag-araw", "Umalis si Alitaptap nang galit"], a: 0,
            ex: "Ang <b>bunga</b> ng pagtupad sa pangako: <b>bumuhos ang ulan</b>." } },
];
const STORY_EVENTS = [
  { t: "🏞️ Matiwasay ang buhay ng mga tao sa nayon." },
  { t: "🪓 Kinalbo ng mga tao ang bundok at dinumihan ang ilog." },
  { t: "☀️ Tumigil ang pag-ulan at naging tigang ang lupa." },
  { t: "✨ Nagbigay si Alitaptap ng kondisyon: alagaan ang kalikasan." },
  { t: "🌧️ Tinupad ng mga tao ang pangako at bumuhos ang ulan." },
];

function storyReader(parent, onEnd) {
  const holder = el("div"); parent.appendChild(holder);
  let i = 0;
  const part = () => {
    holder.innerHTML = "";
    const P = STORY_PARTS[i];
    const st = el("div", "story");
    if (i === 0) st.innerHTML = `<div class="story-title">${STORY_TITLE}</div><div class="story-author">Alamat</div>`;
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
      owlSay("masaya", "Basahin nang malakas, may wastong <b>tono</b>, <b>bilis</b>, at <b>ekspresyon</b>! 📖");
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Arrow chart ng sanhi at bunga
function arrowChart(parent, rows) {
  parent.appendChild(el("div", "sb-arrows", rows.map(([s, b]) =>
    `<div class="sba-row"><div class="sba sanhi"><small>SANHI · dahilan</small>${s}</div><div class="sba-arrow">➜</div><div class="sba bunga"><small>BUNGA · resulta</small>${b}</div></div>`).join("")));
}

// Talatang reaksiyon: 3–5 pangungusap
function reaksiyonCheck(text) {
  const t = text.trim();
  const sents = t.split(/(?<=[.?!])\s+/).filter(s => s.trim().split(/\s+/).length >= 3);
  return {
    bilang: sents.length >= 3 && sents.length <= 5,
    kalikasan: /(kalikasan|puno|ilog|ulan|halaman|basura|tubig|hayop|lupa|hangin)/i.test(t),
    ugnayan: /\b(dahil|kaya|sapagkat|kasi)\b/i.test(t),
    titik: sents.length > 0 && sents.every(s => /^[A-ZÑ“"]/.test(s.trim())),
    bantas: /[.?!]["”]?$/.test(t),
  };
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Ulan"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 3, icon: "🧑‍🏫", title: "Sanhi at Bunga sa Alamat",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>sanhi at bunga</b> sa “Ang Alamat ng Ulan” — hakbang-hakbang! 🌧️",
  steps: [
    { h: "Sanhi at Bunga",
      cols: [
        { t: "❓ SANHI", items: ["ang <b>dahilan</b>", "Sagot sa <b>“Bakit?”</b>"] },
        { t: "💥 BUNGA", items: ["ang <b>kinalabasan</b>", "Sagot sa <b>“Ano ang nangyari?”</b>"] },
      ] },
    { h: "Mga Salitang Hudyat",
      list: ["<b>dahil, sapagkat, kasi</b> → kasunod ang <b>sanhi</b>", "<b>kaya, kaya naman</b> → kasunod ang <b>bunga</b>"] },
    { h: "Mga Halimbawa mula sa Alamat",
      ex: [
        { s: "<mark>Matagal na hindi umulan</mark> kaya <mark>naging tigang at bitak-bitak ang lupa</mark>.", n: "Sanhi ➜ Bunga" },
        { s: "Natuyo ang mga ilog <b>dahil</b> <mark>tumigil ang pag-ulan</mark>.", n: "Kasunod ng <b>dahil</b> ang sanhi" },
      ] },
    { h: "Kadena ng Sanhi at Bunga",
      list: [
        "Hindi inalagaan ng mga tao ang kalikasan →",
        "tumigil ang pag-ulan →",
        "natuyo ang lupa at ilog →",
        "nagutom ang mga tao at hayop.",
      ],
      say: "Pansinin: ang isang <b>bunga</b> ay nagiging <b>sanhi</b> ng susunod na pangyayari!" },
    { h: "Subukan Natin", q: "“Bumuhos ang ulan kaya muling nabuhay ang mga halaman.” Ano ang <b>bunga</b>?",
      opts: ["muling nabuhay ang mga halaman", "bumuhos ang ulan", "kaya"], a: 0, oneCol: true,
      ex: "Kasunod ng <b>kaya</b> ang <b>bunga</b>.", hint: "Ano ang kasunod ng salitang “kaya”?" },
  ],
  tandaan: "<b>Sanhi</b> = dahilan · <b>Bunga</b> = kinalabasan. Ang kalikasan ay <b>biyaya</b> — kapag inalagaan natin ito, mabuti ang bunga para sa lahat.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🌧️", t: "Ang Alamat ng Ulan", d: "Nakalimot ang mga tao sa kalikasan kaya <b>tumigil ang ulan</b>. Nang mangako silang aalagaan ito, <b>bumuhos muli ang ulan</b>." },
    { icon: "✨", t: "Si Alitaptap", d: "Ang mabait na <b>tagapagbantay ng kalikasan</b>; ang kondisyon niya: <b>igalang at alagaan</b> ang kalikasan." },
    { icon: "❓", t: "Sanhi", d: "Ang <b>dahilan</b> — sumasagot sa <b>Bakit?</b>" },
    { icon: "💥", t: "Bunga", d: "Ang <b>kinalabasan</b> — sumasagot sa <b>Ano ang nangyari?</b>" },
    { icon: "💡", t: "Aral", d: "Ang kalikasan ay <b>biyaya</b> — igalang at alagaan ito." },
  ],
  qs: [
    { q: "Sino ang tagapagbantay ng kalikasan sa alamat?", opts: ["Si Alitaptap", "Si Matsing", "Si Aling Rosa"], a: 0, ex: "Si <b>Alitaptap</b>." },
    { q: "Ano ang ginawa ng mga tao matapos mangako?", oneCol: true,
      opts: ["Nagtanim ng puno at naglinis ng ilog", "Umalis sila sa nayon", "Nagputol pa sila ng puno"], a: 0, ex: "Tinupad nila ang <b>pangako</b>." },
    { q: "“Nagtapon sila ng basura sa ilog kaya bumaho ito.” Ano ang <b>sanhi</b>?", oneCol: true,
      opts: ["Nagtapon sila ng basura sa ilog", "bumaho ito", "kaya"], a: 0, ex: "Ang dahilan ang <b>sanhi</b>." },
    { q: "Paano itinuring ng mga tao ang ulan sa wakas ng alamat?", opts: ["Isang biyaya", "Isang parusa", "Isang laro"], a: 0, ex: "Itinuring nila itong <b>biyaya</b>." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Kumustahan at Awit ng Ulan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Ako si <b>Guro Kuneho</b>, ang inyong guro ngayong <b>Linggo 10</b>. Kumusta ka ngayon?");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          mcq(b, { q: "✋ Handa ka na bang matuto?", oneCol: true, opts: ["👍 Handang-handa na ako!", "👉 Medyo handa na", "👎 Hindi pa masyado"], answer: null,
            reply: (i) => ["Ayos! 🎉 Tara na!", "Okay lang iyan! Sabay-sabay tayong matututo. 😊", "Salamat sa pagiging tapat. 💛 Tutulungan kita!"][i],
            onDone: () => {
              panuto(b, "🎵 SA KLASE: AWITIN", [
                "Awitin nang sabay-sabay ang <b>“Kung ang Ulan ay Puro Tsokolate.”</b> 🍫🌧️",
                "Sumabay sa <b>kilos</b> habang umaawit!",
              ]);
              doneButton(b, "🎵 Naawit na namin", () => {
                mcq(b, { q: "🤔 Ano ang ginagawa ninyo kapag <b>matagal na hindi umuulan</b>?", oneCol: true,
                  opts: ["Nagtitipid kami ng tubig", "Dinidiligan namin ang mga halaman", "Iba pa"], answer: null,
                  reply: () => "Magandang sagot! 💧 Mahalaga ang ulan sa ating buhay.", onDone: () => done() });
              });
            } });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Tingnan ang mga <b>larawan</b>. Ano ang napapansin mo? 👀");
          b.appendChild(el("div", "pic-pair", `<div><div class="pp-art">🏜️〰️</div><div class="pp-cap">Lupang <b>bitak-bitak</b></div></div><div><div class="pp-art">🥀🌿</div><div class="pp-cap">Halamang <b>nalalanta</b></div></div>`));
          say(b, "owl", "kalmado", "Gamit ang <b>konteksto</b> at <b>larawan</b>, hulaan ang kahulugan ng mga salita!");
          mcqSeries(b, [
            { pre: "🏡 <u>Matiwasay</u> ang buhay sa nayon — walang gulo at masaya ang lahat.", q: "Ano ang ibig sabihin ng <b>matiwasay</b>?", opts: ["tahimik at payapa", "magulo", "maingay"], a: 0, ex: "Ang <b>matiwasay</b> ay tahimik at payapa." },
            { pre: "〰️ Dahil sa init, <u>nagkabitak-bitak</u> ang lupa sa bukid.", q: "Ano ang ibig sabihin ng <b>nagkabitak-bitak</b>?", opts: ["nagkaroon ng maraming lamat o biyak", "naging putik", "tinubuan ng damo"], a: 0, ex: "Nagkaroon ng maraming <b>biyak</b> ang lupa." },
            { pre: "🏜️ <u>Tigang</u> ang lupa dahil ilang buwan nang walang ulan.", q: "Ano ang ibig sabihin ng <b>tigang</b>?", opts: ["tuyong-tuyo", "basang-basa", "malamig"], a: 0, ex: "Ang <b>tigang</b> ay tuyong-tuyo." },
          ], "Salita", () => {
            mcq(b, { q: "🔮 Ano kaya ang gagawin ng mga tao sa kuwentong babasahin kapag <b>hindi umulan</b>?", oneCol: true,
              opts: ["Hihingi sila ng tulong", "Mag-iisip sila ng paraan", "Iba pa"], answer: null,
              reply: () => "Magandang hula! 🌟 Alamin natin sa <b>alamat</b>!", onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Babasahin at uunawain natin ang isang alamat, tutukuyin ang sanhi at bunga, at magsusulat ng maikling reaksiyon tungkol sa pangangalaga sa kalikasan.</b>” 🌧️"));
          b.appendChild(el("div", "task-help", `<div><b>✅ Success criteria — Magaling ka kung:</b></div>
            <div>🧩 natukoy ang mga elemento · 🔢 naiayos ang limang pangyayari · ➜ may dalawang wastong sanhi-bunga · ✍️ malinaw ang 3–5 pangungusap</div>`));
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Wika ng Kuwento", title: "Mga Mahahalagang Salita",
    render(body, complete) {
      const WORDS = [
        { w: "matiwasay", e: "🕊️", m: "tahimik, payapa, at maayos", s: "Matiwasay ang aming tulog kagabi." },
        { w: "tigang", e: "🏜️", m: "tuyong-tuyo; walang tubig", s: "Tigang ang bukid dahil sa tag-araw." },
        { w: "nagkabitak-bitak", e: "〰️", m: "nagkaroon ng maraming lamat o biyak", s: "Nagkabitak-bitak ang lupa sa sobrang init." },
        { w: "biyaya", e: "🎁", m: "regalo o pagpapala", s: "Biyaya ang ulan sa mga magsasaka." },
        { w: "kalbuhin", e: "🪓", m: "putulin o alisin ang lahat (hal. ng puno)", s: "Huwag nating kalbuhin ang kagubatan." },
        { w: "sinseridad", e: "💖", m: "katapatan; mula sa puso", s: "Humingi siya ng tawad nang may sinseridad." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin ang mga <b>salitang makikita sa alamat</b>. I-tap ang bawat kard at <b>bigkasin</b> ito!");
          why(b, "Kapag alam natin ang <b>kahulugan</b> ng mga salita, mas madali nating <b>maiintindihan</b> ang alamat.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Gamitin ang mga salita! Piliin ang <b>angkop na salita</b> sa bawat pangungusap.");
          mcqSeries(b, [
            { q: "🎁 Ang ulan ay isang ____ sa mga halaman at hayop.", opts: ["biyaya", "tigang", "kalbuhin"], a: 0, ex: "Ang ulan ay <b>biyaya</b> — isang pagpapala." },
            { q: "🪓 Huwag nating ____ ang bundok; magtanim tayo ng puno!", opts: ["kalbuhin", "biyaya", "matiwasay"], a: 0, ex: "Ang <b>kalbuhin</b> ay putulin ang lahat ng puno." },
            { q: "💖 Tumulong siya nang may ____ — mula sa kaniyang puso.", opts: ["sinseridad", "tigang", "nagkabitak-bitak"], a: 0, ex: "Ang <b>sinseridad</b> ay katapatan." },
          ], "Salita", () => {
            b.appendChild(el("div", "note", "🗣️ <b>Sa klase:</b> Gamitin ang piling salita sa <b>sariling pangungusap</b>."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin nang malakas ang <b>“Ang Alamat ng Ulan”</b> nang may wastong <b>tono, bilis, at ekspresyon</b>. Maaaring sumunod sa teksto o <b>makinig muna</b>. 🌧️");
          storyReader(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang alamat", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Gumawa tayo ng <b>story map</b>! Piliin ang tamang sagot para sa bawat kahon. 🗺️");
          detailOrganizer(b, [
            { k: "🧑‍🤝‍🧑 TAUHAN", opts: ["Ang mga tao sa nayon at si Alitaptap", "Sina Matsing at Pagong"], a: 0 },
            { k: "📍 TAGPUAN", opts: ["Nayon sa paanan ng bundok", "Malaking lungsod"], a: 0 },
            { k: "⚠️ SULIRANIN", wide: true, opts: ["Tumigil ang pag-ulan at naging tigang ang lupa", "Bumaha sa buong nayon"], a: 0 },
            { k: "🛠️ SOLUSYON", wide: true, opts: ["Tinupad ng mga tao ang pangakong alagaan ang kalikasan", "Lumipat ang mga tao sa ibang lugar"], a: 0 },
          ], () => {
            say(b, "owl", "nag-iisip", "Ngayon, ayusin ang <b>limang pangyayari</b>!");
            orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: STORY_EVENTS, hint: "Ano ang buhay sa nayon sa simula ng alamat?",
              done: "🎉 Tama ang pagkakasunod-sunod ng limang pangyayari!" }, () => done());
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 3
  { icon: "➜", kicker: "Sanhi at Bunga", title: "Dahilan at Kinalabasan",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Ang <b>SANHI</b> ang <b>dahilan</b>, at ang <b>BUNGA</b> ang <b>kinalabasan</b>. Tingnan ang halimbawa!");
          arrowChart(b, [["☀️ Tumigil ang pag-ulan", "🏜️ Naging tigang ang lupa"]]);
          b.appendChild(el("div", "def-card", "📌 “<b>Tumigil ang pag-ulan</b> <u>kaya</u> <b>naging tigang ang lupa</b>.”<br><small>Ang <b>kaya</b> ay sinusundan ng <b>bunga</b>; ang <b>dahil</b> ay sinusundan ng <b>sanhi</b>.</small>"));
          mcqSeries(b, [
            { pre: "🌧️ “Bumuhos ang ulan <u>kaya</u> muling nabuhay ang mga halaman.”", q: "Alin ang <b>sanhi</b>?", opts: ["Bumuhos ang ulan", "Muling nabuhay ang mga halaman", "kaya"], a: 0, oneCol: true, ex: "Ang <b>pagbuhos ng ulan</b> ang dahilan." },
            { pre: "🪓 “Natuyo ang ilog <u>dahil</u> kinalbo ang bundok.”", q: "Alin ang <b>bunga</b>?", opts: ["Natuyo ang ilog", "Kinalbo ang bundok", "dahil"], a: 0, oneCol: true, ex: "Ang <b>pagkatuyo ng ilog</b> ang kinalabasan." },
          ], "Sanhi-Bunga", () => done());
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang gawain!</b> 👥 <b>Itugma</b> ang bawat <b>sanhi</b> (kaliwa) sa tamang <b>bunga</b> (kanan).");
          b.appendChild(el("div", "task-help", `<div><b>💬 Sentence starter:</b> “_____ <b>kaya</b> _____.” · “_____ <b>dahil</b> _____.”</div>`));
          tapPair(b, [
            { a: "☀️ Tumigil ang pag-ulan", b: "🏜️ Naging tigang ang lupa" },
            { a: "🪓 Kinalbo ang bundok", b: "🌊 Natuyo ang mga ilog" },
            { a: "🤝 Tinupad ng mga tao ang pangako", b: "🌧️ Bumuhos ang ulan" },
            { a: "🌧️ Bumuhos ang ulan", b: "🌿 Muling nabuhay ang mga halaman" },
          ], () => {
            arrowChart(b, [["☀️ Tumigil ang pag-ulan", "🏜️ Naging tigang ang lupa"], ["🤝 Tinupad ng mga tao ang pangako", "🌧️ Bumuhos ang ulan"]]);
            b.appendChild(el("div", "note", "🗣️ Ipaliwanag ng bawat pangkat ang isang tugma gamit ang <b>dahil</b> o <b>kaya</b>."));
            done();
          });
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🌍", kicker: "Gawain", title: "Sanhi-Bunga at Talatang Reaksiyon",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Talatang Reaksiyon!</b> 🌍 <b>Iguhit</b> ang posibleng <b>bunga ng hindi pangangalaga sa kalikasan</b>, saka sumulat ng <b>3–5 pangungusap</b>.");
      why(body, "Ipinapakita mo ang iyong <b>reaksiyon</b> at <b>pananagutan</b> sa kalikasan — ang ating <b>biyaya</b>.");
      body.appendChild(el("div", "task-help", `<div><b>🗂️ Word bank:</b> kalikasan · puno · ilog · basura · tigang · bitak-bitak · baha · biyaya · alagaan · igalang · dahil · kaya</div>
        <div><b>💬 Simula:</b> “Kapag hindi natin inalagaan ang kalikasan, ______.” · “______ kaya ______.”</div>
        <div><b>🤝 Maaari ring:</b> magdikta muna sa guro o gumamit ng larawan.</div>`));
      const draw = el("label", "hw-drawn", `<input type="checkbox"> 🖍️ Naiguhit ko na ang bunga ng hindi pangangalaga sa kalikasan`);
      body.appendChild(draw);
      const ta = el("textarea", "write"); ta.rows = 5; ta.placeholder = "Kapag pinutol ang mga puno, …";
      body.appendChild(ta);
      const chk = el("div", "tb-checklist"); body.appendChild(chk);
      const upd = () => {
        const c = reaksiyonCheck(ta.value);
        chk.innerHTML = [["bilang", "3–5 pangungusap"], ["kalikasan", "Tungkol sa kalikasan"], ["ugnayan", "May sanhi-bunga (dahil/kaya)"], ["titik", "Malaking titik"], ["bantas", "Bantas"]]
          .map(([k, l]) => `<span class="${c[k] ? "ok" : ""}">${c[k] ? "✅" : "⬜"} ${l}</span>`).join("");
        return Object.values(c).every(Boolean);
      };
      ta.oninput = upd; upd();
      body.appendChild(el("div", "remember-card", `<div>🌏 <b>Tandaan:</b> Ang kalikasan ay <b>biyaya</b> kaya dapat itong <b>igalang at alagaan</b>.</div>`));
      const pc = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Sumagot ako nang pasalita / nagdikta sa guro`);
      body.appendChild(pc); const cb = pc.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang aking reaksiyon");
      btn.onclick = () => {
        if (!upd() && !cb.checked) { showToast("Tapusin ang checklist (3–5 pangungusap), o lagyan ng tsek kung pasalita."); return; }
        localStorage.setItem(K("reaksiyon"), JSON.stringify({ text: ta.value.trim(), drawn: draw.querySelector("input").checked, oral: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Napakagandang reaksiyon! 🌏🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-D, 3-A, 4-C, 5-B
      const QUIZ = [
        { q: "Ano ang pangunahing suliranin sa alamat?", opts: ["Nawala si Alitaptap.", "Tumigil ang pag-ulan.", "Nasira ang bundok.", "Umalis ang mga tao."], ans: 1 },
        { q: "Ano ang bunga ng matagal na hindi pag-ulan?", opts: ["Naging masagana ang ani.", "Dumami ang ilog.", "Lumamig ang panahon.", "Naging tigang at bitak-bitak ang lupa."], ans: 3 },
        { q: "Ano ang kondisyon ni Alitaptap bago siya magpaulan?", opts: ["Igalang at alagaan ang kalikasan.", "Lumipat sa bundok.", "Magtayo ng palasyo.", "Huwag nang magtanim."], ans: 0 },
        { q: "Alin ang sanhi sa pangungusap na “Bumuhos ang ulan kaya muling nabuhay ang mga halaman”?", opts: ["Muling nabuhay", "Ang mga halaman", "Bumuhos ang ulan", "Kaya"], ans: 2 },
        { q: "Ano ang mahalagang mensahe ng alamat?", opts: ["Ang ulan ay laging nakakatakot.", "Dapat igalang at alagaan ang kalikasan.", "Ang mga anito ang gumagawa ng lahat.", "Hindi mahalaga ang pangako."], ans: 1 },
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
          <div class="sub-text">Susi sa Pagwawasto: 1-B, 2-D, 3-A, 4-C, 5-B</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: <b>sanhi</b> = dahilan, <b>bunga</b> = kinalabasan.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 6
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Alamat sa Aming Tahanan",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Babasahin mo muli ang alamat kasama ang pamilya at ipapaliwanag mo ang <b>sanhi at bunga</b>!");
      panuto(body, "📋 PANUTO", [
        "<b>Basahin muli</b> sa tahanan ang “Ang Alamat ng Ulan” kasama ang kapamilya.",
        "<b>Gumuhit</b> ng limang pangyayari ayon sa <b>pagkakasunod-sunod</b>.",
        "<b>Ipaliwanag nang pasalita</b> ang isang <b>sanhi at bunga</b>. Maaaring isulat ng nakatatanda ang idinidikta ng bata.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["➜ SANHI", "🎯 BUNGA"].map((k, i) => {
        const box = el("div", "go-box wide", `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naiguhit ko na ang limang pangyayari sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat ang sanhi at bunga, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>sanhi</b> ➜ <b>bunga</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Kumustahan at Awit ng Ulan", parts: [0] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Ang Alamat ng Ulan", parts: [1, 2] },
  { icon: "➜", kicker: "Himpilan 3 · Aralin", title: "Sanhi at Bunga", parts: [3] },
  { icon: "🌍", kicker: "Himpilan 4 · Gawain", title: "Talatang Reaksiyon", parts: [4] },
  { icon: "🧠", kicker: "Himpilan 5 · Pagtataya", title: "Pagsusulit at Takdang-Aralin", parts: [5, 6] },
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
    showPopup("🎉 Tapos na ang Araw 1!\nNaunawaan mo ang “Ang Alamat ng Ulan,” natukoy ang SANHI at BUNGA, at natutuhan mong ang kalikasan ay biyaya kaya dapat itong igalang at alagaan! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 10 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w10_d1" });
});
