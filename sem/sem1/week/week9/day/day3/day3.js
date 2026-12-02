// =====================================================================
// LINGGO 9 · ARAW 3 — "Si Matsing at si Pagong" (Suliranin, Solusyon, at Bunga)
// DLL Filipino 3 (MATATAG) — Ikatlong Sesyon
// Guro: Guro Kuwago (owl) · Background: term3-bg
// 5 HIMPILAN:
//   1 Panimula    — balik-aral sa at/ngunit/o; Hula sa Ugnayan nina Matsing at Pagong; layunin
//   2 Pagbasa     — talasalitaan (maituturing, nabigo, masagana, tuso, patpat); HFW (saging,
//                   pagong, matsing, puno); kuwentong-bayan na may paghinto + pagkakasunod-sunod
//   3 Aralin      — organizer na Suliranin-Solusyon-Bunga; gabay na pagsusuri;
//                   pangkatang pagsasadula (3 sitwasyon + pamantayan)
//   4 Gawain      — reaksiyon ("Sang-ayon o hindi ako…"); "Isadula ang Solusyon"
//   5 Pagtataya   — pagsusulit (eksakto sa DLL: 1-B,2-A,3-C,4-A,5-bukas) + takdang-aralin
// =====================================================================

const WEEK_NUM = 9;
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
// NILALAMAN — LINGGO 9 · ARAW 3
// =====================================================================

// ---------------------------------------------------------------------
// "Si Matsing at si Pagong" — kuwentong-bayan (muling pagsasalaysay para sa
// Baitang 3; PALITAN ng opisyal na teksto ng guro kapag mayroon na).
// ---------------------------------------------------------------------
const STORY_TITLE = "Si Matsing at si Pagong";
const STORY_PARTS = [
  { art: "🐒🐢🌊", tag: "SIMULA",
    text: "Noong unang panahon, magkaibigan sina <b>Matsing</b> at <b>Pagong</b>. Isang araw, habang naglalakad sila sa tabi ng ilog, may nakita silang <b>puno ng saging</b> na lumulutang sa tubig. “Hatiin natin ang puno!” sabi ni Matsing.<br><br>Pinili ni Matsing ang <b>itaas na bahagi</b> na may maraming dahon. “Mas mabilis itong mamumunga,” isip niya. Napunta kay Pagong ang <b>ibabang bahagi</b> na may ugat. Ngunit hindi na nagreklamo si Pagong.",
    stop: { q: "🛑 <b>Hulaan!</b> Aling bahagi ng puno kaya ang tutubo at mamumunga?", opts: ["Ang bahaging may ugat na napunta kay Pagong", "Ang bahaging may dahon na napunta kay Matsing", "Wala sa dalawa"], a: 0,
            ex: "Ang halaman ay tumutubo mula sa <b>ugat</b> — kaya ang kay Pagong ang mabubuhay!" } },

  { art: "🥀🌱🍌", tag: "GITNA",
    text: "Itinanim nila ang kani-kanilang bahagi. Pagkalipas ng ilang araw, nalanta at namatay ang tanim ni Matsing. <b>Nabigo</b> siya. Samantala, lumaki at namunga ang tanim ni Pagong. Naging <b>masagana</b> ang bunga nito — napakaraming hinog na saging!<br><br>Tuwang-tuwa si Pagong. Ngunit may <b>suliranin</b> siya: <b>hindi siya marunong umakyat</b>, kaya hindi niya maabot ang mga saging.",
    stop: { q: "🛑 Ano ang <b>suliranin</b> ni Pagong?", opts: ["Hindi niya maabot ang mga saging sa itaas ng puno", "Namatay ang kaniyang tanim", "Wala siyang kaibigan"], a: 0,
            ex: "Ang <b>suliranin</b> ay ang problemang kailangang lutasin — hindi maabot ni Pagong ang bunga." } },

  { art: "🐒🍌😋", tag: "GITNA",
    text: "Dumating si Matsing. “Pagong, ako na ang aakyat para sa iyo!” alok niya. Natuwa si Pagong at pumayag.<br><br>Mabilis na umakyat si Matsing. Ngunit sa halip na ibigay ang saging, kinain niya ang lahat! Ang ibinabato lamang niya kay Pagong ay ang mga <b>balat</b>. <b>Tuso</b> at <b>sakim</b> si Matsing — <b>maituturing</b> na hindi siya tapat na kaibigan.",
    stop: { q: "🛑 Anong <b>katangian</b> ang ipinakita ni Matsing?", opts: ["tuso at sakim", "tapat at mapagbigay", "masipag at matulungin"], a: 0,
            ex: "Kinain niya ang lahat ng saging at balat lang ang ibinigay — <b>tuso at sakim</b> siya." } },

  { art: "🐢😠🪵", tag: "GITNA",
    text: "Nagalit si Pagong. Habang kumakain si Matsing sa itaas, naglagay si Pagong ng matutulis na <b>patpat</b> sa paligid ng puno. Nang bumaba si Matsing, natusok siya ng mga patpat. “Aray!” sigaw niya.<br><br>Galit na galit si Matsing. Hinuli niya si Pagong. “Paparusahan kita!” sabi niya.",
    stop: { q: "🛑 <b>Mabuting solusyon</b> ba ang paglalagay ni Pagong ng matutulis na patpat?", opts: ["Hindi, dahil hindi ito ligtas at nakasakit ng iba", "Oo, dahil dapat gumanti", "Oo, dahil masaya itong gawin"], a: 0,
            ex: "Ang mabuting solusyon ay <b>ligtas</b>, <b>makatarungan</b>, at <b>may paggalang</b> sa iba. Nakasakit ang patpat." } },

  { art: "🌊🐢💨", tag: "WAKAS",
    text: "Nag-isip nang mabuti si Pagong. “Pakiusap, Matsing, gawin mo na ang lahat, <b>huwag mo lang akong ihagis sa ilog</b>!” pakiusap niya. Inakala ni Matsing na iyon ang pinakamabigat na parusa, kaya inihagis niya si Pagong sa ilog.<br><br>Ngunit sanay palang lumangoy si Pagong! Masaya siyang lumangoy palayo. Mula noon, hindi na nagkaibigan sina Matsing at Pagong. Nasira ang kanilang pagkakaibigan dahil sa <b>pagiging tuso at sakim</b>.",
    stop: { q: "🛑 Ano ang naging <b>bunga</b> ng pagiging tuso at sakim ni Matsing?", opts: ["Nasira ang kanilang pagkakaibigan", "Naging mas malapit silang magkaibigan", "Nagkaroon sila ng maraming saging"], a: 0,
            ex: "Ang <b>bunga</b> ay ang kinalabasan — nawala ang kanilang <b>pagkakaibigan</b>." } },
];
const STORY_EVENTS = [
  { t: "🌊 Nakakita sina Matsing at Pagong ng puno ng saging sa ilog." },
  { t: "✂️ Hinati nila ang puno at itinanim ang kani-kaniyang bahagi." },
  { t: "🍌 Namunga ang tanim ni Pagong ngunit hindi niya maabot ang bunga." },
  { t: "🐒 Umakyat si Matsing at kinain ang lahat ng saging." },
  { t: "🌊 Inihagis ni Matsing si Pagong sa ilog at lumangoy ito palayo." },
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
      owlSay("nag-iisip", "🛑 Huminto tayo sandali! Ano sa palagay mo?");
      mcq(holder, { q: P.stop.q, oneCol: true, opts: P.stop.opts, answer: P.stop.a, explain: P.stop.ex, onDone: next });
    } else {
      owlSay("masaya", "Basahin nang sabay-sabay, may <b>tatas</b> at <b>damdamin</b>! 📖");
      next();
    }
    setTimeout(() => st.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  part();
}

// Checklist ng mabuting solusyon (Ligtas · Makatarungan · Makabuluhan)
function solusyonChecklist(parent) {
  const box = el("div", "lmm-check");
  box.innerHTML = `<div class="lmm-h">✅ Mabuti ba ang solusyon?</div>` +
    [["🛡️", "LIGTAS", "Walang masasaktan o mapapahamak."], ["⚖️", "MAKATARUNGAN", "Patas at tapat sa lahat."], ["💡", "MAKABULUHAN", "Talagang nalulutas ang suliranin."]]
      .map(([e, k, d]) => `<label class="lmm-row"><input type="checkbox"><span class="lmm-e">${e}</span><span><b>${k}</b><small>${d}</small></span></label>`).join("");
  parent.appendChild(box);
  return box;
}

// =====================================================================
// MGA HIMPILAN — "Ang Daan ng Solusyon"
// =====================================================================
// ---- TALAKAYAN at BALIK-ARAL (lesson-plus.js) ----
const ARALIN_PLUS = {
  after: 4, icon: "🧑‍🏫", title: "Suliranin, Solusyon, at Bunga",
  intro: "Pag-aralan natin nang <b>mabuti</b> ang <b>suliranin, solusyon, at bunga</b> — hakbang-hakbang! 🧩",
  steps: [
    { h: "Tatlong Bahagi",
      cols: [
        { t: "⚠️ Suliranin", items: ["ang <b>problema</b>", "Hindi maabot ni Pagong ang saging."] },
        { t: "💡 Solusyon", items: ["ang <b>ginawa</b> para malutas ito", "Pinaakyat niya si Matsing."] },
        { t: "➡️ Bunga", items: ["ang <b>kinalabasan</b>", "Kinain ni Matsing ang lahat ng saging."] },
      ] },
    { h: "Mga Hakbang",
      list: [
        "Hanapin ang <b>problema</b> ng tauhan.",
        "Itanong: <b>Ano ang ginawa</b> niya para malutas ito?",
        "Itanong: <b>Ano ang nangyari</b> pagkatapos?",
        "Suriin: <b>Mabuti ba</b> ang solusyon?",
      ] },
    { h: "Ano ang Mabuting Solusyon?",
      list: ["<b>Ligtas</b> — walang nasasaktan.", "<b>Makatarungan</b> — patas sa lahat.", "<b>May paggalang</b> sa iba."] },
    { h: "Suriin Natin",
      ex: [
        { s: "Naglagay si Pagong ng <mark>matutulis na patpat</mark> sa paligid ng puno.", n: "Bunga: nasaktan si Matsing — <b>hindi ito ligtas</b> na solusyon." },
        { s: "Mas mabuting <mark>kausapin nang maayos</mark> si Matsing o <mark>humingi ng tulong</mark> sa iba.", n: "<b>ligtas</b> at <b>makatarungan</b>" },
      ] },
    { h: "Subukan Natin", q: "Nawala ang lapis ng kaklase mo at akala niya ikaw ang kumuha. Ano ang <b>mabuting solusyon</b>?",
      opts: ["Kausapin siya nang mahinahon at tulungang hanapin", "Awayin siya", "Itago ang iyong bag"], a: 0, oneCol: true,
      ex: "Ligtas, patas, at may paggalang — <b>mabuting solusyon</b>.", hint: "Alin ang ligtas at may paggalang?" },
  ],
  tandaan: "<b>Suliranin</b> = problema · <b>Solusyon</b> = ginawa para malutas · <b>Bunga</b> = kinalabasan. Ang mabuting solusyon ay <b>ligtas</b>, <b>makatarungan</b>, at <b>may paggalang</b>.",
};
const BALIK_ARAL = {
  cards: [
    { icon: "🐒🐢", t: "Si Matsing at si Pagong", d: "Hinati nila ang puno ng saging. <b>Namunga</b> ang kay Pagong, pero <b>kinain ni Matsing ang lahat</b> nang paakyatin siya." },
    { icon: "⚠️", t: "Suliranin", d: "Ang <b>problema</b> ng tauhan." },
    { icon: "💡", t: "Solusyon", d: "Ang <b>paraan</b> para malutas ang problema." },
    { icon: "➡️", t: "Bunga", d: "Ang <b>kinalabasan</b> ng ginawa." },
    { icon: "⚖️", t: "Mabuting Solusyon", d: "<b>Ligtas</b>, <b>makatarungan</b>, at <b>may paggalang</b> sa iba." },
  ],
  qs: [
    { q: "Ano ang nangyari sa tanim ni Matsing?", opts: ["Nalanta at namatay", "Namunga nang marami", "Naging bato"], a: 0, ex: "<b>Nabigo</b> si Matsing." },
    { q: "Bakit inihagis ni Matsing si Pagong sa ilog?", oneCol: true,
      opts: ["Akala niya iyon ang pinakamabigat na parusa", "Gusto niyang lumangoy si Pagong", "Pinakiusapan siya ng ibang hayop"], a: 0,
      ex: "Nagpanggap si Pagong na takot sa ilog — <b>sanay pala siyang lumangoy</b>!" },
    { q: "“Nag-aral si Rico kaya pumasa siya.” Ano ang <b>bunga</b>?", opts: ["pumasa siya", "nag-aral si Rico", "kaya"], a: 0, ex: "Ang <b>kinalabasan</b> ay pumasa siya." },
    { q: "Alin ang katangian ng mabuting solusyon?", oneCol: true, opts: ["Ligtas at makatarungan", "Mabilis kahit may masaktan", "Gusto lamang ng isa"], a: 0,
      ex: "<b>Ligtas</b> at <b>patas</b> sa lahat." },
  ],
};

const STATIONS = [
  // ---------------------------------------------------------------- 0
  { icon: "🌅", kicker: "Panimula", title: "Hula sa Ugnayan nina Matsing at Pagong", game: true,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Magandang araw! 🌞 Balikan muna natin ang mga <b>pangatnig</b> na natutuhan natin kahapon!");
          b.appendChild(el("div", "note", "🙋 Tandaan: Maaari kang <b>humingi ng tulong</b> sa guro sa <b>anumang bahagi</b> ng aralin."));
          mcqSeries(b, [
            { q: "➕ Aling pangatnig ang <b>nagdaragdag</b> ng ideya?", opts: ["at", "ngunit", "o"], a: 0, ex: "Ang <b>at</b> ay nagdaragdag." },
            { q: "↔️ Aling pangatnig ang <b>nagsasalungat</b>?", opts: ["ngunit", "at", "o"], a: 0, ex: "Ang <b>ngunit</b> ay nagsasalungat." },
            { q: "🔀 Aling pangatnig ang <b>nagbibigay ng pagpipilian</b>?", opts: ["o", "at", "ngunit"], a: 0, ex: "Ang <b>o</b> ay nagbibigay ng pagpipilian." },
          ], "Balik-aral", () => done());
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "<b>Hula sa Ugnayan!</b> 🔮 Tingnan ang larawan nina <b>Matsing</b> at <b>Pagong</b> malapit sa <b>punong saging</b>.");
          b.appendChild(el("div", "pinya-hero", `<div class="ph-art">🐒🌴🍌🐢</div><div class="ph-cap">Ano kaya ang kanilang <b>ginagawa</b>?</div>`));
          mcq(b, { q: "🤔 Ano kaya ang <b>ginagawa</b> nina Matsing at Pagong?", oneCol: true, opts: ["Tinitingnan nila ang mga saging sa puno", "Naglalaro sila ng bola", "Natutulog sila"], answer: null,
            reply: () => "Magandang hula! 🌟 Tingnan natin sa kuwento!",
            onDone: () => {
              mcq(b, { q: "🤝 Sa palagay mo, <b>magkaibigan</b> ba sila?", opts: ["Oo", "Hindi", "Hindi ko alam"], answer: null,
                reply: (i) => ["Maaari! Alamin natin kung mananatili silang magkaibigan. 💛", "Hmm, tingnan natin! 🔍", "Ayos lang — alamin natin sa kuwento! 📖"][i],
                onDone: () => {
                  multiPick(b, { q: "⚠️ Anong <b>suliranin</b> ang maaaring mangyari? (Pumili ng kahit ilang hula)", personal: true, noShuffle: true, opts: [
                      { t: "🍌 Mag-aagawan sila sa saging" }, { t: "🧗 Hindi maabot ang bunga" }, { t: "😠 Mag-aaway sila" }, { t: "🤷 Iba pa" },
                    ], reply: () => "Tinatanggap natin ang lahat ng <b>hula</b>! 🌟 Alamin natin kung paano nila <b>hinarap ang kanilang suliranin</b>.", onDone: () => done() });
                } });
            } });
        },
        (b, done) => {
          say(b, "owl", "masaya", "Narito ang ating <b>layunin</b> ngayong araw:");
          b.appendChild(el("div", "def-card", "🎯 “<b>Aalamin natin kung paano hinarap nina Matsing at Pagong ang kanilang mga suliranin — at kung ano ang mabuting solusyon.</b>” 🐒🐢"));
          const ul = el("ul", "obj-list");
          [
            "📖 Mababasa nang <b>wasto at may tatas</b> ang mga salitang <b>saging</b>, <b>pagong</b>, <b>matsing</b>, at <b>puno</b>.",
            "🧑‍🤝‍🧑 Matutukoy ang mga <b>tauhan</b>, <b>tagpuan</b>, at <b>mahahalagang pangyayari</b> sa “Si Matsing at si Pagong.”",
            "⚠️ Maibibigay ang <b>suliranin</b> ng tauhan at ang ginawang <b>solusyon</b>.",
            "💡 Makapipili at makapagpapaliwanag ng <b>angkop na solusyon</b> sa isang payak na suliranin.",
            "🗣️ Makapagpapahayag ng <b>reaksiyon</b> sa pasiya ng mga tauhan gamit ang maikling talata o oral na paliwanag.",
          ].forEach((t, i) => { const li = el("li", "", t); li.style.animationDelay = `${i * 0.12}s`; ul.appendChild(li); });
          b.appendChild(ul);
          done();
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 1
  { icon: "🔤", kicker: "Talasalitaan", title: "Mga Salitang Dapat Malaman",
    render(body, complete) {
      const WORDS = [
        { w: "maituturing", e: "🏷️", m: "masasabi o maaaring ituring na", s: "Maituturing na bayani ang mga frontliner." },
        { w: "nabigo", e: "😞", m: "hindi nagtagumpay; hindi natupad ang gusto", s: "Nabigo si Matsing dahil namatay ang kaniyang tanim." },
        { w: "masagana", e: "🧺", m: "napakarami; sagana", s: "Masagana ang ani ng magsasaka ngayong taon." },
        { w: "tuso", e: "🦊", m: "mapanlinlang; gumagawa ng daya para sa sarili", s: "Tuso ang bata na kumuha ng baon ng iba." },
        { w: "patpat", e: "🪵", m: "maliit at manipis na piraso ng kahoy", s: "Gumamit si Lolo ng patpat para suportahan ang halaman." },
      ];
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Kilalanin ang mga <b>salitang makikita sa kuwento</b>. I-tap ang bawat kard!");
          why(b, "Kapag alam natin ang <b>kahulugan</b> ng mga salita, mas madali nating <b>maiintindihan</b> ang kuwento.");
          flipCards(b, WORDS.map(W => ({ big: W.e, t: W.w.toUpperCase(), back: `<b>${W.m}</b><br><i>${W.s}</i>` })), () => {
            b.appendChild(el("div", "note", "🗣️ <b>Sa klase:</b> Ipasabi at ipabasa ang kahulugan ng bawat salita sa <b>sariling salita</b>."));
            done();
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Piliin ang tamang kahulugan ayon sa <b>konteksto</b>!");
          mcqSeries(b, [
            { pre: "😞 <u>Nabigo</u> si Ana sa paligsahan, ngunit susubok siya ulit.", q: "Ano ang ibig sabihin ng <b>nabigo</b>?", opts: ["hindi nagtagumpay", "nanalo", "natulog"], a: 0, ex: "Ang <b>nabigo</b> ay hindi nagtagumpay." },
            { pre: "🧺 <u>Masagana</u> ang bunga ng puno — punong-puno ng mangga!", q: "Ano ang ibig sabihin ng <b>masagana</b>?", opts: ["napakarami", "kaunti", "bulok"], a: 0, ex: "Ang <b>masagana</b> ay napakarami." },
            { pre: "🦊 <u>Tuso</u> ang kalaro; nandaya siya para manalo.", q: "Ano ang ibig sabihin ng <b>tuso</b>?", opts: ["mapanlinlang", "tapat", "mabait"], a: 0, ex: "Ang <b>tuso</b> ay mapanlinlang." },
            { pre: "🪵 Pumulot si Ben ng <u>patpat</u> sa bakuran.", q: "Ano ang <b>patpat</b>?", opts: ["manipis na piraso ng kahoy", "malaking bato", "sariwang prutas"], a: 0, ex: "Ang <b>patpat</b> ay manipis na piraso ng kahoy." },
          ], "Salita", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 2
  { icon: "🍌", kicker: "High Frequency Words", title: "Saging, Pagong, Matsing, at Puno",
    render(body, complete) {
      say(body, "owl", "masaya", "Narito ang mga <b>high frequency word</b> ngayong araw. Basahin nang <b>sabay-sabay</b>! 📢");
      body.appendChild(el("div", "hfw-row", ["saging", "pagong", "matsing", "puno"].map(w => `<span>${w}</span>`).join("")));
      say(body, "owl", "nag-iisip", "Bumuo ng <b>pahayag tungkol sa sarili o bansa</b>! May <b>💡 Tulong</b> kung kailangan.");
      sentenceBuilder(body, [
        { emoji: "🍌🍽️", word: "saging", tiles: ["Tuwing", "kainan,", "may", "saging", "sa", "aming", "hapag."] },
        { emoji: "🐢🌊", word: "pagong", tiles: ["Mabagal", "maglakad", "ang", "pagong."] },
        { emoji: "🌳🇵🇭", word: "puno", tiles: ["Maraming", "puno", "sa", "aming", "bayan."] },
      ], () => {
        body.appendChild(el("div", "note", "🗂️ Gumamit ng <b>talaan ng salita</b> at <b>oral rehearsal</b>: sabihin muna nang malakas bago isulat."));
        complete();
      });
    } },

  // ---------------------------------------------------------------- 3
  { icon: "📖", kicker: "Pagbasa", title: STORY_TITLE,
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "Basahin natin ang kuwentong-bayang <b>“Si Matsing at si Pagong”</b> gamit ang <b>group reading</b>. Hihinto tayo para <b>humula</b> at tukuyin ang <b>mahahalagang kilos</b>! 📖");
          b.appendChild(el("div", "remember-card", `<div>💡 <b>Tandaan:</b> Ang <b>mabuting solusyon</b> ay <b>ligtas</b>, <b>makatarungan</b>, at <b>may paggalang sa iba</b>.</div>`));
          storyReader(b, () => {
            setDone("lecture_done");
            doneButton(b, "✅ Nabasa na namin ang kuwento", () => done());
          });
        },
        (b, done) => {
          say(b, "owl", "nag-iisip", "Ayusin ang <b>mahahalagang pangyayari</b> sa kuwento!");
          orderTask(b, { q: "🔢 Ayusin ang mga pangyayari:", items: STORY_EVENTS, hint: "Ano ang unang nakita nina Matsing at Pagong?",
            done: "🎉 Tama ang pagkakasunod-sunod!" }, () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 4
  { icon: "🧩", kicker: "Pagmomodelo", title: "Suliranin → Solusyon → Bunga",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "kalmado", "Gamitin natin ang organizer na <b>Suliranin → Solusyon → Bunga</b>. Pumili ng tamang sagot para sa bawat kahon!");
          why(b, "Tinutulungan tayo ng organizer na makita kung <b>ano ang problema</b>, <b>ano ang ginawa</b>, at <b>ano ang kinalabasan</b>.");
          b.appendChild(el("div", "ssb-flow", `<span>⚠️ SULIRANIN</span><i>→</i><span>🛠️ SOLUSYON</span><i>→</i><span>🎯 BUNGA</span>`));
          detailOrganizer(b, [
            { k: "⚠️ SULIRANIN", wide: true, opts: ["Hindi maabot ni Pagong ang mga saging", "Masyadong maraming saging"], a: 0 },
            { k: "🛠️ ANG GINAWA NG TAUHAN", wide: true, opts: ["Pinaakyat niya si Matsing sa puno", "Pinutol niya ang puno"], a: 0 },
            { k: "🎯 BUNGA", wide: true, opts: ["Kinain ni Matsing ang lahat ng saging", "Nakakain si Pagong ng maraming saging"], a: 0 },
          ], () => {
            mcq(b, { q: "🤔 <b>Angkop</b> ba ang solusyon ni Pagong, o may <b>mas mabuting pagpipilian</b>?", oneCol: true,
              opts: ["May mas mabuti: nakipagkasundo muna sila kung paano hahatiin ang saging", "Angkop na, walang ibang magagawa", "Dapat pinutol na lang ang puno"], answer: 0,
              explain: "Mas mabuti kung <b>nagkasundo muna</b> sila nang malinaw at tapat — ligtas at makatarungan para sa dalawa.",
              onDone: () => done() });
          });
        },
        (b, done) => {
          say(b, "owl", "masaya", "<b>Gabay na Pagsusuri:</b> Sagutin natin ang mga tanong. Iangkla ang sagot sa <b>detalye ng kuwento</b>! 🔎");
          mcqSeries(b, [
            { q: "👀 Ano ang <b>nakita</b> ng mga tauhan?", opts: ["Puno ng saging na lumulutang sa ilog", "Isang malaking bahay", "Isang basket ng mangga"], a: 0, oneCol: true, ex: "Nakita nila ang <b>puno ng saging</b> sa ilog." },
            { q: "✂️ Ano ang <b>pinili</b> ng bawat isa?", opts: ["Itaas na bahagi kay Matsing, ibabang bahagi na may ugat kay Pagong", "Pareho nilang pinili ang ugat", "Si Pagong ang pumili ng dahon"], a: 0, oneCol: true, ex: "Pinili ni Matsing ang may <b>dahon</b>; napunta kay Pagong ang may <b>ugat</b>." },
            { q: "⚠️ Ano ang <b>suliranin</b> ni Pagong?", opts: ["Hindi siya makaakyat para makuha ang saging", "Wala siyang tanim", "Natakot siya sa ilog"], a: 0, oneCol: true, ex: "Hindi siya <b>marunong umakyat</b>." },
            { q: "💔 Paano nakaapekto ang pagiging <b>tuso o sakim</b> sa kanilang ugnayan?", opts: ["Nasira ang kanilang pagkakaibigan", "Lalo silang nagkasundo", "Walang nangyari"], a: 0, oneCol: true, ex: "Dahil sa pagiging <b>tuso at sakim</b>, nawala ang <b>tiwala</b> at pagkakaibigan." },
          ], "Tanong", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 5
  { icon: "🎭", kicker: "Pangkatang Pagsasadula", title: "Ano ang Mabuting Solusyon?",
    render(body, complete) {
      runPhases(body, [
        (b, done) => {
          say(b, "owl", "masaya", "<b>Pangkatang Pagsasadula!</b> 🎭 Bawat pangkat ay may <b>payak na suliranin</b>. Piliin ang <b>angkop na solusyon</b>.");
          const SITS = [
            { badge: "👥 Pangkat 1 · 🍰", pre: "May <b>pagkain sa mesa</b> na <b>hindi sa iyo</b>. Gutom ka na.", opts: ["Magtanong muna o magpaalam bago kumain", "Kainin agad nang palihim", "Itapon ang pagkain"], a: 0, ex: "Ang pagpapaalam ay <b>tapat</b> at <b>may paggalang</b>." },
            { badge: "👥 Pangkat 2 · 📚", pre: "May <b>pagsusulit bukas</b>, ngunit <b>niyayaya kang maglaro</b> ng kaibigan.", opts: ["Mag-aral muna bago maglaro", "Maglaro buong gabi", "Huwag nang pumasok bukas"], a: 0, ex: "<b>Maingat sa pasiya</b>: tapusin muna ang tungkulin." },
            { badge: "👥 Pangkat 3 · 🌱", pre: "Nakita mong <b>natutuyo ang halaman</b> sa inyong paaralan.", opts: ["Diligan ito o sabihan ang guro", "Hayaan na lang ito", "Bunutin ang halaman"], a: 0, ex: "Ito ay <b>makabuluhan</b> at <b>ligtas</b> na solusyon." },
          ];
          let i = 0;
          const area = el("div"); b.appendChild(area);
          const next = () => {
            area.innerHTML = "";
            const S = SITS[i];
            area.appendChild(el("span", "group-badge", S.badge));
            area.appendChild(el("div", "vocab-sentence", S.pre));
            mcq(area, { q: "🛠️ Ano ang <b>angkop na solusyon</b>?", oneCol: true, opts: S.opts, answer: S.a, explain: S.ex, onDone: () => {
              i++;
              if (i < SITS.length) continueBtn(area, "Susunod na Pangkat ▶", next); else done();
            } });
          };
          next();
        },
        (b, done) => {
          say(b, "owl", "kalmado", "Ngayon, <b>isadula</b> ng bawat pangkat ang kanilang solusyon! 🎭");
          panuto(b, "📋 PANUTO SA PANGKAT", [
            "Tukuyin ang <b>suliranin</b> sa inyong kard.",
            "<b>Isadula</b> ang angkop na <b>solusyon</b> at ang posibleng <b>bunga</b>.",
            "Maaaring ipakita nang <b>pasalita</b>, <b>pasulat</b>, o gamit ang <b>sunod-sunod na larawan</b>.",
          ]);
          b.appendChild(el("div", "rubric", `
            <div class="rb-h">📏 Pamantayan</div><div class="rb-h">⭐⭐⭐</div><div class="rb-h">⭐⭐</div><div class="rb-h">⭐</div>
            <div><b>Solusyon</b></div><div>Ligtas, makatarungan, at makabuluhan</div><div>May kaunting kulang</div><div>Hindi angkop</div>
            <div><b>Pagganap</b></div><div>Malinaw ang suliranin, solusyon, at bunga</div><div>May bahaging hindi malinaw</div><div>Kailangan pa ng tulong</div>
            <div><b>Pakikilahok</b></div><div>Lahat ay tumulong</div><div>Karamihan ay tumulong</div><div>Iilan lamang</div>`));
          doneButton(b, "✅ Tapos na ang pagsasadula ng mga pangkat", () => done());
        },
      ], complete);
    } },

  // ---------------------------------------------------------------- 6
  { icon: "💬", kicker: "Reaksiyon at Paglalapat", title: "Sang-ayon o Hindi?",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "nag-iisip", "<b>Reaksiyon at Paglalapat!</b> 💬 Ano ang masasabi mo sa <b>pasiya</b> ng mga tauhan?");
      why(body, "Natututo tayong maging <b>tapat</b>, <b>maingat sa pasiya</b>, <b>makatarungan</b>, at <b>mabuting kaibigan</b>.");
      let who = null, stand = null;
      body.appendChild(el("div", "sub-text", "1️⃣ Pumili ng <b>tauhan</b>:"));
      const whoRow = el("div", "chips"); body.appendChild(whoRow);
      ["🐒 Matsing", "🐢 Pagong"].forEach(k => {
        const c = el("button", "chip", k);
        c.onclick = () => { sfx("tap"); who = k.replace(/^\S+\s/, ""); whoRow.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); upd(); };
        whoRow.appendChild(c);
      });
      body.appendChild(el("div", "sub-text", "2️⃣ <b>Sang-ayon</b> ka ba o <b>hindi</b>?"));
      const standRow = el("div", "chips"); body.appendChild(standRow);
      [["👍 Sang-ayon", "Sang-ayon"], ["👎 Hindi sang-ayon", "Hindi"]].forEach(([l, v]) => {
        const c = el("button", "chip", l);
        c.onclick = () => { sfx("tap"); stand = v; standRow.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); upd(); };
        standRow.appendChild(c);
      });
      body.appendChild(el("div", "sub-text", "3️⃣ <b>Bakit?</b>"));
      const ta = el("textarea", "write"); ta.rows = 2; ta.placeholder = "sapagkat …";
      body.appendChild(ta);
      const frame = el("div", "frame-preview"); body.appendChild(frame);
      const upd = () => {
        frame.innerHTML = `🗣️ “<b>${stand === "Hindi" ? "Hindi ako sang-ayon" : stand ? "Sang-ayon ako" : "Sang-ayon o hindi ako"}</b> sa ginawa ni <b>${who || "____"}</b> sapagkat <b>${ta.value.trim() || "____"}</b>.”`;
      };
      ta.oninput = upd; upd();
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🗣️ Sinabi ko ito nang pasalita`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na");
      btn.onclick = () => {
        if (!(who && stand && ta.value.trim().split(/\s+/).length >= 3) && !cb.checked) { showToast("Pumili ng tauhan at sagot, at isulat kung bakit — o lagyan ng tsek kung pasalita."); return; }
        localStorage.setItem(K("reaksiyon"), JSON.stringify({ who, stand, text: ta.value.trim(), oral: cb.checked }));
        sfx("correct"); btn.disabled = true; ta.disabled = true; cb.disabled = true;
        owlSay("natatawa", "Napakahusay na reaksiyon! 💛 Ang mabuting kaibigan ay <b>tapat</b> at <b>makatarungan</b>.");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 7
  { icon: "🎬", kicker: "Gawain", title: "Isadula ang Solusyon",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "<b>Gawain: Isadula ang Solusyon!</b> 🎬 Pumili ng isang <b>suliranin</b> mula sa kuwento o sa situation card.");
      const PROBS = [
        "🍌 Hindi maabot ni Pagong ang bunga ng saging.",
        "🐒 Kinain ni Matsing ang lahat ng saging.",
        "🍰 May pagkain sa mesa na hindi sa iyo.",
        "📚 May pagsusulit bukas ngunit niyayaya kang maglaro.",
        "🌱 Natutuyo ang halaman sa paaralan.",
      ];
      let prob = null;
      body.appendChild(el("div", "sub-text", "1️⃣ Pumili ng <b>suliranin</b>:"));
      const row1 = el("div", "chips"); body.appendChild(row1);
      PROBS.forEach(p => {
        const c = el("button", "chip", p);
        c.onclick = () => { sfx("tap"); prob = p.replace(/^\S+\s/, ""); row1.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); upd(); };
        row1.appendChild(c);
      });
      const org = el("div", "go-grid write");
      const mkBox = (k, ph) => { const box = el("div", "go-box wide", `<div class="go-k">${k}</div>`); const t = el("input", "hw-in"); t.placeholder = ph; box.appendChild(t); org.appendChild(box); return t; };
      const insSol = mkBox("🛠️ MABUTING SOLUSYON", "Ano ang dapat gawin?");
      const insWhy = mkBox("💬 SAPAGKAT", "Bakit ito ligtas at makatarungan?");
      const insBunga = mkBox("🎯 POSIBLENG BUNGA", "Ano ang mangyayari?");
      body.appendChild(org);
      const frame = el("div", "frame-preview"); body.appendChild(frame);
      const upd = () => {
        frame.innerHTML = `🗣️ “Ang suliranin ay <b>${prob || "____"}</b> Ang mabuting solusyon ay <b>${insSol.value.trim() || "____"}</b> sapagkat <b>${insWhy.value.trim() || "____"}</b>.”`;
      };
      [insSol, insWhy, insBunga].forEach(t => t.oninput = upd); upd();
      solusyonChecklist(body);
      body.appendChild(el("div", "task-help", `<div><b>🎨 Maaari ring:</b> gumamit ng <b>sunod-sunod na larawan</b>, <b>pasalitang paliwanag</b>, o <b>maikling sulat</b>.</div>`));
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 🎭 Naisadula / naipaliwanag namin ito sa klase`);
      body.appendChild(chk); const cb = chk.querySelector("input");
      const row = el("div", "btn-row"), btn = el("button", "btn btn-next", "✅ Tapos na ang Gawain");
      btn.onclick = () => {
        if (!(prob && insSol.value.trim() && insWhy.value.trim()) && !cb.checked) { showToast("Pumili ng suliranin at isulat ang solusyon at dahilan, o lagyan ng tsek kung naisadula na."); return; }
        const checks = [...body.querySelectorAll(".lmm-check input")].map(x => x.checked);
        localStorage.setItem(K("gawain"), JSON.stringify({ prob, sol: insSol.value.trim(), why: insWhy.value.trim(), bunga: insBunga.value.trim(), lmm: checks, acted: cb.checked }));
        sfx("correct"); btn.disabled = true; [insSol, insWhy, insBunga].forEach(t => t.disabled = true); cb.disabled = true;
        setDone("gawain_done");
        owlSay("natatawa", "Mahusay! 🎬🎉 Handa ka na sa <b>maikling pagsusulit</b>!");
        complete();
      };
      row.appendChild(btn); body.appendChild(row);
    } },

  // ---------------------------------------------------------------- 8
  { icon: "🧠", kicker: "Maikling Pagsusuri", title: "5-Item Formative Quiz",
    render(body, complete) {
      // EKSAKTONG pagsusulit mula sa DLL. Susi: 1-B, 2-A, 3-C, 4-A,
      // 5-tanggapin ang wastong pares ng suliranin at solusyong nakabatay sa kuwento o makatuwirang alternatibo.
      const QUIZ = [
        { q: "Sino ang mga pangunahing tauhan sa kuwento?", opts: ["Pinang at Nanay", "Matsing at Pagong", "Tyra at Gitara"], ans: 1 },
        { q: "Ano ang nakita nina Matsing at Pagong?", opts: ["punong saging", "malaking aklat", "isang pinya"], ans: 0 },
        { q: "Hindi maabot ni Pagong ang bunga. Alin ang maayos na unang solusyon?", opts: ["sirain ang puno", "umalis agad", "humingi ng tulong nang maayos"], ans: 2 },
        { q: "May pagsusulit bukas ngunit niyayaya kang maglaro. Ano ang angkop na solusyon?", opts: ["mag-aral muna bago maglaro", "huwag nang pumasok", "itago ang aklat"], ans: 0 },
      ];
      const OPEN_Q = "Sumulat o magsabi ng isang suliranin sa kuwento at isang angkop na solusyon.";
      const PROB_W = ["maabot", "abutin", "akyat", "saging", "bunga", "kinain", "sakim", "tuso", "hati", "puno"];
      const SOL_W = ["tulong", "humingi", "magbahagi", "hatiin", "hati", "pag-usapan", "usap", "kasundo", "tapat", "patawad", "hagdan", "magpaalam", "pantay"];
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
        const n = picks.filter(p => p !== null).length + (openTa.value.trim().split(/\s+/).filter(Boolean).length >= 4 || openCb.checked ? 1 : 0);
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
      const openTa = el("textarea", "write"); openTa.rows = 2; openTa.placeholder = "Ang suliranin ay … Ang solusyon ay …";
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
        const a5 = openTa.value.trim().toLowerCase();
        const fb5 = openItem.querySelector(".feedback");
        openTa.disabled = true; openCb.disabled = true;
        if (a5.split(/\s+/).length >= 6 && PROB_W.some(w => a5.includes(w)) && SOL_W.some(w => a5.includes(w))) {
          score++; fb5.className = "feedback good"; fb5.innerHTML = "✅ Tama! May suliranin at angkop na solusyon.";
        } else if (openCb.checked && !a5) {
          fb5.className = "feedback"; fb5.innerHTML = "🗣️ Sinagot nang pasalita — <b>susuriin ng guro</b>.";
        } else {
          fb5.className = "feedback bad"; fb5.innerHTML = "💡 Halimbawang sagot: <b>Ang suliranin ay hindi maabot ni Pagong ang saging. Ang solusyon ay humingi siya ng tulong nang maayos at hatiin nila nang patas ang bunga.</b>";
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
          <div class="sub-text">Susi sa Pagwawasto: 1 Matsing at Pagong · 2 punong saging · 3 humingi ng tulong nang maayos · 4 mag-aral muna bago maglaro · 5 wastong pares ng suliranin at solusyong nakabatay sa kuwento o makatuwirang alternatibo</div>`), sheet);
        say(body, "owl", score >= 3 ? "natatawa" : "kalmado",
          score >= 3 ? `🎉 Napakahusay! <b>${score}/5</b> ang tama mo! May huling gawain pa — ang <b>Takdang-Aralin</b>.`
                     : `Magaling pa rin! <b>${score}/5</b> ang tama mo. Tandaan: ang mabuting solusyon ay <b>ligtas</b>, <b>makatarungan</b>, at <b>makabuluhan</b>.`);
        if (score >= 3) launchConfetti();
        body.scrollTop = 0;
        complete();
      }
    } },

  // ---------------------------------------------------------------- 9
  { icon: "🏠", kicker: "Takdang-Aralin", title: "Mas Mabuting Solusyon",
    render(body, complete) {
      body.innerHTML = "";
      say(body, "owl", "masaya", "Narito ang iyong <b>Takdang-Aralin</b>. 🏠");
      why(body, "Isasanay mo ang pag-iisip ng <b>mas mabuting solusyon</b> — at ibabahagi mo ito sa iyong pamilya!");
      panuto(body, "📋 PANUTO", [
        "<b>Ikuwento</b> sa kapamilya ang isang <b>suliranin</b> nina Matsing at Pagong.",
        "<b>Magmungkahi</b> ng <b>mas mabuting solusyon</b>.",
        "Maaaring gumawa ng <b>tatlong larawang sunod-sunod</b>: Suliranin → Solusyon → Bunga.",
      ]);
      const saved = (() => { try { return JSON.parse(localStorage.getItem(K("hw")) || "{}"); } catch (e) { return {}; } })();
      const org = el("div", "go-grid write");
      const ins = ["⚠️ SULIRANIN", "🛠️ MAS MABUTING SOLUSYON", "🎯 BUNGA"].map((k, i) => {
        const box = el("div", "go-box wide", `<div class="go-k">${k}</div>`);
        const t = el("input", "hw-in"); t.placeholder = "(opsiyonal)"; t.value = (saved.d || [])[i] || "";
        box.appendChild(t); org.appendChild(box); return t;
      });
      body.appendChild(org);
      const chk = el("label", "hw-drawn", `<input type="checkbox"> 📓 Naiguhit / naisulat ko na ito sa aking kuwaderno`);
      body.appendChild(chk);
      const cb = chk.querySelector("input"); cb.checked = !!saved.written;
      const row = el("div", "btn-row");
      const btn = el("button", "btn btn-next", "✅ Tapos na ang Takdang-Aralin");
      btn.onclick = () => {
        if (!(ins[0].value.trim() && ins[1].value.trim()) && !cb.checked) { showToast("Isulat ang suliranin at solusyon, o lagyan ng tsek kung nasa kuwaderno na."); return; }
        localStorage.setItem(K("hw"), JSON.stringify({ d: ins.map(t => t.value.trim()), written: cb.checked }));
        setDone("assignment_done");
        sfx("correct");
        ins.forEach(t => t.disabled = true); cb.disabled = true; btn.disabled = true;
        say(body, "owl", "natatawa", "🎉 Naisave! Tandaan: <b>Suliranin → Solusyon → Bunga</b>. Pindutin ang <b>Tapusin</b>.");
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
  { icon: "🌅", kicker: "Himpilan 1 · Panimula", title: "Hula sa Ugnayan nina Matsing at Pagong", parts: [0] },
  { icon: "📖", kicker: "Himpilan 2 · Pagbasa", title: "Si Matsing at si Pagong", parts: [1, 2, 3] },
  { icon: "🧩", kicker: "Himpilan 3 · Aralin", title: "Suliranin, Solusyon, at Bunga", parts: [4, 5] },
  { icon: "🎬", kicker: "Himpilan 4 · Gawain", title: "Isadula ang Solusyon", parts: [6, 7] },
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
    showPopup("🎉 Tapos na ang Araw 3!\nNatukoy mo ang SULIRANIN, SOLUSYON, at BUNGA sa “Si Matsing at si Pagong” — at natutuhan mong ang mabuting solusyon ay ligtas, makatarungan, at makabuluhan! Huwag kalimutan ang iyong takdang-aralin!", "Bumalik sa Linggo 9 🏠", goBack);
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
  if (window.WG) WG.init({ mode: "lesson", root: "../../../../../../", dayKey: "w9_d3" });
});
